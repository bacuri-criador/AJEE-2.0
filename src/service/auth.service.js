const crypto = require('crypto');
const prisma = require('../config/prisma');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Cadastro de usuário
async function cadastrarUsuario(dados) {
    const email = typeof dados.email === 'string'
        ? dados.email.trim().toLowerCase()
        : '';

    const senha = dados.senha;
    const associadoId = dados.associadoId;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error('Informe um e-mail válido.');
    }

    if (typeof senha !== 'string' || senha.length < 8) {
        throw new Error('A senha deve ter pelo menos 8 caracteres.');
    }

    const usuarioExistente = await prisma.usuario.findUnique({
        where: { email }
    });

    if (usuarioExistente) {
        throw new Error('Este e-mail já está cadastrado.');
    }

    let associadoIdFinal = null;

    // Caso queira vincular a conta a um associado existente,
    // o e-mail da conta deve corresponder ao e-mail do associado.
    if (associadoId !== undefined && associadoId !== null && associadoId !== '') {
        const id = Number(associadoId);

        if (!Number.isInteger(id) || id <= 0) {
            throw new Error('ID do associado inválido.');
        }

        const associado = await prisma.associado.findUnique({
            where: { id },
            include: { pessoa: true }
        });

        if (
            !associado ||
            associado.pessoa.email.trim().toLowerCase() !== email
        ) {
            throw new Error('Associado não encontrado ou e-mail não correspondente.');
        }

        associadoIdFinal = id;
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    return prisma.usuario.create({
        data: {
            email,
            senhaHash,
            tipo: 'ASSOCIADO',
            associadoId: associadoIdFinal
        },
        select: {
            id: true,
            email: true,
            tipo: true,
            associadoId: true
        }
    });
}

// Login
async function login(dados) {
    const { email, senha } = dados;

    if (!email || !senha) {
        throw new Error('E-mail e senha são obrigatórios.');
    }

    const usuario = await prisma.usuario.findUnique({
        where: { email }
    });

    if (!usuario) {
        throw new Error('E-mail ou senha incorretos.');
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);

    if (!senhaValida) {
        throw new Error('E-mail ou senha incorretos.');
    }

    if (!process.env.JWT_SECRET) {
        throw new Error('Configuração de autenticação não encontrada.');
    }

    const token = jwt.sign(
        {
            id: usuario.id,
            tipo: usuario.tipo
        },
        process.env.JWT_SECRET,
        { expiresIn: '8h' }
    );

    return {
        mensagem: 'Login realizado com sucesso.',
        token,
        usuario: {
            id: usuario.id,
            email: usuario.email,
            tipo: usuario.tipo,
            associadoId: usuario.associadoId
        }
    };
}

// recuperação de senha
async function solicitarRecuperacaoSenha(emailRecebido) {
    const email = typeof emailRecebido === 'string'
        ? emailRecebido.trim().toLowerCase()
        : '';

    if (!email) {
        throw new Error('E-mail é obrigatório.');
    }

    const usuario = await prisma.usuario.findUnique({
        where: { email }
    });

    // Não revelar se o e-mail está cadastrado.
    if (!usuario) {
        return {
            mensagem: 'Se o e-mail estiver cadastrado, será possível redefinir a senha.'
        };
    }

    // Token aleatório e seguro.
    const token = crypto.randomBytes(32).toString('hex');

    // Salvar somente o hash do token no banco.
    const tokenHash = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');

    const validadeMinutos = Number(
        process.env.RESET_TOKEN_TTL_MINUTES || 15
    );

    const expiracao = new Date(
        Date.now() + validadeMinutos * 60 * 1000
    );

    await prisma.usuario.update({
        where: { id: usuario.id },
        data: {
            resetTokenHash: tokenHash,
            resetTokenExpiresAt: expiracao
        }
    });

    const resultado = {
        mensagem: 'Solicitação de recuperação realizada.',
        validadeMinutos
    };

    // Disponibiliza o token para os testes acadêmicos.
    // Em produção, o envio deverá ser feito por e-mail.
    if (process.env.NODE_ENV !== 'production') {
        console.log(`[AJEE] Token de recuperação: ${token}`);
        resultado.tokenRecuperacao = token;
    }

    return resultado;
}

//Redefinir senha
async function redefinirSenha(token, novaSenha) {
    if (!token || typeof token !== 'string') {
        throw new Error('Token de recuperação obrigatório.');
    }

    if (typeof novaSenha !== 'string' || novaSenha.length < 8) {
        throw new Error('A nova senha deve ter pelo menos 8 caracteres.');
    }

    const tokenHash = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');

    const agora = new Date();

    const usuario = await prisma.usuario.findFirst({
        where: {
            resetTokenHash: tokenHash,
            resetTokenExpiresAt: {
                gt: agora
            }
        }
    });

    if (!usuario) {
        throw new Error('Token inválido, expirado ou já utilizado.');
    }

    const senhaHash = await bcrypt.hash(novaSenha, 10);

    // A condição também garante que o token não seja reutilizado
    // em duas solicitações concorrentes.
    const atualizado = await prisma.usuario.updateMany({
        where: {
            id: usuario.id,
            resetTokenHash: tokenHash,
            resetTokenExpiresAt: {
                gt: agora
            }
        },
        data: {
            senhaHash,
            resetTokenHash: null,
            resetTokenExpiresAt: null
        }
    });

    if (atualizado.count !== 1) {
        throw new Error('Token inválido ou já utilizado.');
    }

    return {
        mensagem: 'Senha redefinida com sucesso.'
    };
}

module.exports = {
    cadastrarUsuario,
    login,
    solicitarRecuperacaoSenha,
    redefinirSenha
};