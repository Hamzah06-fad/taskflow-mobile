import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RADIUS, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';
import { Priority } from '@/types';

export function getPriorityMeta(priority: Priority, colors: ReturnType<typeof useTheme>['colors']) {
  switch (priority) {
    case 'high':
      return {
        label: 'High',
        icon: 'flame' as keyof typeof Ionicons.glyphMap,
        color: colors.accentCoral,
      };
    case 'medium':
      return {
        label: 'Medium',
        icon: 'stats-chart' as keyof typeof Ionicons.glyphMap,
        color: colors.accentYellow,
      };
    case 'low':
      return {
        label: 'Low',
        icon: 'leaf' as keyof typeof Ionicons.glyphMap,
        color: colors.accentTeal,
      };
  }
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const { colors } = useTheme();
  const meta = getPriorityMeta(priority, colors);

  return (
    <View style={[styles.pill, { backgroundColor: meta.color }]}>
      <Ionicons name={meta.icon} size={13} color="#111111" />
      <Text style={[TYPOGRAPHY.caption, styles.text]}>{meta.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  text: {
    color: '#111111',
    fontWeight: '600',
  },
});
