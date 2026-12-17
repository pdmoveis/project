import { getEnv } from './config/env.js';
import { createApp } from './app.js';

const env = getEnv();
const app = createApp();

app.listen(env.port, () => {
  console.log(`WhatIF backend rodando em http://localhost:${env.port}`);
  if (!env.geminiApiKey) {
    console.warn('Aviso: GEMINI_API_KEY não configurada em backend/.env. O endpoint /chat retornará 503 até a chave ser definida.');
  }
});
