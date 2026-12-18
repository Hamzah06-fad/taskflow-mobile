import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { DURATIONS, FONTS, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';

interface ProgressRingProps {
  percentage: number; // 0 to 100
  size?: number;
  segments?: number;
}

export function ProgressRing({
  percentage,
  size = 128,
  segments = 36,
}: ProgressRingProps) {
  const { colors } = useTheme();
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const targetFilled = Math.round((clamped / 100) * segments);

  const [filledCount, setFilledCount] = useState(targetFilled);
  const animVal = useRef(new Animated.Value(targetFilled)).current;

  useEffect(() => {
    let cancelled = false;
    const listenerId = animVal.addListener(({ value }) => {
      setFilledCount(Math.round(value));
    });

    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (cancelled) return;
      if (reduceMotion) {
        animVal.setValue(targetFilled);
        setFilledCount(targetFilled);
      } else {
        animVal.setValue(0);
        Animated.timing(animVal, {
          toValue: targetFilled,
          duration: DURATIONS.slow,
          useNativeDriver: false,
        }).start();
      }
    });

    return () => {
      cancelled = true;
      animVal.removeListener(listenerId);
    };
  }, [targetFilled, animVal]);

  const cx = size / 2;
  const cy = size / 2;
  const outerR = size / 2 - 4;
  const innerR = outerR - 14;

  const ticks = Array.from({ length: segments }, (_, i) => {
    const angleDeg = (i * 360) / segments - 90;
    const angleRad = (angleDeg * Math.PI) / 180;
    const x1 = cx + innerR * Math.cos(angleRad);
    const y1 = cy + innerR * Math.sin(angleRad);
    const x2 = cx + outerR * Math.cos(angleRad);
    const y2 = cy + outerR * Math.sin(angleRad);
    const active = i < filledCount;
    return { x1, y1, x2, y2, active };
  });

  return (
    <View
      accessible
      accessibilityLabel={`Completion ${clamped} percent`}
      style={[styles.container, { width: size, height: size }]}
    >
      <Svg width={size} height={size}>
        {ticks.map((t, idx) => (
          <Line
            key={idx}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.active ? colors.ringTerracotta : colors.ringTrack}
            strokeWidth={4}
            strokeLinecap="round"
          />
        ))}
      </Svg>
      <View style={styles.center}>
        <Text style={[styles.percent, { color: colors.ink }]}>{clamped}%</Text>
        <Text style={[TYPOGRAPHY.caption, { color: colors.muted }]}>Done</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  percent: {
    fontFamily: FONTS.headingBold,
    fontSize: 22,
    lineHeight: 26,
    fontVariant: ['tabular-nums'],
  },
});
