import { Activity, ActivityLog, Badge, Category, Habit, NotificationItem, User } from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-admin',
    nama: 'Administrator Sigma',
    email: 'admin@sigma.com',
    role: 'admin',
    foto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    bio: 'System Administrator & Productivity Specialist',
    createdAt: '2026-01-01T08:00:00Z',
    updatedAt: '2026-01-01T08:00:00Z',
  },
  {
    id: 'usr-default',
    nama: 'Ahmad Rizky',
    email: 'ahmad.rizky@gmail.com',
    role: 'user',
    foto: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    bio: 'Mahasiswa Teknik Informatika & Software Enthusiast',
    createdAt: '2026-01-10T10:00:00Z',
    updatedAt: '2026-01-10T10:00:00Z',
  },
];

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', nama: 'Kuliah', warna: '#3b82f6', icon: 'GraduationCap', createdAt: '2026-01-01' },
  { id: 'cat-2', nama: 'Kerja', warna: '#10b981', icon: 'Briefcase', createdAt: '2026-01-01' },
  { id: 'cat-3', nama: 'Pribadi', warna: '#ec4899', icon: 'User', createdAt: '2026-01-01' },
  { id: 'cat-4', nama: 'Olahraga', warna: '#f59e0b', icon: 'Activity', createdAt: '2026-01-01' },
  { id: 'cat-5', nama: 'Belajar', warna: '#8b5cf6', icon: 'BookOpen', createdAt: '2026-01-01' },
  { id: 'cat-6', nama: 'Meeting', warna: '#06b6d4', icon: 'Users', createdAt: '2026-01-01' },
  { id: 'cat-7', nama: 'Keuangan', warna: '#14b8a6', icon: 'DollarSign', createdAt: '2026-01-01' },
  { id: 'cat-8', nama: 'Lainnya', warna: '#6b7280', icon: 'MoreHorizontal', createdAt: '2026-01-01' },
];

export const getTodayStr = (): string => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getTomorrowStr = (): string => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getYesterdayStr = (): string => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const today = getTodayStr();
const tomorrow = getTomorrowStr();
const yesterday = getYesterdayStr();

export const INITIAL_ACTIVITIES: Activity[] = [
  {
    id: 'act-101',
    userId: 'usr-default',
    categoryId: 'cat-1',
    judul: 'Presentasi Proyek Sistem Informasi',
    deskripsi: 'Menyiapkan slide presentasi dan materi demo aplikasi Sigma Activity Tracker untuk mata kuliah Pemrograman Web.',
    prioritas: 'Sangat Tinggi',
    status: 'Sedang Berjalan',
    tanggal: today,
    jamMulai: '09:00',
    jamSelesai: '11:00',
    deadline: `${today} 14:00`,
    progress: 75,
    createdAt: `${today}T07:30:00Z`,
    updatedAt: `${today}T08:15:00Z`,
  },
  {
    id: 'act-102',
    userId: 'usr-default',
    categoryId: 'cat-2',
    judul: 'Review PR & Code Refactoring Dashboard',
    deskripsi: 'Melakukan code review pada Pull Request tim frontend dan merapikan komponen chart Recharts.',
    prioritas: 'Tinggi',
    status: 'Belum Dimulai',
    tanggal: today,
    jamMulai: '13:00',
    jamSelesai: '15:30',
    deadline: `${today} 17:00`,
    progress: 0,
    createdAt: `${today}T08:00:00Z`,
    updatedAt: `${today}T08:00:00Z`,
  },
  {
    id: 'act-103',
    userId: 'usr-default',
    categoryId: 'cat-4',
    judul: 'Jogging Pagi & Latihan Kardio 5K',
    deskripsi: 'Berlari 5 kilometer di taman kota untuk menjaga kebugaran fisik dan konsentrasi.',
    prioritas: 'Sedang',
    status: 'Selesai',
    tanggal: today,
    jamMulai: '06:00',
    jamSelesai: '07:00',
    deadline: `${today} 07:30`,
    progress: 100,
    createdAt: `${today}T05:45:00Z`,
    updatedAt: `${today}T07:05:00Z`,
  },
  {
    id: 'act-104',
    userId: 'usr-default',
    categoryId: 'cat-6',
    judul: 'Sprint Planning Tim Developer',
    deskripsi: 'Diskusi roadmap fitur versi 2.0 meliputi Kanban Board, AI Recommendations, dan PWA.',
    prioritas: 'Tinggi',
    status: 'Sedang Berjalan',
    tanggal: tomorrow,
    jamMulai: '10:00',
    jamSelesai: '11:30',
    deadline: `${tomorrow} 12:00`,
    progress: 30,
    createdAt: `${today}T08:00:00Z`,
    updatedAt: `${today}T08:00:00Z`,
  },
  {
    id: 'act-105',
    userId: 'usr-default',
    categoryId: 'cat-5',
    judul: 'Mempelajari React 19 & TypeScript Advanced',
    deskripsi: 'Membaca dokumentasi hooks terbaru, custom generic types, dan arsitektur modular.',
    prioritas: 'Sedang',
    status: 'Belum Dimulai',
    tanggal: tomorrow,
    jamMulai: '19:00',
    jamSelesai: '21:00',
    deadline: `${tomorrow} 22:00`,
    progress: 0,
    createdAt: `${today}T08:00:00Z`,
    updatedAt: `${today}T08:00:00Z`,
  },
  {
    id: 'act-106',
    userId: 'usr-default',
    categoryId: 'cat-7',
    judul: 'Penyusunan Laporan Keuangan Bulanan',
    deskripsi: 'Rekap seluruh pengeluaran dan pemasukan operasional bulan ini.',
    prioritas: 'Sangat Tinggi',
    status: 'Ditunda',
    tanggal: yesterday,
    jamMulai: '14:00',
    jamSelesai: '16:00',
    deadline: `${yesterday} 18:00`,
    progress: 20,
    createdAt: `${yesterday}T09:00:00Z`,
    updatedAt: `${today}T08:00:00Z`,
  },
  {
    id: 'act-107',
    userId: 'usr-default',
    categoryId: 'cat-3',
    judul: 'Membersihkan & Merapikan Ruang Kerja',
    deskripsi: 'Menata kabel, membersihkan meja kerja, dan mengorganisir dokumen fisik.',
    prioritas: 'Rendah',
    status: 'Selesai',
    tanggal: yesterday,
    jamMulai: '16:30',
    jamSelesai: '17:30',
    deadline: `${yesterday} 18:00`,
    progress: 100,
    createdAt: `${yesterday}T10:00:00Z`,
    updatedAt: `${yesterday}T17:35:00Z`,
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    userId: 'usr-default',
    activityId: 'act-101',
    judul: 'Deadline Hari Ini',
    isi: 'Kegiatan "Presentasi Proyek Sistem Informasi" memiliki deadline pukul 14:00 hari ini!',
    status: 'unread',
    type: 'deadline_today',
    createdAt: `${today}T08:00:00Z`,
  },
  {
    id: 'notif-2',
    userId: 'usr-default',
    activityId: 'act-104',
    judul: 'Deadline Besok',
    isi: 'Kegiatan "Sprint Planning Tim Developer" dijadwalkan besok pukul 10:00.',
    status: 'unread',
    type: 'deadline_tomorrow',
    createdAt: `${today}T08:05:00Z`,
  },
  {
    id: 'notif-3',
    userId: 'usr-default',
    activityId: 'act-106',
    judul: 'Kegiatan Terlambat',
    isi: 'Kegiatan "Penyusunan Laporan Keuangan Bulanan" sudah melewati deadline kemarin.',
    status: 'unread',
    type: 'overdue',
    createdAt: `${today}T08:10:00Z`,
  },
];

export const INITIAL_LOGS: ActivityLog[] = [
  {
    id: 'log-1',
    activityId: 'act-103',
    activityTitle: 'Jogging Pagi & Latihan Kardio 5K',
    aksi: 'Status diubah menjadi Selesai (Progress 100%)',
    userId: 'usr-default',
    userName: 'Ahmad Rizky',
    createdAt: `${today}T07:05:00Z`,
  },
  {
    id: 'log-2',
    activityId: 'act-101',
    activityTitle: 'Presentasi Proyek Sistem Informasi',
    aksi: 'Mengubah progress kegiatan menjadi 75%',
    userId: 'usr-default',
    userName: 'Ahmad Rizky',
    createdAt: `${today}T08:15:00Z`,
  },
  {
    id: 'log-3',
    activityId: 'act-106',
    activityTitle: 'Penyusunan Laporan Keuangan Bulanan',
    aksi: 'Mengubah status kegiatan menjadi Ditunda',
    userId: 'usr-default',
    userName: 'Ahmad Rizky',
    createdAt: `${today}T08:00:00Z`,
  },
];

export const INITIAL_HABITS: Habit[] = [
  {
    id: 'h-1',
    userId: 'usr-default',
    title: 'Minum Air 2 Liter',
    targetDaysPerWeek: 7,
    completedDaysCount: 5,
    streak: 5,
    category: 'Kesehatan',
  },
  {
    id: 'h-2',
    userId: 'usr-default',
    title: 'Membaca Buku / Jurnal 30 Menit',
    targetDaysPerWeek: 5,
    completedDaysCount: 4,
    streak: 3,
    category: 'Belajar',
  },
  {
    id: 'h-3',
    userId: 'usr-default',
    title: 'Latihan Coding / LeetCode 1 Jam',
    targetDaysPerWeek: 6,
    completedDaysCount: 6,
    streak: 8,
    category: 'Kerja',
  },
];

export const INITIAL_BADGES: Badge[] = [
  {
    id: 'b-1',
    title: 'First Step',
    description: 'Menyelesaikan 1 kegiatan pertama kamu.',
    icon: 'CheckCircle2',
    unlocked: true,
    unlockedAt: `${today} 07:05`,
  },
  {
    id: 'b-2',
    title: 'Master Planner',
    description: 'Membuat lebih dari 5 kegiatan dalam seminggu.',
    icon: 'Calendar',
    unlocked: true,
    unlockedAt: `${today} 08:00`,
  },
  {
    id: 'b-3',
    title: 'Sigma Productivity',
    description: 'Mencapai tingkat produktivitas harian di atas 80%.',
    icon: 'Zap',
    unlocked: true,
    unlockedAt: `${today} 07:30`,
  },
  {
    id: 'b-4',
    title: 'Streak Legend',
    description: 'Pertahankan habit streak selama 7 hari berturut-turut.',
    icon: 'Award',
    unlocked: true,
    unlockedAt: `${today} 08:10`,
  },
  {
    id: 'b-5',
    title: 'Early Bird',
    description: 'Menyelesaikan kegiatan sebelum jam 08:00 pagi.',
    icon: 'Sun',
    unlocked: true,
    unlockedAt: `${today} 07:05`,
  },
];
