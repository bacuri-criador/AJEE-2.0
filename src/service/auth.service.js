const prisma = require('../config/prisma');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Cadastro de usuário
async function cadastrarUsuario(dados) {
    const { email, senha, tipo, associadoId } = dados;

    if (!email || !senha) {
        throw new Error('E-mail e senha são obrigatórios.');
    }

    if (senha.length < 8) {
        throw new Error('A senha deve ter pelo menos 8 caracteres.');
    }

    const usuarioExistente = await prisma.usuario.findUnique({
        where: { email }
    });

    if (usuarioExistente) {
        throw new Error('Este e-mail já está cadastrado.');
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    return prisma.usuario.create({
        data: {
            email,
            senhaHash,
            tipo: tipo === 'ADMIN' ? 'ADMIN' : 'ASSOCIADO',
            associadoId: associadoId || null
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

module.exports = {
    cadastrarUsuario,
    login
};