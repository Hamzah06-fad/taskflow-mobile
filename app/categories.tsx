import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { FloatingInput } from '@/components/FloatingInput';
import { IconButton } from '@/components/IconButton';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenBackground } from '@/components/ScreenBackground';
import { Skeleton } from '@/components/Skeleton';
import { Toast } from '@/components/Toast';
import { CARD_SHADOW, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useTheme } from '@/context/ThemeContext';
import { useCategories } from '@/hooks/useCategories';
import { CATEGORY_COLORS, CATEGORY_ICON_IDS, Category, CategoryIconId } from '@/types';

export default function CategoriesScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const {
    categories,
    taskCounts,
    loading,
    error,
    refetch,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useCategories();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | undefined>();
  const [selectedColor, setSelectedColor] = useState<string>(CATEGORY_COLORS[0]);
  const [selectedIcon, setSelectedIcon] = useState<CategoryIconId>('briefcase');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState<{ visible: boolean; message: string; type: 'success' | 'error' }>({
    visible: false,
    message: '',
    type: 'success',
  });

  const openCreate = () => {
    setEditing(null);
    setName('');
    setNameError(undefined);
    setSelectedColor(CATEGORY_COLORS[0]);
    setSelectedIcon('briefcase');
    setSheetOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setNameError(undefined);
    setSelectedColor(cat.color);
    setSelectedIcon(cat.icon);
    setSheetOpen(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setNameError('Category name is required');
      return;
    }

    setSaving(true);
    const result = editing
      ? await updateCategory(editing.id, {
          name,
          color: selectedColor,
          icon: selectedIcon,
        })
      : await createCategory({
          name,
          color: selectedColor,
          icon: selectedIcon,
        });
    setSaving(false);

    if (result.error) {
      setNameError(result.error);
      return;
    }

    setSheetOpen(false);
    setToast({
      visible: true,
      message: editing ? 'Category updated' : 'Category created',
      type: 'success',
    });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = await deleteCategory(deleteTarget.id);
    setDeleting(false);
    setDeleteTarget(null);

    if (result.error) {
      setToast({
        visible: true,
        message: result.error,
        type: 'error',
      });
      return;
    }

    setToast({
      visible: true,
      message: 'Category deleted',
      type: 'success',
    });
  };

  return (
    <ScreenBackground edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.header}>
        <IconButton
          icon="chevron-back"
          size={40}
          variant="outlined"
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        />
        <Text style={[TYPOGRAPHY.screenTitle, { color: colors.ink, flex: 1, marginLeft: 12 }]}>
          Categories
        </Text>
        <IconButton
          icon="add"
          size={40}
          variant="filled"
          onPress={openCreate}
          accessibilityLabel="Add category"
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.list}>
            <Skeleton height={76} />
            <Skeleton height={76} />
            <Skeleton height={76} />
          </View>
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : categories.length === 0 ? (
          <EmptyState
            icon="folder-open-outline"
            title="No categories yet"
            description="Create a category to organize your tasks by topic or project."
            actionLabel="New Category"
            onAction={openCreate}
          />
        ) : (
          <View style={styles.list}>
            {categories.map((cat) => {
              const count = taskCounts[cat.id] ?? 0;
              return (
                <View
                  key={cat.id}
                  style={[
                    styles.card,
                    CARD_SHADOW,
                    { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
                  ]}
                >
                  <View style={[styles.iconBadge, { backgroundColor: cat.color }]}>
                    <Ionicons
                      name={cat.icon as keyof typeof Ionicons.glyphMap}
                      size={20}
                      color="#111111"
                    />
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={[TYPOGRAPHY.cardTitle, { color: colors.ink }]} numberOfLines={1}>
                      {cat.name}
                    </Text>
                    <Text style={[TYPOGRAPHY.caption, { color: colors.muted, marginTop: 2 }]}>
                      {count} {count === 1 ? 'task' : 'tasks'}
                    </Text>
                  </View>
                  <View style={styles.cardActions}>
                    <IconButton
                      icon="pencil-outline"
                      size={32}
                      variant="outlined"
                      onPress={() => openEdit(cat)}
                      accessibilityLabel={`Edit ${cat.name}`}
                    />
                    <IconButton
                      icon="trash-outline"
                      size={32}
                      variant="outlined"
                      onPress={() => setDeleteTarget(cat)}
                      accessibilityLabel={`Delete ${cat.name}`}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      <BottomSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editing ? 'Edit Category' : 'New Category'}
      >
        <FloatingInput
          label="Category Name"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (nameError) setNameError(undefined);
          }}
          error={nameError}
          placeholder="e.g. University, Work, Personal"
        />

        <View style={styles.section}>
          <Text style={[TYPOGRAPHY.caption, styles.sectionLabel, { color: colors.muted }]}>
            Color
          </Text>
          <View style={styles.swatchRow}>
            {CATEGORY_COLORS.map((hex) => {
              const isSelected = selectedColor === hex;
              return (
                <Pressable
                  key={hex}
                  onPress={() => setSelectedColor(hex)}
                  accessibilityRole="button"
                  accessibilityLabel={`Select color ${hex}`}
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: hex,
                      borderColor: isSelected ? colors.primary : 'rgba(17,17,17,0.1)',
                      borderWidth: isSelected ? 3 : 1,
                    },
                  ]}
                >
                  {isSelected ? <Ionicons name="checkmark" size={18} color="#111111" /> : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[TYPOGRAPHY.caption, styles.sectionLabel, { color: colors.muted }]}>
            Icon
          </Text>
          <View style={styles.iconGrid}>
            {CATEGORY_ICON_IDS.map((iconId) => {
              const isSelected = selectedIcon === iconId;
              return (
                <Pressable
                  key={iconId}
                  onPress={() => setSelectedIcon(iconId)}
                  accessibilityRole="button"
                  accessibilityLabel={`Select icon ${iconId}`}
                  style={[
                    styles.iconOption,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.surfaceMuted,
                    },
                  ]}
                >
                  <Ionicons
                    name={iconId as keyof typeof Ionicons.glyphMap}
                    size={20}
                    color={isSelected ? colors.inkInverse : colors.ink}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>

        <PrimaryButton
          label={editing ? 'Save Changes' : 'Create Category'}
          onPress={handleSave}
          loading={saving}
        />
      </BottomSheet>

      <ConfirmDialog
        visible={Boolean(deleteTarget)}
        title="Delete Category"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}"?`
            : ''
        }
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast((t) => ({ ...t, visible: false }))}
      />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: 8,
    paddingBottom: 12,
  },
  scroll: {
    padding: SPACING.screenPadding,
    paddingTop: 4,
    paddingBottom: 40,
  },
  list: {
    gap: SPACING.cardGap,
  },
  card: {
    borderRadius: RADIUS.card,
    padding: SPACING.cardPadding,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: {
    flex: 1,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontWeight: '600',
    marginLeft: 4,
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  swatch: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  iconOption: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
