
const prisma = require('../config/prisma');

class EventoController {

    // Validar ID recebido pela URL
    validarId(id) {
        const idNumerico = Number(id);

        if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
            throw new Error('ID do evento inválido.');
        }

        return idNumerico;
    }

    // Validar dados do evento
    validarDados(dados, atualizacao = false) {
        const { nome, dataInicio, dataFim } = dados;

        if (!atualizacao || nome !== undefined) {
            if (typeof nome !== 'string' || !nome.trim()) {
                throw new Error('Nome do evento é obrigatório.');
            }
        }

        if (!atualizacao || dataInicio !== undefined) {
            if (!dataInicio || isNaN(Date.parse(dataInicio))) {
                throw new Error('Data de início inválida.');
            }
        }

        if (!atualizacao || dataFim !== undefined) {
            if (!dataFim || isNaN(Date.parse(dataFim))) {
                throw new Error('Data de fim inválida.');
            }
        }

        if (dataInicio !== undefined && dataFim !== undefined) {
            if (new Date(dataFim) < new Date(dataInicio)) {
                throw new Error(
                    'A data de fim não pode ser anterior à data de início.'
                );
            }
        }

        return true;
    }

    // POST - Criar evento
    async criar(req, res) {
        try {
            const { nome, dataInicio, dataFim } = req.body;

            this.validarDados(req.body);

            const evento = await prisma.evento.create({
                data: {
                    nome: nome.trim(),
                    dataInicio: new Date(dataInicio),
                    dataFim: new Date(dataFim),
                    ativo: true
                }
            });

            return res.status(201).json({
                mensagem: 'Evento criado com sucesso!',
                dados: evento
            });

        } catch (error) {
            return res.status(400).json({
                mensagem: error.message
            });
        }
    }

    // GET - Listar eventos ativos
    async listar(req, res) {
        try {
            const eventos = await prisma.evento.findMany({
                where: {
                    ativo: true
                },
                orderBy: {
                    dataInicio: 'asc'
                }
            });

            return res.status(200).json(eventos);

        } catch (error) {
            return res.status(500).json({
                mensagem: 'Erro ao listar eventos.',
                erro: error.message
            });
        }
    }

    // GET - Buscar evento por ID
    async buscarPorId(req, res) {
        try {
            const id = this.validarId(req.params.id);

            const evento = await prisma.evento.findFirst({
                where: {
                    id,
                    ativo: true
                }
            });

            if (!evento) {
                return res.status(404).json({
                    mensagem: 'Evento não encontrado ou inativo.'
                });
            }

            return res.status(200).json(evento);

        } catch (error) {
            return res.status(400).json({
                mensagem: error.message
            });
        }
    }

    // PUT - Atualizar evento
    async atualizar(req, res) {
        try {
            const id = this.validarId(req.params.id);

            const { nome, dataInicio, dataFim } = req.body;

            this.validarDados(req.body, true);

            const eventoExistente = await prisma.evento.findUnique({
                where: { id }
            });

            if (!eventoExistente) {
                return res.status(404).json({
                    mensagem: 'Evento não encontrado.'
                });
            }

            const inicioFinal =
                dataInicio !== undefined
                    ? new Date(dataInicio)
                    : eventoExistente.dataInicio;

            const fimFinal =
                dataFim !== undefined
                    ? new Date(dataFim)
                    : eventoExistente.dataFim;

            if (fimFinal < inicioFinal) {
                return res.status(400).json({
                    mensagem: 'A data de fim não pode ser anterior à data de início.'
                });
            }

            const evento = await prisma.evento.update({
                where: { id },
                data: {
                    ...(nome !== undefined ? { nome: nome.trim() } : {}),
                    ...(dataInicio !== undefined
                        ? { dataInicio: new Date(dataInicio) }
                        : {}),
                    ...(dataFim !== undefined
                        ? { dataFim: new Date(dataFim) }
                        : {})
                }
            });

            return res.status(200).json({
                mensagem: 'Evento atualizado com sucesso!',
                dados: evento
            });

        } catch (error) {
            return res.status(400).json({
                mensagem: error.message
            });
        }
    }

    // DELETE - Desativar evento
    async desativar(req, res) {
        try {
            const id = this.validarId(req.params.id);

            const evento = await prisma.evento.findUnique({
                where: { id }
            });

            if (!evento) {
                return res.status(404).json({
                    mensagem: 'Evento não encontrado.'
                });
            }

            if (!evento.ativo) {
                return res.status(400).json({
                    mensagem: 'Este evento já está desativado.'
                });
            }

            const eventoDesativado = await prisma.evento.update({
                where: { id },
                data: {
                    ativo: false
                }
            });

            return res.status(200).json({
                mensagem: 'Evento desativado com sucesso!',
                dados: eventoDesativado
            });

        } catch (error) {
            return res.status(400).json({
                mensagem: error.message
            });
        }
    }
}

module.exports = new EventoController();
