import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CARD_SHADOW, FONTS } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';

interface AvatarProps {
  uri?: string | null;
  name?: string;
  size?: number;
  onPress?: () => void;
}

function getInitials(name?: string): string {
  const cleaned = (name ?? '').trim();
  if (!cleaned) return 'U';
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Avatar({ uri, name, size = 44, onPress }: AvatarProps) {
  const { colors } = useTheme();
  const initials = getInitials(name);
  const fontSize = Math.round(size * 0.36);

  const content = (
    <View
      style={[
        styles.ring,
        CARD_SHADOW,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.accentYellow,
        },
      ]}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={{
            width: size - 4,
            height: size - 4,
            borderRadius: (size - 4) / 2,
          }}
          contentFit="cover"
        />
      ) : (
        <Text style={[styles.initials, { fontSize }]}>{initials}</Text>
      )}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        style={({ pressed }) => [pressed && { opacity: 0.8 }]}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  ring: {
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  initials: {
    fontFamily: FONTS.headingBold,
    color: '#111111',
  },
});
