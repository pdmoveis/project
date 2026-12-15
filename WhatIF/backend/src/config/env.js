import 'dotenv/config';

const DEFAULT_DEV_JWT_SECRET = 'whatif-dev-secret-change-before-production';

export function getEnv() {
  const port = Number(process.env.PORT) || 3333;
  const jwtSecret = process.env.JWT_SECRET?.trim() || DEFAULT_DEV_JWT_SECRET;
  const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || '';
  const geminiModel = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  const corsOrigin = process.env.CORS_ORIGIN?.trim() || '*';

  return {
    port,
    jwtSecret,
    jwtExpiresIn: '7d',
    geminiApiKey,
    geminiModel,
    corsOrigin,
  };
}
