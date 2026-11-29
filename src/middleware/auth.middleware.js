
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');

async function autenticar(req, res, next) {
    try {
        const cabecalho = req.headers.authorization;

        if (!cabecalho || !cabecalho.startsWith('Bearer ')) {
            return res.status(401).json({
                mensagem: 'Token de acesso não informado.'
            });
        }

        const token = cabecalho.split(' ')[1];

        if (!process.env.JWT_SECRET) {
            console.error('JWT_SECRET não configurado.');

            return res.status(500).json({
                mensagem: 'Configuração de autenticação indisponível.'
            });
        }

        const payload = jwt.verify(token, process.env.JWT_SECRET);
        const usuarioId = Number(payload.sub);

        if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
            return res.status(401).json({
                mensagem: 'Token inválido.'
            });
        }

        const usuario = await prisma.usuario.findUnique({
            where: {
                id: usuarioId
            },
            select: {
                id: true,
                email: true,
                tipo: true,
                associadoId: true
            }
        });

        if (!usuario) {
            return res.status(401).json({
                mensagem: 'Usuário não encontrado.'
            });
        }

        req.usuario = usuario;

        return next();

    } catch (erro) {
        if (erro.name === 'JsonWebTokenError' ||
            erro.name === 'TokenExpiredError' ||
            erro.name === 'NotBeforeError') {
            return res.status(401).json({
                mensagem: 'Token inválido ou expirado.'
            });
        }

        console.error('Erro na autenticação:', erro);

        return res.status(500).json({
            mensagem: 'Erro interno na autenticação.'
        });
    }
}

function autorizarTipos(...tiposPermitidos) {
    return (req, res, next) => {
        if (!req.usuario ||
            !tiposPermitidos.includes(req.usuario.tipo)) {
            return res.status(403).json({
                mensagem: 'Você não tem permissão para acessar este recurso.'
            });
        }

        return next();
    };
}

module.exports = {
    autenticar,
    autorizarTipos
};
