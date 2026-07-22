export type Role = 'admin' | 'user';

export interface User {
  id: string;
  nama: string;
  email: string;
  role: Role;
  foto?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  nama: string;
  warna: string;
  icon: string;
  createdAt: string;
}

export type Priority = 'Rendah' | 'Sedang' | 'Tinggi' | 'Sangat Tinggi';

export type Status = 'Belum Dimulai' | 'Sedang Berjalan' | 'Ditunda' | 'Selesai' | 'Dibatalkan';

export interface Activity {
  id: string;
  userId: string;
  categoryId: string;
  judul: string;
  deskripsi: string;
  prioritas: Priority;
  status: Status;
  tanggal: string; // YYYY-MM-DD
  jamMulai: string; // HH:mm
  jamSelesai: string; // HH:mm
  deadline: string; // YYYY-MM-DD HH:mm
  progress: number; // 0 - 100
  isArchived?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  activityId?: string;
  judul: string;
  isi: string;
  status: 'unread' | 'read';
  type: 'deadline_today' | 'deadline_tomorrow' | 'overdue' | 'system';
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  activityId?: string;
  activityTitle: string;
  aksi: string;
  userId: string;
  userName: string;
  createdAt: string;
}

export interface Habit {
  id: string;
  userId: string;
  title: string;
  targetDaysPerWeek: number;
  completedDaysCount: number;
  streak: number;
  lastCompletedDate?: string;
  category: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  language: 'id' | 'en';
  timezone: string;
  browserNotifications: boolean;
  soundAlerts: boolean;
}

export interface AiRecommendationResult {
  summary: string;
  recommendations: Array<{
    title: string;
    detail: string;
  }>;
  suggestedTimeSlots: string[];
  productivityScoreEstimate: number;
}
