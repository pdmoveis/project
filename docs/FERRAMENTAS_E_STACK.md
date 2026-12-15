# Ferramentas, Stack e Design System

## 1. Stack do Frontend (`WhatIF/package.json`)

| Ferramenta / Pacote | Versão | Finalidade |
|---|---|---|
| **Expo** | `~57.0.27` | Runtime, build e tooling multiplataforma (Android, iOS, Web via Metro). |
| **React / React Native** | `19.2.3` / `0.86.3` | Base declarativa e componentes nativos. |
| **React Native Web** | `^0.21.2` | Execução do app no navegador com `MobileFrame`. |
| **React Navigation** (`native`, `stack`, `bottom-tabs`) | `^7.5.0` / `^7.12.0` / `^7.20.0` | Navegação entre `AuthStack`, `MainTabs` e `CoursesStack`. |
| **NativeWind & Tailwind CSS** | `2.0.11` / `3.3.2` | Suporte a classes utilitárias (configurado em `tailwind.config.js`). |
| **Babel + `babel-plugin-module-resolver`** | `^7.29.0` / `^5.0.3` | Aliases de importação (`@components`, `@features`, `@hooks`, `@services`, `@styles`, `@utils`, `@constants`, `@navigation`). |
| **Expo Plugins** (`app.json`) | — | `expo-secure-store`, `expo-web-browser`, `expo-font`. |
| **Tipografia (`@expo-google-fonts/plus-jakarta-sans`)** | — | Família `Plus Jakarta Sans` (pesos 400, 500, 600, 700). |
| **ESLint (`eslint-config-expo`)** | `^9.0.0` / `~57.0.2` | Padronização estática de código (`npm run lint`). |

---

## 2. Stack do Backend (`WhatIF/backend/package.json`)

| Ferramenta / Pacote | Versão | Finalidade |
|---|---|---|
| **Node.js (ESM)** | `20+` | Runtime JavaScript (`"type": "module"`). |
| **Express** | `^4.21.2` | Roteamento HTTP e pipeline de middlewares (`limit: '100kb'`). |
| **@google/genai** | `^1.0.0` | SDK oficial do Google Gemini (modelo padrão `gemini-2.5-flash`). |
| **Zod** | `^3.24.2` | Validação de schemas de entrada (`loginSchema`, `registerSchema`, `chatSchema`). |
| **jsonwebtoken** | `^9.0.2` | Assinatura e verificação de tokens JWT (`Bearer`). |
| **bcryptjs** | `^2.4.3` | Hash e comparação segura de senhas dos estudantes. |
| **helmet** | `^8.1.0` | Cabeçalhos HTTP de segurança. |
| **cors** | `^2.8.5` | Controle de origens permitidas via `CORS_ORIGIN`. |
| **express-rate-limit** | `^7.5.0` | Proteção contra abuso em `/auth/*` e `/chat`. |
| **dotenv** | `^16.4.7` | Carregamento de variáveis de ambiente do `backend/.env`. |

---

## 3. Design System (`WhatIF/DESIGN.md` & `src/theme/tokens.js`)

O projeto segue uma estética orgânica (**Modo `Operate`**), com foco em legibilidade e contraste WCAG AA/AAA (> 7:1 nos botões primários e bolhas de usuário):

- **Superfícies:** `background` (`#F0EEE9` — Cloud Dancer), `surface` (`#FAF8F5` — Linho), `surfaceMuted` (`#E4DDD3` — Bege Areia).
- **Marca e Acentos:** `primary` (`#2B5E5B`), `primaryPressed` (`#214A48`), `primarySoft` (`#80B3B0`), `primaryTint` (`#E6F0EF`), `wood` (`#C8A986`).
- **Estados:** `success` (`#2F7D57`), `warning` (`#B4691E`), `error` (`#B8423A`).
- **Componentes base (`src/components/`):** `ScreenContainer`, `MobileFrame`, `Button`, `InputField`, `Badge`, `ProgressBar` e `MarkdownText` (renderiza títulos, listas e blocos de código no chat).
- **Iconografia:** exclusivamente `@expo/vector-icons` (`Ionicons`).

---

## 4. Persistência Local (`src/services/storage.js`)

| Dado | Chave | Armazenamento |
|---|---|---|
| Token JWT | `whatif_auth_token` | `expo-secure-store` no Android/iOS (com fallback para `AsyncStorage`); `AsyncStorage` na Web. |
| Threads de chat | `@whatif:chat_threads` | `AsyncStorage` (JSON indexado por `courseId`). |
| Materiais concluídos | `@whatif:completed_contents` | `AsyncStorage` (array de IDs). |
| Preferências | `@whatif:preferences` | `AsyncStorage` (`{ notificationsEnabled: true }`). |

---

## 5. Variáveis de Ambiente

### Frontend (`WhatIF/.env`)
- `EXPO_PUBLIC_API_URL`: opcional. Sobrescreve a detecção automática de host (necessária para testar em dispositivo físico via Expo Go na mesma rede Wi-Fi, ex.: `http://192.168.0.10:3333`).

### Backend (`WhatIF/backend/.env`)
- `PORT`: porta do servidor HTTP (padrão: `3333`).
- `JWT_SECRET`: segredo para assinatura/verificação de tokens JWT.
- `GEMINI_API_KEY`: chave da API do Google Gemini (sem ela, `/chat` retorna `503 GEMINI_NOT_CONFIGURED`).
- `GEMINI_MODEL`: modelo Gemini utilizado (padrão: `gemini-2.5-flash`).
- `CORS_ORIGIN`: origens permitidas (`*` ou lista separada por vírgulas).

---

## 6. Testes e Verificação

```bash
# Testes automatizados do backend (node:test)
cd WhatIF/backend && npm test

# Lint do frontend
cd WhatIF && npx eslint .

# Verificação de build Web
cd WhatIF && npx expo export --platform web
```
