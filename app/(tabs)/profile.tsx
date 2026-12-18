import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Avatar } from '@/components/Avatar';
import { BottomSheet } from '@/components/BottomSheet';
import { ErrorState } from '@/components/ErrorState';
import { FloatingInput } from '@/components/FloatingInput';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenBackground } from '@/components/ScreenBackground';
import { SectionCard } from '@/components/SectionCard';
import { Skeleton } from '@/components/Skeleton';
import { Toast } from '@/components/Toast';
import { CARD_SHADOW, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useProfile } from '@/hooks/useProfile';
import { supabase } from '@/lib/supabase';

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { colors } = useTheme();
  const { profile, loading, error, refetch, updateProfile } = useProfile();

  const [editOpen, setEditOpen] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [nameError, setNameError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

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

  const displayName = profile?.name?.trim() || user?.email?.split('@')[0] || 'User';

  const openEdit = () => {
    setNameInput(displayName);
    setNameError(undefined);
    setEditOpen(true);
  };

  const handleSaveName = async () => {
    if (!nameInput.trim()) {
      setNameError('Name is required');
      return;
    }

    setSaving(true);
    const res = await updateProfile({ name: nameInput });
    setSaving(false);

    if (res.error) {
      setNameError(res.error);
      return;
    }

    setEditOpen(false);
    setToast({ visible: true, message: 'Profile updated', type: 'success' });
  };

  const handlePickAvatar = async () => {
    if (!user) return;

    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setToast({
        visible: true,
        message: 'Photo library permission is required to upload an avatar.',
        type: 'error',
      });
      return;
    }

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (picked.canceled || !picked.assets[0]) return;

    const asset = picked.assets[0];
    const ext = (asset.uri.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const contentType = asset.mimeType || (ext === 'png' ? 'image/png' : 'image/jpeg');
    const filePath = `${user.id}/avatar-${Date.now()}.${ext}`;

    try {
      setUploadingPhoto(true);
      const response = await fetch(asset.uri);
      const arrayBuffer = await response.arrayBuffer();

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, arrayBuffer, {
          contentType,
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(filePath);
      const updateRes = await updateProfile({ avatarUrl: urlData.publicUrl });
      if (updateRes.error) throw new Error(updateRes.error);

      setToast({ visible: true, message: 'Avatar updated', type: 'success' });
    } catch (err) {
      setToast({
        visible: true,
        message: err instanceof Error ? err.message : 'Failed to upload avatar',
        type: 'error',
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[TYPOGRAPHY.screenTitle, { color: colors.ink }]}>Profile</Text>

        {loading && !profile ? (
          <View style={{ gap: SPACING.cardGap }}>
            <Skeleton height={220} borderRadius={RADIUS.sectionCard} />
            <Skeleton height={150} borderRadius={RADIUS.sectionCard} />
          </View>
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : (
          <>
            {/* Header Card */}
            <View
              style={[
                styles.headerCard,
                CARD_SHADOW,
                { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
              ]}
            >
              <View style={styles.avatarWrap}>
                <Avatar uri={profile?.avatarUrl} name={displayName} size={88} />
                <Pressable
                  onPress={handlePickAvatar}
                  disabled={uploadingPhoto}
                  accessibilityRole="button"
                  accessibilityLabel="Change profile photo"
                  style={[styles.cameraBadge, CARD_SHADOW, { backgroundColor: colors.primary }]}
                >
                  {uploadingPhoto ? (
                    <ActivityIndicator size="small" color={colors.inkInverse} />
                  ) : (
                    <Ionicons name="camera" size={16} color={colors.inkInverse} />
                  )}
                </Pressable>
              </View>

              <Text style={[TYPOGRAPHY.screenTitle, { color: colors.ink, textAlign: 'center' }]}>
                {displayName}
              </Text>
              <Text style={[TYPOGRAPHY.body, { color: colors.muted, textAlign: 'center' }]}>
                {user?.email ?? ''}
              </Text>

              <PrimaryButton
                label="Edit profile"
                onPress={openEdit}
                fullWidth={false}
                style={{ marginTop: 6, paddingHorizontal: 28 }}
              />
            </View>

            {/* Navigation Rows */}
            <SectionCard title="Workspace" icon="grid-outline">
              <Pressable
                onPress={() => router.push('/categories')}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.navRow,
                  { borderBottomWidth: 1, borderBottomColor: colors.divider },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <View style={[styles.navIcon, { backgroundColor: colors.accentYellow }]}>
                  <Ionicons name="folder-outline" size={18} color="#111111" />
                </View>
                <Text style={[TYPOGRAPHY.bodySemiBold, styles.navLabel, { color: colors.ink }]}>
                  Categories
                </Text>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </Pressable>

              <Pressable
                onPress={() => router.push('/settings')}
                accessibilityRole="button"
                style={({ pressed }) => [styles.navRow, pressed && { opacity: 0.7 }]}
              >
                <View style={[styles.navIcon, { backgroundColor: colors.accentTeal }]}>
                  <Ionicons name="settings-outline" size={18} color="#111111" />
                </View>
                <Text style={[TYPOGRAPHY.bodySemiBold, styles.navLabel, { color: colors.ink }]}>
                  Settings
                </Text>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </Pressable>
            </SectionCard>
          </>
        )}
      </ScrollView>

      {/* Edit Profile Sheet */}
      <BottomSheet
        visible={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Profile"
      >
        <FloatingInput
          label="Full Name"
          value={nameInput}
          onChangeText={(t) => {
            setNameInput(t);
            if (nameError) setNameError(undefined);
          }}
          error={nameError}
          leftIcon="person-outline"
          placeholder="Your name"
        />

        <PrimaryButton
          label={uploadingPhoto ? 'Uploading photo...' : 'Change Photo'}
          variant="primary"
          onPress={handlePickAvatar}
          loading={uploadingPhoto}
        />

        <PrimaryButton
          label="Save Name"
          onPress={handleSaveName}
          loading={saving}
        />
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
  headerCard: {
    borderRadius: RADIUS.sectionCard,
    padding: SPACING.cardPaddingLg,
    borderWidth: 1,
    alignItems: 'center',
    gap: 6,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: 8,
  },
  cameraBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  navRow: {
    minHeight: SPACING.minTouchTarget + 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  navIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: {
    flex: 1,
  },
});
