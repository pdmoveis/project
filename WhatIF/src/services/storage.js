import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEYS = {
  AUTH_TOKEN: 'whatif_auth_token',
  CHAT_THREADS: '@whatif:chat_threads',
  COMPLETED_IDS: '@whatif:completed_contents',
  PREFERENCES: '@whatif:preferences',
};

const isWeb = Platform.OS === 'web';

export const tokenStorage = {
  async getToken() {
    if (!isWeb) {
      try {
        const secureValue = await SecureStore.getItemAsync(KEYS.AUTH_TOKEN);
        if (secureValue) return secureValue;
      } catch {
        // Fallback para AsyncStorage se SecureStore falhar no ambiente
      }
    }
    return AsyncStorage.getItem(KEYS.AUTH_TOKEN);
  },

  async setToken(token) {
    if (!isWeb) {
      try {
        await SecureStore.setItemAsync(KEYS.AUTH_TOKEN, token);
        return;
      } catch {
        // Fallback para AsyncStorage se SecureStore falhar no ambiente
      }
    }
    await AsyncStorage.setItem(KEYS.AUTH_TOKEN, token);
  },

  async removeToken() {
    if (!isWeb) {
      try {
        await SecureStore.deleteItemAsync(KEYS.AUTH_TOKEN);
      } catch {
        // Ignora erro ao limpar SecureStore
      }
    }
    await AsyncStorage.removeItem(KEYS.AUTH_TOKEN);
  },
};

async function readJson(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function writeJson(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export const appStorage = {
  getChatThreads() {
    return readJson(KEYS.CHAT_THREADS, {});
  },
  saveChatThreads(threads) {
    return writeJson(KEYS.CHAT_THREADS, threads);
  },
  getCompletedIds() {
    return readJson(KEYS.COMPLETED_IDS, []);
  },
  saveCompletedIds(ids) {
    return writeJson(KEYS.COMPLETED_IDS, ids);
  },
  getPreferences() {
    return readJson(KEYS.PREFERENCES, { notificationsEnabled: true });
  },
  savePreferences(prefs) {
    return writeJson(KEYS.PREFERENCES, prefs);
  },
};
