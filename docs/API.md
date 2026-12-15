# Documentação de Conexão com a API

A comunicação entre o aplicativo **WhatIF** e o backend **Express** é centralizada no módulo `WhatIF/src/services/api.js` (presente na branch `origin/feat/backend-and-core`).

---

## 1. Resolução de URL Base (`getApiBaseUrl`)

O cliente HTTP resolve automaticamente o endereço do backend na seguinte ordem de prioridade:

1. **Variável de ambiente `EXPO_PUBLIC_API_URL`:** se definida, remove barras finais (`/+$`) e utiliza o valor configurado (obrigatório em dispositivos físicos via Expo Go na rede local).
2. **Android (`Platform.OS === 'android'`):** utiliza `http://10.0.2.2:3333` (loopback do host no emulador Android).
3. **Web e iOS Simulator:** utiliza `http://localhost:3333`.

---

## 2. Cliente HTTP e Tratamento de Erros

A função interna `request(path, { method, body, token, timeoutMs })` encapsula `fetch` nativo com `AbortController`:

- **Headers padrão:** `Accept: application/json`, `Content-Type: application/json` (quando há `body`) e `Authorization: Bearer <token>` (quando `token` é informado).
- **Timeouts:**
  - Padrão (`login`, `register`, `me`): `15000 ms` (15s)
  - `sendChatMessage` (`/chat`): `30000 ms` (30s)
  - `checkHealth` (`/health`): `5000 ms` (5s)
- **Classe `ApiError`:** padroniza erros para a UI com `{ message, status, code }`:
  - `TIMEOUT` (`status: 408`) quando o `AbortController` cancela a requisição.
  - `NETWORK_ERROR` (`status: 0`) quando o servidor não está acessível.
  - `HTTP_ERROR` ou `payload.code` para respostas `!response.ok` (com mensagem amigável específica para `401`).

---

## 3. Middlewares de Segurança e Validação (Backend)

Definidos em `WhatIF/backend/src/app.js`:

- **`helmet()`:** adiciona headers de proteção HTTP.
- **`cors()`:** aceita `*` ou lista de origens separadas por vírgula em `CORS_ORIGIN`.
- **`express.json({ limit: '100kb' })`:** limita tamanho do payload JSON.
- **Rate Limiting (`rateLimiters.js`):** janela padrão de `15 minutos`:
  - `authLimiter`: máximo de **25 requisições** por janela em `/auth/login` e `/auth/register`.
  - `chatLimiter`: máximo de **30 requisições** por janela em `POST /chat`.
- **Autenticação (`authMiddleware.js`):** exige header `Authorization: Bearer <token>`, valida assinatura JWT com `JWT_SECRET`, busca o usuário em `usersStore` e injeta `req.user` (sem senha).
- **Validação (`validate.js`):** valida o corpo com **Zod** (`req.validatedBody`).

---

## 4. Referência de Endpoints

### `GET /health`
Verifica disponibilidade do servidor e se a chave do Gemini está configurada (usado na `ProfileScreen` via `checkHealth()`).

- **Autenticação:** Pública
- **Resposta `200 OK`:**
```json
{
  "status": "ok",
  "service": "whatif-backend",
  "aiConfigured": true,
  "model": "gemini-2.5-flash"
}
```

---

### `POST /auth/login`
Autentica um estudante com e-mail e senha.

- **Autenticação:** Pública (sujeita a `authLimiter`)
- **Função no frontend:** `loginRequest({ email, password })`
- **Body (Zod):**
  - `email`: string (e-mail válido, obrigatório)
  - `password`: string (mín. 6 caracteres, obrigatório)
- **Resposta `200 OK`:**
```json
{
  "token": "<jwt>",
  "user": {
    "id": "...",
    "name": "João Silva",
    "course": "...",
    "email": "joao.silva@discente.ifpe.edu.br"
  }
}
```
- **Erros:** `401` (`E-mail ou senha incorretos.`), `400` (validação Zod), `429` (rate limit).

> **Contas demo pré-cadastradas no backend (`usersStore.js`):**
> `joao.silva@discente.ifpe.edu.br` e `maria.santos@discente.ifpe.edu.br` (senha `123456`).

---

### `POST /auth/register`
Cria uma nova conta de estudante em memória e retorna sessão autenticada.

- **Autenticação:** Pública (sujeita a `authLimiter`)
- **Função no frontend:** `registerRequest({ name, course, email, password })`
- **Body (Zod):**
  - `name`: string (2–120 caracteres)
  - `course`: string (2–120 caracteres)
  - `email`: string (e-mail válido)
  - `password`: string (6–128 caracteres)
- **Resposta `201 Created`:** `{ "token": "<jwt>", "user": { ... } }`

---

### `GET /auth/me`
Valida o token armazenado localmente e retorna os dados atualizados do estudante.

- **Autenticação:** Obrigatória (`Bearer <token>`)
- **Função no frontend:** `getMeRequest(token)`
- **Resposta `200 OK`:** `{ "user": { ... } }`
- **Erros:** `401` (token ausente, expirado, inválido ou usuário inexistente).

---

### `GET /chat/contexts`
Lista os contextos de conhecimento disponíveis no backend (`geral`, `programacao-web`, `matematica-aplicada`, `banco-de-dados`).

- **Autenticação:** Obrigatória (`Bearer <token>`)
- **Resposta `200 OK`:**
```json
{
  "contexts": [
    { "id": "geral", "name": "Geral" },
    { "id": "programacao-web", "name": "Programação Web" },
    { "id": "matematica-aplicada", "name": "Matemática Aplicada" },
    { "id": "banco-de-dados", "name": "Banco de Dados" }
  ]
}
```

---

### `POST /chat`
Envia uma pergunta ao assistente educacional com injeção da base `.md` correspondente à disciplina e histórico recente da conversa.

- **Autenticação:** Obrigatória (`Bearer <token>`, sujeita a `chatLimiter`)
- **Função no frontend:** `sendChatMessage({ token, courseId, message, history })`
- **Body (Zod):**
  - `courseId`: enum (`"geral"` | `"programacao-web"` | `"matematica-aplicada"` | `"banco-de-dados"`)
  - `message`: string (1–2000 caracteres)
  - `history` (opcional, padrão `[]`): array de até 20 objetos `{ from: "user" | "bot", text: string (1–4000 chars) }` — o backend encaminha as últimas 10 mensagens ao Gemini (`temperature: 0.7`, `maxOutputTokens: 1024`).
- **Resposta `200 OK`:**
```json
{
  "reply": "Resposta formatada em Markdown...",
  "courseId": "programacao-web",
  "model": "gemini-2.5-flash"
}
```
- **Erros comuns:**
  - `400`: falha de validação Zod ou contexto inválido (`INVALID_COURSE_CONTEXT`).
  - `401`: sessão expirada ou token inválido.
  - `429`: limite de mensagens atingido (`chatLimiter`).
  - `502`: resposta vazia (`EMPTY_AI_RESPONSE`) ou erro na chamada ao Gemini (`GEMINI_REQUEST_FAILED`).
  - `503`: `GEMINI_API_KEY` não configurada (`GEMINI_NOT_CONFIGURED`).
