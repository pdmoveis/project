import { StyleSheet, Text, View } from 'react-native';
import { borderRadius, colors, spacing, typography } from '../theme/tokens';

const BADGE_VARIANTS = {
  primary: {
    bg: colors.primaryTint,
    text: colors.primary,
  },
  wood: {
    bg: colors.woodTint,
    text: colors.woodText,
  },
  success: {
    bg: colors.successTint,
    text: colors.success,
  },
  neutral: {
    bg: colors.surfaceMuted,
    text: colors.text,
  },
};

export function Badge({ label, variant = 'primary', style }) {
  const palette = BADGE_VARIANTS[variant] || BADGE_VARIANTS.primary;

  return (
    <View style={[styles.container, { backgroundColor: palette.bg }, style]}>
      <Text style={[styles.text, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.xs,
    lineHeight: typography.lineHeight.xs,
  },
});
