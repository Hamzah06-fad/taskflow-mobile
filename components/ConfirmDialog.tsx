import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { CARD_SHADOW, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { colors } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onCancel} />
        <View
          style={[
            styles.dialog,
            CARD_SHADOW,
            { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
          ]}
        >
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.ink, fontSize: 18 }]}>
            {title}
          </Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.muted, marginTop: 6 }]}>
            {message}
          </Text>

          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              disabled={loading}
              accessibilityRole="button"
              style={[
                styles.btn,
                {
                  backgroundColor: colors.surfaceMuted,
                },
              ]}
            >
              <Text style={[TYPOGRAPHY.bodySemiBold, { color: colors.ink }]}>
                {cancelLabel}
              </Text>
            </Pressable>

            <Pressable
              onPress={onConfirm}
              disabled={loading}
              accessibilityRole="button"
              style={[
                styles.btn,
                {
                  backgroundColor: destructive ? colors.danger : colors.primary,
                },
              ]}
            >
              <Text
                style={[
                  TYPOGRAPHY.bodySemiBold,
                  { color: destructive ? '#FFFFFF' : colors.inkInverse },
                ]}
              >
                {loading ? 'Please wait...' : confirmLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.screenPadding,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(17, 17, 17, 0.45)',
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
    borderRadius: RADIUS.card,
    padding: SPACING.cardPaddingLg,
    borderWidth: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  btn: {
    flex: 1,
    minHeight: SPACING.minTouchTarget,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
});
