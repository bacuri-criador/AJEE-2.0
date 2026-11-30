
const jwt = require('jsonwebtoken');

function autenticar(req, res, next) {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
        return res.status(401).json({
            mensagem: 'Token de acesso não informado.'
        });
    }

    const token = authorization.split(' ')[1];

    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (erro) {
        return res.status(401).json({
            mensagem: 'Token inválido ou expirado.'
        });
    }
}

function autorizarAdmin(req, res, next) {
    if (req.usuario?.tipo !== 'ADMIN') {
        return res.status(403).json({
            mensagem: 'Acesso permitido apenas para administradores.'
        });
    }

    next();
}

module.exports = { autenticar, autorizarAdmin };
