import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, Text } from 'react-native';
import { CARD_SHADOW, RADIUS, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';

interface ToastProps {
  visible: boolean;
  message: string;
  type?: 'info' | 'success' | 'error';
  onHide?: () => void;
  durationMs?: number;
}

export function Toast({
  visible,
  message,
  type = 'info',
  onHide,
  durationMs = 2600,
}: ToastProps) {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      opacity.setValue(0);
      return;
    }

    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (cancelled) return;
      Animated.timing(opacity, {
        toValue: 1,
        duration: reduceMotion ? 0 : 180,
        useNativeDriver: true,
      }).start();
    });

    const timer = setTimeout(() => {
      onHide?.();
    }, durationMs);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [visible, durationMs, onHide, opacity]);

  if (!visible || !message) return null;

  const iconName: keyof typeof Ionicons.glyphMap =
    type === 'success'
      ? 'checkmark-circle'
      : type === 'error'
        ? 'alert-circle'
        : 'information-circle';

  const iconColor =
    type === 'success'
      ? colors.accentTeal
      : type === 'error'
        ? colors.danger
        : colors.chartYellow;

  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        CARD_SHADOW,
        {
          opacity,
          backgroundColor: colors.darkCard,
        },
      ]}
    >
      <Ionicons name={iconName} size={18} color={iconColor} />
      <Text style={[TYPOGRAPHY.caption, styles.text, { color: colors.darkCardText }]}>
        {message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 32,
    left: 20,
    right: 20,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    zIndex: 100,
  },
  text: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
});
