
const prisma = require('../config/prisma');

function validarId(id) {
    const numero = Number(id);

    return Number.isInteger(numero) && numero > 0
        ? numero
        : null;
}

function corpoValido(body) {
    return body !== null &&
        typeof body === 'object' &&
        !Array.isArray(body);
}

function converterData(valor) {
    if (valor instanceof Date) {
        return Number.isNaN(valor.getTime()) ? null : valor;
    }

    if (typeof valor !== 'string' || !valor.trim()) {
        return null;
    }

    const data = new Date(valor);

    return Number.isNaN(data.getTime()) ? null : data;
}

function validarEvento(dados) {
    if (
        typeof dados.nome !== 'string' ||
        !dados.nome.trim()
    ) {
        return 'O nome do evento é obrigatório.';
    }

    const dataInicio = converterData(dados.dataInicio);
    const dataFim = converterData(dados.dataFim);

    if (!dataInicio || !dataFim) {
        return 'Informe datas de início e término válidas.';
    }

    if (dataFim < dataInicio) {
        return 'A data de término não pode ser anterior à data de início.';
    }

    if (
        dados.ativo !== undefined &&
        typeof dados.ativo !== 'boolean'
    ) {
        return 'O campo ativo deve ser verdadeiro ou falso.';
    }

    return null;
}

async function criar(req, res) {
    try {
        if (!corpoValido(req.body)) {
            return res.status(400).json({
                mensagem: 'Informe os dados do evento.'
            });
        }

        const erro = validarEvento(req.body);

        if (erro) {
            return res.status(400).json({
                mensagem: erro
            });
        }

        const evento = await prisma.evento.create({
            data: {
                nome: req.body.nome.trim(),
                dataInicio: converterData(req.body.dataInicio),
                dataFim: converterData(req.body.dataFim),
                ativo: req.body.ativo ?? true
            }
        });

        return res.status(201).json({
            mensagem: 'Evento criado com sucesso.',
            dados: evento
        });

    } catch (erro) {
        console.error('Erro ao criar evento:', erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao criar evento.'
        });
    }
}

async function listar(req, res) {
    try {
        const eventos = await prisma.evento.findMany({
            orderBy: {
                dataInicio: 'asc'
            }
        });

        return res.status(200).json(eventos);

    } catch (erro) {
        console.error('Erro ao listar eventos:', erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao listar eventos.'
        });
    }
}

async function buscarPorId(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: 'ID do evento inválido.'
            });
        }

        const evento = await prisma.evento.findUnique({
            where: { id }
        });

        if (!evento) {
            return res.status(404).json({
                mensagem: 'Evento não encontrado.'
            });
        }

        return res.status(200).json(evento);

    } catch (erro) {
        console.error('Erro ao buscar evento:', erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao buscar evento.'
        });
    }
}

async function atualizar(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: 'ID do evento inválido.'
            });
        }

        if (!corpoValido(req.body)) {
            return res.status(400).json({
                mensagem: 'Informe os dados para atualização.'
            });
        }

        const existente = await prisma.evento.findUnique({
            where: { id }
        });

        if (!existente) {
            return res.status(404).json({
                mensagem: 'Evento não encontrado.'
            });
        }

        const dados = {
            nome: req.body.nome ?? existente.nome,
            dataInicio: req.body.dataInicio ?? existente.dataInicio,
            dataFim: req.body.dataFim ?? existente.dataFim,
            ativo: req.body.ativo ?? existente.ativo
        };

        const erro = validarEvento(dados);

        if (erro) {
            return res.status(400).json({
                mensagem: erro
            });
        }

        const evento = await prisma.evento.update({
            where: { id },
            data: {
                nome: dados.nome.trim(),
                dataInicio: converterData(dados.dataInicio),
                dataFim: converterData(dados.dataFim),
                ativo: dados.ativo
            }
        });

        return res.status(200).json({
            mensagem: 'Evento atualizado com sucesso.',
            dados: evento
        });

    } catch (erro) {
        console.error('Erro ao atualizar evento:', erro);

        if (erro.code === 'P2025') {
            return res.status(404).json({
                mensagem: 'Evento não encontrado.'
            });
        }

        return res.status(500).json({
            mensagem: 'Erro interno ao atualizar evento.'
        });
    }
}

async function excluir(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: 'ID do evento inválido.'
            });
        }

        await prisma.evento.delete({
            where: { id }
        });

        return res.status(204).send();

    } catch (erro) {
        console.error('Erro ao excluir evento:', erro);

        if (erro.code === 'P2025') {
            return res.status(404).json({
                mensagem: 'Evento não encontrado.'
            });
        }

        if (erro.code === 'P2003' || erro.code === 'P2014') {
            return res.status(409).json({
                mensagem: 'Não é possível excluir um evento que possui inscrições vinculadas.'
            });
        }

        return res.status(500).json({
            mensagem: 'Erro interno ao excluir evento.'
        });
    }
}

module.exports = {
    criar,
    listar,
    buscarPorId,
    atualizar,
    excluir
};
