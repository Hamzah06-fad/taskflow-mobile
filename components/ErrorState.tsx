import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { CARD_SHADOW, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: ErrorStateProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        CARD_SHADOW,
        { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
      ]}
    >
      <View style={[styles.badge, { backgroundColor: colors.accentCoral }]}>
        <Ionicons name="alert-circle-outline" size={26} color="#111111" />
      </View>
      <Text style={[TYPOGRAPHY.cardTitle, { color: colors.ink, textAlign: 'center' }]}>
        {title}
      </Text>
      <Text style={[TYPOGRAPHY.body, { color: colors.muted, textAlign: 'center' }]}>
        {message}
      </Text>
      {onRetry ? (
        <PrimaryButton
          label="Try Again"
          onPress={onRetry}
          fullWidth={false}
          style={{ marginTop: 6 }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.sectionCard,
    padding: SPACING.cardPaddingLg,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
});
