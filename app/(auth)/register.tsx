import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FloatingInput } from '@/components/FloatingInput';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenBackground } from '@/components/ScreenBackground';
import { CARD_SHADOW, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { isValidEmail, triggerShake, validatePassword } from '@/lib/validation';

export default function RegisterScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [nameError, setNameError] = useState<string | undefined>();
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [confirmError, setConfirmError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();

  const [submitting, setSubmitting] = useState(false);
  const [needsEmailConfirm, setNeedsEmailConfirm] = useState(false);

  const shakeAnim = useRef(new Animated.Value(0)).current;

  const handleRegister = async () => {
    const nextNameErr = !name.trim() ? 'Name is required' : undefined;
    const nextEmailErr = !email.trim()
      ? 'Email is required'
      : !isValidEmail(email)
        ? 'Enter a valid email address'
        : undefined;
    const nextPassErr = validatePassword(password);
    const nextConfirmErr =
      confirmPassword !== password ? 'Passwords do not match' : undefined;

    setNameError(nextNameErr);
    setEmailError(nextEmailErr);
    setPasswordError(nextPassErr);
    setConfirmError(nextConfirmErr);
    setFormError(undefined);

    if (nextNameErr || nextEmailErr || nextPassErr || nextConfirmErr) {
      triggerShake(shakeAnim);
      return;
    }

    if (!isSupabaseConfigured) {
      setFormError('Supabase is not configured. Add your .env credentials first.');
      triggerShake(shakeAnim);
      return;
    }

    setSubmitting(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { name: name.trim() },
      },
    });
    setSubmitting(false);

    if (error) {
      setFormError(error.message);
      triggerShake(shakeAnim);
      return;
    }

    if (!data.session) {
      setNeedsEmailConfirm(true);
    }
  };

  return (
    <ScreenBackground edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={[
                styles.backBtn,
                { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
              ]}
            >
              <Ionicons name="chevron-back" size={20} color={colors.ink} />
            </Pressable>
            <Text style={[TYPOGRAPHY.screenTitle, { color: colors.ink, marginTop: 16 }]}>
              Create account
            </Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.muted, marginTop: 4 }]}>
              Start organizing your tasks with TaskFlow.
            </Text>
          </View>

          {needsEmailConfirm ? (
            <View
              style={[
                styles.card,
                CARD_SHADOW,
                { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
              ]}
            >
              <View style={[styles.successBadge, { backgroundColor: colors.accentTeal }]}>
                <Ionicons name="mail-open-outline" size={28} color="#111111" />
              </View>
              <Text style={[TYPOGRAPHY.cardTitle, { color: colors.ink, textAlign: 'center' }]}>
                Check your email
              </Text>
              <Text style={[TYPOGRAPHY.body, { color: colors.muted, textAlign: 'center' }]}>
                We sent a confirmation link to {email.trim()}. Confirm your email, then sign in.
              </Text>
              <PrimaryButton
                label="Back to Sign In"
                onPress={() => router.replace('/(auth)/login')}
                style={{ marginTop: 8 }}
              />
            </View>
          ) : (
            <Animated.View
              style={[
                styles.card,
                CARD_SHADOW,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.borderSubtle,
                  transform: [{ translateX: shakeAnim }],
                },
              ]}
            >
              {formError ? (
                <View style={[styles.errorBanner, { backgroundColor: colors.accentCoral }]}>
                  <Ionicons name="alert-circle" size={18} color="#111111" />
                  <Text style={[TYPOGRAPHY.caption, styles.errorBannerText]}>
                    {formError}
                  </Text>
                </View>
              ) : null}

              <FloatingInput
                label="Full Name"
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (nameError) setNameError(undefined);
                }}
                error={nameError}
                leftIcon="person-outline"
                placeholder="Nadia Putri"
              />

              <FloatingInput
                label="Email"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (emailError) setEmailError(undefined);
                }}
                error={emailError}
                leftIcon="mail-outline"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                placeholder="nadia@example.com"
              />

              <FloatingInput
                label="Password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (passwordError) setPasswordError(undefined);
                }}
                error={passwordError}
                leftIcon="lock-closed-outline"
                isPassword
                placeholder="Minimum 6 characters"
              />

              <FloatingInput
                label="Confirm Password"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (confirmError) setConfirmError(undefined);
                }}
                error={confirmError}
                leftIcon="shield-checkmark-outline"
                isPassword
                placeholder="Re-enter password"
              />

              <PrimaryButton
                label="Create Account"
                onPress={handleRegister}
                loading={submitting}
                style={{ marginTop: 6 }}
              />
            </Animated.View>
          )}

          <View style={styles.footerRow}>
            <Text style={[TYPOGRAPHY.body, { color: colors.muted }]}>
              Already have an account?{' '}
            </Text>
            <Pressable
              onPress={() => router.replace('/(auth)/login')}
              accessibilityRole="button"
              style={styles.inlineLink}
            >
              <Text style={[TYPOGRAPHY.bodySemiBold, { color: colors.ink }]}>
                Sign in
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    padding: SPACING.screenPadding,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 20,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderRadius: RADIUS.sectionCard,
    padding: SPACING.cardPaddingLg,
    borderWidth: 1,
    gap: 14,
  },
  errorBanner: {
    borderRadius: RADIUS.input,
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
  successBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    minHeight: SPACING.minTouchTarget,
  },
  inlineLink: {
    minHeight: SPACING.minTouchTarget,
    justifyContent: 'center',
  },
});
