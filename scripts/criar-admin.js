require('dotenv').config();

const prisma = require('../src/config/prisma');
const bcrypt = require('bcryptjs');

async function criarAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const senha = process.env.ADMIN_PASSWORD;

  if (!email || !senha) {
    throw new Error('Informe ADMIN_EMAIL e ADMIN_PASSWORD no .env.');
  }

  if (senha.length < 8) {
    throw new Error('A senha precisa ter pelo menos 8 caracteres.');
  }

  const existente = await prisma.usuario.findUnique({
    where: { email }
  });

  if (existente) {
    throw new Error('Já existe um usuário com esse e-mail.');
  }

  const senhaHash = await bcrypt.hash(senha, 10);

  const usuario = await prisma.usuario.create({
    data: {
      email,
      senhaHash,
      tipo: 'ADMIN'
    },
    select: {
      id: true,
      email: true,
      tipo: true
    }
  });

  console.log('Administrador criado:', usuario);
}

criarAdmin()
  .catch((erro) => {
    console.error('Erro:', erro.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });