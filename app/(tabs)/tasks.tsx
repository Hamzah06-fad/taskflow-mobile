import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { IconButton } from '@/components/IconButton';
import { ListRow, ListTableHeader } from '@/components/ListRow';
import { ScreenBackground } from '@/components/ScreenBackground';
import { SectionCard } from '@/components/SectionCard';
import { Skeleton } from '@/components/Skeleton';
import { getStatusLabel } from '@/components/StatusPill';
import { Toast } from '@/components/Toast';
import { CARD_SHADOW, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';
import { useCategories } from '@/hooks/useCategories';
import { filterAndSortTasks, useTasks } from '@/hooks/useTasks';
import { formatDateShort } from '@/lib/date';
import { Priority, Task, TaskStatus } from '@/types';

const STATUS_OPTIONS: { value: TaskStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'Todo' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

export default function TaskListScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { tasks, loading, error, refetch, updateTaskStatus } = useTasks();
  const { categories, refetch: refetchCategories } = useCategories();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const [statusSheetTask, setStatusSheetTask] = useState<Task | null>(null);
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: 'success' | 'error' }>({
    visible: false,
    message: '',
    type: 'success',
  });

  useFocusEffect(
    useCallback(() => {
      refetch();
      refetchCategories();
    }, [refetch, refetchCategories])
  );

  const categoryMap = useMemo(() => {
    const map: Record<string, (typeof categories)[number]> = {};
    for (const c of categories) {
      map[c.id] = c;
    }
    return map;
  }, [categories]);

  const filteredTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        search,
        status: statusFilter,
        priority: priorityFilter,
        sortOrder,
      }),
    [tasks, search, statusFilter, priorityFilter, sortOrder]
  );

  const handleQuickStatus = async (nextStatus: TaskStatus) => {
    if (!statusSheetTask) return;
    const target = statusSheetTask;
    setStatusSheetTask(null);

    const res = await updateTaskStatus(target, nextStatus);
    if (res.error) {
      setToast({ visible: true, message: res.error, type: 'error' });
    } else {
      setToast({
        visible: true,
        message: `Marked as ${getStatusLabel(nextStatus)}`,
        type: 'success',
      });
    }
  };

  return (
    <ScreenBackground>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refetch} tintColor={colors.ink} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[TYPOGRAPHY.screenTitle, { color: colors.ink }]}>Tasks</Text>
          <IconButton
            icon="add"
            size={40}
            variant="filled"
            onPress={() => router.push('/task-form')}
            accessibilityLabel="Create task"
          />
        </View>

        {/* Pill Search Field */}
        <View
          style={[
            styles.searchPill,
            CARD_SHADOW,
            { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
          ]}
        >
          <Ionicons name="search-outline" size={18} color={colors.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search tasks by title..."
            placeholderTextColor={colors.muted}
            style={[TYPOGRAPHY.body, styles.searchInput, { color: colors.ink }]}
            returnKeyType="search"
          />
          {search.length > 0 ? (
            <Pressable
              onPress={() => setSearch('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              hitSlop={10}
            >
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>

        {/* Status Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {STATUS_OPTIONS.map((opt) => (
            <Chip
              key={opt.value}
              label={opt.label}
              selected={statusFilter === opt.value}
              onPress={() => setStatusFilter(opt.value)}
            />
          ))}
        </ScrollView>

        {/* Priority + Sort Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          <Chip
            label="All Priorities"
            selected={priorityFilter === 'all'}
            onPress={() => setPriorityFilter('all')}
          />
          <Chip
            label="High"
            icon="flame"
            selected={priorityFilter === 'high'}
            accentColor={priorityFilter === 'high' ? colors.accentCoral : undefined}
            onPress={() => setPriorityFilter(priorityFilter === 'high' ? 'all' : 'high')}
          />
          <Chip
            label="Medium"
            icon="stats-chart"
            selected={priorityFilter === 'medium'}
            accentColor={priorityFilter === 'medium' ? colors.accentYellow : undefined}
            onPress={() => setPriorityFilter(priorityFilter === 'medium' ? 'all' : 'medium')}
          />
          <Chip
            label="Low"
            icon="leaf"
            selected={priorityFilter === 'low'}
            accentColor={priorityFilter === 'low' ? colors.accentTeal : undefined}
            onPress={() => setPriorityFilter(priorityFilter === 'low' ? 'all' : 'low')}
          />
          <Chip
            label={sortOrder === 'asc' ? 'Deadline ↑' : 'Deadline ↓'}
            icon="swap-vertical-outline"
            selected
            onPress={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
          />
        </ScrollView>

        {/* Task List Content */}
        {loading ? (
          <View style={styles.skeletonList}>
            <Skeleton height={240} borderRadius={RADIUS.sectionCard} />
          </View>
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : filteredTasks.length === 0 ? (
          <EmptyState
            icon="checkbox-outline"
            title={tasks.length === 0 ? 'No tasks yet' : 'No matching tasks'}
            description={
              tasks.length === 0
                ? 'Tap + to create your first task and start tracking your deadlines.'
                : 'Try adjusting your search or filter chips.'
            }
            actionLabel={tasks.length === 0 ? 'Create Task' : undefined}
            onAction={tasks.length === 0 ? () => router.push('/task-form') : undefined}
          />
        ) : (
          <SectionCard
            title={`All Tasks (${filteredTasks.length})`}
            icon="list-outline"
            variant="mint"
          >
            <ListTableHeader rightLabel="Due" />
            <View>
              {filteredTasks.map((task, idx) => (
                <ListRow
                  key={task.id}
                  index={idx}
                  task={task}
                  category={categoryMap[task.categoryId]}
                  rightText={formatDateShort(task.dueDate)}
                  onPress={() => router.push(`/task/${task.id}`)}
                  onPressStatus={() => setStatusSheetTask(task)}
                  showDivider={idx < filteredTasks.length - 1}
                />
              ))}
            </View>
          </SectionCard>
        )}
      </ScrollView>

      {/* Quick Status BottomSheet */}
      <BottomSheet
        visible={Boolean(statusSheetTask)}
        onClose={() => setStatusSheetTask(null)}
        title="Update Status"
      >
        {statusSheetTask ? (
          <View style={styles.sheetContent}>
            <Text style={[TYPOGRAPHY.body, { color: colors.muted }]}>
              {statusSheetTask.title}
            </Text>
            <View style={styles.sheetChips}>
              <Chip
                label="Todo"
                selected={statusSheetTask.status === 'todo'}
                onPress={() => handleQuickStatus('todo')}
              />
              <Chip
                label="In Progress"
                selected={statusSheetTask.status === 'in_progress'}
                accentColor={
                  statusSheetTask.status === 'in_progress' ? colors.accentOrange : undefined
                }
                onPress={() => handleQuickStatus('in_progress')}
              />
              <Chip
                label="Done"
                selected={statusSheetTask.status === 'done'}
                accentColor={statusSheetTask.status === 'done' ? colors.accentTeal : undefined}
                onPress={() => handleQuickStatus('done')}
              />
            </View>
          </View>
        ) : null}
      </BottomSheet>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast((t) => ({ ...t, visible: false }))}
      />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: SPACING.screenPadding,
    gap: SPACING.cardGap,
    paddingBottom: 110,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  searchPill: {
    minHeight: 48,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  skeletonList: {
    gap: SPACING.cardGap,
  },
  sheetContent: {
    gap: 14,
  },
  sheetChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
});
