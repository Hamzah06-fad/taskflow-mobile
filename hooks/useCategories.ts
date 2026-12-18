import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { CategoryRow, mapCategoryRow } from '@/lib/mappers';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { Category, CategoryIconId } from '@/types';

interface CategoryInput {
  name: string;
  color: string;
  icon: CategoryIconId;
}

export function useCategories() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [taskCounts, setTaskCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!user || !isSupabaseConfigured) {
      setCategories([]);
      setTaskCounts({});
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [catRes, taskRes] = await Promise.all([
        supabase
          .from('categories')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true }),
        supabase.from('tasks').select('category_id').eq('user_id', user.id),
      ]);

      if (catRes.error) throw catRes.error;
      if (taskRes.error) throw taskRes.error;

      const mapped = (catRes.data as CategoryRow[]).map(mapCategoryRow);
      const counts: Record<string, number> = {};
      for (const row of taskRes.data as { category_id: string }[]) {
        counts[row.category_id] = (counts[row.category_id] ?? 0) + 1;
      }

      setCategories(mapped);
      setTaskCounts(counts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const createCategory = async (
    input: CategoryInput
  ): Promise<{ data?: Category; error?: string }> => {
    if (!user) return { error: 'Not authenticated' };
    const trimmed = input.name.trim();
    if (!trimmed) return { error: 'Category name is required' };

    const { data, error: insertError } = await supabase
      .from('categories')
      .insert({
        user_id: user.id,
        name: trimmed,
        color: input.color,
        icon: input.icon,
      })
      .select()
      .single();

    if (insertError) return { error: insertError.message };
    const created = mapCategoryRow(data as CategoryRow);
    setCategories((prev) => [...prev, created]);
    return { data: created };
  };

  const updateCategory = async (
    id: string,
    input: CategoryInput
  ): Promise<{ data?: Category; error?: string }> => {
    if (!user) return { error: 'Not authenticated' };
    const trimmed = input.name.trim();
    if (!trimmed) return { error: 'Category name is required' };

    const { data, error: updateError } = await supabase
      .from('categories')
      .update({
        name: trimmed,
        color: input.color,
        icon: input.icon,
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (updateError) return { error: updateError.message };
    const updated = mapCategoryRow(data as CategoryRow);
    setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
    return { data: updated };
  };

  const deleteCategory = async (id: string): Promise<{ error?: string }> => {
    if (!user) return { error: 'Not authenticated' };

    const { count, error: countError } = await supabase
      .from('tasks')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('category_id', id);

    if (countError) return { error: countError.message };
    if ((count ?? 0) > 0) {
      return {
        error: `Cannot delete category: ${count} task${count === 1 ? '' : 's'} still belong to it.`,
      };
    }

    const { error: delError } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (delError) return { error: delError.message };
    setCategories((prev) => prev.filter((c) => c.id !== id));
    return {};
  };

  return {
    categories,
    taskCounts,
    loading,
    error,
    refetch,
    createCategory,
    updateCategory,
    deleteCategory,
  };
}
