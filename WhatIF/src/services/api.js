import { Platform } from 'react-native';

export function getApiBaseUrl() {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3333';
  }

  return 'http://localhost:3333';
}

export const API_BASE_URL = getApiBaseUrl();

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'API_ERROR' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function request(path, { method = 'GET', body, token, timeoutMs = 15000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const headers = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const text = await response.text();
    let payload = null;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = null;
      }
    }

    if (!response.ok) {
      const errorMessage =
        payload?.error ||
        (response.status === 401
          ? 'Sua sessão expirou. Faça login novamente.'
          : 'Não foi possível concluir a solicitação.');
      throw new ApiError(errorMessage, {
        status: response.status,
        code: payload?.code || 'HTTP_ERROR',
      });
    }

    return payload;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error?.name === 'AbortError') {
      throw new ApiError(
        'O servidor demorou para responder. Verifique sua conexão e tente novamente.',
        { status: 408, code: 'TIMEOUT' }
      );
    }

    throw new ApiError(
      `Não foi possível conectar ao backend (${API_BASE_URL}). Verifique se o servidor está rodando.`,
      { status: 0, code: 'NETWORK_ERROR' }
    );
  } finally {
    clearTimeout(timer);
  }
}

export function loginRequest({ email, password }) {
  return request('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export function registerRequest({ name, course, email, password }) {
  return request('/auth/register', {
    method: 'POST',
    body: { name, course, email, password },
  });
}

export function getMeRequest(token) {
  return request('/auth/me', {
    method: 'GET',
    token,
  });
}

export function sendChatMessage({ token, courseId, message, history }) {
  return request('/chat', {
    method: 'POST',
    token,
    timeoutMs: 30000,
    body: {
      courseId,
      message,
      history,
    },
  });
}

export function checkHealth() {
  return request('/health', {
    method: 'GET',
    timeoutMs: 5000,
  });
}
