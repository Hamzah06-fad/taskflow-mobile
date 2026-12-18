import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { CARD_SHADOW } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';

interface IconButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  accessibilityLabel: string;
  size?: 32 | 40 | 44;
  variant?: 'outlined' | 'white' | 'filled';
  style?: ViewStyle;
}

export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  size = 40,
  variant = 'outlined',
  style,
}: IconButtonProps) {
  const { colors } = useTheme();

  const backgroundColor =
    variant === 'white'
      ? '#FFFFFF'
      : variant === 'filled'
        ? colors.primary
        : colors.surface;

  const iconColor =
    variant === 'white'
      ? '#111111'
      : variant === 'filled'
        ? colors.inkInverse
        : colors.ink;

  const borderWidth = variant === 'outlined' ? 1 : 0;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={size < 44 ? Math.ceil((44 - size) / 2) : 0}
      style={({ pressed }) => [
        styles.base,
        variant === 'white' && CARD_SHADOW,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor,
          borderWidth,
          borderColor: colors.divider,
        },
        pressed && styles.pressed,
        style,
      ]}
    >
      <Ionicons name={icon} size={size >= 40 ? 20 : 16} color={iconColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
});
