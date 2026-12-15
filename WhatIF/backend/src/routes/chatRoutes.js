import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middleware/validate.js';
import {
  ALLOWED_CONTEXTS,
  getKnowledgeContext,
  listKnowledgeContexts,
} from '../services/knowledgeService.js';

const validCourseIds = Object.keys(ALLOWED_CONTEXTS);

const chatSchema = z.object({
  courseId: z.enum(validCourseIds, {
    errorMap: () => ({ message: 'Disciplina selecionada é inválida.' }),
  }),
  message: z
    .string({ required_error: 'Digite uma pergunta para continuar.' })
    .trim()
    .min(1, 'Digite uma pergunta para continuar.')
    .max(2000, 'A mensagem excede o limite de 2000 caracteres.'),
  history: z
    .array(
      z.object({
        from: z.enum(['user', 'bot']),
        text: z.string().trim().min(1).max(4000),
      })
    )
    .max(20)
    .optional()
    .default([]),
});

export function createChatRoutes({ authMiddleware, chatLimiter, geminiService }) {
  const router = Router();

  router.get('/contexts', authMiddleware, (_req, res) => {
    return res.status(200).json({ contexts: listKnowledgeContexts() });
  });

  router.post('/', authMiddleware, chatLimiter, validateBody(chatSchema), async (req, res, next) => {
    try {
      const { courseId, message, history } = req.validatedBody;
      const context = await getKnowledgeContext(courseId);
      const result = await geminiService.generateReply({
        courseId: context.id,
        courseName: context.name,
        knowledgeContent: context.content,
        message,
        history: history.slice(-10),
      });

      return res.status(200).json({
        reply: result.reply,
        courseId: context.id,
        model: result.model,
      });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}
