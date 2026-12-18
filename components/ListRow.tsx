import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusPill } from '@/components/StatusPill';
import { RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';
import { Category, Task } from '@/types';

export function ListTableHeader({ rightLabel = 'Time' }: { rightLabel?: string }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.headerRow, { backgroundColor: colors.surfaceMuted }]}>
      <Text style={[TYPOGRAPHY.caption, styles.colNo, { color: colors.muted }]}>No.</Text>
      <Text style={[TYPOGRAPHY.caption, styles.colTask, { color: colors.muted }]}>Task</Text>
      <Text style={[TYPOGRAPHY.caption, styles.colStatus, { color: colors.muted }]}>Status</Text>
      <Text style={[TYPOGRAPHY.caption, styles.colTime, { color: colors.muted }]}>
        {rightLabel}
      </Text>
    </View>
  );
}

interface ListRowProps {
  index: number;
  task: Task;
  category?: Category;
  rightText: string;
  onPress: () => void;
  onPressStatus?: () => void;
  showDivider?: boolean;
}

export function ListRow({
  index,
  task,
  category,
  rightText,
  onPress,
  onPressStatus,
  showDivider = true,
}: ListRowProps) {
  const { colors } = useTheme();
  const numStr = String(index + 1).padStart(2, '0');

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open task ${task.title}`}
      style={({ pressed }) => [
        styles.row,
        showDivider && { borderBottomWidth: 1, borderBottomColor: colors.divider },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[TYPOGRAPHY.caption, styles.colNo, { color: colors.muted }]}>
        {numStr}
      </Text>

      <View style={styles.taskCell}>
        <View
          style={[
            styles.catBadge,
            { backgroundColor: category?.color ?? colors.accentYellow },
          ]}
        >
          <Ionicons
            name={(category?.icon ?? 'briefcase') as keyof typeof Ionicons.glyphMap}
            size={14}
            color="#111111"
          />
        </View>
        <Text style={[TYPOGRAPHY.body, styles.title, { color: colors.ink }]} numberOfLines={1}>
          {task.title}
        </Text>
      </View>

      <View style={styles.statusCell}>
        <StatusPill status={task.status} onPress={onPressStatus} />
      </View>

      <Text
        style={[TYPOGRAPHY.caption, styles.colTime, { color: colors.ink, fontWeight: '500' }]}
        numberOfLines={1}
      >
        {rightText}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.input,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: SPACING.minTouchTarget + 8,
    paddingVertical: 10,
    paddingHorizontal: 4,
    gap: 8,
  },
  colNo: {
    width: 28,
    fontWeight: '600',
  },
  colTask: {
    flex: 1,
    fontWeight: '600',
  },
  colStatus: {
    width: 88,
    textAlign: 'center',
    fontWeight: '600',
  },
  colTime: {
    width: 52,
    textAlign: 'right',
    fontWeight: '600',
  },
  taskCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
  },
  catBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontSize: 14,
  },
  statusCell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
});
