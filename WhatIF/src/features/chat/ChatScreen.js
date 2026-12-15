import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MarkdownText, ScreenContainer } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { createChatMessage, useStudy } from '../../context/StudyContext';
import { CHAT_CONTEXTS, getChatContextById } from '../../data/disciplines';
import { sendChatMessage } from '../../services/api';
import { borderRadius, colors, spacing, typography } from '../../theme/tokens';

export function ChatScreen() {
  const { token, logout } = useAuth();
  const {
    activeContextId,
    setActiveContextId,
    chatDraft,
    setChatDraft,
    getMessagesForContext,
    appendMessage,
    clearThread,
  } = useStudy();

  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [failedPayload, setFailedPayload] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const listRef = useRef(null);

  const activeContext = getChatContextById(activeContextId);
  const messages = getMessagesForContext(activeContextId);
  const hasUserMessages = messages.some((msg) => msg.from === 'user');

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  };

  const handleCopy = async (messageId, text) => {
    try {
      await Clipboard.setStringAsync(text);
      setCopiedId(messageId);
      setTimeout(() => {
        setCopiedId((current) => (current === messageId ? null : current));
      }, 1800);
    } catch {
      // Ignora erro de área de transferência
    }
  };

  const dispatchQuestion = async ({ textToSend, contextId, skipUserAppend = false }) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    setSendError('');
    setFailedPayload(null);

    const historyForApi = messages
      .filter((msg) => !msg.isWelcome)
      .slice(-10)
      .map((msg) => ({ from: msg.from, text: msg.text }));

    if (!skipUserAppend) {
      appendMessage(contextId, createChatMessage('user', trimmed));
      setChatDraft('');
      scrollToBottom();
    }

    setIsSending(true);
    try {
      const response = await sendChatMessage({
        token,
        courseId: contextId,
        message: trimmed,
        history: historyForApi,
      });

      appendMessage(contextId, createChatMessage('bot', response.reply));
      scrollToBottom();
    } catch (error) {
      if (error.status === 401) {
        await logout();
        return;
      }

      setSendError(error.message || 'Erro ao conversar com o assistente.');
      setFailedPayload({ textToSend: trimmed, contextId });
    } finally {
      setIsSending(false);
    }
  };

  const handleSelectContext = (contextId) => {
    setActiveContextId(contextId);
    setConfirmClear(false);
    setSendError('');
    setFailedPayload(null);
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerTitleGroup}>
            <Text style={styles.title}>Chat WhatIF</Text>
            <Text style={styles.subtitle} numberOfLines={1}>
              Contexto: {activeContext.name}
            </Text>
          </View>

          {hasUserMessages ? (
            confirmClear ? (
              <View style={styles.confirmRow}>
                <Pressable
                  onPress={() => {
                    clearThread(activeContextId);
                    setConfirmClear(false);
                    setSendError('');
                  }}
                  style={styles.confirmYes}
                >
                  <Text style={styles.confirmYesText}>Confirmar</Text>
                </Pressable>
                <Pressable
                  onPress={() => setConfirmClear(false)}
                  style={styles.confirmNo}
                >
                  <Text style={styles.confirmNoText}>Cancelar</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                hitSlop={8}
                onPress={() => setConfirmClear(true)}
                style={styles.clearButton}
              >
                <Ionicons name="trash-outline" size={16} color={colors.textSecondary} />
                <Text style={styles.clearButtonText}>Limpar</Text>
              </Pressable>
            )
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.contextStrip}
        >
          {CHAT_CONTEXTS.map((ctx) => {
            const selected = ctx.id === activeContextId;
            return (
              <Pressable
                key={ctx.id}
                onPress={() => handleSelectContext(ctx.id)}
                style={[styles.contextChip, selected && styles.contextChipSelected]}
              >
                <Ionicons
                  name={ctx.icon}
                  size={15}
                  color={selected ? colors.textOnPrimary : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.contextChipText,
                    selected && styles.contextChipTextSelected,
                  ]}
                >
                  {ctx.shortName}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          onContentSizeChange={scrollToBottom}
          renderItem={({ item }) => {
            const isUser = item.from === 'user';
            const isCopied = copiedId === item.id;

            return (
              <View
                style={[
                  styles.bubbleWrapper,
                  isUser ? styles.userWrapper : styles.botWrapper,
                ]}
              >
                <View style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}>
                  <MarkdownText inverse={isUser}>{item.text}</MarkdownText>
                </View>

                {!isUser && !item.isWelcome ? (
                  <Pressable
                    hitSlop={6}
                    onPress={() => handleCopy(item.id, item.text)}
                    style={styles.copyButton}
                  >
                    <Ionicons
                      name={isCopied ? 'checkmark-outline' : 'copy-outline'}
                      size={13}
                      color={isCopied ? colors.success : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.copyText,
                        isCopied && styles.copyTextDone,
                      ]}
                    >
                      {isCopied ? 'Copiado' : 'Copiar'}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            );
          }}
          ListFooterComponent={
            <View style={styles.footerArea}>
              {!hasUserMessages ? (
                <View style={styles.suggestionsBlock}>
                  <Text style={styles.suggestionsHeading}>Sugestões para começar</Text>
                  <View style={styles.suggestionsList}>
                    {activeContext.suggestedQuestions.map((question, index) => (
                      <Pressable
                        key={index}
                        onPress={() =>
                          dispatchQuestion({
                            textToSend: question,
                            contextId: activeContextId,
                          })
                        }
                        style={({ pressed }) => [
                          styles.suggestionChip,
                          pressed && styles.suggestionChipPressed,
                        ]}
                      >
                        <Text style={styles.suggestionText}>{question}</Text>
                        <Ionicons name="arrow-up-circle-outline" size={18} color={colors.primary} />
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : null}

              {isSending ? (
                <View style={styles.typingBubble}>
                  <ActivityIndicator size="small" color={colors.primary} />
                  <Text style={styles.typingText}>
                    Analisando o material de {activeContext.shortName}...
                  </Text>
                </View>
              ) : null}

              {sendError ? (
                <View style={styles.errorCard}>
                  <View style={styles.errorHeader}>
                    <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
                    <Text style={styles.errorTitle}>{sendError}</Text>
                  </View>
                  {failedPayload ? (
                    <Pressable
                      onPress={() =>
                        dispatchQuestion({
                          textToSend: failedPayload.textToSend,
                          contextId: failedPayload.contextId,
                          skipUserAppend: true,
                        })
                      }
                      style={styles.retryButton}
                    >
                      <Ionicons name="refresh-outline" size={15} color={colors.primary} />
                      <Text style={styles.retryText}>Tentar novamente</Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
            </View>
          }
        />

        <View style={styles.composerBar}>
          <TextInput
            value={chatDraft}
            onChangeText={setChatDraft}
            placeholder={`Pergunte sobre ${activeContext.shortName}...`}
            placeholderTextColor={colors.textSecondary}
            multiline
            maxLength={2000}
            style={styles.composerInput}
          />
          <Pressable
            accessibilityLabel="Enviar mensagem"
            disabled={!chatDraft.trim() || isSending}
            onPress={() =>
              dispatchQuestion({
                textToSend: chatDraft,
                contextId: activeContextId,
              })
            }
            style={({ pressed }) => [
              styles.sendButton,
              (!chatDraft.trim() || isSending) && styles.sendButtonDisabled,
              pressed && chatDraft.trim() && !isSending && styles.sendButtonPressed,
            ]}
          >
            <Ionicons name="send" size={18} color={colors.textOnPrimary} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
  },
  headerTitleGroup: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.lg,
    color: colors.text,
  },
  subtitle: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  clearButtonText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  confirmYes: {
    backgroundColor: colors.errorTint,
    borderWidth: 1,
    borderColor: colors.error,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  confirmYesText: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.xs,
    color: colors.error,
  },
  confirmNo: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  confirmNoText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs,
    color: colors.text,
  },
  contextStrip: {
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  contextChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  contextChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  contextChipText: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.xs,
    color: colors.text,
  },
  contextChipTextSelected: {
    color: colors.textOnPrimary,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  bubbleWrapper: {
    maxWidth: '88%',
    gap: 4,
  },
  userWrapper: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  botWrapper: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  bubble: {
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  userBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
  },
  copyText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
  },
  copyTextDone: {
    color: colors.success,
  },
  footerArea: {
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  suggestionsBlock: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  suggestionsHeading: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
  },
  suggestionsList: {
    gap: spacing.sm,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  suggestionChipPressed: {
    backgroundColor: colors.primaryTint,
    borderColor: colors.primarySoft,
  },
  suggestionText: {
    flex: 1,
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.sm + 2,
    color: colors.text,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  typingText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  errorCard: {
    backgroundColor: colors.errorTint,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  errorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  errorTitle: {
    flex: 1,
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.sm + 2,
    color: colors.error,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  retryText: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.xs,
    color: colors.primary,
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  composerInput: {
    flex: 1,
    minHeight: 44,
    maxHeight: 112,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.base,
    color: colors.text,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  sendButtonDisabled: {
    backgroundColor: colors.disabled,
  },
});
