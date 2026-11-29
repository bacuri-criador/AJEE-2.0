const express = require('express');
const router = express.Router();

const associadoController = require('../controller/associado.controller');
const { autenticar, autorizarAdmin } = require('../middleware/auth.middleware');

router.use(autenticar, autorizarAdmin);

// Criar associado
router.post('/', (req, res) =>
    associadoController.criar(req, res)
);

// Listar associados
router.get('/', (req, res) =>
    associadoController.listar(req, res)
);

// Buscar associado por ID
router.get('/:id', (req, res) =>
    associadoController.buscarPorId(req, res)
);

// Atualizar associado
router.put('/:id', (req, res) =>
    associadoController.atualizar(req, res)
);

// Excluir associado
router.delete('/:id', (req, res) =>
    associadoController.excluir(req, res)
);

module.exports = router;