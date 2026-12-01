# Testes e Validação - AJEE 2.0

## 1. Objetivo

Este documento registra os testes realizados na API AJEE 2.0 durante o desenvolvimento.

O objetivo é verificar:

- Funcionamento dos endpoints;
- Validação dos dados;
- Regras de negócio;
- Autenticação;
- Autorização;
- Tratamento de erros;
- Operações CRUD;
- Integridade dos registros;
- Funcionamento do banco de dados.

Os testes funcionais da API foram realizados utilizando o **Postman**.

---

# 2. Ambiente de testes

## Tecnologias

- Node.js
- Express
- Prisma ORM
- SQLite
- JWT
- Thunder Client

## Servidor

```text
http://localhost:3000
```

## Execução

A aplicação foi iniciada utilizando:

```bash
npm run dev
```

Resultado esperado:

```text
API AJEE 2.0 rodando na porta 3000
```

---

# 3. Validação do Prisma

## 3.1 Validação do schema

Comando:

```bash
npx prisma validate
```

Resultado esperado:

```text
The schema at prisma/schema.prisma is valid
```

### Status

**APROVADO**

---

## 3.2 Geração do Prisma Client

Comando:

```bash
npx prisma generate
```

Resultado esperado:

```text
Generated Prisma Client
```

### Status

**APROVADO**

---

# 4. Testes de autenticação

## 4.1 Cadastro de usuário

### Requisição

```http
POST /auth/cadastrar
```

### Dados

```json
{
  "email": "teste@ajee.com.br",
  "senha": "SenhaTeste123"
}
```

### Resultado esperado

```text
201 Created
```

### Resultado

**APROVADO**

---

## 4.2 Cadastro duplicado

Foi realizada uma nova tentativa utilizando um e-mail já cadastrado.

### Resultado esperado

```text
400 Bad Request
```

Mensagem esperada:

```text
Este e-mail já está cadastrado.
```

### Resultado

**APROVADO**

---

## 4.3 Login com credenciais válidas

### Requisição

```http
POST /auth/login
```

### Dados

```json
{
  "email": "admin@ajee.com.br",
  "senha": "Admin@123456"
}
```

### Resultado esperado

```text
200 OK
```

A resposta deve conter:

- Mensagem de sucesso;
- Token JWT;
- ID do usuário;
- E-mail;
- Tipo de usuário.

### Resultado

**APROVADO**

---

## 4.4 Login com senha inválida

Foi realizado login utilizando senha incorreta.

### Resultado esperado

```text
401 Unauthorized
```

### Resultado

**APROVADO**

---

# 5. Testes de autenticação e autorização

## 5.1 Rota protegida sem token

### Requisição

```http
GET /associados
```

sem o cabeçalho `Authorization`.

### Resultado esperado

```text
401 Unauthorized
```

Mensagem:

```text
Token de acesso não informado.
```

### Resultado

**APROVADO**

---

## 5.2 Token inválido

Foi realizada uma requisição utilizando um token inválido.

### Resultado esperado

```text
401 Unauthorized
```

### Resultado

**APROVADO**

---

## 5.3 Usuário sem permissão administrativa

Foi realizada uma tentativa de acessar uma rota administrativa utilizando um usuário que não possui perfil `ADMIN`.

### Resultado esperado

```text
403 Forbidden
```

Mensagem:

```text
Acesso permitido apenas para administradores.
```

### Resultado

**APROVADO**

---

## 5.4 Usuário ADMIN

Foi realizado acesso a uma rota administrativa utilizando um token de administrador.

### Resultado esperado

```text
200 OK
```

ou o código correspondente à operação realizada.

### Resultado

**APROVADO**

---

# 6. Testes de associados

## 6.1 Criar associado

### Endpoint

```http
POST /associados
```

### Resultado esperado

```text
201 Created
```

### Validações realizadas

- Nome obrigatório;
- CPF obrigatório;
- CPF válido;
- E-mail obrigatório;
- Status válido;
- CPF duplicado;
- E-mail duplicado.

### Resultado

**APROVADO**

---

## 6.2 Listar associados

### Endpoint

```http
GET /associados
```

### Resultado esperado

```text
200 OK
```

### Resultado

**APROVADO**

---

## 6.3 Filtrar associados

### Endpoint

```http
GET /associados?status=ATIVO
```

### Resultado esperado

Retornar somente associados com:

```text
status = ATIVO
```

### Resultado

**APROVADO**

---

## 6.4 Buscar associado

### Endpoint

```http
GET /associados/:id
```

### Resultado esperado

```text
200 OK
```

Para um ID inexistente:

```text
404 Not Found
```

### Resultado

**APROVADO**

---

## 6.5 Atualizar associado

### Endpoint

```http
PUT /associados/:id
```

Foram verificadas alterações em informações do associado.

### Resultado esperado

```text
200 OK
```

### Resultado

**APROVADO**

---

## 6.6 Excluir associado

### Endpoint

```http
DELETE /associados/:id
```

Foi verificada a exclusão de associado sem registros dependentes.

### Resultado esperado

```text
200 OK
```

Também foi verificada a proteção contra exclusão quando existem:

- Inscrições vinculadas;
- Conta de acesso vinculada.

### Resultado

**APROVADO**

---

# 7. Testes de eventos

## 7.1 Criar evento

### Endpoint

```http
POST /eventos
```

### Dados de exemplo

```json
{
  "nome": "Evento AJEE",
  "dataInicio": "2026-12-10T08:00:00.000Z",
  "dataFim": "2026-12-10T18:00:00.000Z"
}
```

### Resultado esperado

```text
201 Created
```

### Resultado

**APROVADO**

---

## 7.2 Validação das datas

Foi verificada uma situação em que a data final é anterior à data inicial.

### Resultado esperado

```text
400 Bad Request
```

Mensagem:

```text
A data de fim não pode ser anterior à data de início.
```

### Resultado

**APROVADO**

---

## 7.3 Listar eventos

### Endpoint

```http
GET /eventos
```

### Resultado esperado

```text
200 OK
```

A API deve retornar somente eventos ativos.

### Resultado

**APROVADO**

---

## 7.4 Buscar evento

### Endpoint

```http
GET /eventos/:id
```

Foi verificada a consulta por ID.

### Resultado esperado

```text
200 OK
```

Para evento inexistente ou inativo:

```text
404 Not Found
```

### Resultado

**APROVADO**

---

## 7.5 Atualizar evento

### Endpoint

```http
PUT /eventos/:id
```

### Resultado esperado

```text
200 OK
```

### Resultado

**APROVADO**

---

## 7.6 Desativar evento

### Endpoint

```http
DELETE /eventos/:id
```

A operação deve alterar o campo:

```text
ativo = false
```

sem remover fisicamente o registro.

### Resultado esperado

```text
200 OK
```

### Resultado

**APROVADO**

---

# 8. Testes de inscrições

## 8.1 Criar inscrição

### Endpoint

```http
POST /inscricoes
```

### Dados

```json
{
  "associadoId": 1,
  "eventoId": 1
}
```

### Resultado esperado

```text
201 Created
```

A inscrição deve ser criada com:

```text
status = PENDENTE
```

### Resultado

**APROVADO**

---

## 8.2 Associado inexistente

Foi realizada uma tentativa de inscrição utilizando um associado inexistente.

### Resultado esperado

```text
400 Bad Request
```

### Resultado

**APROVADO**

---

## 8.3 Associado inativo

Foi realizada uma tentativa de inscrição utilizando um associado que não possui status `ATIVO`.

### Resultado esperado

```text
400 Bad Request
```

Mensagem:

```text
Associado não encontrado ou inativo.
```

### Resultado

**APROVADO**

---

## 8.4 Evento inexistente ou inativo

Foi realizada uma tentativa de inscrição em evento inexistente ou desativado.

### Resultado esperado

```text
400 Bad Request
```

### Resultado

**APROVADO**

---

## 8.5 Inscrição duplicada

Foi realizada uma segunda inscrição utilizando o mesmo:

```text
associadoId
+
eventoId
```

### Resultado esperado

```text
400 Bad Request
```

Mensagem:

```text
Este associado já está inscrito neste evento.
```

### Resultado

**APROVADO**

---

## 8.6 Listar inscrições

### Endpoint

```http
GET /inscricoes
```

### Resultado esperado

```text
200 OK
```

### Resultado

**APROVADO**

---

## 8.7 Filtro por associado

### Endpoint

```http
GET /inscricoes?associadoId=1
```

### Resultado esperado

Retornar inscrições vinculadas ao associado informado.

### Resultado

**APROVADO**

---

## 8.8 Filtro por evento

### Endpoint

```http
GET /inscricoes?eventoId=1
```

### Resultado esperado

Retornar inscrições vinculadas ao evento informado.

### Resultado

**APROVADO**

---

## 8.9 Filtro por status

### Endpoint

```http
GET /inscricoes?status=CONFIRMADA
```

### Resultado esperado

Retornar inscrições com o status informado.

### Resultado

**APROVADO**

---

## 8.10 Atualizar inscrição

### Endpoint

```http
PUT /inscricoes/:id
```

### Dados

```json
{
  "status": "CONFIRMADA"
}
```

### Resultado esperado

```text
200 OK
```

### Resultado

**APROVADO**

---

## 8.11 Atualizar inscrição cancelada

Foi realizada uma tentativa de alterar uma inscrição cujo status já era:

```text
CANCELADA
```

### Resultado esperado

```text
400 Bad Request
```

Mensagem:

```text
Não é possível atualizar uma inscrição cancelada.
```

### Resultado

**APROVADO**

---

## 8.12 Cancelar inscrição

### Endpoint

```http
DELETE /inscricoes/:id
```

### Resultado esperado

```text
200 OK
```

O registro deve permanecer no banco com:

```text
status = CANCELADA
```

### Resultado

**APROVADO**

---

## 8.13 Cancelar inscrição já cancelada

Foi realizada uma segunda tentativa de cancelamento.

### Resultado esperado

```text
400 Bad Request
```

Mensagem:

```text
Esta inscrição já está cancelada.
```

### Resultado

**APROVADO**

---

# 9. Testes de recuperação de senha

## 9.1 Solicitação

### Endpoint

```http
POST /auth/forgot-password
```

### Dados

```json
{
  "email": "admin@ajee.com.br"
}
```

### Resultado esperado

```text
200 OK
```

Em ambiente de desenvolvimento, o token é disponibilizado na resposta para facilitar os testes acadêmicos.

### Resultado

**APROVADO**

---

## 9.2 Redefinição

### Endpoint

```http
POST /auth/reset-password
```

### Dados

```json
{
  "token": "TOKEN_DE_RECUPERACAO",
  "novaSenha": "NovaSenha123"
}
```

### Resultado esperado

```text
200 OK
```

### Resultado

**APROVADO**

---

## 9.3 Token inválido ou expirado

Foi verificada uma tentativa de redefinição utilizando token inválido ou expirado.

### Resultado esperado

```text
400 Bad Request
```

### Resultado

**APROVADO**

---

## 9.4 Reutilização do token

Após uma redefinição bem-sucedida, o mesmo token não deve funcionar novamente.

### Resultado esperado

```text
400 Bad Request
```

### Resultado

**APROVADO**

---

# 10. Resumo dos testes

| Módulo | Cenário | Resultado |
|---|---|---|
| Prisma | Validação do schema | APROVADO |
| Prisma | Geração do Client | APROVADO |
| Auth | Cadastro | APROVADO |
| Auth | Cadastro duplicado | APROVADO |
| Auth | Login | APROVADO |
| Auth | Login inválido | APROVADO |
| Auth | Recuperação de senha | APROVADO |
| Auth | Redefinição de senha | APROVADO |
| Auth | Token inválido | APROVADO |
| Autorização | Sem token | APROVADO |
| Autorização | Usuário sem permissão | APROVADO |
| Autorização | ADMIN | APROVADO |
| Associados | Criar | APROVADO |
| Associados | Listar | APROVADO |
| Associados | Filtrar | APROVADO |
| Associados | Buscar por ID | APROVADO |
| Associados | Atualizar | APROVADO |
| Associados | Excluir | APROVADO |
| Eventos | Criar | APROVADO |
| Eventos | Listar | APROVADO |
| Eventos | Buscar | APROVADO |
| Eventos | Atualizar | APROVADO |
| Eventos | Desativar | APROVADO |
| Inscrições | Criar | APROVADO |
| Inscrições | Validar associado | APROVADO |
| Inscrições | Validar evento | APROVADO |
| Inscrições | Impedir duplicidade | APROVADO |
| Inscrições | Listar | APROVADO |
| Inscrições | Filtrar | APROVADO |
| Inscrições | Atualizar | APROVADO |
| Inscrições | Cancelar | APROVADO |
| Inscrições | Impedir atualização após cancelamento | APROVADO |
| Inscrições | Impedir cancelamento duplicado | APROVADO |

---

# 11. Observação sobre testes automatizados

Os testes funcionais registrados neste documento foram realizados manualmente utilizando o Thunder Client.

Atualmente, o projeto ainda não possui uma suíte de testes automatizados configurada para o comando:

```bash
npm test
```

O script atualmente existente no `package.json` é:

```json
"test": "echo \"Error: no test specified\" && exit 1"
```

Portanto, o resultado dos testes deste documento representa a **validação manual da API durante o desenvolvimento**, e não uma execução de testes automatizados.

A implementação de uma suíte automatizada poderá ser realizada como melhoria futura.

---

# 12. Conclusão

Com base nos cenários executados, os principais módulos implementados da API apresentaram comportamento esperado durante os testes manuais.

Foram validados:

- Autenticação;
- Autorização;
- Cadastro de usuários;
- Recuperação de senha;
- Associados;
- Eventos;
- Inscrições;
- Validações;
- Regras de negócio;
- Tratamento de erros;
- Persistência utilizando Prisma.

Os resultados registrados neste documento correspondem ao estado atual do projeto AJEE 2.0.