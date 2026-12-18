import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenBackground } from '@/components/ScreenBackground';
import { CARD_SHADOW, FONTS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';

export default function WelcomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <ScreenBackground edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.container}>
        {/* Brand Badge */}
        <View style={styles.brandRow}>
          <View style={[styles.brandIcon, { backgroundColor: colors.primary }]}>
            <Ionicons name="checkmark-done" size={18} color={colors.inkInverse} />
          </View>
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.ink }]}>TaskFlow</Text>
        </View>

        {/* Three overlapping tilted StatCard-style illustration */}
        <View style={styles.illustrationArea}>
          {/* Coral Card (back-left) */}
          <View
            style={[
              styles.miniCard,
              styles.cardLeft,
              CARD_SHADOW,
              { backgroundColor: colors.accentCoral },
            ]}
          >
            <View style={styles.miniTop}>
              <Text style={styles.miniLabel}>Unfinished</Text>
              <View style={styles.miniBadge}>
                <Ionicons name="time-outline" size={16} color="#111111" />
              </View>
            </View>
            <Text style={styles.miniValue}>5</Text>
          </View>

          {/* Orange Card (back-right) */}
          <View
            style={[
              styles.miniCard,
              styles.cardRight,
              CARD_SHADOW,
              { backgroundColor: colors.accentOrange },
            ]}
          >
            <View style={styles.miniTop}>
              <Text style={styles.miniLabel}>Near Deadline</Text>
              <View style={styles.miniBadge}>
                <Ionicons name="warning-outline" size={16} color="#111111" />
              </View>
            </View>
            <Text style={styles.miniValue}>3</Text>
          </View>

          {/* Yellow Card (front-center) */}
          <View
            style={[
              styles.miniCard,
              styles.cardCenter,
              CARD_SHADOW,
              { backgroundColor: colors.accentYellow },
            ]}
          >
            <View style={styles.miniTop}>
              <Text style={styles.miniLabel}>Total Tasks</Text>
              <View style={styles.miniBadge}>
                <Ionicons name="layers-outline" size={16} color="#111111" />
              </View>
            </View>
            <Text style={styles.miniValue}>12</Text>
          </View>
        </View>

        {/* Headline & CTA */}
        <View style={styles.footer}>
          <Text style={[styles.headline, { color: colors.ink }]}>
            Plan your day,{'\n'}finish what matters.
          </Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.muted, marginTop: 10, marginBottom: 24 }]}>
            Organize tasks by priority, track deadlines on your calendar, and keep every goal moving forward.
          </Text>
          <PrimaryButton
            label="Get Started"
            onPress={() => router.push('/(auth)/login')}
          />
        </View>
      </View>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: 12,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationArea: {
    height: 290,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  miniCard: {
    position: 'absolute',
    width: 178,
    height: 126,
    borderRadius: RADIUS.card,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(17,17,17,0.06)',
    justifyContent: 'space-between',
  },
  cardLeft: {
    top: 22,
    left: 14,
    transform: [{ rotate: '-9deg' }],
  },
  cardRight: {
    top: 44,
    right: 12,
    transform: [{ rotate: '8deg' }],
  },
  cardCenter: {
    bottom: 24,
    alignSelf: 'center',
    transform: [{ rotate: '-2deg' }],
  },
  miniTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  miniLabel: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 13,
    color: '#111111',
  },
  miniBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniValue: {
    fontFamily: FONTS.headingBold,
    fontSize: 32,
    color: '#111111',
  },
  footer: {
    marginTop: 8,
  },
  headline: {
    fontFamily: FONTS.headingBold,
    fontSize: 32,
    lineHeight: 38,
  },
});
