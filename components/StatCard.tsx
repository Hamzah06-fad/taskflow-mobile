import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { CARD_SHADOW, DURATIONS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';

export type StatCardVariant = 'yellow' | 'coral' | 'orange' | 'dark';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: keyof typeof Ionicons.glyphMap;
  variant: StatCardVariant;
  style?: ViewStyle;
}

export function StatCard({ label, value, icon, variant, style }: StatCardProps) {
  const { colors, resolvedTheme } = useTheme();
  const isNumeric = typeof value === 'number';
  const [displayNum, setDisplayNum] = useState<number>(isNumeric ? value : 0);
  const animVal = useRef(new Animated.Value(isNumeric ? value : 0)).current;

  useEffect(() => {
    if (!isNumeric) return;
    let cancelled = false;
    const listenerId = animVal.addListener(({ value: v }) => {
      setDisplayNum(Math.round(v));
    });

    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (cancelled) return;
      if (reduceMotion) {
        animVal.setValue(value);
        setDisplayNum(value);
      } else {
        animVal.setValue(0);
        Animated.timing(animVal, {
          toValue: value,
          duration: DURATIONS.slow,
          useNativeDriver: false,
        }).start();
      }
    });

    return () => {
      cancelled = true;
      animVal.removeListener(listenerId);
    };
  }, [value, isNumeric, animVal]);

  const backgroundColor =
    variant === 'yellow'
      ? colors.accentYellow
      : variant === 'coral'
        ? colors.accentCoral
        : variant === 'orange'
          ? colors.accentOrange
          : colors.darkCard;

  const isDarkCard = variant === 'dark';
  const labelColor = isDarkCard ? colors.darkCardText : '#111111';
  const valueColor = isDarkCard ? colors.chartYellow : '#111111';

  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={[
        styles.card,
        CARD_SHADOW,
        {
          backgroundColor,
          borderColor:
            resolvedTheme === 'light' && !isDarkCard
              ? colors.borderSubtle
              : 'rgba(255,255,255,0.06)',
        },
        style,
      ]}
    >
      <View style={styles.topRow}>
        <Text style={[TYPOGRAPHY.caption, styles.label, { color: labelColor }]} numberOfLines={1}>
          {label}
        </Text>
        <View style={styles.badge}>
          <Ionicons name={icon} size={18} color="#111111" />
        </View>
      </View>
      <Text style={[TYPOGRAPHY.statNumber, { color: valueColor }]}>
        {isNumeric ? displayNum : value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: RADIUS.card,
    padding: SPACING.cardPadding,
    borderWidth: 1,
    minHeight: 112,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  label: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
