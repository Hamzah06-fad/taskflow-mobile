import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CARD_SHADOW, RADIUS } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';

interface TabRoute {
  key: string;
  name: string;
}

interface FloatingTabBarProps {
  state: {
    index: number;
    routes: TabRoute[];
  };
  emitter?: {
    emit: (event: {
      type: 'tabPress';
      target: string;
      canPreventDefault: true;
    }) => { defaultPrevented: boolean };
  };
  navigateToTab?: (routeKey: string) => void;
  navigation?: {
    emit: (event: {
      type: 'tabPress';
      target: string;
      canPreventDefault: boolean;
    }) => { defaultPrevented: boolean };
    navigate: (name: string) => void;
  };
}

const TAB_CONFIG: Record<
  string,
  {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    activeIcon: keyof typeof Ionicons.glyphMap;
  }
> = {
  index: { label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  tasks: { label: 'Tasks', icon: 'checkbox-outline', activeIcon: 'checkbox' },
  calendar: { label: 'Calendar', icon: 'calendar-outline', activeIcon: 'calendar' },
  profile: { label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
};

export function FloatingTabBar({
  state,
  emitter,
  navigateToTab,
  navigation,
}: FloatingTabBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const routes = state.routes;
  const leftRoutes = routes.slice(0, 2);
  const rightRoutes = routes.slice(2, 4);

  const renderTab = (route: (typeof routes)[number], index: number) => {
    const isFocused = state.index === index;
    const cfg = TAB_CONFIG[route.name] ?? {
      label: route.name,
      icon: 'ellipse-outline' as const,
      activeIcon: 'ellipse' as const,
    };

    const onPress = () => {
      const event = emitter
        ? emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
        : navigation?.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });

      if (!isFocused && !event?.defaultPrevented) {
        if (navigateToTab) {
          navigateToTab(route.key);
        } else {
          navigation?.navigate(route.name);
        }
      }
    };

    return (
      <Pressable
        key={route.key}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        accessibilityLabel={cfg.label}
        style={[
          styles.tabItem,
          isFocused && { backgroundColor: colors.primary },
        ]}
      >
        <Ionicons
          name={isFocused ? cfg.activeIcon : cfg.icon}
          size={20}
          color={isFocused ? colors.inkInverse : colors.ink}
        />
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        {
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}
    >
      <View
        style={[
          styles.bar,
          CARD_SHADOW,
          {
            backgroundColor: colors.surface,
            borderColor: colors.borderSubtle,
          },
        ]}
      >
        {leftRoutes.map((r, i) => renderTab(r, i))}

        {/* Center raised "+" button */}
        <Pressable
          onPress={() => router.push('/task-form')}
          accessibilityRole="button"
          accessibilityLabel="Create new task"
          style={({ pressed }) => [
            styles.plusButton,
            CARD_SHADOW,
            { backgroundColor: colors.primary },
            pressed && { opacity: 0.85 },
          ]}
        >
          <Ionicons name="add" size={26} color={colors.inkInverse} />
        </Pressable>

        {rightRoutes.map((r, i) => renderTab(r, i + 2))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 0,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    height: 64,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tabItem: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -18,
  },
});
