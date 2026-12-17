import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { getEnv } from './config/env.js';
import { createAuthMiddleware } from './middleware/authMiddleware.js';
import { createRateLimiters } from './middleware/rateLimiters.js';
import { createAuthRoutes } from './routes/authRoutes.js';
import { createChatRoutes } from './routes/chatRoutes.js';
import { createGeminiService } from './services/geminiService.js';

export function createApp({ geminiService, rateLimitOverrides } = {}) {
  const env = getEnv();
  const app = express();

  const resolvedGemini =
    geminiService ||
    createGeminiService({
      apiKey: env.geminiApiKey,
      model: env.geminiModel,
    });

  const authMiddleware = createAuthMiddleware(env.jwtSecret);
  const { authLimiter, chatLimiter } = createRateLimiters(rateLimitOverrides);

  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigin === '*' ? true : env.corsOrigin.split(',').map((s) => s.trim()),
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'whatif-backend',
      aiConfigured: Boolean(env.geminiApiKey),
      model: env.geminiModel,
    });
  });

  app.use(
    '/auth',
    createAuthRoutes({
      jwtSecret: env.jwtSecret,
      jwtExpiresIn: env.jwtExpiresIn,
      authMiddleware,
      authLimiter,
    })
  );

  app.use(
    '/chat',
    createChatRoutes({
      authMiddleware,
      chatLimiter,
      geminiService: resolvedGemini,
    })
  );

  app.use((_req, res) => {
    res.status(404).json({ error: 'Rota não encontrada.' });
  });

  app.use((err, _req, res, _next) => {
    const status = Number(err.status) || 500;
    const message =
      status >= 500 && !err.code
        ? 'Erro interno inesperado no servidor.'
        : err.message || 'Erro ao processar requisição.';

    if (status >= 500 && process.env.NODE_ENV !== 'test') {
      console.error(`[WhatIF API Error] ${err.code || status}:`, err.message);
    }

    res.status(status).json({
      error: message,
      ...(err.code ? { code: err.code } : {}),
    });
  });

  return app;
}
