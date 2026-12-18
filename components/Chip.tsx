import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  accentColor?: string;
  style?: ViewStyle;
}

export function Chip({
  label,
  selected = false,
  onPress,
  icon,
  accentColor,
  style,
}: ChipProps) {
  const { colors } = useTheme();

  // Rule: Text on any accent color is always #111111, never white.
  const backgroundColor = accentColor
    ? accentColor
    : selected
      ? colors.primary
      : colors.surface;

  const textColor = accentColor
    ? '#111111'
    : selected
      ? colors.inkInverse
      : colors.ink;

  const borderColor = accentColor
    ? 'rgba(17,17,17,0.08)'
    : selected
      ? colors.primary
      : colors.borderSubtle;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={onPress ? { selected } : undefined}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor,
          borderColor,
          borderWidth: selected && accentColor ? 2 : 1,
        },
        pressed && onPress && styles.pressed,
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={15} color={textColor} /> : null}
      <Text style={[TYPOGRAPHY.caption, styles.label, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: SPACING.minTouchTarget,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
});
