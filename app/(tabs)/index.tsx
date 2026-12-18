import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { BottomSheet } from '@/components/BottomSheet';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { ListRow, ListTableHeader } from '@/components/ListRow';
import { ProgressRing } from '@/components/ProgressRing';
import { ScreenBackground } from '@/components/ScreenBackground';
import { SectionCard } from '@/components/SectionCard';
import { Skeleton } from '@/components/Skeleton';
import { StatCard } from '@/components/StatCard';
import { getStatusLabel } from '@/components/StatusPill';
import { Toast } from '@/components/Toast';
import { FONTS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';
import { useCategories } from '@/hooks/useCategories';
import { useProfile } from '@/hooks/useProfile';
import { useTasks } from '@/hooks/useTasks';
import {
  formatHeaderDate,
  formatTime,
  getGreeting,
  isNearDeadline,
  isSameDay,
} from '@/lib/date';
import { Task, TaskStatus } from '@/types';

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { profile, refetch: refetchProfile } = useProfile();
  const { tasks, loading, error, refetch, updateTaskStatus } = useTasks();
  const { categories, refetch: refetchCategories } = useCategories();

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
      refetchProfile();
    }, [refetch, refetchCategories, refetchProfile])
  );

  const categoryMap = useMemo(() => {
    const map: Record<string, (typeof categories)[number]> = {};
    for (const c of categories) {
      map[c.id] = c;
    }
    return map;
  }, [categories]);

  const stats = useMemo(() => {
    const now = new Date();
    const total = tasks.length;
    const finished = tasks.filter((t) => t.status === 'done').length;
    const unfinished = total - finished;
    const nearDeadline = tasks.filter((t) => isNearDeadline(t.dueDate, t.status, now)).length;
    const completionPct = total === 0 ? 0 : Math.round((finished / total) * 100);
    const todaysTasks = tasks.filter((t) => isSameDay(t.dueDate, now));

    return { total, finished, unfinished, nearDeadline, completionPct, todaysTasks };
  }, [tasks]);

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

  const displayName = profile?.name?.trim() || 'there';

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
          <View style={styles.headerLeft}>
            <Text style={[TYPOGRAPHY.greetingRegular, { color: colors.ink }]} numberOfLines={1}>
              {getGreeting()},{' '}
              <Text style={TYPOGRAPHY.greetingBold}>{displayName}</Text>
            </Text>
            <Text style={[TYPOGRAPHY.caption, { color: colors.muted, marginTop: 2 }]}>
              {formatHeaderDate()}
            </Text>
          </View>
          <Avatar
            uri={profile?.avatarUrl}
            name={displayName}
            size={44}
            onPress={() => router.push('/(tabs)/profile')}
          />
        </View>

        {loading && tasks.length === 0 ? (
          <View style={styles.skeletonWrap}>
            <View style={styles.gridRow}>
              <Skeleton height={112} style={{ flex: 1 }} />
              <Skeleton height={112} style={{ flex: 1 }} />
            </View>
            <View style={styles.gridRow}>
              <Skeleton height={112} style={{ flex: 1 }} />
              <Skeleton height={112} style={{ flex: 1 }} />
            </View>
            <Skeleton height={176} borderRadius={RADIUS.sectionCard} />
            <Skeleton height={210} borderRadius={RADIUS.sectionCard} />
          </View>
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : (
          <>
            {/* 2x2 StatCards */}
            <View style={styles.grid}>
              <View style={styles.gridRow}>
                <StatCard
                  label="Total Tasks"
                  value={stats.total}
                  icon="layers-outline"
                  variant="yellow"
                />
                <StatCard
                  label="Unfinished"
                  value={stats.unfinished}
                  icon="time-outline"
                  variant="coral"
                />
              </View>
              <View style={styles.gridRow}>
                <StatCard
                  label="Near Deadline"
                  value={stats.nearDeadline}
                  icon="warning-outline"
                  variant="orange"
                />
                <StatCard
                  label="Finished"
                  value={stats.finished}
                  icon="checkmark-circle-outline"
                  variant="dark"
                />
              </View>
            </View>

            {/* Completion SectionCard */}
            <SectionCard
              title="Completion"
              icon="time-outline"
              actions={[
                {
                  icon: 'arrow-forward',
                  onPress: () => router.push('/(tabs)/tasks'),
                  accessibilityLabel: 'View all tasks',
                },
              ]}
            >
              <View style={styles.completionBody}>
                <View style={styles.legendCol}>
                  <View style={styles.legendItem}>
                    <View style={[styles.dot, { backgroundColor: colors.ringTerracotta }]} />
                    <View>
                      <Text style={[TYPOGRAPHY.caption, { color: colors.muted }]}>Done</Text>
                      <View style={styles.legendValueRow}>
                        <Text style={[styles.legendNum, { color: colors.ink }]}>
                          {stats.finished}
                        </Text>
                        <Text style={[TYPOGRAPHY.caption, { color: colors.muted }]}>
                          {' '}
                          {stats.finished === 1 ? 'task' : 'tasks'}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.legendItem}>
                    <View style={[styles.dot, { backgroundColor: colors.ink }]} />
                    <View>
                      <Text style={[TYPOGRAPHY.caption, { color: colors.muted }]}>Remaining</Text>
                      <View style={styles.legendValueRow}>
                        <Text style={[styles.legendNum, { color: colors.ink }]}>
                          {stats.unfinished}
                        </Text>
                        <Text style={[TYPOGRAPHY.caption, { color: colors.muted }]}>
                          {' '}
                          {stats.unfinished === 1 ? 'task' : 'tasks'}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                <ProgressRing percentage={stats.completionPct} />
              </View>
            </SectionCard>

            {/* Today's Tasks Mint SectionCard */}
            <SectionCard
              title="Today's Tasks"
              icon="list-outline"
              variant="mint"
              actions={[
                {
                  icon: 'arrow-forward',
                  onPress: () => router.push('/(tabs)/tasks'),
                  accessibilityLabel: "See all tasks",
                },
              ]}
            >
              {stats.todaysTasks.length === 0 ? (
                <EmptyState
                  icon="sunny-outline"
                  title="Nothing due today"
                  description="You have no tasks scheduled for today. Tap + to add one."
                  actionLabel="Add Task"
                  onAction={() => router.push('/task-form')}
                />
              ) : (
                <>
                  <ListTableHeader rightLabel="Time" />
                  <View>
                    {stats.todaysTasks.map((task, idx) => (
                      <ListRow
                        key={task.id}
                        index={idx}
                        task={task}
                        category={categoryMap[task.categoryId]}
                        rightText={formatTime(task.dueDate)}
                        onPress={() => router.push(`/task/${task.id}`)}
                        onPressStatus={() => setStatusSheetTask(task)}
                        showDivider={idx < stats.todaysTasks.length - 1}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 4,
  },
  headerLeft: {
    flex: 1,
  },
  skeletonWrap: {
    gap: SPACING.cardGap,
  },
  grid: {
    gap: SPACING.cardGap,
  },
  gridRow: {
    flexDirection: 'row',
    gap: SPACING.cardGap,
  },
  completionBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  legendCol: {
    flex: 1,
    gap: 14,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 5,
  },
  legendValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  legendNum: {
    fontFamily: FONTS.headingBold,
    fontSize: 20,
    fontVariant: ['tabular-nums'],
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
