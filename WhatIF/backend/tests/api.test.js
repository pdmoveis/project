import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { createApp } from '../src/app.js';
import { resetStoreForTests } from '../src/data/usersStore.js';

async function startTestServer(options = {}) {
  const app = createApp(options);
  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const address = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${address.port}`,
      });
    });
  });
}

describe('WhatIF Backend API', () => {
  let server;
  let baseUrl;
  let capturedPrompts;

  beforeEach(async () => {
    resetStoreForTests();
    capturedPrompts = [];

    const mockGemini = {
      model: 'gemini-2.5-flash',
      async generateReply(payload) {
        capturedPrompts.push(payload);
        return {
          reply: `Resposta simulada para ${payload.courseName}: ${payload.message}`,
          model: 'gemini-2.5-flash',
        };
      },
    };

    const started = await startTestServer({
      geminiService: mockGemini,
      rateLimitOverrides: { authMax: 50, chatMax: 3 },
    });
    server = started.server;
    baseUrl = started.baseUrl;
  });

  afterEach(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /health retorna status ok', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'whatif-backend');
  });

  it('POST /auth/login autentica conta demo e rejeita senha inválida', async () => {
    const badRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'joao.silva@discente.ifpe.edu.br',
        password: 'errada',
      }),
    });
    assert.equal(badRes.status, 401);

    const okRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'joao.silva@discente.ifpe.edu.br',
        password: '123456',
      }),
    });
    assert.equal(okRes.status, 200);
    const data = await okRes.json();
    assert.ok(data.token);
    assert.equal(data.user.email, 'joao.silva@discente.ifpe.edu.br');
    assert.equal(data.user.passwordHash, undefined);
  });

  it('POST /auth/register cria usuário, valida payload e bloqueia e-mail duplicado', async () => {
    const invalidRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'A',
        course: 'ADS',
        email: 'invalido',
        password: '123',
      }),
    });
    assert.equal(invalidRes.status, 400);

    const createRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Ana Beatriz',
        course: 'ADS • IFPE Campus Paulista',
        email: 'ana.beatriz@discente.ifpe.edu.br',
        password: 'segredo123',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.ok(created.token);
    assert.equal(created.user.name, 'Ana Beatriz');

    const dupRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Ana Beatriz',
        course: 'ADS',
        email: 'ana.beatriz@discente.ifpe.edu.br',
        password: 'segredo123',
      }),
    });
    assert.equal(dupRes.status, 409);
  });

  it('GET /auth/me exige token JWT válido', async () => {
    const unauth = await fetch(`${baseUrl}/auth/me`);
    assert.equal(unauth.status, 401);

    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'joao.silva@discente.ifpe.edu.br',
        password: '123456',
      }),
    });
    const { token } = await loginRes.json();

    const meRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(meRes.status, 200);
    const meBody = await meRes.json();
    assert.equal(meBody.user.name, 'João Silva');
  });

  it('POST /chat protege com JWT, valida disciplina, injeta .md e aplica rate limit', async () => {
    const noTokenRes = await fetch(`${baseUrl}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: 'programacao-web', message: 'O que é Flexbox?' }),
    });
    assert.equal(noTokenRes.status, 401);

    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'joao.silva@discente.ifpe.edu.br',
        password: '123456',
      }),
    });
    const { token } = await loginRes.json();

    const badCourseRes = await fetch(`${baseUrl}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ courseId: '../etc/passwd', message: 'oi' }),
    });
    assert.equal(badCourseRes.status, 400);

    const chatRes1 = await fetch(`${baseUrl}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        courseId: 'programacao-web',
        message: 'Explique Flexbox de forma simples.',
        history: [{ from: 'bot', text: 'Olá!' }],
      }),
    });
    assert.equal(chatRes1.status, 200);
    const chatBody = await chatRes1.json();
    assert.equal(chatBody.courseId, 'programacao-web');
    assert.match(chatBody.reply, /Programação Web/);

    assert.equal(capturedPrompts.length, 1);
    assert.match(capturedPrompts[0].knowledgeContent, /HTML5 Semântico/i);
    assert.match(capturedPrompts[0].knowledgeContent, /Flexbox/i);

    const chatRes2 = await fetch(`${baseUrl}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        courseId: 'banco-de-dados',
        message: 'O que é 3FN?',
      }),
    });
    assert.equal(chatRes2.status, 200);

    const limitedRes = await fetch(`${baseUrl}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        courseId: 'geral',
        message: 'Terceira mensagem deve bater no rate limit',
      }),
    });
    assert.equal(limitedRes.status, 429);
  });
});
