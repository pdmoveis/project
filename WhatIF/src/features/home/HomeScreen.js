import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, ProgressBar, ScreenContainer } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { useStudy } from '../../context/StudyContext';
import { DISCIPLINES } from '../../data/disciplines';
import { borderRadius, colors, spacing, typography } from '../../theme/tokens';

export function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const {
    overallProgress,
    completedCount,
    totalContentsCount,
    getCourseProgress,
    getCourseCompletedCount,
    openChatContext,
  } = useStudy();

  const firstName = user?.name?.split(' ')[0] || 'estudante';

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Olá, {firstName}</Text>
          <Text style={styles.subtitle}>
            Acompanhe seus materiais e tire dúvidas com contexto de cada disciplina.
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryTopRow}>
            <View style={styles.summaryTextGroup}>
              <Text style={styles.summaryLabel}>Progresso geral</Text>
              <Text style={styles.summaryValue}>{overallProgress}%</Text>
            </View>
            <Badge
              label={`${completedCount} de ${totalContentsCount} materiais`}
              variant="wood"
            />
          </View>
          <ProgressBar value={overallProgress} tone="soft" />
          <View style={styles.metricsFooter}>
            <View style={styles.metricItem}>
              <Ionicons name="book-outline" size={16} color={colors.primary} />
              <Text style={styles.metricText}>{DISCIPLINES.length} disciplinas ativas</Text>
            </View>
            <Pressable
              hitSlop={6}
              onPress={() => navigation.navigate('CoursesTab')}
            >
              <Text style={styles.inlineLink}>Ver todas</Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={() => {
            openChatContext('geral');
            navigation.navigate('Chat');
          }}
          style={({ pressed }) => [styles.assistantCard, pressed && styles.assistantCardPressed]}
        >
          <View style={styles.assistantHeader}>
            <View style={styles.assistantIconBox}>
              <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.textOnPrimary} />
            </View>
            <Badge label="IA Contextual" variant="primary" />
          </View>
          <Text style={styles.assistantTitle}>Assistente WhatIF</Text>
          <Text style={styles.assistantBody}>
            Pergunte sobre códigos, fórmulas ou peça resumos e exercícios alinhados ao material da turma.
          </Text>
          <View style={styles.assistantCta}>
            <Text style={styles.assistantCtaText}>Iniciar conversa</Text>
            <Ionicons name="arrow-forward" size={16} color={colors.primary} />
          </View>
        </Pressable>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Suas disciplinas</Text>
        </View>

        <View style={styles.disciplineList}>
          {DISCIPLINES.map((discipline) => {
            const progress = getCourseProgress(discipline.id);
            const doneCount = getCourseCompletedCount(discipline.id);

            return (
              <Pressable
                key={discipline.id}
                onPress={() =>
                  navigation.navigate('CoursesTab', {
                    screen: 'CourseDetail',
                    params: { courseId: discipline.id },
                  })
                }
                style={({ pressed }) => [
                  styles.disciplineRow,
                  pressed && styles.rowPressed,
                ]}
              >
                <View style={styles.disciplineIconBox}>
                  <Ionicons name={discipline.icon} size={20} color={colors.primary} />
                </View>

                <View style={styles.disciplineInfo}>
                  <View style={styles.disciplineTopLine}>
                    <Text style={styles.disciplineName}>{discipline.name}</Text>
                    <Text style={styles.disciplinePercent}>{progress}%</Text>
                  </View>
                  <Text style={styles.disciplineMeta}>
                    {discipline.teacher} • {doneCount}/{discipline.contents.length} concluídos
                  </Text>
                  <ProgressBar value={progress} height={6} />
                </View>

                <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
    gap: spacing.xl,
  },
  header: {
    gap: spacing.xs,
  },
  greeting: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['2xl'],
    lineHeight: typography.lineHeight['2xl'],
    color: colors.text,
  },
  subtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.base,
    color: colors.textSecondary,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  summaryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  summaryTextGroup: {
    gap: 2,
  },
  summaryLabel: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['2xl'],
    lineHeight: typography.lineHeight['2xl'],
    color: colors.text,
  },
  metricsFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.xs,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metricText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  inlineLink: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.sm,
    color: colors.primary,
  },
  assistantCard: {
    backgroundColor: colors.primaryTint,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.primarySoft,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  assistantCardPressed: {
    opacity: 0.92,
  },
  assistantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  assistantIconBox: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  assistantTitle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.lg,
    lineHeight: typography.lineHeight.lg,
    color: colors.text,
  },
  assistantBody: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.sm + 2,
    color: colors.text,
  },
  assistantCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  assistantCtaText: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.sm,
    color: colors.primary,
  },
  sectionHeader: {
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.lg,
    lineHeight: typography.lineHeight.lg,
    color: colors.text,
  },
  disciplineList: {
    gap: spacing.md,
  },
  disciplineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  rowPressed: {
    backgroundColor: colors.woodTint,
  },
  disciplineIconBox: {
    width: 42,
    height: 42,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disciplineInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  disciplineTopLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  disciplineName: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.base,
    color: colors.text,
  },
  disciplinePercent: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.sm,
    color: colors.primary,
  },
  disciplineMeta: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginBottom: 2,
  },
});
