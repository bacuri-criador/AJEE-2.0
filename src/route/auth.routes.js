const express = require('express');
const router = express.Router();

const authController = require('../controller/auth.controller');

router.post('/cadastrar', authController.cadastrar);
router.post('/login', authController.login);

router.post(
    '/forgot-password',
    authController.solicitarRecuperacao
);

router.post(
    '/reset-password',
    authController.redefinirSenha
);

module.exports = router;