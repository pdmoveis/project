import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import {
  createUser,
  findUserByEmail,
  sanitizeUser,
  verifyPassword,
} from '../data/usersStore.js';
import { validateBody } from '../middleware/validate.js';

const loginSchema = z.object({
  email: z.string({ required_error: 'Informe o e-mail.' }).trim().email('E-mail inválido.'),
  password: z
    .string({ required_error: 'Informe a senha.' })
    .min(6, 'A senha deve ter pelo menos 6 caracteres.'),
});

const registerSchema = z.object({
  name: z
    .string({ required_error: 'Informe seu nome completo.' })
    .trim()
    .min(2, 'O nome deve ter pelo menos 2 caracteres.')
    .max(120, 'O nome é muito longo.'),
  course: z
    .string({ required_error: 'Informe seu curso.' })
    .trim()
    .min(2, 'O curso deve ter pelo menos 2 caracteres.')
    .max(120, 'O curso é muito longo.'),
  email: z.string({ required_error: 'Informe o e-mail.' }).trim().email('E-mail inválido.'),
  password: z
    .string({ required_error: 'Informe a senha.' })
    .min(6, 'A senha deve ter pelo menos 6 caracteres.')
    .max(128, 'A senha é muito longa.'),
});

function signToken(user, jwtSecret, jwtExpiresIn) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
    },
    jwtSecret,
    { expiresIn: jwtExpiresIn }
  );
}

export function createAuthRoutes({ jwtSecret, jwtExpiresIn, authMiddleware, authLimiter }) {
  const router = Router();

  router.post('/login', authLimiter, validateBody(loginSchema), (req, res) => {
    const { email, password } = req.validatedBody;
    const user = findUserByEmail(email);

    if (!user || !verifyPassword(user, password)) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
    }

    const safeUser = sanitizeUser(user);
    const token = signToken(safeUser, jwtSecret, jwtExpiresIn);

    return res.status(200).json({ token, user: safeUser });
  });

  router.post('/register', authLimiter, validateBody(registerSchema), (req, res, next) => {
    try {
      const safeUser = createUser(req.validatedBody);
      const token = signToken(safeUser, jwtSecret, jwtExpiresIn);
      return res.status(201).json({ token, user: safeUser });
    } catch (error) {
      return next(error);
    }
  });

  router.get('/me', authMiddleware, (req, res) => {
    return res.status(200).json({ user: req.user });
  });

  return router;
}
