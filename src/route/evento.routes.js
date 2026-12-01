
const express = require('express');

const router = express.Router();

const eventoController = require('../controller/evento.controller');

const {
    autenticar,
    autorizarAdmin
} = require('../middleware/auth.middleware');

// Consultar eventos ativos (usuário autenticado)
router.get('/', autenticar, (req, res) =>
    eventoController.listar(req, res)
);

// Buscar evento por ID (usuário autenticado)
router.get('/:id', autenticar, (req, res) =>
    eventoController.buscarPorId(req, res)
);

// Criar evento (somente administrador)
router.post('/', autenticar, autorizarAdmin, (req, res) =>
    eventoController.criar(req, res)
);

// Atualizar evento (somente administrador)
router.put('/:id', autenticar, autorizarAdmin, (req, res) =>
    eventoController.atualizar(req, res)
);

// Desativar evento (somente administrador)
router.delete('/:id', autenticar, autorizarAdmin, (req, res) =>
    eventoController.desativar(req, res)
);

module.exports = router;
