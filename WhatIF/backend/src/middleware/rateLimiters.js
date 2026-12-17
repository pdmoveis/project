import { rateLimit } from 'express-rate-limit';

export function createRateLimiters(overrides = {}) {
  const windowMs = overrides.windowMs ?? 15 * 60 * 1000;

  const authLimiter = rateLimit({
    windowMs,
    max: overrides.authMax ?? 25,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Muitas tentativas de autenticação. Aguarde alguns minutos e tente novamente.',
    },
  });

  const chatLimiter = rateLimit({
    windowMs,
    max: overrides.chatMax ?? 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Limite de mensagens atingido no momento. Aguarde alguns instantes antes de continuar.',
    },
  });

  return { authLimiter, chatLimiter };
}
