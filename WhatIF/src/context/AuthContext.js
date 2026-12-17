import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getMeRequest, loginRequest, registerRequest } from '../services/api';
import { tokenStorage } from '../services/storage';

export const DEMO_CREDENTIALS = {
  email: 'joao.silva@discente.ifpe.edu.br',
  password: '123456',
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isHydrating, setIsHydrating] = useState(true);

  const clearSession = useCallback(async () => {
    await tokenStorage.removeToken();
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const storedToken = await tokenStorage.getToken();
        if (!storedToken) {
          return;
        }

        const data = await getMeRequest(storedToken);
        if (active && data?.user) {
          setToken(storedToken);
          setUser(data.user);
        }
      } catch {
        await tokenStorage.removeToken();
      } finally {
        if (active) {
          setIsHydrating(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const data = await loginRequest({ email, password });
    await tokenStorage.setToken(data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async ({ name, course, email, password }) => {
    const data = await registerRequest({ name, course, email, password });
    await tokenStorage.setToken(data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    await clearSession();
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isHydrating,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider.');
  }
  return ctx;
}
