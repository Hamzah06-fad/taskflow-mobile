import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RADIUS, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';
import { TaskStatus } from '@/types';

export function getStatusLabel(status: TaskStatus): string {
  switch (status) {
    case 'todo':
      return 'Todo';
    case 'in_progress':
      return 'In Progress';
    case 'done':
      return 'Done';
  }
}

interface StatusPillProps {
  status: TaskStatus;
  onPress?: () => void;
}

export function StatusPill({ status, onPress }: StatusPillProps) {
  const { colors } = useTheme();

  const backgroundColor =
    status === 'done'
      ? colors.accentTeal
      : status === 'in_progress'
        ? colors.accentOrange
        : colors.surfaceMuted;

  const textColor = status === 'todo' ? colors.ink : '#111111';
  const label = getStatusLabel(status);

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Change status, currently ${label}`}
        hitSlop={8}
        style={({ pressed }) => [
          styles.pill,
          { backgroundColor },
          pressed && styles.pressed,
        ]}
      >
        <Text style={[TYPOGRAPHY.caption, styles.text, { color: textColor }]} numberOfLines={1}>
          {label}
        </Text>
      </Pressable>
    );
  }

  return (
    <View style={[styles.pill, { backgroundColor }]}>
      <Text style={[TYPOGRAPHY.caption, styles.text, { color: textColor }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '600',
    fontSize: 12,
  },
  pressed: {
    opacity: 0.75,
  },
});
