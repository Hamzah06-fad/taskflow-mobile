import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { mapProfileRow, ProfileRow } from '@/lib/mappers';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { Profile } from '@/types';

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!user || !isSupabaseConfigured) {
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (fetchError) throw fetchError;
      if (data) {
        setProfile(mapProfileRow(data as ProfileRow));
      } else {
        const fallbackName =
          typeof user.user_metadata?.name === 'string' && user.user_metadata.name.trim()
            ? user.user_metadata.name.trim()
            : user.email?.split('@')[0] ?? 'User';
        setProfile({
          id: user.id,
          name: fallbackName,
          avatarUrl: null,
          updatedAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const updateProfile = async (updates: {
    name?: string;
    avatarUrl?: string | null;
  }): Promise<{ data?: Profile; error?: string }> => {
    if (!user) return { error: 'Not authenticated' };

    const payload: Record<string, unknown> = {
      id: user.id,
      updated_at: new Date().toISOString(),
    };
    if (updates.name !== undefined) payload.name = updates.name.trim();
    if (updates.avatarUrl !== undefined) payload.avatar_url = updates.avatarUrl;

    const { data, error: upsertError } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();

    if (upsertError) return { error: upsertError.message };
    const mapped = mapProfileRow(data as ProfileRow);
    setProfile(mapped);
    return { data: mapped };
  };

  return {
    profile,
    loading,
    error,
    refetch,
    updateProfile,
  };
}
