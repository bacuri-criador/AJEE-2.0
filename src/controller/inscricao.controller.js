const inscricaoService = require('../service/inscricao.service');

class InscricaoController {

    // POST - Criar inscrição
    async criar(req, res) {
        try {
            const inscricao = await inscricaoService.criar(req.body);

            return res.status(201).json({
                mensagem: 'Inscrição realizada com sucesso!',
                dados: inscricao
            });

        } catch (error) {
            return res.status(400).json({
                mensagem: error.message
            });
        }
    }

    // GET - Listar
    async listar(req, res) {
        try {
            const inscricoes = await inscricaoService.listar(req.query);

            return res.status(200).json(inscricoes);

        } catch (error) {
            return res.status(500).json({
                mensagem: 'Erro ao listar inscrições.',
                erro: error.message
            });
        }
    }

    // GET - Buscar por ID
    async buscarPorId(req, res) {
        try {
            const inscricao = await inscricaoService.buscarPorId(req.params.id);

            return res.status(200).json(inscricao);

        } catch (error) {
            const status =
                error.message === 'Inscrição não encontrada.'
                    ? 404
                    : 400;

            return res.status(status).json({
                mensagem: error.message
            });
        }
    }

    // PUT - Atualizar
    async atualizar(req, res) {
        try {
            const inscricao = await inscricaoService.atualizar(
                req.params.id,
                req.body
            );

            return res.status(200).json({
                mensagem: 'Inscrição atualizada com sucesso!',
                dados: inscricao
            });

        } catch (error) {
            const status =
                error.message === 'Inscrição não encontrada.'
                    ? 404
                    : 400;

            return res.status(status).json({
                mensagem: error.message
            });
        }
    }

    // DELETE - Cancelar inscrição
    async cancelar(req, res) {
        try {
            const inscricao = await inscricaoService.cancelar(
                req.params.id
            );

            return res.status(200).json({
                mensagem: 'Inscrição cancelada com sucesso!',
                dados: inscricao
            });

        } catch (error) {
            const status =
                error.message === 'Inscrição não encontrada.'
                    ? 404
                    : 400;

            return res.status(status).json({
                mensagem: error.message
            });
        }
    }
}

module.exports = new InscricaoController();