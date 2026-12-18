import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { FloatingInput } from '@/components/FloatingInput';
import { IconButton } from '@/components/IconButton';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenBackground } from '@/components/ScreenBackground';
import { SectionCard } from '@/components/SectionCard';
import { Toast } from '@/components/Toast';
import { RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';
import { validatePassword } from '@/lib/validation';
import { ThemeMode } from '@/types';

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { colors, mode, setMode } = useTheme();

  const [pwdSheetOpen, setPwdSheetOpen] = useState(false);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdError, setPwdError] = useState<string | undefined>();
  const [changingPwd, setChangingPwd] = useState(false);

  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [toast, setToast] = useState<{ visible: boolean; message: string; type: 'success' | 'error' }>({
    visible: false,
    message: '',
    type: 'success',
  });

  const openChangePassword = () => {
    setCurrentPwd('');
    setNewPwd('');
    setConfirmPwd('');
    setPwdError(undefined);
    setPwdSheetOpen(true);
  };

  const handleChangePassword = async () => {
    if (!user?.email) {
      setPwdError('User email is unavailable');
      return;
    }
    if (!currentPwd) {
      setPwdError('Enter your current password');
      return;
    }
    const newErr = validatePassword(newPwd);
    if (newErr) {
      setPwdError(newErr);
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdError('New passwords do not match');
      return;
    }

    setChangingPwd(true);
    setPwdError(undefined);

    // Verify current password first
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPwd,
    });

    if (verifyError) {
      setChangingPwd(false);
      setPwdError('Current password is incorrect');
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: newPwd,
    });
    setChangingPwd(false);

    if (updateError) {
      setPwdError(updateError.message);
      return;
    }

    setPwdSheetOpen(false);
    setToast({ visible: true, message: 'Password updated successfully', type: 'success' });
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await signOut();
    setLoggingOut(false);
    setLogoutConfirm(false);
  };

  return (
    <ScreenBackground edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.header}>
        <IconButton
          icon="chevron-back"
          size={40}
          variant="outlined"
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        />
        <Text style={[TYPOGRAPHY.screenTitle, { color: colors.ink, flex: 1, marginLeft: 12 }]}>
          Settings
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Appearance */}
        <SectionCard title="Appearance" icon="color-palette-outline">
          <View style={[styles.segmentTrack, { backgroundColor: colors.surfaceMuted }]}>
            {THEME_OPTIONS.map((opt) => {
              const selected = mode === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => setMode(opt.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[
                    styles.segmentItem,
                    selected && { backgroundColor: colors.primary },
                  ]}
                >
                  <Text
                    style={[
                      TYPOGRAPHY.caption,
                      styles.segmentText,
                      { color: selected ? colors.inkInverse : colors.ink },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </SectionCard>

        {/* Security */}
        <SectionCard title="Security" icon="lock-closed-outline">
          <Pressable
            onPress={openChangePassword}
            accessibilityRole="button"
            style={({ pressed }) => [styles.actionRow, pressed && { opacity: 0.7 }]}
          >
            <View style={styles.actionLeft}>
              <Text style={[TYPOGRAPHY.bodySemiBold, { color: colors.ink }]}>
                Change Password
              </Text>
              <Text style={[TYPOGRAPHY.caption, { color: colors.muted }]}>
                Verify your current password to set a new one
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
        </SectionCard>

        {/* App Info */}
        <SectionCard title="App Info" icon="information-circle-outline">
          <View style={[styles.infoRow, { borderBottomWidth: 1, borderBottomColor: colors.divider }]}>
            <Text style={[TYPOGRAPHY.body, { color: colors.muted }]}>Application</Text>
            <Text style={[TYPOGRAPHY.bodySemiBold, { color: colors.ink }]}>TaskFlow Mobile</Text>
          </View>
          <View style={[styles.infoRow, { borderBottomWidth: 1, borderBottomColor: colors.divider }]}>
            <Text style={[TYPOGRAPHY.body, { color: colors.muted }]}>Version</Text>
            <Text style={[TYPOGRAPHY.bodySemiBold, { color: colors.ink }]}>1.0.0</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[TYPOGRAPHY.body, { color: colors.muted }]}>Runtime</Text>
            <Text style={[TYPOGRAPHY.bodySemiBold, { color: colors.ink }]}>Expo SDK 58</Text>
          </View>
        </SectionCard>

        {/* Logout */}
        <PrimaryButton
          label="Log Out"
          variant="dangerOutline"
          onPress={() => setLogoutConfirm(true)}
          style={{ marginTop: 4 }}
        />
      </ScrollView>

      {/* Change Password Sheet */}
      <BottomSheet
        visible={pwdSheetOpen}
        onClose={() => setPwdSheetOpen(false)}
        title="Change Password"
      >
        {pwdError ? (
          <View style={[styles.errorBanner, { backgroundColor: colors.accentCoral }]}>
            <Ionicons name="alert-circle" size={18} color="#111111" />
            <Text style={[TYPOGRAPHY.caption, styles.errorBannerText]}>{pwdError}</Text>
          </View>
        ) : null}

        <FloatingInput
          label="Current Password"
          value={currentPwd}
          onChangeText={setCurrentPwd}
          isPassword
          placeholder="Enter current password"
        />
        <FloatingInput
          label="New Password"
          value={newPwd}
          onChangeText={setNewPwd}
          isPassword
          placeholder="Minimum 6 characters"
        />
        <FloatingInput
          label="Confirm New Password"
          value={confirmPwd}
          onChangeText={setConfirmPwd}
          isPassword
          placeholder="Re-enter new password"
        />

        <PrimaryButton
          label="Update Password"
          onPress={handleChangePassword}
          loading={changingPwd}
        />
      </BottomSheet>

      <ConfirmDialog
        visible={logoutConfirm}
        title="Log Out"
        message="Are you sure you want to sign out of TaskFlow?"
        confirmLabel="Log Out"
        destructive
        loading={loggingOut}
        onConfirm={handleLogout}
        onCancel={() => setLogoutConfirm(false)}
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
    gap: SPACING.cardGap,
    paddingBottom: 40,
  },
  segmentTrack: {
    flexDirection: 'row',
    borderRadius: RADIUS.pill,
    padding: 4,
    gap: 4,
  },
  segmentItem: {
    flex: 1,
    minHeight: SPACING.minTouchTarget,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
  },
  actionRow: {
    minHeight: SPACING.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  actionLeft: {
    flex: 1,
    gap: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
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
