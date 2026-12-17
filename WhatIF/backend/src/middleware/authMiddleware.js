import jwt from 'jsonwebtoken';
import { findUserById, sanitizeUser } from '../data/usersStore.js';

export function createAuthMiddleware(jwtSecret) {
  return function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ error: 'Token de autenticação ausente ou inválido.' });
    }

    try {
      const payload = jwt.verify(token, jwtSecret);
      const user = findUserById(payload.sub);

      if (!user) {
        return res.status(401).json({ error: 'Sessão inválida ou usuário não encontrado.' });
      }

      req.user = sanitizeUser(user);
      return next();
    } catch {
      return res.status(401).json({ error: 'Sessão expirada ou token inválido.' });
    }
  };
}
