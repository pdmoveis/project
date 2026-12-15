import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { borderRadius, colors, spacing, typography } from '../theme/tokens';

const VARIANT_STYLES = {
  primary: {
    container: { backgroundColor: colors.primary },
    pressed: { backgroundColor: colors.primaryPressed },
    text: { color: colors.textOnPrimary },
    iconColor: colors.textOnPrimary,
  },
  secondary: {
    container: { backgroundColor: colors.surfaceMuted },
    pressed: { backgroundColor: colors.borderStrong },
    text: { color: colors.text },
    iconColor: colors.text,
  },
  outline: {
    container: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.primary,
    },
    pressed: { backgroundColor: colors.primaryTint },
    text: { color: colors.primary },
    iconColor: colors.primary,
  },
  ghost: {
    container: { backgroundColor: 'transparent' },
    pressed: { backgroundColor: colors.surfaceMuted },
    text: { color: colors.primary },
    iconColor: colors.primary,
  },
  danger: {
    container: {
      backgroundColor: colors.errorTint,
      borderWidth: 1,
      borderColor: colors.error,
    },
    pressed: { opacity: 0.85 },
    text: { color: colors.error },
    iconColor: colors.error,
  },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  disabled = false,
  fullWidth = true,
  style,
}) {
  const palette = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        size === 'sm' ? styles.sizeSm : styles.sizeMd,
        fullWidth && styles.fullWidth,
        palette.container,
        pressed && !isDisabled && palette.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.iconColor} />
      ) : (
        <View style={styles.content}>
          {icon ? (
            <Ionicons
              name={icon}
              size={size === 'sm' ? 16 : 18}
              color={palette.iconColor}
            />
          ) : null}
          <Text
            style={[
              styles.text,
              size === 'sm' ? styles.textSm : styles.textMd,
              palette.text,
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  sizeMd: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  sizeSm: {
    minHeight: 38,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  text: {
    fontFamily: typography.fontFamily.semiBold,
  },
  textMd: {
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.base,
  },
  textSm: {
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.sm,
  },
  disabled: {
    opacity: 0.55,
  },
});
