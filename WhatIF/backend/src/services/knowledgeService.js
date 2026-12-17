import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const KNOWLEDGE_DIR = path.resolve(__dirname, '../../knowledge');

export const ALLOWED_CONTEXTS = Object.freeze({
  geral: {
    id: 'geral',
    name: 'Geral',
    fileName: 'geral.md',
  },
  'programacao-web': {
    id: 'programacao-web',
    name: 'Programação Web',
    fileName: 'programacao-web.md',
  },
  'matematica-aplicada': {
    id: 'matematica-aplicada',
    name: 'Matemática Aplicada',
    fileName: 'matematica-aplicada.md',
  },
  'banco-de-dados': {
    id: 'banco-de-dados',
    name: 'Banco de Dados',
    fileName: 'banco-de-dados.md',
  },
});

const knowledgeCache = new Map();

export function listKnowledgeContexts() {
  return Object.values(ALLOWED_CONTEXTS).map(({ id, name }) => ({ id, name }));
}

export async function getKnowledgeContext(courseId) {
  const entry = ALLOWED_CONTEXTS[courseId];
  if (!entry) {
    const error = new Error('Contexto de disciplina inválido.');
    error.status = 400;
    error.code = 'INVALID_COURSE_CONTEXT';
    throw error;
  }

  if (knowledgeCache.has(entry.id)) {
    return {
      id: entry.id,
      name: entry.name,
      content: knowledgeCache.get(entry.id),
    };
  }

  const filePath = path.join(KNOWLEDGE_DIR, entry.fileName);
  const content = await fs.readFile(filePath, 'utf8');
  knowledgeCache.set(entry.id, content);

  return {
    id: entry.id,
    name: entry.name,
    content,
  };
}
