import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { ListRow, ListTableHeader } from '@/components/ListRow';
import { ScreenBackground } from '@/components/ScreenBackground';
import { SectionCard } from '@/components/SectionCard';
import { Skeleton } from '@/components/Skeleton';
import { getStatusLabel } from '@/components/StatusPill';
import { Toast } from '@/components/Toast';
import { RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';
import { useCategories } from '@/hooks/useCategories';
import { useTasks } from '@/hooks/useTasks';
import { formatDateShort, formatTime, getMonthGrid, isSameDay } from '@/lib/date';
import { Task, TaskStatus } from '@/types';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { tasks, loading, error, refetch, updateTaskStatus } = useTasks();
  const { categories, refetch: refetchCategories } = useCategories();

  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date>(today);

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

  const monthLabel = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [viewYear, viewMonth]);

  const grid = useMemo(() => getMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const taskDayKeys = useMemo(() => {
    const set = new Set<string>();
    for (const t of tasks) {
      const d = new Date(t.dueDate);
      if (!Number.isNaN(d.getTime())) {
        set.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
      }
    }
    return set;
  }, [tasks]);

  const selectedDayTasks = useMemo(
    () => tasks.filter((t) => isSameDay(t.dueDate, selectedDate)),
    [tasks, selectedDate]
  );

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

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
        <Text style={[TYPOGRAPHY.screenTitle, { color: colors.ink }]}>Calendar</Text>

        {loading && tasks.length === 0 ? (
          <View style={{ gap: SPACING.cardGap }}>
            <Skeleton height={340} borderRadius={RADIUS.sectionCard} />
            <Skeleton height={180} borderRadius={RADIUS.sectionCard} />
          </View>
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : (
          <>
            {/* Monthly Calendar SectionCard */}
            <SectionCard
              title={monthLabel}
              icon="calendar-outline"
              actions={[
                {
                  icon: 'chevron-back',
                  onPress: goPrevMonth,
                  accessibilityLabel: 'Previous month',
                },
                {
                  icon: 'chevron-forward',
                  onPress: goNextMonth,
                  accessibilityLabel: 'Next month',
                },
              ]}
            >
              {/* Weekday Headers */}
              <View style={styles.weekRow}>
                {WEEKDAYS.map((day) => (
                  <Text
                    key={day}
                    style={[TYPOGRAPHY.caption, styles.weekCell, { color: colors.muted }]}
                  >
                    {day}
                  </Text>
                ))}
              </View>

              {/* 6-week Day Grid */}
              <View style={styles.grid}>
                {grid.map((cell, idx) => {
                  const isSelected = isSameDay(cell.date, selectedDate);
                  const isToday = isSameDay(cell.date, today);
                  const key = `${cell.date.getFullYear()}-${cell.date.getMonth()}-${cell.date.getDate()}`;
                  const hasTasks = taskDayKeys.has(key);

                  return (
                    <View key={`${key}-${idx}`} style={styles.dayCellWrap}>
                      <Pressable
                        onPress={() => setSelectedDate(cell.date)}
                        accessibilityRole="button"
                        accessibilityLabel={`Select ${cell.date.toDateString()}`}
                        accessibilityState={{ selected: isSelected }}
                        style={[
                          styles.dayCircle,
                          isSelected && { backgroundColor: colors.primary },
                          !isSelected &&
                            isToday && {
                              borderWidth: 1.5,
                              borderColor: colors.primary,
                            },
                        ]}
                      >
                        <Text
                          style={[
                            TYPOGRAPHY.body,
                            styles.dayNum,
                            {
                              color: isSelected
                                ? colors.inkInverse
                                : cell.inMonth
                                  ? colors.ink
                                  : colors.muted,
                              opacity: cell.inMonth || isSelected ? 1 : 0.45,
                            },
                          ]}
                        >
                          {cell.date.getDate()}
                        </Text>
                        {hasTasks ? (
                          <View
                            style={[
                              styles.taskDot,
                              { backgroundColor: colors.accentCoral },
                            ]}
                          />
                        ) : (
                          <View style={styles.taskDotPlaceholder} />
                        )}
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </SectionCard>

            {/* Selected Day Tasks Mint SectionCard */}
            <SectionCard
              title={`Tasks · ${formatDateShort(selectedDate.toISOString())}`}
              icon="list-outline"
              variant="mint"
              actions={[
                {
                  icon: 'add',
                  onPress: () => router.push('/task-form'),
                  accessibilityLabel: 'Add task',
                },
              ]}
            >
              {selectedDayTasks.length === 0 ? (
                <EmptyState
                  icon="calendar-clear-outline"
                  title="No tasks on this day"
                  description="Select another date or tap + to schedule a task."
                  actionLabel="Add Task"
                  onAction={() => router.push('/task-form')}
                />
              ) : (
                <>
                  <ListTableHeader rightLabel="Time" />
                  <View>
                    {selectedDayTasks.map((task, idx) => (
                      <ListRow
                        key={task.id}
                        index={idx}
                        task={task}
                        category={categoryMap[task.categoryId]}
                        rightText={formatTime(task.dueDate)}
                        onPress={() => router.push(`/task/${task.id}`)}
                        onPressStatus={() => setStatusSheetTask(task)}
                        showDivider={idx < selectedDayTasks.length - 1}
                      />
                    ))}
                  </View>
                </>
              )}
            </SectionCard>
          </>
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
  weekRow: {
    flexDirection: 'row',
  },
  weekCell: {
    flex: 1,
    textAlign: 'center',
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCellWrap: {
    width: '14.2857%',
    alignItems: 'center',
    paddingVertical: 3,
  },
  dayCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNum: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
  },
  taskDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 2,
  },
  taskDotPlaceholder: {
    width: 5,
    height: 5,
    marginTop: 2,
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
