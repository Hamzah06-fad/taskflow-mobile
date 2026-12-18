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

export default function LoginScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  const shakeAnim = useRef(new Animated.Value(0)).current;

  const handleLogin = async () => {
    const nextEmailErr = !email.trim()
      ? 'Email is required'
      : !isValidEmail(email)
        ? 'Enter a valid email address'
        : undefined;
    const nextPassErr = validatePassword(password);

    setEmailError(nextEmailErr);
    setPasswordError(nextPassErr);
    setFormError(undefined);

    if (nextEmailErr || nextPassErr) {
      triggerShake(shakeAnim);
      return;
    }

    if (!isSupabaseConfigured) {
      setFormError('Supabase is not configured. Add your .env credentials first.');
      triggerShake(shakeAnim);
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setSubmitting(false);

    if (error) {
      setFormError(error.message);
      triggerShake(shakeAnim);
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
              Welcome back
            </Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.muted, marginTop: 4 }]}>
              Sign in to continue managing your tasks.
            </Text>
          </View>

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
              <View
                style={[
                  styles.errorBanner,
                  { backgroundColor: colors.accentCoral },
                ]}
              >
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
              placeholder="••••••••"
            />

            <Pressable
              onPress={() => router.push('/(auth)/forgot-password')}
              style={styles.forgotLink}
              accessibilityRole="button"
            >
              <Text style={[TYPOGRAPHY.caption, styles.linkText, { color: colors.ink }]}>
                Forgot password?
              </Text>
            </Pressable>

            <PrimaryButton
              label="Sign In"
              onPress={handleLogin}
              loading={submitting}
              style={{ marginTop: 6 }}
            />
          </Animated.View>

          <View style={styles.footerRow}>
            <Text style={[TYPOGRAPHY.body, { color: colors.muted }]}>
              Don't have an account?{' '}
            </Text>
            <Pressable
              onPress={() => router.push('/(auth)/register')}
              accessibilityRole="button"
              style={styles.inlineLink}
            >
              <Text style={[TYPOGRAPHY.bodySemiBold, { color: colors.ink }]}>
                Sign up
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
  forgotLink: {
    alignSelf: 'flex-end',
    minHeight: SPACING.minTouchTarget,
    justifyContent: 'center',
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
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
