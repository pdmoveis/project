# Documentação Técnica — WhatIF

Bem-vindo à documentação técnica do **WhatIF**, assistente educacional mobile e web voltado a estudantes do **IFPE — Campus Paulista** (evolução do Projeto IAra).

> [!NOTE]
> **Estado atual das branches:**
> Na branch `master` encontram-se o Design System orgânico, navegação (`AuthStack`, `MainTabs`, `CoursesStack`), componentes de UI e telas (`WhatIF/src/features/`).
> A camada de backend (`WhatIF/backend/`), os contextos de estado (`WhatIF/src/context/`) e os serviços de rede/armazenamento (`WhatIF/src/services/`) estão implementados na branch `origin/feat/backend-and-core` (prontos para integração via merge).

## Índice

| Documento | Conteúdo |
|---|---|
| [ARQUITETURA_E_FLUXOS.md](./ARQUITETURA_E_FLUXOS.md) | Arquitetura Frontend + Backend, estrutura de pastas, diagramas de fluxo (Auth, Navegação, Disciplinas, Chat/IA e Persistência). |
| [FERRAMENTAS_E_STACK.md](./FERRAMENTAS_E_STACK.md) | Stack tecnológica, dependências, Design System (`tokens.js`), armazenamento local, variáveis de ambiente e comandos de verificação. |
| [API.md](./API.md) | Cliente HTTP (`src/services/api.js`), resolução de URL por plataforma, middlewares de segurança e especificação completa dos endpoints REST. |

## Visão Geral da Solução

```mermaid
flowchart LR
    App["App Expo / React Native<br/>(Android, iOS, Web)"] -->|HTTP/JSON + Bearer JWT| API["Backend Express<br/>(Node.js + Zod + Helmet)"]
    App -->|Token| Secure["SecureStore (Nativo)<br/>AsyncStorage (Web)"]
    App -->|Threads e Progresso| Async["AsyncStorage"]
    API -->|Lê base .md| KB["Knowledge Base<br/>(backend/knowledge/*.md)"]
    API -->|Prompt + Histórico| Gemini["Google Gemini API<br/>(gemini-2.5-flash)"]
```

## Execução Rápida (Ambiente Completo)

1. **Backend (`WhatIF/backend`):**
   ```bash
   cd WhatIF/backend
   npm install
   cp .env.example .env
   # Preencha GEMINI_API_KEY e JWT_SECRET em .env
   npm start
   ```
   O servidor sobe por padrão em `http://localhost:3333` (`GET /health`).

2. **Frontend (`WhatIF/`):**
   ```bash
   cd WhatIF
   npm install
   npm run web      # Web com enquadramento MobileFrame (maxWidth: 430)
   npm run android  # Emulador Android (usa http://10.0.2.2:3333 automaticamente)
   ```
