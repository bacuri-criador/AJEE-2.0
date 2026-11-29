const associadoService = require('../service/associado.service');

class AssociadoController {

    // POST - Criar associado
    async criar(req, res) {
        try {
            const associado = await associadoService.criarAssociado(req.body);

            return res.status(201).json({
                mensagem: 'Associado criado com sucesso!',
                dados: associado
            });

        } catch (error) {
            const status = this.obterStatusErro(error);

            return res.status(status).json({
                mensagem: error.message
            });
        }
    }

    // GET - Listar associados
    async listar(req, res) {
        try {
            const associados = await associadoService.listarAssociados(
                req.query.status
            );

            return res.status(200).json(associados);

        } catch (error) {
            const status = this.obterStatusErro(error);

            return res.status(status).json({
                mensagem: error.message
            });
        }
    }

    // GET - Buscar associado por ID
    async buscarPorId(req, res) {
        try {
            const associado = await associadoService.buscarAssociadoPorId(
                req.params.id
            );

            return res.status(200).json(associado);

        } catch (error) {
            const status = this.obterStatusErro(error);

            return res.status(status).json({
                mensagem: error.message
            });
        }
    }

    // PUT - Atualizar associado
    async atualizar(req, res) {
        try {
            const associado = await associadoService.atualizarAssociado(
                req.params.id,
                req.body
            );

            return res.status(200).json({
                mensagem: 'Associado atualizado com sucesso!',
                dados: associado
            });

        } catch (error) {
            const status = this.obterStatusErro(error);

            return res.status(status).json({
                mensagem: error.message
            });
        }
    }

    // DELETE - Excluir associado
    async excluir(req, res) {
        try {
            const resultado = await associadoService.excluirAssociado(
                req.params.id
            );

            return res.status(200).json(resultado);

        } catch (error) {
            const status = this.obterStatusErro(error);

            return res.status(status).json({
                mensagem: error.message
            });
        }
    }

    obterStatusErro(error) {
        const mensagensNotFound = [
            'Associado não encontrado.'
        ];

        if (mensagensNotFound.includes(error.message)) {
            return 404;
        }

        return 400;
    }
}

module.exports = new AssociadoController();