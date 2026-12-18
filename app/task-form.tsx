import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Chip } from '@/components/Chip';
import { FloatingInput } from '@/components/FloatingInput';
import { IconButton } from '@/components/IconButton';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenBackground } from '@/components/ScreenBackground';
import { SectionCard } from '@/components/SectionCard';
import { Skeleton } from '@/components/Skeleton';
import { SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';
import { useCategories } from '@/hooks/useCategories';
import { useTasks } from '@/hooks/useTasks';
import { toDateInputValue, toTimeInputValue } from '@/lib/date';
import { triggerShake } from '@/lib/validation';
import { Priority, TaskStatus } from '@/types';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export default function TaskFormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = Boolean(id);

  const { colors } = useTheme();
  const { categories, loading: catsLoading } = useCategories();
  const { tasks, loading: tasksLoading, createTask, updateTask } = useTasks();

  const existingTask = isEdit ? tasks.find((t) => t.id === id) : undefined;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [note, setNote] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [categoryId, setCategoryId] = useState('');
  const [dateStr, setDateStr] = useState(() => toDateInputValue(new Date().toISOString()));
  const [timeStr, setTimeStr] = useState('17:00');

  const [titleError, setTitleError] = useState<string | undefined>();
  const [dateError, setDateError] = useState<string | undefined>();
  const [timeError, setTimeError] = useState<string | undefined>();
  const [categoryError, setCategoryError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const initializedRef = useRef(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isEdit && existingTask && !initializedRef.current) {
      initializedRef.current = true;
      setTitle(existingTask.title);
      setDescription(existingTask.description);
      setNote(existingTask.note ?? '');
      setPriority(existingTask.priority);
      setStatus(existingTask.status);
      setCategoryId(existingTask.categoryId);
      setDateStr(toDateInputValue(existingTask.dueDate));
      setTimeStr(toTimeInputValue(existingTask.dueDate));
    }
  }, [isEdit, existingTask]);

  useEffect(() => {
    if (!isEdit && !categoryId && categories.length > 0) {
      setCategoryId(categories[0].id);
    }
  }, [isEdit, categoryId, categories]);

  const setQuickDate = (daysOffset: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    setDateStr(toDateInputValue(d.toISOString()));
    setDateError(undefined);
  };

  const handleSave = async () => {
    const nextTitleErr = !title.trim() ? 'Task title is required' : undefined;
    const nextDateErr = !DATE_REGEX.test(dateStr.trim())
      ? 'Use YYYY-MM-DD format'
      : undefined;
    const nextTimeErr = !TIME_REGEX.test(timeStr.trim())
      ? 'Use HH:mm 24h format (e.g. 14:30)'
      : undefined;

    let parsedIso: string | undefined;
    if (!nextDateErr && !nextTimeErr) {
      const [y, m, d] = dateStr.trim().split('-').map(Number);
      const [hh, mm] = timeStr.trim().split(':').map(Number);
      const dt = new Date(y, m - 1, d, hh, mm, 0, 0);
      if (Number.isNaN(dt.getTime()) || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
        setDateError('Invalid calendar date');
        triggerShake(shakeAnim);
        return;
      }
      parsedIso = dt.toISOString();
    }

    const nextCatErr =
      categories.length === 0
        ? 'Create a category first before saving a task'
        : !categoryId
          ? 'Please select a category'
          : undefined;

    setTitleError(nextTitleErr);
    setDateError(nextDateErr);
    setTimeError(nextTimeErr);
    setCategoryError(nextCatErr);
    setFormError(undefined);

    if (nextTitleErr || nextDateErr || nextTimeErr || nextCatErr || !parsedIso) {
      triggerShake(shakeAnim);
      return;
    }

    setSaving(true);
    const payload = {
      title,
      description,
      note: note.trim() || null,
      categoryId,
      priority,
      status,
      dueDate: parsedIso,
    };

    const res =
      isEdit && existingTask
        ? await updateTask(
            existingTask.id,
            payload,
            existingTask.history,
            existingTask.status
          )
        : await createTask(payload);
    setSaving(false);

    if (res.error) {
      setFormError(res.error);
      triggerShake(shakeAnim);
      return;
    }

    router.back();
  };

  const isLoadingInitial = catsLoading || (isEdit && tasksLoading && !existingTask);

  return (
    <ScreenBackground edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.header}>
        <IconButton
          icon="close"
          size={40}
          variant="outlined"
          onPress={() => router.back()}
          accessibilityLabel="Close form"
        />
        <Text style={[TYPOGRAPHY.screenTitle, { color: colors.ink, flex: 1, marginLeft: 12 }]}>
          {isEdit ? 'Edit Task' : 'New Task'}
        </Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {isLoadingInitial ? (
            <View style={{ gap: 12 }}>
              <Skeleton height={180} />
              <Skeleton height={160} />
            </View>
          ) : (
            <Animated.View style={{ gap: SPACING.cardGap, transform: [{ translateX: shakeAnim }] }}>
              {formError ? (
                <View style={[styles.errorBanner, { backgroundColor: colors.accentCoral }]}>
                  <Ionicons name="alert-circle" size={18} color="#111111" />
                  <Text style={[TYPOGRAPHY.caption, styles.errorBannerText]}>
                    {formError}
                  </Text>
                </View>
              ) : null}

              {/* Details Section */}
              <SectionCard title="Task Details" icon="document-text-outline">
                <FloatingInput
                  label="Title *"
                  value={title}
                  onChangeText={(text) => {
                    setTitle(text);
                    if (titleError) setTitleError(undefined);
                  }}
                  error={titleError}
                  placeholder="e.g. Submit Mobile Programming Report"
                />
                <FloatingInput
                  label="Description"
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={3}
                  placeholder="Add details or acceptance criteria..."
                />
                <FloatingInput
                  label="Note (Optional)"
                  value={note}
                  onChangeText={setNote}
                  placeholder="Any quick reminder..."
                />
              </SectionCard>

              {/* Category Section */}
              <SectionCard
                title="Category"
                icon="folder-outline"
                actions={[
                  {
                    icon: 'settings-outline',
                    onPress: () => router.push('/categories'),
                    accessibilityLabel: 'Manage categories',
                  },
                ]}
              >
                {categories.length === 0 ? (
                  <View style={styles.noCatBox}>
                    <Text style={[TYPOGRAPHY.body, { color: colors.muted }]}>
                      You don't have any categories yet. Create one first to assign this task.
                    </Text>
                    <PrimaryButton
                      label="Create Category"
                      onPress={() => router.push('/categories')}
                      fullWidth={false}
                    />
                  </View>
                ) : (
                  <View style={styles.chipRow}>
                    {categories.map((cat) => (
                      <Chip
                        key={cat.id}
                        label={cat.name}
                        icon={cat.icon as keyof typeof Ionicons.glyphMap}
                        selected={categoryId === cat.id}
                        accentColor={categoryId === cat.id ? cat.color : undefined}
                        onPress={() => {
                          setCategoryId(cat.id);
                          if (categoryError) setCategoryError(undefined);
                        }}
                      />
                    ))}
                  </View>
                )}
                {categoryError ? (
                  <Text style={[TYPOGRAPHY.caption, { color: colors.danger }]}>
                    {categoryError}
                  </Text>
                ) : null}
              </SectionCard>

              {/* Priority & Status Section */}
              <SectionCard title="Priority & Status" icon="flag-outline">
                <Text style={[TYPOGRAPHY.caption, styles.subLabel, { color: colors.muted }]}>
                  Priority
                </Text>
                <View style={styles.chipRow}>
                  <Chip
                    label="High"
                    icon="flame"
                    selected={priority === 'high'}
                    accentColor={priority === 'high' ? colors.accentCoral : undefined}
                    onPress={() => setPriority('high')}
                  />
                  <Chip
                    label="Medium"
                    icon="stats-chart"
                    selected={priority === 'medium'}
                    accentColor={priority === 'medium' ? colors.accentYellow : undefined}
                    onPress={() => setPriority('medium')}
                  />
                  <Chip
                    label="Low"
                    icon="leaf"
                    selected={priority === 'low'}
                    accentColor={priority === 'low' ? colors.accentTeal : undefined}
                    onPress={() => setPriority('low')}
                  />
                </View>

                <Text style={[TYPOGRAPHY.caption, styles.subLabel, { color: colors.muted, marginTop: 4 }]}>
                  Status
                </Text>
                <View style={styles.chipRow}>
                  <Chip
                    label="Todo"
                    selected={status === 'todo'}
                    onPress={() => setStatus('todo')}
                  />
                  <Chip
                    label="In Progress"
                    selected={status === 'in_progress'}
                    accentColor={status === 'in_progress' ? colors.accentOrange : undefined}
                    onPress={() => setStatus('in_progress')}
                  />
                  <Chip
                    label="Done"
                    selected={status === 'done'}
                    accentColor={status === 'done' ? colors.accentTeal : undefined}
                    onPress={() => setStatus('done')}
                  />
                </View>
              </SectionCard>

              {/* Deadline Section */}
              <SectionCard title="Deadline" icon="calendar-outline">
                <View style={styles.chipRow}>
                  <Chip label="Today" onPress={() => setQuickDate(0)} />
                  <Chip label="Tomorrow" onPress={() => setQuickDate(1)} />
                </View>
                <View style={styles.dateRow}>
                  <View style={styles.flex}>
                    <FloatingInput
                      label="Date (YYYY-MM-DD)"
                      value={dateStr}
                      onChangeText={(t) => {
                        setDateStr(t);
                        if (dateError) setDateError(undefined);
                      }}
                      error={dateError}
                      placeholder="2026-12-19"
                    />
                  </View>
                  <View style={styles.timeCol}>
                    <FloatingInput
                      label="Time (HH:mm)"
                      value={timeStr}
                      onChangeText={(t) => {
                        setTimeStr(t);
                        if (timeError) setTimeError(undefined);
                      }}
                      error={timeError}
                      placeholder="17:00"
                    />
                  </View>
                </View>
              </SectionCard>

              <PrimaryButton
                label={isEdit ? 'Save Changes' : 'Create Task'}
                onPress={handleSave}
                loading={saving}
                disabled={categories.length === 0}
                style={{ marginTop: 4 }}
              />
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: 8,
    paddingBottom: 12,
  },
  scroll: {
    padding: SPACING.screenPadding,
    paddingTop: 4,
    paddingBottom: 40,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  subLabel: {
    fontWeight: '600',
    marginLeft: 2,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 10,
  },
  timeCol: {
    width: 126,
  },
  noCatBox: {
    gap: 12,
    alignItems: 'flex-start',
  },
  errorBanner: {
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorBannerText: {
    flex: 1,
    color: '#111111',
    fontWeight: '600',
  },
});
