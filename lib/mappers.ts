import { Category, CategoryIconId, Priority, Profile, Task, TaskHistoryItem, TaskStatus } from '@/types';

export interface ProfileRow {
  id: string;
  name: string;
  avatar_url: string | null;
  updated_at: string;
}

export interface CategoryRow {
  id: string;
  user_id: string;
  name: string;
  color: string;
  icon: string;
  created_at: string;
}

export interface TaskRow {
  id: string;
  user_id: string;
  category_id: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  due_date: string;
  note: string | null;
  history: TaskHistoryItem[];
  created_at: string;
  updated_at: string;
}

export function mapProfileRow(row: ProfileRow): Profile {
  return {
    id: row.id,
    name: row.name ?? '',
    avatarUrl: row.avatar_url,
    updatedAt: row.updated_at,
  };
}

export function mapCategoryRow(row: CategoryRow): Category {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    color: row.color,
    icon: (row.icon || 'briefcase') as CategoryIconId,
    createdAt: row.created_at,
  };
}

export function mapTaskRow(row: TaskRow): Task {
  return {
    id: row.id,
    userId: row.user_id,
    categoryId: row.category_id,
    title: row.title,
    description: row.description ?? '',
    priority: row.priority,
    status: row.status,
    dueDate: row.due_date,
    note: row.note,
    history: Array.isArray(row.history) ? row.history : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
