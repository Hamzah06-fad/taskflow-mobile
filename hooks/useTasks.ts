import { useCallback, useEffect, useState } from 'react';
import { getStatusLabel } from '@/components/StatusPill';
import { useAuth } from '@/context/AuthContext';
import { mapTaskRow, TaskRow } from '@/lib/mappers';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { Priority, Task, TaskHistoryItem, TaskStatus } from '@/types';

export interface TaskInput {
  title: string;
  description: string;
  categoryId: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string; // ISO string
  note?: string | null;
}

function makeHistoryItem(
  action: TaskHistoryItem['action'],
  detail?: string
): TaskHistoryItem {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    action,
    detail,
  };
}

export function filterAndSortTasks(
  tasks: Task[],
  options: {
    search?: string;
    status?: TaskStatus | 'all';
    priority?: Priority | 'all';
    sortOrder?: 'asc' | 'desc';
  }
): Task[] {
  const query = (options.search ?? '').trim().toLowerCase();
  const statusFilter = options.status ?? 'all';
  const priorityFilter = options.priority ?? 'all';
  const sortOrder = options.sortOrder ?? 'asc';

  return tasks
    .filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (query && !t.title.toLowerCase().includes(query)) return false;
      return true;
    })
    .sort((a, b) => {
      const ta = new Date(a.dueDate).getTime();
      const tb = new Date(b.dueDate).getTime();
      return sortOrder === 'asc' ? ta - tb : tb - ta;
    });
}

export function useTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!user || !isSupabaseConfigured) {
      setTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user.id)
        .order('due_date', { ascending: true });

      if (fetchError) throw fetchError;
      setTasks((data as TaskRow[]).map(mapTaskRow));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const createTask = async (
    input: TaskInput
  ): Promise<{ data?: Task; error?: string }> => {
    if (!user) return { error: 'Not authenticated' };

    const history: TaskHistoryItem[] = [
      makeHistoryItem('created', `Created with status ${getStatusLabel(input.status)}`),
    ];

    const { data, error: insertError } = await supabase
      .from('tasks')
      .insert({
        user_id: user.id,
        category_id: input.categoryId,
        title: input.title.trim(),
        description: input.description.trim(),
        priority: input.priority,
        status: input.status,
        due_date: input.dueDate,
        note: input.note?.trim() || null,
        history,
      })
      .select()
      .single();

    if (insertError) return { error: insertError.message };
    const created = mapTaskRow(data as TaskRow);
    setTasks((prev) => [...prev, created]);
    return { data: created };
  };

  const updateTask = async (
    id: string,
    input: TaskInput,
    existingHistory: TaskHistoryItem[] = [],
    previousStatus?: TaskStatus
  ): Promise<{ data?: Task; error?: string }> => {
    if (!user) return { error: 'Not authenticated' };

    const nextHistory = [...existingHistory];
    if (previousStatus && previousStatus !== input.status) {
      nextHistory.push(
        makeHistoryItem(
          'status_changed',
          `${getStatusLabel(previousStatus)} → ${getStatusLabel(input.status)}`
        )
      );
    } else {
      nextHistory.push(makeHistoryItem('updated', 'Task details updated'));
    }

    const { data, error: updateError } = await supabase
      .from('tasks')
      .update({
        category_id: input.categoryId,
        title: input.title.trim(),
        description: input.description.trim(),
        priority: input.priority,
        status: input.status,
        due_date: input.dueDate,
        note: input.note?.trim() || null,
        history: nextHistory,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (updateError) return { error: updateError.message };
    const updated = mapTaskRow(data as TaskRow);
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    return { data: updated };
  };

  const updateTaskStatus = async (
    task: Task,
    nextStatus: TaskStatus
  ): Promise<{ data?: Task; error?: string }> => {
    if (!user) return { error: 'Not authenticated' };
    if (task.status === nextStatus) return { data: task };

    const nextHistory = [
      ...task.history,
      makeHistoryItem(
        'status_changed',
        `${getStatusLabel(task.status)} → ${getStatusLabel(nextStatus)}`
      ),
    ];

    const { data, error: updateError } = await supabase
      .from('tasks')
      .update({
        status: nextStatus,
        history: nextHistory,
        updated_at: new Date().toISOString(),
      })
      .eq('id', task.id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (updateError) return { error: updateError.message };
    const updated = mapTaskRow(data as TaskRow);
    setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
    return { data: updated };
  };

  const deleteTask = async (id: string): Promise<{ error?: string }> => {
    if (!user) return { error: 'Not authenticated' };

    const { error: delError } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (delError) return { error: delError.message };
    setTasks((prev) => prev.filter((t) => t.id !== id));
    return {};
  };

  return {
    tasks,
    loading,
    error,
    refetch,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
  };
}
