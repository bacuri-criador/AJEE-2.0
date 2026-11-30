
const express = require('express');
const cors = require('cors');

const app = express();

const inscricaoRoutes = require('./route/inscricao.routes');
const associadoRoutes = require('./route/associado.routes');
const authRoutes = require('./route/auth.routes');
const eventoRoutes = require('./route/evento.routes');

app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);

// Rota inicial
app.get('/', (req, res) => {
    return res.status(200).json({
        mensagem: 'API AJEE 2.0 funcionando!',
        versao: '1.0.0'
    });
});

// Rotas de associados
app.use('/associados', associadoRoutes);

// Rotas de inscrições
app.use('/inscricoes', inscricaoRoutes);

// Rotas de eventos
app.use('/eventos', eventoRoutes);

module.exports = app;

// Rotas de autenticação
app.use('/auth', authRoutes);
