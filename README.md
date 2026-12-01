# AJEE 2.0 - API de Gestão de Associados e Eventos

API REST desenvolvida para a **Associação dos Jovens Empreendedores do Tocantins (AJEE)**, com o objetivo de apoiar a gestão de associados, eventos e inscrições.

O projeto faz parte de um projeto acadêmico desenvolvido no curso de **Tecnologia em Análise e Desenvolvimento de Sistemas (TADS) da Universidade Estadual do Tocantins (UNITINS)**.

---

## Sobre o projeto

O AJEE 2.0 tem como objetivo modernizar e centralizar processos de gestão da associação, reduzindo atividades manuais e facilitando o gerenciamento de associados, eventos e inscrições.

A aplicação possui uma API REST desenvolvida em Node.js e organizada em camadas de rotas, controllers, services, middleware e persistência de dados.

Atualmente, o sistema contempla:

- Autenticação de usuários;
- Controle de acesso por perfil;
- Cadastro e gerenciamento de associados;
- Gerenciamento de eventos;
- Gerenciamento de inscrições;
- Validação de dados;
- Recuperação e redefinição de senha;
- Persistência de dados utilizando Prisma ORM e SQLite.

---

## Tecnologias utilizadas

| Tecnologia | Utilização |
|---|---|
| **Node.js v24.22.2** | Ambiente de execução |
| **Express** | Construção da API REST |
| **Prisma ORM** | Acesso e gerenciamento do banco de dados |
| **SQLite** | Banco de dados utilizado no ambiente atual |
| **JWT** | Autenticação e autorização |
| **bcryptjs** | Hash e validação de senhas |
| **dotenv** | Gerenciamento de variáveis de ambiente |
| **CORS** | Configuração de acesso entre origens |
| **Nodemon** | Reinicialização automática durante o desenvolvimento |

---

# Funcionalidades

## Autenticação

O módulo de autenticação permite:

- Cadastro de usuários;
- Login;
- Geração de token JWT;
- Autenticação por token;
- Controle de acesso por perfil;
- Solicitação de recuperação de senha;
- Redefinição de senha.

Os usuários possuem perfis definidos pelo sistema, incluindo:

- `ADMIN`
- `ASSOCIADO`

O token JWT contém informações utilizadas para identificação e autorização do usuário autenticado.

---

## Associados

O módulo de associados possui operações administrativas para:

- Cadastro de associado;
- Listagem de associados;
- Consulta de associado por ID;
- Atualização de associado;
- Exclusão de associado.

Todas as operações do módulo exigem:

1. Usuário autenticado;
2. Perfil `ADMIN`.

---

## Eventos

O módulo de eventos permite:

- Listagem de eventos;
- Consulta de evento por ID;
- Cadastro de eventos;
- Atualização de eventos;
- Desativação de eventos.

### Permissões

As operações de consulta exigem autenticação.

As operações de criação, atualização e desativação exigem perfil `ADMIN`.

A exclusão de eventos é realizada por meio de **desativação**, preservando o registro no banco de dados.

---

## Inscrições

O módulo de inscrições está implementado e foi validado durante os testes da API.

Funcionalidades disponíveis:

- Criação de inscrição;
- Listagem de inscrições;
- Consulta de inscrição por ID;
- Atualização de inscrição;
- Cancelamento de inscrição;
- Validação da existência do associado;
- Validação da situação do associado;
- Validação da existência do evento;
- Validação da situação do evento;
- Prevenção de inscrições duplicadas;
- Validação de operações sobre inscrições canceladas;
- Filtros por associado, evento e status.

Os status utilizados no módulo são:

```text
PENDENTE
CONFIRMADA
CANCELADA
```

### Permissões

Atualmente, as operações de inscrições estão protegidas por autenticação e autorização administrativa.

---

# Autenticação e autorização

A API utiliza **JWT (JSON Web Token)** para autenticação.

Após realizar o login, o usuário recebe um token que deve ser enviado nas requisições protegidas por meio do cabeçalho:

```http
Authorization: Bearer SEU_TOKEN
```

O sistema diferencia autenticação de autorização:

```text
Sem token
    ↓
401 Unauthorized

Usuário autenticado sem permissão
    ↓
403 Forbidden

Usuário ADMIN autorizado
    ↓
Acesso permitido
```

---

# Estrutura do projeto

```text
AJEE-2.0/
│
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.js
│
├── scripts/
│   └── criar-admin.js
│
├── src/
│   ├── config/
│   ├── controller/
│   ├── middleware/
│   ├── route/
│   ├── service/
│   ├── app.js
│   └── server.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

### Organização das camadas

```text
Route
  ↓
Controller
  ↓
Service
  ↓
Prisma
  ↓
Banco de dados
```

### Responsabilidades

**Routes**

Definem os endpoints disponíveis e os middlewares de autenticação e autorização.

**Controllers**

Recebem as requisições HTTP, chamam os serviços e retornam as respostas.

**Services**

Concentram as regras de negócio da aplicação.

**Middleware**

Responsável principalmente por autenticação e autorização.

**Prisma**

Realiza a comunicação entre a aplicação e o banco de dados.

---

# Configuração do ambiente

## Pré-requisitos

Para executar o projeto localmente, é necessário possuir:

- Node.js;
- npm;
- Git.

---

## Instalação

Clone o repositório e entre na pasta do projeto:

```bash
git clone https://github.com/bacuri-criador/AJEE-2.0.git
cd AJEE-2.0
```

Instale as dependências:

```bash
npm install
```

---

# Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto.

Utilize o `.env.example` como referência:

```env
DATABASE_URL="file:./dev.db"

PORT=3000
NODE_ENV=development

JWT_SECRET="substitua-por-uma-chave-secreta-longa-e-aleatoria"

RESET_TOKEN_TTL_MINUTES=15

ADMIN_EMAIL="admin@ajee.com.br"
ADMIN_PASSWORD="AltereEstaSenha123!"
```

### Descrição das variáveis

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | URL de conexão com o banco de dados |
| `PORT` | Porta utilizada pela API |
| `NODE_ENV` | Ambiente de execução |
| `JWT_SECRET` | Chave utilizada para assinatura dos tokens JWT |
| `RESET_TOKEN_TTL_MINUTES` | Tempo de validade do token de recuperação de senha |
| `ADMIN_EMAIL` | E-mail utilizado pelo script de criação do administrador |
| `ADMIN_PASSWORD` | Senha utilizada pelo script de criação do administrador |

> **Importante:** o arquivo `.env` contém informações sensíveis e não deve ser versionado no Git.

---

# Banco de dados

O projeto utiliza Prisma ORM com SQLite no ambiente atual.

Depois de configurar o `.env`, gere o Prisma Client:

```bash
npx prisma generate
```

Valide o schema:

```bash
npx prisma validate
```

Para aplicar as migrations:

```bash
npx prisma migrate dev
```

Para executar o seed:

```bash
npx prisma db seed
```

---

# Criação do administrador

O projeto possui um script específico para criação de usuário administrador.

Configure no `.env`:

```env
ADMIN_EMAIL="admin@ajee.com.br"
ADMIN_PASSWORD="AltereEstaSenha123!"
```

Depois execute:

```bash
npm run admin:create
```

O script verifica se já existe um usuário com o e-mail informado antes de realizar o cadastro.

---

# Executando a aplicação

Para iniciar o servidor em ambiente de desenvolvimento:

```bash
npm run dev
```

O projeto utiliza Nodemon para reiniciar automaticamente a aplicação durante alterações nos arquivos.

Por padrão, a API utiliza a porta:

```text
3000
```

A API estará disponível em:

```text
http://localhost:3000
```

O endpoint raiz pode ser utilizado para verificar se a API está funcionando.

---

# Rotas da API

## Autenticação

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/auth/cadastrar` | Cadastro de usuário |
| `POST` | `/auth/login` | Login |
| `POST` | `/auth/forgot-password` | Solicitação de recuperação de senha |
| `POST` | `/auth/reset-password` | Redefinição de senha |

---

## Associados

Todas as rotas de associados exigem autenticação e perfil `ADMIN`.

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/associados` | Criar associado |
| `GET` | `/associados` | Listar associados |
| `GET` | `/associados/:id` | Buscar associado por ID |
| `PUT` | `/associados/:id` | Atualizar associado |
| `DELETE` | `/associados/:id` | Excluir associado |

---

## Eventos

| Método | Rota | Autorização | Descrição |
|---|---|---|---|
| `GET` | `/eventos` | Autenticado | Listar eventos |
| `GET` | `/eventos/:id` | Autenticado | Buscar evento |
| `POST` | `/eventos` | ADMIN | Criar evento |
| `PUT` | `/eventos/:id` | ADMIN | Atualizar evento |
| `DELETE` | `/eventos/:id` | ADMIN | Desativar evento |

---

## Inscrições

Atualmente, as rotas de inscrições exigem autenticação e perfil `ADMIN`.

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/inscricoes` | Criar inscrição |
| `GET` | `/inscricoes` | Listar inscrições |
| `GET` | `/inscricoes/:id` | Buscar inscrição |
| `PUT` | `/inscricoes/:id` | Atualizar inscrição |
| `DELETE` | `/inscricoes/:id` | Cancelar inscrição |

---

# Exemplos de autenticação

## Login

```http
POST /auth/login
Content-Type: application/json
```

Exemplo:

```json
{
  "email": "admin@ajee.com.br",
  "senha": "Admin@123456"
}
```

Resposta esperada:

```json
{
  "mensagem": "Login realizado com sucesso.",
  "token": "SEU_TOKEN_JWT",
  "usuario": {
    "id": 1,
    "email": "admin@ajee.com.br",
    "tipo": "ADMIN",
    "associadoId": null
  }
}
```

---

## Utilização do token

Nas rotas protegidas:

```http
Authorization: Bearer SEU_TOKEN_JWT
```

---

# Testes e validação

A validação das funcionalidades implementadas foi realizada utilizando o **Thunder Client**.

Foram testados cenários relacionados a:

- Cadastro de usuários;
- Cadastro duplicado;
- Login;
- Login com credenciais inválidas;
- Autenticação por JWT;
- Controle de acesso;
- Respostas `401 Unauthorized`;
- Respostas `403 Forbidden`;
- CRUD de associados;
- CRUD de eventos;
- CRUD de inscrições;
- Validação de dados;
- Prevenção de inscrições duplicadas;
- Atualização de inscrições;
- Cancelamento de inscrições;
- Filtros de inscrições;
- Validação de operações sobre registros cancelados.

Também foram validados:

```bash
npx prisma validate
```

e:

```bash
npx prisma generate
```

O servidor foi executado com sucesso utilizando:

```bash
npm run dev
```

e a API foi validada localmente na porta `3000`.

> **Observação:** atualmente o projeto não possui uma suíte de testes automatizados configurada no comando `npm test`. Os testes mencionados nesta seção correspondem às validações manuais realizadas durante o desenvolvimento utilizando o Thunder Client.

---

# Scripts disponíveis

Os scripts atualmente definidos no `package.json` são:

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia a API em modo de desenvolvimento com Nodemon |
| `npm run seed` | Executa o seed do banco de dados |
| `npm run admin:create` | Cria o usuário administrador |
| `npm test` | Ainda não possui suíte automatizada configurada |

---

# Estado atual do projeto

### Implementado

- [x] Estrutura inicial da API REST
- [x] Configuração do Express
- [x] Prisma ORM
- [x] Banco SQLite
- [x] Autenticação JWT
- [x] Hash de senhas
- [x] Cadastro de usuários
- [x] Login
- [x] Recuperação de senha
- [x] Redefinição de senha
- [x] Controle de acesso por perfil
- [x] CRUD de associados
- [x] CRUD de eventos
- [x] Módulo de inscrições
- [x] Validações de regras de negócio
- [x] Proteção de rotas administrativas
- [x] Validação do Prisma Schema
- [x] Geração do Prisma Client
- [x] Testes manuais da API

---

# Próximas etapas

O projeto continuará evoluindo conforme o planejamento do AJEE 2.0 e a priorização das funcionalidades previstas para os próximos ciclos de desenvolvimento.

Entre as funcionalidades previstas no planejamento estão:

- Evolução do fluxo de filiação;
- Área do associado;
- Recursos relacionados à participação em eventos;
- Check-in por QR Code;
- Emissão de certificados;
- Evolução do gerenciamento de associados;
- Outras funcionalidades previstas no backlog do projeto.

Funcionalidades adicionais poderão ser desenvolvidas posteriormente conforme prioridade, disponibilidade de tempo e aprovação da equipe responsável pelo projeto.

---

# Equipe

**AJEE 2.0**

Projeto acadêmico desenvolvido no curso de:

**Tecnologia em Análise e Desenvolvimento de Sistemas - TADS**

**Universidade Estadual do Tocantins - UNITINS**

### Desenvolvedores

- Danilo Silva - Eventos
- João Vitor Oliveira Silva - Associados
- Rízia Assunção Araujo - Inscrições

---

## Repositório

O código-fonte do projeto está disponível no GitHub:

`bacuri-criador/AJEE-2.0`
