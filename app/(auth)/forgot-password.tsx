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
import { isValidEmail, triggerShake } from '@/lib/validation';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const shakeAnim = useRef(new Animated.Value(0)).current;

  const handleReset = async () => {
    const nextEmailErr = !email.trim()
      ? 'Email is required'
      : !isValidEmail(email)
        ? 'Enter a valid email address'
        : undefined;

    setEmailError(nextEmailErr);
    setFormError(undefined);

    if (nextEmailErr) {
      triggerShake(shakeAnim);
      return;
    }

    if (!isSupabaseConfigured) {
      setFormError('Supabase is not configured. Add your .env credentials first.');
      triggerShake(shakeAnim);
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    setSubmitting(false);

    if (error) {
      setFormError(error.message);
      triggerShake(shakeAnim);
      return;
    }

    setSent(true);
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
              Reset password
            </Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.muted, marginTop: 4 }]}>
              Enter your email to receive a password reset link.
            </Text>
          </View>

          {sent ? (
            <View
              style={[
                styles.card,
                CARD_SHADOW,
                { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
              ]}
            >
              <View style={[styles.successBadge, { backgroundColor: colors.accentTeal }]}>
                <Ionicons name="checkmark" size={28} color="#111111" />
              </View>
              <Text style={[TYPOGRAPHY.cardTitle, { color: colors.ink, textAlign: 'center' }]}>
                Reset link sent
              </Text>
              <Text style={[TYPOGRAPHY.body, { color: colors.muted, textAlign: 'center' }]}>
                If an account exists for {email.trim()}, check your inbox for instructions.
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

              <PrimaryButton
                label="Send Reset Link"
                onPress={handleReset}
                loading={submitting}
                style={{ marginTop: 6 }}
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
});
