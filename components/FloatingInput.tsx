import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';

interface FloatingInputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  isPassword?: boolean;
  leftIcon?: keyof typeof Ionicons.glyphMap;
}

export function FloatingInput({
  label,
  error,
  isPassword = false,
  leftIcon,
  ...rest
}: FloatingInputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(isPassword);

  const borderColor = error
    ? colors.danger
    : focused
      ? colors.primary
      : colors.borderSubtle;

  return (
    <View style={styles.wrapper}>
      <Text style={[TYPOGRAPHY.caption, styles.label, { color: colors.muted }]}>
        {label}
      </Text>
      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: colors.surfaceMuted,
            borderColor,
            borderWidth: focused || error ? 1.5 : 1,
          },
        ]}
      >
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={18}
            color={error ? colors.danger : colors.muted}
            style={styles.leftIcon}
          />
        ) : null}
        <TextInput
          {...rest}
          secureTextEntry={isPassword && hidden}
          placeholderTextColor={colors.muted}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          style={[TYPOGRAPHY.body, styles.input, { color: colors.ink }]}
        />
        {isPassword ? (
          <Pressable
            onPress={() => setHidden((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            style={styles.eyeButton}
          >
            <Ionicons
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={colors.muted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={[TYPOGRAPHY.caption, styles.errorText, { color: colors.danger }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  label: {
    fontWeight: '600',
    marginLeft: 4,
  },
  inputBox: {
    minHeight: 48,
    borderRadius: RADIUS.input,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  leftIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
  },
  eyeButton: {
    minWidth: SPACING.minTouchTarget,
    minHeight: SPACING.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -10,
  },
  errorText: {
    marginLeft: 4,
  },
});
