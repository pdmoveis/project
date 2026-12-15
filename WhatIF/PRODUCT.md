# PRODUCT.md — WhatIF

## Visão Geral
O **WhatIF** (evolução do Projeto IAra) é um assistente educacional mobile e web voltado a estudantes do Instituto Federal de Pernambuco (IFPE — Campus Paulista). O aplicativo centraliza materiais das disciplinas, acompanhamento real de progresso e um chatbot acadêmico contextualizado por matéria.

## Público-Alvo e Modo de Uso
- **Estudantes do IFPE:** acesso rápido no celular (Android/iOS via Expo) ou navegador em largura mobile durante revisões, aulas e estudos individuais.
- **Modo de Interface (`Operate`):** fluxo direto para tarefas acadêmicas diárias, priorizando legibilidade, acesso imediato às disciplinas e respostas claras da IA.

## Fluxos Principais do MVP
1. **Autenticação JWT:** Login com contas demo ou cadastro de estudante no backend (`POST /auth/login` e `POST /auth/register`), com persistência segura de sessão (`expo-secure-store` no nativo, `AsyncStorage` na Web).
2. **Painel Inicial (`Início`):** Exibe saudação personalizada, progresso geral calculado a partir dos materiais concluídos, acesso rápido ao assistente e lista das disciplinas ativas.
3. **Disciplinas & Materiais (`Disciplinas`):** Catálogo interativo (`Programação Web`, `Matemática Aplicada`, `Banco de Dados`) com links externos reais (`expo-web-browser` / `Linking`), marcação persistente de conclusão e atalho **"Tirar dúvida"** que direciona o estudante ao chat já contextualizado.
4. **Chat Contextual com RAG Simplificado (`Chat`):** Threads isoladas por contexto (`Geral` + 3 disciplinas), sugestões iniciais, renderização de Markdown/código, cópia de respostas, retry em falhas e injeção de base `.md` no System Prompt do Gemini (`gemini-2.5-flash`) via backend Node.js + Express.
5. **Perfil & Configurações (`Perfil`):** Dados do estudante, resumo de progresso, preferência persistida de lembretes, indicador de saúde do backend e logout.
