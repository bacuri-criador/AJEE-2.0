const express = require('express');
const router = express.Router();

const authController = require('../controller/auth.controller');

router.post('/login', authController.login);
router.post('/cadastrar', authController.cadastrar);
module.exports = router;