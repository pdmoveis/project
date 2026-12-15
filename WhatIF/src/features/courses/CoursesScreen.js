import { Ionicons } from '@expo/vector-icons';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge, ProgressBar, ScreenContainer } from '../../components';
import { useStudy } from '../../context/StudyContext';
import { DISCIPLINES } from '../../data/disciplines';
import { borderRadius, colors, spacing, typography } from '../../theme/tokens';

export function CoursesScreen({ navigation }) {
  const { getCourseProgress, getCourseCompletedCount } = useStudy();

  return (
    <ScreenContainer>
      <FlatList
        data={DISCIPLINES}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Disciplinas</Text>
            <Text style={styles.subtitle}>
              Acesse materiais de apoio, marque o que já estudou e pergunte ao WhatIF.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const progress = getCourseProgress(item.id);
          const doneCount = getCourseCompletedCount(item.id);

          return (
            <Pressable
              onPress={() => navigation.navigate('CourseDetail', { courseId: item.id })}
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            >
              <View style={styles.cardTop}>
                <View style={styles.iconBox}>
                  <Ionicons name={item.icon} size={22} color={colors.primary} />
                </View>
                <Badge label={item.code} variant="wood" />
              </View>

              <View style={styles.titleBlock}>
                <Text style={styles.courseName}>{item.name}</Text>
                <Text style={styles.teacher}>{item.teacher}</Text>
              </View>

              <Text style={styles.summary} numberOfLines={2}>
                {item.summary}
              </Text>

              <View style={styles.progressSection}>
                <View style={styles.progressLabels}>
                  <Text style={styles.progressText}>
                    {doneCount} de {item.contents.length} materiais concluídos
                  </Text>
                  <Text style={styles.progressPercent}>{progress}%</Text>
                </View>
                <ProgressBar value={progress} />
              </View>
            </Pressable>
          );
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  header: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  title: {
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardPressed: {
    backgroundColor: colors.woodTint,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    gap: 2,
  },
  courseName: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.lg,
    lineHeight: typography.lineHeight.lg,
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
    lineHeight: typography.lineHeight.sm + 2,
    color: colors.textSecondary,
  },
  progressSection: {
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
  },
  progressPercent: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.xs,
    color: colors.primary,
  },
});
