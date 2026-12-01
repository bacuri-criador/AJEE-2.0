const express = require('express');

const router = express.Router();

const inscricaoController = require('../controller/inscricao.controller');

const {
    autenticar,
    autorizarAdmin
} = require('../middleware/auth.middleware');

// Todas as operações exigem autenticação.
router.use(autenticar);

// Criar inscrição
// ADMIN e ASSOCIADO podem realizar inscrição.
router.post('/', (req, res) =>
    inscricaoController.criar(req, res)
);

// Operações administrativas
router.get('/', autorizarAdmin, (req, res) =>
    inscricaoController.listar(req, res)
);

router.get('/:id', autorizarAdmin, (req, res) =>
    inscricaoController.buscarPorId(req, res)
);

router.put('/:id', autorizarAdmin, (req, res) =>
    inscricaoController.atualizar(req, res)
);

router.delete('/:id', autorizarAdmin, (req, res) =>
    inscricaoController.cancelar(req, res)
);

module.exports = router;