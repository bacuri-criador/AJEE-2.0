# AJEE 2.0 — API de Gestão de Associados e Eventos

Projeto desenvolvido para a Associação dos Jovens Empreendedores do Tocantins (AJEE), com o objetivo de aprimorar os processos de gestão de associados, eventos e inscrições.

A aplicação faz parte do projeto acadêmico desenvolvido no curso de Tecnologia em Análise e Desenvolvimento de Sistemas da Universidade Estadual do Tocantins (UNITINS).

## Sobre o projeto

O AJEE 2.0 busca modernizar os processos administrativos da associação, reduzindo atividades manuais, erros de cadastro e dificuldades no gerenciamento de eventos e participantes.

O projeto contempla funcionalidades para autenticação, gerenciamento de associados, gerenciamento de eventos e controle de inscrições.

## Tecnologias utilizadas

- **Node.js v24.22.2** — ambiente de execução.
- **Express** — framework para construção da API REST.
- **Prisma ORM** — comunicação com o banco de dados.
- **SQLite** — banco de dados utilizado no ambiente de desenvolvimento.
- **JWT** — autenticação e controle de acesso.

## Funcionalidades implementadas

### Autenticação
- Cadastro de usuários.
- Login.
- Geração de token JWT.
- Autenticação de usuários.
- Controle de acesso administrativo.

### Associados
- Consulta de associados.
- Proteção de rotas por autenticação.

### Eventos
- Cadastro de eventos.
- Listagem de eventos ativos.
- Consulta de evento por identificador.
- Atualização de eventos.
- Desativação de eventos.
- Controle de acesso administrativo para operações de escrita.

### Inscrições
**Módulo implementado e testado.**

- Realização de inscrições em eventos.
- Validação da existência e situação do associado.
- Validação da existência e situação do evento.
- Prevenção de inscrições duplicadas.
- Listagem de inscrições.
- Consulta de inscrição por identificador.
- Atualização do status da inscrição.
- Cancelamento de inscrições.
- Filtros por associado, evento e status.
- Validação de operações em inscrições canceladas.

Os status de inscrição utilizados são:
- `PENDENTE`
- `CONFIRMADA`
- `CANCELADA`

## Estrutura do projeto

```text
AJEE-2.0/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── config/
│   ├── controller/
│   ├── middleware/
│   ├── route/
│   ├── service/
│   ├── app.js
│   └── server.js
├── .env
├── .gitignore
├── package.json
└── README.md
```

## Como executar o projeto

### 1. Clonar o repositório

```bash
git clone https://github.com/bacuri-criador/AJEE-2.0.git
```

### 2. Entrar na pasta

```bash
cd AJEE-2.0
```

### 3. Instalar as dependências

```bash
npm install
```

### 4. Configurar as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="sua_chave_secreta"
```

Utilize uma chave secreta própria e mantenha o arquivo `.env` fora do Git.

### 5. Preparar o banco de dados

```bash
npx prisma generate
npx prisma migrate dev
npx prisma db seed
```

### 6. Iniciar a aplicação

```bash
npm run dev
```

A API estará disponível em:

```text
http://localhost:3000
```

## Rotas principais da API

| Método | Rota | Funcionalidade |
|---|---|---|
| POST | `/auth/cadastrar` | Cadastro de usuário |
| POST | `/auth/login` | Autenticação |
| GET | `/associados` | Listagem de associados |
| GET | `/eventos` | Listagem de eventos ativos |
| GET | `/eventos/:id` | Consulta de evento |
| POST | `/eventos` | Cadastro de evento |
| PUT | `/eventos/:id` | Atualização de evento |
| DELETE | `/eventos/:id` | Desativação de evento |
| POST | `/inscricoes` | Realização de inscrição |
| GET | `/inscricoes` | Listagem de inscrições |
| GET | `/inscricoes/:id` | Consulta de inscrição |
| PUT | `/inscricoes/:id` | Atualização de inscrição |
| DELETE | `/inscricoes/:id` | Cancelamento de inscrição |

**Observação:** as operações administrativas de eventos exigem autenticação e autorização de administrador.

## Testes

Os testes das funcionalidades implementadas foram realizados utilizando o Thunder Client.

Foram verificados:
- Respostas HTTP.
- Cadastro e consulta de registros.
- Validações de dados.
- Tratamento de erros.
- Controle de acesso.
- Atualização e cancelamento.
- Filtros de inscrições.
- Tratamento de operações duplicadas.

O módulo de inscrições apresentou resultados dentro do esperado nos cenários testados.

## Próximas etapas

O projeto continuará evoluindo conforme o planejamento do AJEE 2.0, incluindo outras funcionalidades previstas no escopo, como:
- Melhorias na gestão de associados.
- Controle de participantes.
- Check-in por QR Code.
- Emissão automática de certificados.
- Outras funcionalidades previstas no Product Backlog.

## Equipe de desenvolvimento

- Danilo Silva
- João Vitor Oliveira Silva
- Rízia Assunção Araujo

**Instituição:** Universidade Estadual do Tocantins (UNITINS)  
**Curso:** Tecnologia em Análise e Desenvolvimento de Sistemas  
**Projeto:** AJEE 2.0 — Gestão de Associados e Eventos