
const express = require('express');
const router = express.Router();

const eventoController = require('../controller/evento.controller');

const {
    autenticar,
    autorizarTipos
} = require('../middleware/auth.middleware');

// Todas as rotas de eventos exigem autenticação.
router.use(autenticar);

// Consultar eventos.
router.get('/', eventoController.listar);
router.get('/:id', eventoController.buscarPorId);

// Somente administradores podem gerenciar eventos.
router.post(
    '/',
    autorizarTipos('ADMINISTRADOR'),
    eventoController.criar
);

router.put(
    '/:id',
    autorizarTipos('ADMINISTRADOR'),
    eventoController.atualizar
);

router.delete(
    '/:id',
    autorizarTipos('ADMINISTRADOR'),
    eventoController.excluir
);

module.exports = router;
