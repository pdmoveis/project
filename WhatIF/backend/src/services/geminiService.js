import { GoogleGenAI } from '@google/genai';

export function buildSystemPrompt({ courseName, knowledgeContent }) {
  return [
    'Você é o WhatIF, assistente educacional do Instituto Federal de Pernambuco (IFPE Campus Paulista), evolução do Projeto IAra.',
    `Contexto ativo selecionado pelo estudante: ${courseName}.`,
    '',
    'Diretrizes pedagógicas:',
    '- Responda sempre em português brasileiro claro, didático e bem estruturado usando Markdown simples (títulos curtos, listas e blocos de código quando aplicável).',
    '- Use o material base da disciplina abaixo como referência principal para alinhar termos, exemplos e foco com o curso.',
    '- Você tem total liberdade para expandir explicações, propor analogias, resolver exercícios passo a passo e responder dúvidas relacionadas mesmo que não estejam explícitas no resumo abaixo.',
    '- Caso o estudante peça um exercício, proponha uma questão prática e só entregue o gabarito se ele pedir ou ao final de forma separada.',
    '',
    '=== MATERIAL BASE DA DISCIPLINA ===',
    knowledgeContent,
    '=== FIM DO MATERIAL BASE ===',
  ].join('\n');
}

export function createGeminiService({ apiKey, model = 'gemini-2.5-flash' } = {}) {
  const trimmedKey = String(apiKey || '').trim();
  const client = trimmedKey ? new GoogleGenAI({ apiKey: trimmedKey }) : null;

  return {
    model,
    async generateReply({ courseName, knowledgeContent, message, history = [] }) {
      if (!client) {
        const error = new Error(
          'Chave GEMINI_API_KEY não configurada no backend. Configure backend/.env para habilitar respostas reais da IA.'
        );
        error.status = 503;
        error.code = 'GEMINI_NOT_CONFIGURED';
        throw error;
      }

      const systemInstruction = buildSystemPrompt({ courseName, knowledgeContent });

      const recentHistory = history.slice(-10).map((item) => ({
        role: item.from === 'user' ? 'user' : 'model',
        parts: [{ text: item.text }],
      }));

      const contents = [
        ...recentHistory,
        {
          role: 'user',
          parts: [{ text: message }],
        },
      ];

      try {
        const response = await client.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction,
            temperature: 0.7,
            maxOutputTokens: 1024,
          },
        });

        const rawText = typeof response?.text === 'function' ? response.text() : response?.text;
        const reply = String(rawText || '').trim();

        if (!reply) {
          const emptyError = new Error('O modelo retornou uma resposta vazia. Tente reformular sua pergunta.');
          emptyError.status = 502;
          emptyError.code = 'EMPTY_AI_RESPONSE';
          throw emptyError;
        }

        return {
          reply,
          model,
        };
      } catch (err) {
        if (err.status) throw err;

        const apiError = new Error(
          'Não foi possível obter resposta do serviço de IA no momento. Tente novamente em instantes.'
        );
        apiError.status = 502;
        apiError.code = 'GEMINI_REQUEST_FAILED';
        apiError.cause = err;
        throw apiError;
      }
    },
  };
}
