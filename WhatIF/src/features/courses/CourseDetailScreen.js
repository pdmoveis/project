import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Button, ProgressBar, ScreenContainer } from '../../components';
import { useStudy } from '../../context/StudyContext';
import { DISCIPLINES, getDisciplineById } from '../../data/disciplines';
import { borderRadius, colors, spacing, typography } from '../../theme/tokens';

const TYPE_ICONS = {
  PDF: 'document-text-outline',
  Vídeo: 'play-circle-outline',
  Link: 'globe-outline',
};

export function CourseDetailScreen({ navigation, route }) {
  const courseId = route?.params?.courseId;
  const discipline = getDisciplineById(courseId) || DISCIPLINES[0];
  const {
    isContentCompleted,
    toggleContentCompleted,
    getCourseProgress,
    getCourseCompletedCount,
    openChatContext,
  } = useStudy();
  const [openError, setOpenError] = useState('');

  const progress = getCourseProgress(discipline.id);
  const doneCount = getCourseCompletedCount(discipline.id);

  const openMaterialUrl = async (url) => {
    setOpenError('');
    try {
      if (Platform.OS === 'web') {
        await Linking.openURL(url);
      } else {
        await WebBrowser.openBrowserAsync(url);
      }
    } catch {
      try {
        await Linking.openURL(url);
      } catch {
        setOpenError('Não foi possível abrir o link deste material no dispositivo.');
      }
    }
  };

  const askAbout = (prefillPrompt = '') => {
    openChatContext(discipline.id, prefillPrompt);
    navigation.navigate('Chat');
  };

  return (
    <ScreenContainer>
      <View style={styles.topBar}>
        <Pressable
          accessibilityLabel="Voltar para disciplinas"
          hitSlop={8}
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={20} color={colors.text} />
          <Text style={styles.backLabel}>Disciplinas</Text>
        </Pressable>
        <Badge label={discipline.code} variant="wood" />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.heroCard}>
          <View style={styles.heroHeader}>
            <View style={styles.iconBox}>
              <Ionicons name={discipline.icon} size={22} color={colors.primary} />
            </View>
            <View style={styles.heroTitles}>
              <Text style={styles.title}>{discipline.name}</Text>
              <Text style={styles.teacher}>
                {discipline.teacher} • {discipline.semester}
              </Text>
            </View>
          </View>

          <Text style={styles.summary}>{discipline.summary}</Text>

          <View style={styles.progressBlock}>
            <View style={styles.progressLabels}>
              <Text style={styles.progressMeta}>
                {doneCount} de {discipline.contents.length} materiais concluídos
              </Text>
              <Text style={styles.progressValue}>{progress}%</Text>
            </View>
            <ProgressBar value={progress} />
          </View>

          <Button
            title="Perguntar ao WhatIF sobre esta disciplina"
            icon="chatbubble-ellipses-outline"
            onPress={() => askAbout('')}
          />
        </View>

        {openError ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
            <Text style={styles.errorText}>{openError}</Text>
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>Materiais de estudo</Text>

        <View style={styles.materialList}>
          {discipline.contents.map((item) => {
            const done = isContentCompleted(item.id);
            const iconName = TYPE_ICONS[item.type] || 'document-outline';

            return (
              <View key={item.id} style={styles.materialCard}>
                <Pressable
                  onPress={() => openMaterialUrl(item.url)}
                  style={styles.materialHeader}
                >
                  <View style={styles.materialTypeRow}>
                    <Badge label={item.type} variant="wood" />
                    <Text style={styles.durationText}>{item.duration}</Text>
                  </View>

                  <View style={styles.materialTitleRow}>
                    <Ionicons name={iconName} size={18} color={colors.primary} />
                    <Text style={styles.materialTitle}>{item.title}</Text>
                    <Ionicons name="open-outline" size={16} color={colors.textSecondary} />
                  </View>

                  <Text style={styles.materialDescription}>{item.description}</Text>
                </Pressable>

                <View style={styles.materialActions}>
                  <Pressable
                    onPress={() => toggleContentCompleted(item.id)}
                    style={[
                      styles.actionPill,
                      done ? styles.actionPillDone : styles.actionPillDefault,
                    ]}
                  >
                    <Ionicons
                      name={done ? 'checkmark-circle' : 'ellipse-outline'}
                      size={16}
                      color={done ? colors.success : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.actionPillText,
                        done && styles.actionPillTextDone,
                      ]}
                    >
                      {done ? 'Concluído' : 'Marcar concluído'}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => askAbout(item.suggestedPrompt)}
                    style={[styles.actionPill, styles.askPill]}
                  >
                    <Ionicons name="sparkles-outline" size={15} color={colors.primary} />
                    <Text style={styles.askPillText}>Tirar dúvida</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  backLabel: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.base,
    color: colors.text,
  },
  container: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitles: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.xl,
    lineHeight: typography.lineHeight.xl,
    color: colors.text,
  },
  teacher: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  summary: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.sm + 3,
    color: colors.textSecondary,
  },
  progressBlock: {
    gap: spacing.xs,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressMeta: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
  },
  progressValue: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.xs,
    color: colors.primary,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.errorTint,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  errorText: {
    flex: 1,
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    color: colors.error,
  },
  sectionTitle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.lg,
    color: colors.text,
    marginTop: spacing.xs,
  },
  materialList: {
    gap: spacing.md,
  },
  materialCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  materialHeader: {
    gap: spacing.xs,
  },
  materialTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  durationText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
  },
  materialTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  materialTitle: {
    flex: 1,
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.base,
    color: colors.text,
  },
  materialDescription: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.sm + 2,
    color: colors.textSecondary,
  },
  materialActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },
  actionPillDefault: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  actionPillDone: {
    backgroundColor: colors.successTint,
    borderWidth: 1,
    borderColor: colors.success,
  },
  actionPillText: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
  },
  actionPillTextDone: {
    color: colors.success,
  },
  askPill: {
    backgroundColor: colors.primaryTint,
    borderWidth: 1,
    borderColor: colors.primarySoft,
  },
  askPillText: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.xs,
    color: colors.primary,
  },
});
