import { StyleSheet, View } from 'react-native';
import { borderRadius, colors } from '../theme/tokens';

export function ProgressBar({ value = 0, tone = 'primary', height = 8, style }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const fillColor = tone === 'soft' ? colors.primarySoft : colors.primary;

  return (
    <View style={[styles.track, { height }, style]}>
      <View
        style={[
          styles.fill,
          {
            width: `${clamped}%`,
            backgroundColor: fillColor,
            height,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    backgroundColor: colors.surfaceMuted,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: borderRadius.full,
  },
});
