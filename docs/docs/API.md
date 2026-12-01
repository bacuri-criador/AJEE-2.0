# Documentação da API - AJEE 2.0

## 1. Visão geral

A API AJEE 2.0 é uma API REST desenvolvida em Node.js com Express, responsável pelo gerenciamento de usuários, associados, eventos e inscrições da Associação dos Jovens Empreendedores do Tocantins.

### Tecnologias principais

- Node.js
- Express
- Prisma ORM
- SQLite
- JWT
- bcryptjs
- dotenv

### URL local

```text
http://localhost:3000
```

---

# 2. Autenticação

A API utiliza JWT para autenticação.

As rotas protegidas devem receber o token no cabeçalho:

```http
Authorization: Bearer SEU_TOKEN
```

## 2.1 Login

### Endpoint

```http
POST /auth/login
```

### Corpo da requisição

```json
{
  "email": "admin@ajee.com.br",
  "senha": "Admin@123456"
}
```

### Resposta de sucesso

```http
200 OK
```

Exemplo:

```json
{
  "mensagem": "Login realizado com sucesso.",
  "token": "SEU_TOKEN_JWT",
  "usuario": {
    "id": 5,
    "email": "admin@ajee.com.br",
    "tipo": "ADMIN",
    "associadoId": null
  }
}
```

### Possíveis erros

```http
401 Unauthorized
```

Exemplo:

```json
{
  "mensagem": "E-mail ou senha incorretos."
}
```

---

# 3. Cadastro de usuário

## Endpoint

```http
POST /auth/cadastrar
```

### Corpo básico

```json
{
  "email": "usuario@ajee.com.br",
  "senha": "SenhaTeste123"
}
```

### Cadastro vinculado a associado

```json
{
  "email": "associado@ajee.com.br",
  "senha": "SenhaTeste123",
  "associadoId": 1
}
```

Quando `associadoId` é informado, o sistema verifica se o associado existe e se o e-mail utilizado no cadastro corresponde ao e-mail cadastrado para o associado.

### Resposta

```http
201 Created
```

Exemplo:

```json
{
  "mensagem": "Usuário cadastrado com sucesso.",
  "usuario": {
    "id": 3,
    "email": "associado@ajee.com.br",
    "tipo": "ASSOCIADO",
    "associadoId": 1
  }
}
```

### Validações

O sistema verifica:

- E-mail obrigatório;
- Formato do e-mail;
- Senha com pelo menos 8 caracteres;
- E-mail não cadastrado anteriormente;
- ID do associado válido;
- Existência do associado;
- Correspondência entre e-mail do usuário e e-mail do associado.

---

# 4. Recuperação de senha

## 4.1 Solicitar recuperação

### Endpoint

```http
POST /auth/forgot-password
```

### Corpo

```json
{
  "email": "usuario@ajee.com.br"
}
```

### Resposta

```http
200 OK
```

Em ambiente de desenvolvimento, o sistema disponibiliza o token para facilitar os testes acadêmicos.

Exemplo:

```json
{
  "mensagem": "Solicitação de recuperação realizada.",
  "validadeMinutos": 15,
  "tokenRecuperacao": "TOKEN_GERADO"
}
```

O token possui validade configurada pela variável:

```env
RESET_TOKEN_TTL_MINUTES=15
```

Em produção, o projeto prevê o envio do token por e-mail.

---

# 5. Redefinição de senha

## Endpoint

```http
POST /auth/reset-password
```

### Corpo

```json
{
  "token": "TOKEN_GERADO",
  "novaSenha": "NovaSenha123"
}
```

### Resposta

```http
200 OK
```

```json
{
  "mensagem": "Senha redefinida com sucesso."
}
```

O token:

- Possui prazo de validade;
- É armazenado no banco somente em formato de hash;
- Não pode ser reutilizado após a redefinição.

---

# 6. Middleware de autenticação

As rotas protegidas utilizam o middleware de autenticação.

### Token ausente

```http
401 Unauthorized
```

```json
{
  "mensagem": "Token de acesso não informado."
}
```

### Token inválido ou expirado

```http
401 Unauthorized
```

```json
{
  "mensagem": "Token inválido ou expirado."
}
```

---

# 7. Autorização administrativa

Algumas rotas exigem que o usuário autenticado possua o perfil:

```text
ADMIN
```

Quando um usuário autenticado não possui autorização administrativa:

```http
403 Forbidden
```

Resposta:

```json
{
  "mensagem": "Acesso permitido apenas para administradores."
}
```

---

# 8. Associados

Todas as rotas de associados exigem:

```text
Autenticação + perfil ADMIN
```

---

## 8.1 Criar associado

### Endpoint

```http
POST /associados
```

### Corpo

```json
{
  "nome": "João da Silva",
  "cpf": "52998224725",
  "email": "joao@example.com",
  "telefone": "63999999999",
  "status": "ATIVO"
}
```

Também pode ser informado:

```json
{
  "nome": "João da Silva",
  "cpf": "52998224725",
  "email": "joao@example.com",
  "telefone": "63999999999",
  "status": "ATIVO",
  "dataFiliacao": "2026-11-30"
}
```

### Status permitidos

```text
ATIVO
PENDENTE
VENCIDO
CANCELADO
```

### Resposta

```http
201 Created
```

---

## 8.2 Listar associados

### Endpoint

```http
GET /associados
```

### Filtro por status

```http
GET /associados?status=ATIVO
```

Status aceitos:

```text
ATIVO
PENDENTE
VENCIDO
CANCELADO
```

### Resposta

```http
200 OK
```

---

## 8.3 Buscar associado

### Endpoint

```http
GET /associados/:id
```

Exemplo:

```http
GET /associados/1
```

### Resposta

```http
200 OK
```

Caso o associado não exista:

```http
404 Not Found
```

---

## 8.4 Atualizar associado

### Endpoint

```http
PUT /associados/:id
```

Exemplo:

```json
{
  "nome": "João da Silva Atualizado",
  "telefone": "63988888888",
  "status": "ATIVO"
}
```

### Resposta

```http
200 OK
```

---

## 8.5 Excluir associado

### Endpoint

```http
DELETE /associados/:id
```

O sistema impede a exclusão quando existem:

- Inscrições vinculadas;
- Conta de acesso vinculada.

### Resposta

```http
200 OK
```

---

# 9. Eventos

As rotas de eventos exigem autenticação.

As operações de criação, atualização e desativação exigem perfil `ADMIN`.

---

## 9.1 Listar eventos

### Endpoint

```http
GET /eventos
```

### Autorização

```text
Usuário autenticado
```

A API retorna somente eventos com:

```text
ativo = true
```

### Resposta

```http
200 OK
```

---

## 9.2 Buscar evento

### Endpoint

```http
GET /eventos/:id
```

Exemplo:

```http
GET /eventos/1
```

Eventos desativados não são retornados.

### Resposta quando encontrado

```http
200 OK
```

### Evento inexistente ou inativo

```http
404 Not Found
```

---

## 9.3 Criar evento

### Endpoint

```http
POST /eventos
```

### Autorização

```text
ADMIN
```

### Corpo

```json
{
  "nome": "Encontro de Jovens Empreendedores",
  "dataInicio": "2026-12-10T08:00:00.000Z",
  "dataFim": "2026-12-10T18:00:00.000Z"
}
```

O sistema valida:

- Nome obrigatório;
- Data de início válida;
- Data de fim válida;
- Data de fim não pode ser anterior à data de início.

### Resposta

```http
201 Created
```

---

## 9.4 Atualizar evento

### Endpoint

```http
PUT /eventos/:id
```

### Autorização

```text
ADMIN
```

### Corpo

É possível atualizar os campos:

```json
{
  "nome": "Novo nome do evento",
  "dataInicio": "2026-12-11T08:00:00.000Z",
  "dataFim": "2026-12-11T18:00:00.000Z"
}
```

### Resposta

```http
200 OK
```

---

## 9.5 Desativar evento

### Endpoint

```http
DELETE /eventos/:id
```

### Autorização

```text
ADMIN
```

A operação não remove fisicamente o evento.

Ela altera:

```text
ativo = false
```

### Resposta

```http
200 OK
```

Se o evento já estiver desativado:

```http
400 Bad Request
```

---

# 10. Inscrições

Atualmente, todas as operações de inscrições exigem:

```text
Autenticação + perfil ADMIN
```

---

## 10.1 Criar inscrição

### Endpoint

```http
POST /inscricoes
```

### Corpo

```json
{
  "associadoId": 1,
  "eventoId": 1
}
```

### Regras

O sistema verifica:

1. Associado informado;
2. Evento informado;
3. Associado existente;
4. Associado com status `ATIVO`;
5. Evento existente;
6. Evento ativo;
7. Ausência de inscrição duplicada.

A inscrição é criada inicialmente com:

```text
status = PENDENTE
```

### Resposta

```http
201 Created
```

---

## 10.2 Inscrição duplicada

Um mesmo associado não pode possuir duas inscrições para o mesmo evento.

Ao tentar duplicar:

```http
400 Bad Request
```

```json
{
  "mensagem": "Este associado já está inscrito neste evento."
}
```

Essa regra também é reforçada pela restrição única do banco:

```text
associadoId + eventoId
```

---

## 10.3 Listar inscrições

### Endpoint

```http
GET /inscricoes
```

### Filtros disponíveis

Por associado:

```http
GET /inscricoes?associadoId=1
```

Por evento:

```http
GET /inscricoes?eventoId=1
```

Por status:

```http
GET /inscricoes?status=CONFIRMADA
```

Os filtros podem ser combinados:

```http
GET /inscricoes?associadoId=1&eventoId=2&status=PENDENTE
```

### Resposta

```http
200 OK
```

A resposta inclui informações relacionadas ao:

- Associado;
- Pessoa;
- Evento;
- Pagamento;
- Certificado.

---

## 10.4 Buscar inscrição

### Endpoint

```http
GET /inscricoes/:id
```

Exemplo:

```http
GET /inscricoes/1
```

### Resposta

```http
200 OK
```

Caso não exista:

```http
404 Not Found
```

---

## 10.5 Atualizar inscrição

### Endpoint

```http
PUT /inscricoes/:id
```

### Corpo

```json
{
  "status": "CONFIRMADA"
}
```

Os status permitidos para atualização são:

```text
PENDENTE
CONFIRMADA
```

Uma inscrição `CANCELADA` não pode ser atualizada.

### Resposta

```http
200 OK
```

---

## 10.6 Cancelar inscrição

### Endpoint

```http
DELETE /inscricoes/:id
```

A operação altera o status para:

```text
CANCELADA
```

O registro não é removido fisicamente.

### Resposta

```http
200 OK
```

Se a inscrição já estiver cancelada:

```http
400 Bad Request
```

---

# 11. Códigos HTTP utilizados

| Código | Significado |
|---|---|
| `200` | Operação realizada com sucesso |
| `201` | Registro criado |
| `400` | Dados inválidos ou regra de negócio violada |
| `401` | Usuário não autenticado ou token inválido |
| `403` | Usuário autenticado sem autorização |
| `404` | Registro não encontrado |
| `500` | Erro interno durante determinada operação |

---

# 12. Modelos principais

O banco de dados possui os seguintes modelos principais:

```text
Pessoa
   │
   └── Associado
          │
          ├── Usuario
          │
          └── Inscricao
                 │
                 ├── Evento
                 ├── Pagamento
                 └── Certificado
```

### Pessoa

Armazena informações pessoais:

- Nome;
- CPF;
- E-mail;
- Telefone.

### Associado

Representa o associado da AJEE:

- Status;
- Data de filiação;
- Relação com Pessoa;
- Inscrições;
- Conta de usuário.

### Usuario

Representa a conta de acesso:

- E-mail;
- Senha em formato de hash;
- Tipo de usuário;
- Dados de recuperação de senha.

### Evento

Representa os eventos da AJEE:

- Nome;
- Data de início;
- Data de fim;
- Situação de atividade.

### Inscricao

Representa a participação de um associado em um evento:

- Associado;
- Evento;
- Status;
- UUID;
- QR Code;
- Data de criação;
- Data de atualização.

### Pagamento

Representa dados de pagamento associados à inscrição.

### Certificado

Representa o certificado vinculado à inscrição.

---

# 13. Observações sobre o estado atual

Esta documentação representa o estado atual da API.

Algumas estruturas já estão presentes no banco de dados para funcionalidades que serão desenvolvidas ou ampliadas posteriormente, como:

- Pagamentos;
- Certificados;
- QR Code;
- Área do associado;
- Outros recursos previstos no planejamento do projeto.

A existência dessas estruturas no banco não significa que todos os fluxos correspondentes estejam disponíveis como endpoints atualmente.