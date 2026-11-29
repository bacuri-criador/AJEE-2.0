const prisma = require('../config/prisma');

const STATUS_VALIDOS = [
    'ATIVO',
    'PENDENTE',
    'VENCIDO',
    'CANCELADO'
];

function validarCPF(cpf) {
    if (!cpf) {
        return false;
    }

    const cpfLimpo = cpf.replace(/\D/g, '');

    if (cpfLimpo.length !== 11) {
        return false;
    }

    // Rejeita CPFs com todos os dígitos iguais
    if (/^(\d)\1{10}$/.test(cpfLimpo)) {
        return false;
    }

    let soma = 0;

    for (let i = 0; i < 9; i++) {
        soma += Number(cpfLimpo[i]) * (10 - i);
    }

    let resto = soma % 11;
    let primeiroDigito = resto < 2 ? 0 : 11 - resto;

    if (primeiroDigito !== Number(cpfLimpo[9])) {
        return false;
    }

    soma = 0;

    for (let i = 0; i < 10; i++) {
        soma += Number(cpfLimpo[i]) * (11 - i);
    }

    resto = soma % 11;
    let segundoDigito = resto < 2 ? 0 : 11 - resto;

    return segundoDigito === Number(cpfLimpo[10]);
}

function normalizarCPF(cpf) {
    return cpf.replace(/\D/g, '');
}

function validarStatus(status) {
    return STATUS_VALIDOS.includes(status);
}

async function criarAssociado(dados) {
    const {
        nome,
        cpf,
        email,
        telefone,
        status = 'ATIVO',
        dataFiliacao
    } = dados;

    if (!nome || !nome.trim()) {
        throw new Error('Nome é obrigatório.');
    }

    if (!cpf) {
        throw new Error('CPF é obrigatório.');
    }

    if (!validarCPF(cpf)) {
        throw new Error('CPF inválido.');
    }

    if (!email || !email.trim()) {
        throw new Error('E-mail é obrigatório.');
    }

    if (!validarStatus(status)) {
        throw new Error(
            'Status inválido. Use ATIVO, PENDENTE, VENCIDO ou CANCELADO.'
        );
    }

    const cpfNormalizado = normalizarCPF(cpf);

    const pessoaExistente = await prisma.pessoa.findFirst({
        where: {
            OR: [
                { cpf: cpfNormalizado },
                { email: email.trim().toLowerCase() }
            ]
        }
    });

    if (pessoaExistente) {
        if (pessoaExistente.cpf === cpfNormalizado) {
            throw new Error('CPF já cadastrado.');
        }

        if (pessoaExistente.email === email.trim().toLowerCase()) {
            throw new Error('E-mail já cadastrado.');
        }
    }

    const associado = await prisma.associado.create({
        data: {
            status,
            ...(dataFiliacao
                ? { dataFiliacao: new Date(dataFiliacao) }
                : {}),
            pessoa: {
                create: {
                    nome: nome.trim(),
                    cpf: cpfNormalizado,
                    email: email.trim().toLowerCase(),
                    telefone: telefone ? telefone.trim() : null
                }
            }
        },
        include: {
            pessoa: true
        }
    });

    return associado;
}

async function listarAssociados(status) {
    if (status && !validarStatus(status)) {
        throw new Error(
            'Status inválido. Use ATIVO, PENDENTE, VENCIDO ou CANCELADO.'
        );
    }

    const associados = await prisma.associado.findMany({
        where: status ? { status } : undefined,
        include: {
            pessoa: true
        },
        orderBy: {
            id: 'asc'
        }
    });

    return associados;
}

async function buscarAssociadoPorId(id) {
    const associado = await prisma.associado.findUnique({
        where: {
            id: Number(id)
        },
        include: {
            pessoa: true
        }
    });

    if (!associado) {
        throw new Error('Associado não encontrado.');
    }

    return associado;
}

async function atualizarAssociado(id, dados) {
    const associadoExistente = await prisma.associado.findUnique({
        where: {
            id: Number(id)
        },
        include: {
            pessoa: true
        }
    });

    if (!associadoExistente) {
        throw new Error('Associado não encontrado.');
    }

    const {
        nome,
        cpf,
        email,
        telefone,
        status,
        dataFiliacao
    } = dados;

    if (status !== undefined && !validarStatus(status)) {
        throw new Error(
            'Status inválido. Use ATIVO, PENDENTE, VENCIDO ou CANCELADO.'
        );
    }

    let cpfNormalizado;

    if (cpf !== undefined) {
        if (!validarCPF(cpf)) {
            throw new Error('CPF inválido.');
        }

        cpfNormalizado = normalizarCPF(cpf);
    }

    const emailNormalizado =
        email !== undefined
            ? email.trim().toLowerCase()
            : undefined;

    if (cpfNormalizado || emailNormalizado) {
        const pessoaDuplicada = await prisma.pessoa.findFirst({
            where: {
                AND: [
                    {
                        id: {
                            not: associadoExistente.pessoaId
                        }
                    },
                    {
                        OR: [
                            cpfNormalizado
                                ? { cpf: cpfNormalizado }
                                : undefined,
                            emailNormalizado
                                ? { email: emailNormalizado }
                                : undefined
                        ].filter(Boolean)
                    }
                ]
            }
        });

        if (pessoaDuplicada) {
            if (
                cpfNormalizado &&
                pessoaDuplicada.cpf === cpfNormalizado
            ) {
                throw new Error('CPF já cadastrado.');
            }

            if (
                emailNormalizado &&
                pessoaDuplicada.email === emailNormalizado
            ) {
                throw new Error('E-mail já cadastrado.');
            }
        }
    }

    const associadoAtualizado = await prisma.associado.update({
        where: {
            id: Number(id)
        },
        data: {
            ...(status !== undefined ? { status } : {}),
            ...(dataFiliacao !== undefined
                ? { dataFiliacao: new Date(dataFiliacao) }
                : {}),
            pessoa: {
                update: {
                    ...(nome !== undefined
                        ? { nome: nome.trim() }
                        : {}),
                    ...(cpfNormalizado !== undefined
                        ? { cpf: cpfNormalizado }
                        : {}),
                    ...(emailNormalizado !== undefined
                        ? { email: emailNormalizado }
                        : {}),
                    ...(telefone !== undefined
                        ? {
                              telefone: telefone
                                  ? telefone.trim()
                                  : null
                          }
                        : {})
                }
            }
        },
        include: {
            pessoa: true
        }
    });

    return associadoAtualizado;
}

async function excluirAssociado(id) {
    const associado = await prisma.associado.findUnique({
        where: {
            id: Number(id)
        },
        include: {
            pessoa: true,
            inscricoes: true,
            usuario: true
        }
    });

    if (!associado) {
        throw new Error('Associado não encontrado.');
    }

    if (associado.inscricoes.length > 0) {
        throw new Error(
            'Não é possível excluir o associado porque existem inscrições vinculadas.'
        );
    }

    if (associado.usuario) {
        throw new Error(
            'Não é possível excluir o associado porque existe uma conta de acesso vinculada.'
        );
    }

    await prisma.associado.delete({
        where: {
            id: Number(id)
        }
    });

    await prisma.pessoa.delete({
        where: {
            id: associado.pessoaId
        }
    });

    return {
        mensagem: 'Associado excluído com sucesso.'
    };
}

module.exports = {
    criarAssociado,
    listarAssociados,
    buscarAssociadoPorId,
    atualizarAssociado,
    excluirAssociado
};