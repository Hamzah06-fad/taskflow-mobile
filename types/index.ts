export type Priority = 'high' | 'medium' | 'low';

export type TaskStatus = 'todo' | 'in_progress' | 'done';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface TaskHistoryItem {
  id: string;
  timestamp: string;
  action: 'created' | 'status_changed' | 'updated';
  detail?: string;
}

export interface Category {
  id: string;
  userId: string;
  name: string;
  color: string;
  icon: CategoryIconId;
  createdAt: string;
}

export interface Task {
  id: string;
  userId: string;
  categoryId: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string;
  note?: string | null;
  history: TaskHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Profile {
  id: string;
  name: string;
  avatarUrl?: string | null;
  updatedAt: string;
}

export type CategoryIconId =
  | 'briefcase'
  | 'book'
  | 'heart'
  | 'cart'
  | 'home'
  | 'code'
  | 'fitness'
  | 'musical-notes'
  | 'airplane'
  | 'wallet'
  | 'bulb'
  | 'star';

export const CATEGORY_ICON_IDS: CategoryIconId[] = [
  'briefcase',
  'book',
  'heart',
  'cart',
  'home',
  'code',
  'fitness',
  'musical-notes',
  'airplane',
  'wallet',
  'bulb',
  'star',
];

export const CATEGORY_COLORS: string[] = [
  '#F4DE6E', // accentYellow
  '#FF949A', // accentCoral
  '#F8A77A', // accentOrange
  '#97CDC0', // accentTeal
  '#CADFDA', // accentTealSoft
  '#E1C361', // chartYellow
];
