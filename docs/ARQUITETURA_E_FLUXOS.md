# Arquitetura e Fluxos do Sistema

## 1. Estrutura de Diretórios

```text
WhatIF/
├── App.js                          # Entry point: fontes, SafeArea, MobileFrame, Providers e RootNavigator
├── app.json                        # Configuração Expo (plugins: expo-secure-store, expo-web-browser, expo-font)
├── babel.config.js                 # Preset Expo + module-resolver (@components, @features, @services, etc.)
├── src/
│   ├── components/                 # UI reutilizável (Badge, Button, InputField, MarkdownText, MobileFrame, ProgressBar, ScreenContainer)
│   ├── context/                    # [feat/backend-and-core] AuthContext (JWT) e StudyContext (progresso e threads)
│   ├── data/
│   │   └── disciplines.js          # Catálogo de disciplinas, materiais externos e perguntas sugeridas
│   ├── features/
│   │   ├── auth/                   # LoginScreen e RegisterScreen
│   │   ├── home/                   # HomeScreen (progresso geral, atalho ao chat e disciplinas)
│   │   ├── courses/                # CoursesScreen e CourseDetailScreen
│   │   ├── chat/                   # ChatScreen (threads por contexto, Markdown, retry)
│   │   └── profile/                # ProfileScreen (dados do aluno, preferências, health check e logout)
│   ├── navigation/                 # RootNavigator, AuthStack, MainTabs e CoursesStack
│   ├── services/                   # [feat/backend-and-core] api.js (cliente HTTP) e storage.js (persistência)
│   └── theme/
│       └── tokens.js               # Design tokens (cores, tipografia, espaçamento, raios)
└── backend/                        # [feat/backend-and-core]
    ├── knowledge/                  # Bases .md para Context Injection (geral, programacao-web, matematica-aplicada, banco-de-dados)
    ├── src/
    │   ├── config/env.js           # Leitura e defaults de variáveis de ambiente
    │   ├── data/usersStore.js      # Repositório em memória + contas demo + bcryptjs
    │   ├── middleware/             # authMiddleware.js, rateLimiters.js, validate.js
    │   ├── routes/                 # authRoutes.js, chatRoutes.js
    │   ├── services/               # geminiService.js, knowledgeService.js
    │   ├── app.js                  # Fábrica do app Express (Helmet, CORS, rotas e error handler)
    │   └── server.js               # Bootstrap HTTP na porta configurada
    └── tests/
        └── api.test.js             # Suíte automatizada com node:test
```

---

## 2. Fluxo de Inicialização e Navegação

No `App.js`, a aplicação aguarda o carregamento da família tipográfica `Plus Jakarta Sans` (`useFonts`) exibindo um indicador de carregamento sobre `colors.background` (`#F0EEE9`). Após o carregamento, envolve a árvore com:
1. `GestureHandlerRootView` e `SafeAreaProvider`
2. `MobileFrame` (na Web, centraliza o app em `maxWidth: 430` sobre `#E5E0D8`; no nativo, renderiza em tela cheia)
3. `AuthProvider` e `StudyProvider`
4. `RootNavigator`

```mermaid
flowchart TD
    Start([App Start]) --> Fonts{Fontes carregadas?}
    Fonts -- Não --> Splash[ActivityIndicator]
    Fonts -- Sim --> Hydrate[AuthProvider restaura token do storage]
    Hydrate --> Hydrating{isHydrating?}
    Hydrating -- Sim --> Loading[Tela: Carregando sua sessão...]
    Hydrating -- Não --> Auth{isAuthenticated?}
    Auth -- Não --> AuthStack[AuthStack: Login / Register]
    Auth -- Sim --> MainTabs[MainTabs]
    MainTabs --> Home[Início: HomeScreen]
    MainTabs --> Courses[Disciplinas: CoursesStack]
    Courses --> CoursesList[CoursesScreen]
    CoursesList --> CourseDetail[CourseDetailScreen]
    MainTabs --> Chat[Chat: ChatScreen]
    MainTabs --> Profile[Perfil: ProfileScreen]
```

---

## 3. Fluxo de Autenticação e Sessão (JWT)

A autenticação é gerenciada pelo `AuthContext` (`useAuth`) em conjunto com `src/services/api.js` e `src/services/storage.js`:

```mermaid
sequenceDiagram
    actor User as Estudante
    participant UI as LoginScreen / RegisterScreen
    participant Ctx as AuthContext
    participant Store as tokenStorage (SecureStore / AsyncStorage)
    participant API as Backend (/auth/*)

    User->>UI: Preenche credenciais (ou "Entrar com conta demo")
    UI->>Ctx: login({ email, password }) / register(...)
    Ctx->>API: POST /auth/login ou POST /auth/register
    API-->>Ctx: 200/201 { token, user }
    Ctx->>Store: setToken(token)
    Ctx->>UI: Atualiza user e token (RootNavigator troca para MainTabs)

    Note over Ctx,API: Ao reabrir o aplicativo:
    Ctx->>Store: getToken()
    Store-->>Ctx: storedToken
    Ctx->>API: GET /auth/me (Authorization: Bearer storedToken)
    API-->>Ctx: 200 { user } ou 401
    alt Token inválido/expirado
        Ctx->>Store: removeToken()
    end
```

---

## 4. Fluxo de Disciplinas, Materiais e Progresso

O catálogo estático fica em `WhatIF/src/data/disciplines.js` (`DISCIPLINES`), contendo 3 disciplinas (`programacao-web`, `matematica-aplicada`, `banco-de-dados`) com metadados (`code`, `teacher`, `semester`, `summary`, `suggestedQuestions`) e lista de `contents` (`Link`, `Vídeo`, `PDF`).

1. Em **CoursesScreen**, o estudante visualiza as disciplinas e a porcentagem de conclusão calculada a partir dos IDs concluídos no `StudyContext`.
2. Em **CourseDetailScreen**, o estudante pode:
   - Abrir o material externo via `expo-web-browser` / `Linking`.
   - Marcar/desmarcar o item como concluído (persistido localmente em `@whatif:completed_contents`).
   - Acionar **"Tirar dúvida"** em um material ou pergunta sugerida, navegando diretamente para a aba `Chat` já com o contexto da disciplina e o `suggestedPrompt` preenchido.

---

## 5. Fluxo do Chat Educacional com Context Injection (Gemini)

O chat mantém **threads isoladas por contexto** (`geral`, `programacao-web`, `matematica-aplicada`, `banco-de-dados`) persistidas em `@whatif:chat_threads`.

```mermaid
sequenceDiagram
    actor User as Estudante
    participant Chat as ChatScreen
    participant API as POST /chat
    participant Auth as authMiddleware + chatLimiter
    participant Zod as validateBody(chatSchema)
    participant KB as knowledgeService
    participant AI as geminiService (@google/genai)

    User->>Chat: Seleciona contexto e envia pergunta
    Chat->>API: { courseId, message, history } + Bearer JWT
    API->>Auth: Valida JWT e rate limit (30 req / 15 min)
    Auth->>Zod: Valida courseId, message (<=2000 chars) e history (<=20 itens)
    Zod->>KB: getKnowledgeContext(courseId)
    KB-->>Zod: Conteúdo do arquivo backend/knowledge/<courseId>.md (cacheado em Map)
    Zod->>AI: generateReply({ courseName, knowledgeContent, message, history.slice(-10) })
    AI->>AI: buildSystemPrompt() injeta o .md como System Instruction
    AI-->>API: { reply, model: "gemini-2.5-flash" }
    API-->>Chat: 200 { reply, courseId, model }
    Chat->>Chat: Renderiza resposta com MarkdownText e salva thread no AsyncStorage
```

Em caso de erro de rede, timeout (30s no `/chat`) ou falha da API, a UI preserva a mensagem e disponibiliza opção de **retry**.
