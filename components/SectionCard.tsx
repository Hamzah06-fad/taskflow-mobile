import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { FadeInView } from '@/components/FadeInView';
import { IconButton } from '@/components/IconButton';
import { CARD_SHADOW, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';

export interface SectionAction {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  accessibilityLabel: string;
}

interface SectionCardProps {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  variant?: 'default' | 'mint';
  actions?: SectionAction[];
  children: React.ReactNode;
  style?: ViewStyle;
}

export function SectionCard({
  title,
  icon,
  variant = 'default',
  actions,
  children,
  style,
}: SectionCardProps) {
  const { colors } = useTheme();
  const backgroundColor = variant === 'mint' ? colors.surfaceMint : colors.surface;

  return (
    <FadeInView>
      <View
        style={[
          styles.card,
          CARD_SHADOW,
          { backgroundColor, borderColor: colors.borderSubtle },
          style,
        ]}
      >
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <View
              style={[
                styles.iconSquare,
                { backgroundColor: colors.surfaceMuted, borderColor: colors.divider },
              ]}
            >
              <Ionicons name={icon} size={16} color={colors.ink} />
            </View>
            <Text style={[TYPOGRAPHY.cardTitle, { color: colors.ink }]} numberOfLines={1}>
              {title}
            </Text>
          </View>

          {actions && actions.length > 0 ? (
            <View style={styles.actionsRow}>
              {actions.slice(0, 2).map((act, idx) => (
                <IconButton
                  key={`${act.accessibilityLabel}-${idx}`}
                  icon={act.icon}
                  size={32}
                  variant="outlined"
                  onPress={act.onPress}
                  accessibilityLabel={act.accessibilityLabel}
                />
              ))}
            </View>
          ) : null}
        </View>

        {children}
      </View>
    </FadeInView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.sectionCard,
    padding: SPACING.cardPaddingLg,
    borderWidth: 1,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  iconSquare: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
