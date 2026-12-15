import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DISCIPLINES, getChatContextById } from '../data/disciplines';
import { appStorage } from '../services/storage';

const StudyContext = createContext(null);

export function createChatMessage(from, text) {
  const now = Date.now();
  return {
    id: `${from}_${now}_${Math.random().toString(36).slice(2, 7)}`,
    from,
    text,
    createdAt: now,
  };
}

function buildWelcomeMessage(contextId) {
  const ctx = getChatContextById(contextId);
  const text =
    contextId === 'geral'
      ? 'Olá! Sou o assistente **WhatIF**. Posso ajudar com organização de estudos, revisões e dúvidas gerais do IFPE.'
      : `Olá! Estou com o material base de **${ctx.name}** carregado. Pode perguntar sobre conceitos, exemplos ou exercícios da disciplina.`;

  return {
    id: `welcome_${contextId}`,
    from: 'bot',
    text,
    isWelcome: true,
    createdAt: 0,
  };
}

export function StudyProvider({ children }) {
  const [completedIds, setCompletedIds] = useState([]);
  const [threadsByContext, setThreadsByContext] = useState({});
  const [notificationsEnabled, setNotificationsEnabledState] = useState(true);
  const [activeContextId, setActiveContextId] = useState('geral');
  const [chatDraft, setChatDraft] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    async function hydrateStudyData() {
      const [savedCompleted, savedThreads, savedPrefs] = await Promise.all([
        appStorage.getCompletedIds(),
        appStorage.getChatThreads(),
        appStorage.getPreferences(),
      ]);

      if (!active) return;
      setCompletedIds(Array.isArray(savedCompleted) ? savedCompleted : []);
      setThreadsByContext(savedThreads && typeof savedThreads === 'object' ? savedThreads : {});
      setNotificationsEnabledState(savedPrefs?.notificationsEnabled ?? true);
      setIsLoaded(true);
    }

    hydrateStudyData();
    return () => {
      active = false;
    };
  }, []);

  const toggleContentCompleted = useCallback((contentId) => {
    setCompletedIds((prev) => {
      const exists = prev.includes(contentId);
      const next = exists ? prev.filter((id) => id !== contentId) : [...prev, contentId];
      appStorage.saveCompletedIds(next).catch(() => {});
      return next;
    });
  }, []);

  const isContentCompleted = useCallback(
    (contentId) => completedIds.includes(contentId),
    [completedIds]
  );

  const getCourseProgress = useCallback(
    (courseId) => {
      const discipline = DISCIPLINES.find((item) => item.id === courseId);
      if (!discipline || discipline.contents.length === 0) return 0;
      const doneCount = discipline.contents.filter((c) => completedIds.includes(c.id)).length;
      return Math.round((doneCount / discipline.contents.length) * 100);
    },
    [completedIds]
  );

  const getCourseCompletedCount = useCallback(
    (courseId) => {
      const discipline = DISCIPLINES.find((item) => item.id === courseId);
      if (!discipline) return 0;
      return discipline.contents.filter((c) => completedIds.includes(c.id)).length;
    },
    [completedIds]
  );

  const totalContentsCount = useMemo(
    () => DISCIPLINES.reduce((acc, item) => acc + item.contents.length, 0),
    []
  );

  const completedCount = useMemo(
    () =>
      DISCIPLINES.reduce(
        (acc, item) => acc + item.contents.filter((c) => completedIds.includes(c.id)).length,
        0
      ),
    [completedIds]
  );

  const overallProgress = useMemo(() => {
    if (totalContentsCount === 0) return 0;
    return Math.round((completedCount / totalContentsCount) * 100);
  }, [completedCount, totalContentsCount]);

  const getMessagesForContext = useCallback(
    (contextId) => {
      const saved = threadsByContext[contextId];
      if (Array.isArray(saved) && saved.length > 0) {
        return saved;
      }
      return [buildWelcomeMessage(contextId)];
    },
    [threadsByContext]
  );

  const appendMessage = useCallback((contextId, message) => {
    setThreadsByContext((prev) => {
      const current =
        Array.isArray(prev[contextId]) && prev[contextId].length > 0
          ? prev[contextId]
          : [buildWelcomeMessage(contextId)];

      const nextThreads = {
        ...prev,
        [contextId]: [...current, message],
      };

      appStorage.saveChatThreads(nextThreads).catch(() => {});
      return nextThreads;
    });
  }, []);

  const clearThread = useCallback((contextId) => {
    setThreadsByContext((prev) => {
      const nextThreads = {
        ...prev,
        [contextId]: [buildWelcomeMessage(contextId)],
      };
      appStorage.saveChatThreads(nextThreads).catch(() => {});
      return nextThreads;
    });
  }, []);

  const openChatContext = useCallback((contextId, draftText = '') => {
    setActiveContextId(contextId || 'geral');
    if (draftText) {
      setChatDraft(draftText);
    }
  }, []);

  const setNotificationsEnabled = useCallback((value) => {
    setNotificationsEnabledState(value);
    appStorage.savePreferences({ notificationsEnabled: value }).catch(() => {});
  }, []);

  return (
    <StudyContext.Provider
      value={{
        isLoaded,
        completedIds,
        completedCount,
        totalContentsCount,
        overallProgress,
        toggleContentCompleted,
        isContentCompleted,
        getCourseProgress,
        getCourseCompletedCount,
        getMessagesForContext,
        appendMessage,
        clearThread,
        activeContextId,
        setActiveContextId,
        chatDraft,
        setChatDraft,
        openChatContext,
        notificationsEnabled,
        setNotificationsEnabled,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) {
    throw new Error('useStudy deve ser utilizado dentro de StudyProvider.');
  }
  return ctx;
}
