import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Chip } from '@/components/Chip';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { IconButton } from '@/components/IconButton';
import { getPriorityMeta } from '@/components/PriorityBadge';
import { ScreenBackground } from '@/components/ScreenBackground';
import { SectionCard } from '@/components/SectionCard';
import { Skeleton } from '@/components/Skeleton';
import { getStatusLabel } from '@/components/StatusPill';
import { Toast } from '@/components/Toast';
import { CARD_SHADOW, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';
import { useCategories } from '@/hooks/useCategories';
import { useTasks } from '@/hooks/useTasks';
import { formatDateTime } from '@/lib/date';
import { TaskStatus } from '@/types';

export default function TaskDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { tasks, loading, error, refetch, updateTaskStatus, deleteTask } = useTasks();
  const { categories } = useCategories();

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: 'success' | 'error' }>({
    visible: false,
    message: '',
    type: 'success',
  });

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const task = tasks.find((t) => t.id === id);
  const category = task ? categories.find((c) => c.id === task.categoryId) : undefined;

  const handleStatusChange = async (nextStatus: TaskStatus) => {
    if (!task) return;
    const res = await updateTaskStatus(task, nextStatus);
    if (res.error) {
      setToast({ visible: true, message: res.error, type: 'error' });
    } else {
      setToast({
        visible: true,
        message: `Status updated to ${getStatusLabel(nextStatus)}`,
        type: 'success',
      });
    }
  };

  const handleDelete = async () => {
    if (!task) return;
    setDeleting(true);
    const res = await deleteTask(task.id);
    setDeleting(false);
    setConfirmDelete(false);

    if (res.error) {
      setToast({ visible: true, message: res.error, type: 'error' });
      return;
    }

    router.back();
  };

  if (loading && !task) {
    return (
      <ScreenBackground edges={['top', 'bottom', 'left', 'right']}>
        <View style={styles.scroll}>
          <Skeleton height={180} borderRadius={RADIUS.sectionCard} />
          <Skeleton height={160} borderRadius={RADIUS.sectionCard} />
          <Skeleton height={140} borderRadius={RADIUS.sectionCard} />
        </View>
      </ScreenBackground>
    );
  }

  if (error) {
    return (
      <ScreenBackground edges={['top', 'bottom', 'left', 'right']}>
        <View style={styles.scroll}>
          <IconButton
            icon="chevron-back"
            size={40}
            variant="outlined"
            onPress={() => router.back()}
            accessibilityLabel="Go back"
          />
          <ErrorState message={error} onRetry={refetch} />
        </View>
      </ScreenBackground>
    );
  }

  if (!task) {
    return (
      <ScreenBackground edges={['top', 'bottom', 'left', 'right']}>
        <View style={styles.scroll}>
          <IconButton
            icon="chevron-back"
            size={40}
            variant="outlined"
            onPress={() => router.back()}
            accessibilityLabel="Go back"
          />
          <EmptyState
            icon="document-outline"
            title="Task not found"
            description="This task may have been deleted."
            actionLabel="Go Back"
            onAction={() => router.back()}
          />
        </View>
      </ScreenBackground>
    );
  }

  const priorityMeta = getPriorityMeta(task.priority, colors);

  return (
    <ScreenBackground edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Hero Card filled with priority accent color */}
        <View style={[styles.heroCard, CARD_SHADOW, { backgroundColor: priorityMeta.color }]}>
          <View style={styles.heroTopRow}>
            <IconButton
              icon="chevron-back"
              size={40}
              variant="white"
              onPress={() => router.back()}
              accessibilityLabel="Go back"
            />
            <View style={styles.heroActions}>
              <IconButton
                icon="pencil-outline"
                size={40}
                variant="white"
                onPress={() => router.push(`/task-form?id=${task.id}`)}
                accessibilityLabel="Edit task"
              />
              <IconButton
                icon="trash-outline"
                size={40}
                variant="white"
                onPress={() => setConfirmDelete(true)}
                accessibilityLabel="Delete task"
              />
            </View>
          </View>

          <View style={styles.priorityTag}>
            <Ionicons name={priorityMeta.icon} size={14} color="#111111" />
            <Text style={[TYPOGRAPHY.caption, styles.priorityTagText]}>
              {priorityMeta.label} Priority
            </Text>
          </View>

          <Text style={[TYPOGRAPHY.screenTitle, styles.heroTitle]}>{task.title}</Text>
        </View>

        {/* Info SectionCard */}
        <SectionCard title="Details" icon="information-circle-outline">
          <View style={styles.infoRow}>
            <Text style={[TYPOGRAPHY.caption, styles.infoLabel, { color: colors.muted }]}>
              Category
            </Text>
            <View style={styles.catValue}>
              <View
                style={[
                  styles.catDot,
                  { backgroundColor: category?.color ?? colors.accentYellow },
                ]}
              >
                <Ionicons
                  name={(category?.icon ?? 'briefcase') as keyof typeof Ionicons.glyphMap}
                  size={13}
                  color="#111111"
                />
              </View>
              <Text style={[TYPOGRAPHY.bodySemiBold, { color: colors.ink }]}>
                {category?.name ?? 'Uncategorized'}
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          <View style={styles.infoRow}>
            <Text style={[TYPOGRAPHY.caption, styles.infoLabel, { color: colors.muted }]}>
              Deadline
            </Text>
            <Text style={[TYPOGRAPHY.bodySemiBold, { color: colors.ink }]}>
              {formatDateTime(task.dueDate)}
            </Text>
          </View>

          {task.description ? (
            <>
              <View style={[styles.divider, { backgroundColor: colors.divider }]} />
              <View style={styles.descBlock}>
                <Text style={[TYPOGRAPHY.caption, styles.infoLabel, { color: colors.muted }]}>
                  Description
                </Text>
                <Text style={[TYPOGRAPHY.body, { color: colors.ink }]}>
                  {task.description}
                </Text>
              </View>
            </>
          ) : null}

          {task.note ? (
            <>
              <View style={[styles.divider, { backgroundColor: colors.divider }]} />
              <View style={styles.descBlock}>
                <Text style={[TYPOGRAPHY.caption, styles.infoLabel, { color: colors.muted }]}>
                  Note
                </Text>
                <Text style={[TYPOGRAPHY.body, { color: colors.ink }]}>{task.note}</Text>
              </View>
            </>
          ) : null}
        </SectionCard>

        {/* Status SectionCard */}
        <SectionCard title="Status" icon="checkmark-circle-outline">
          <View style={styles.chipRow}>
            <Chip
              label="Todo"
              selected={task.status === 'todo'}
              onPress={() => handleStatusChange('todo')}
            />
            <Chip
              label="In Progress"
              selected={task.status === 'in_progress'}
              accentColor={task.status === 'in_progress' ? colors.accentOrange : undefined}
              onPress={() => handleStatusChange('in_progress')}
            />
            <Chip
              label="Done"
              selected={task.status === 'done'}
              accentColor={task.status === 'done' ? colors.accentTeal : undefined}
              onPress={() => handleStatusChange('done')}
            />
          </View>
        </SectionCard>

        {/* History Timeline SectionCard */}
        <SectionCard title="History" icon="time-outline">
          {task.history.length === 0 ? (
            <Text style={[TYPOGRAPHY.body, { color: colors.muted }]}>
              No history entries yet.
            </Text>
          ) : (
            <View style={styles.timeline}>
              {[...task.history].reverse().map((item, idx, arr) => (
                <View key={item.id || String(idx)} style={styles.timelineRow}>
                  <View style={styles.timelineRail}>
                    <View style={[styles.dot, { backgroundColor: colors.ink }]} />
                    {idx < arr.length - 1 ? (
                      <View style={[styles.line, { backgroundColor: colors.divider }]} />
                    ) : null}
                  </View>
                  <View style={styles.timelineBody}>
                    <Text style={[TYPOGRAPHY.bodySemiBold, { color: colors.ink }]}>
                      {item.detail || item.action}
                    </Text>
                    <Text style={[TYPOGRAPHY.caption, { color: colors.muted }]}>
                      {formatDateTime(item.timestamp)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </SectionCard>
      </ScrollView>

      <ConfirmDialog
        visible={confirmDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${task.title}"?`}
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />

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
    paddingBottom: 40,
  },
  heroCard: {
    borderRadius: RADIUS.sectionCard,
    padding: SPACING.cardPaddingLg,
    borderWidth: 1,
    borderColor: 'rgba(17,17,17,0.06)',
    gap: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroActions: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityTag: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.65)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  priorityTagText: {
    color: '#111111',
    fontWeight: '600',
  },
  heroTitle: {
    color: '#111111',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  infoLabel: {
    fontWeight: '600',
  },
  catValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  catDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
  },
  descBlock: {
    gap: 4,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeline: {
    gap: 0,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timelineRail: {
    alignItems: 'center',
    width: 14,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 5,
  },
  line: {
    width: 2,
    flex: 1,
    marginVertical: 4,
  },
  timelineBody: {
    flex: 1,
    paddingBottom: 14,
    gap: 2,
  },
});
