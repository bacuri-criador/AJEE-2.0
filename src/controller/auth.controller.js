const authService = require('../service/auth.service');

async function cadastrar(req, res) {
    try {
        const usuario = await authService.cadastrarUsuario(req.body);

        return res.status(201).json({
            mensagem: 'Usuário cadastrado com sucesso.',
            usuario
        });
    } catch (erro) {
        return res.status(400).json({
            mensagem: erro.message
        });
    }
}

async function login(req, res) {
    try {
        const resultado = await authService.login(req.body);

        return res.status(200).json(resultado);
    } catch (erro) {
        return res.status(401).json({
            mensagem: erro.message
        });
    }
}

async function solicitarRecuperacao(req, res) {
    try {
        const resultado =
            await authService.solicitarRecuperacaoSenha(
                req.body.email
            );

        return res.status(200).json(resultado);
    } catch (erro) {
        return res.status(400).json({
            mensagem: erro.message
        });
    }
}

async function redefinirSenha(req, res) {
    try {
        const { token, novaSenha } = req.body;

        const resultado =
            await authService.redefinirSenha(
                token,
                novaSenha
            );

        return res.status(200).json(resultado);
    } catch (erro) {
        return res.status(400).json({
            mensagem: erro.message
        });
    }
}

module.exports = {
    cadastrar,
    login,
    solicitarRecuperacao,
    redefinirSenha
};