# DESIGN.md — WhatIF Design System

## Direção Visual (Impeccable — Modo `Operate`)
O WhatIF adota uma estética **orgânica, acolhedora e editorialmente limpa**, projetada para reduzir fadiga visual durante sessões de estudo em mobile e web, evitando cinzas frios genéricos e excesso de decoração.

### Princípios
1. **Superfícies Quentes e Naturais:** Fundo base em off-white *Cloud Dancer* (`#F0EEE9`) combinado com cartões em *Linho* (`#FAF8F5`) e divisórias em *Bege Areia* (`#E4DDD3`).
2. **Hierarquia por Tipografia e Borda:** Elevação declarada uma única vez (bordas `1px` em `#E4DDD3` nos cartões; sombra reservada apenas a elementos flutuantes quando necessário).
3. **Contraste Acessível (WCAG AA/AAA):** A cor de marca *PANTONE 14-4812* (`#80B3B0`) atua em preenchimentos suaves e barras, enquanto botões primários, links, aba ativa e bolhas do usuário usam a variante profunda acessível (`#2B5E5B`) com texto `#FAF8F5` (> 7:1 de contraste).
4. **Iconografia Consistente:** Uso exclusivo de ícones vetoriais (`@expo/vector-icons` — `Ionicons`), sem emojis em controles ou navegação.

---

## Tokens de Cor (`src/theme/tokens.js`)

| Token | Hex | Papel |
|---|---|---|
| `background` | `#F0EEE9` | Fundo base das telas (Cloud Dancer) |
| `surface` | `#FAF8F5` | Cards, inputs, tab bar, mensagens do bot (Linho) |
| `surfaceMuted` | `#E4DDD3` | Trilhas de progresso, botões secundários (Bege Areia) |
| `border` | `#E4DDD3` | Bordas padrão de cartões e separadores |
| `borderStrong` | `#D4C9BA` | Bordas de inputs e chips em estado neutro |
| `primarySoft` | `#80B3B0` | Destaque suave de marca (PANTONE 14-4812) |
| `primary` | `#2B5E5B` | Ações principais, aba ativa, links, bolha do usuário |
| `primaryPressed` | `#214A48` | Estado pressionado de ações principais |
| `primaryTint` | `#E6F0EF` | Fundo de destaque do card do assistente e badges |
| `wood` | `#C8A986` | Acento quente de apoio (Madeira Clara) |
| `woodTint` | `#F3ECE3` | Fundo suave de tags de tipo de material |
| `woodText` | `#5C4630` | Texto acessível sobre `woodTint` |
| `text` | `#26231F` | Tipografia principal (Carvão Quente) |
| `textSecondary` | `#6B635B` | Metadados, subtítulos e placeholders |
| `success` / `successTint` | `#2F7D57` / `#E3F2EA` | Materiais concluídos e status online |
| `warning` / `warningTint` | `#B4691E` / `#F8ECDD` | Avisos de configuração |
| `error` / `errorTint` | `#B8423A` / `#F9E6E4` | Erros de validação e rede |

---

## Tipografia (`Plus Jakarta Sans`)
Carregada via `@expo-google-fonts/plus-jakarta-sans` + `expo-font`:
- **Famílias:** `PlusJakartaSans_400Regular`, `PlusJakartaSans_500Medium`, `PlusJakartaSans_600SemiBold`, `PlusJakartaSans_700Bold`, mais fonte monoespaçada nativa do sistema para blocos de código no chat.
- **Escala:** `12` (`xs`), `13` (`sm`), `15` (`base`), `16` (`md`), `18` (`lg`), `22` (`xl`), `26` (`2xl`).

---

## Espaçamento, Raios e Layout Web
- **Espaçamento:** `4` (`xs`), `8` (`sm`), `12` (`md`), `16` (`lg`), `20` (`xl`), `24` (`xxl`), `32` (`xxxl`).
- **Raios:** `8` (`sm` — badges/botões menores), `12` (`md` — inputs/botões), `16` (`lg` — cards/bolhas), `9999` (`full` — pílulas/avatares).
- **Frame Mobile na Web:** `MobileFrame` centraliza a aplicação em `maxWidth: 430` sobre fundo `#E5E0D8` apenas quando `Platform.OS === 'web'`, mantendo 100% da largura nativa no Android e iOS.
