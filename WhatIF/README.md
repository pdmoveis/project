# WhatIF — Assistente Educacional Mobile (IFPE)

Aplicativo mobile e web desenvolvido em **Expo / React Native** com backend leve em **Node.js + Express**, autenticação **JWT** e assistente de IA (**Google Gemini `gemini-2.5-flash`**) contextualizado por disciplina via arquivos Markdown (**Context Injection**).

## Arquitetura do Repositório

```text
WhatIF/
├── App.js                 # Entry point com fontes, contextos e React Navigation
├── src/
│   ├── components/        # MobileFrame, Button, InputField, MarkdownText, ProgressBar, Badge
│   ├── context/           # AuthContext (JWT) e StudyContext (progresso e threads de chat)
│   ├── data/              # Disciplinas, materiais interativos e sugestões do chat
│   ├── features/          # Telas (auth, home, courses, chat, profile)
│   ├── navigation/        # AuthStack, CoursesStack, MainTabs e RootNavigator
│   ├── services/          # api.js (resolução Android/Web) e storage.js (SecureStore + AsyncStorage)
│   └── theme/             # Design tokens orgânicos (DESIGN.md)
└── backend/
    ├── knowledge/         # Base .md por contexto (geral, programacao-web, matematica-aplicada, banco-de-dados)
    ├── src/               # Express app, rotas JWT, Zod, rate limit e serviço Gemini
    └── tests/             # Testes automatizados com node:test
```

## Pré-requisitos
- **Node.js** 20+ (testado em Node v26)
- Chave da API do Google Gemini (`GEMINI_API_KEY`) para respostas reais da IA no `/chat`

---

## 1. Configurando e Rodando o Backend

```powershell
cd backend
npm install
copy .env.example .env
```

Edite `backend/.env` e informe sua chave:

```env
PORT=3333
JWT_SECRET=defina-um-segredo-forte
GEMINI_API_KEY=sua-chave-aqui
GEMINI_MODEL=gemini-2.5-flash
CORS_ORIGIN=*
```

Inicie o servidor:

```powershell
npm start
```

O servidor responderá em `http://localhost:3333` (`GET /health`).

---

## 2. Configurando e Rodando o App (Frontend)

Na raiz do projeto (`WhatIF/`):

```powershell
npm install
```

### URL da API (`EXPO_PUBLIC_API_URL`)
O app detecta automaticamente o endpoint padrão por plataforma quando `EXPO_PUBLIC_API_URL` não está definida:
- **Emulador Android:** `http://10.0.2.2:3333`
- **Navegador Web / iOS Simulator:** `http://localhost:3333`
- **Celular físico (Expo Go na mesma rede Wi-Fi):** copie `.env.example` para `.env` na raiz e defina `EXPO_PUBLIC_API_URL=http://SEU_IP_LOCAL:3333`.

### Executar no Navegador Web (enquadramento mobile)
```powershell
npm run web
```

### Executar no Emulador Android
```powershell
npm run android
```

---

## Contas Demo Pré-cadastradas
Na tela de login, você pode clicar em **"Entrar com conta demo"** ou usar manualmente:
- **E-mail:** `joao.silva@discente.ifpe.edu.br` | **Senha:** `123456`
- **E-mail:** `maria.santos@discente.ifpe.edu.br` | **Senha:** `123456`

Também é possível criar novas contas na tela **Criar conta** (armazenadas em memória enquanto o backend estiver em execução).

---

## Testes e Verificação Automatizada

```powershell
# Testes do backend (auth JWT, validação Zod, Context Injection .md, rate limit)
cd backend
npm test

# Lint do frontend (na raiz)
cd ..
npx eslint .

# Build de verificação Web (na raiz)
npx expo export --platform web
```
