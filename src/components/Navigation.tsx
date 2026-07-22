import React, { useState } from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  FolderKanban,
  Tag,
  BarChart3,
  FileSpreadsheet,
  Bell,
  User as UserIcon,
  Settings,
  LogOut,
  Sparkles,
  Calendar as CalendarIcon,
  Clock,
  Award,
  History,
  Moon,
  Sun,
  Plus,
  Search,
  Menu,
  X,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import { AppSettings, NotificationItem, User } from '../types';

interface NavigationProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  currentUser: User;
  onOpenAuthModal: () => void;
  notifications: NotificationItem[];
  onOpenNotifications: () => void;
  onOpenPomodoro: () => void;
  onOpenNewActivity: () => void;
  settings: AppSettings;
  onToggleTheme: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  children?: React.ReactNode;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  setCurrentTab,
  currentUser,
  onOpenAuthModal,
  notifications,
  onOpenNotifications,
  onOpenPomodoro,
  onOpenNewActivity,
  settings,
  onToggleTheme,
  searchQuery,
  setSearchQuery,
  children,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const unreadCount = notifications.filter((n) => n.status === 'unread').length;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'activities', label: 'Kegiatan', icon: CheckSquare },
    { id: 'kanban', label: 'Kanban Board', icon: FolderKanban },
    { id: 'calendar', label: 'Kalender Interaktif', icon: CalendarIcon },
    { id: 'categories', label: 'Kategori', icon: Tag },
    { id: 'statistics', label: 'Statistik & Analitik', icon: BarChart3 },
    { id: 'reports', label: 'Laporan (PDF/Excel)', icon: FileSpreadsheet },
    { id: 'ai-recommendations', label: 'AI Rekomendasi', icon: Sparkles, badge: 'AI' },
    { id: 'habits', label: 'Target & Badges', icon: Award },
    { id: 'notifications', label: 'Notifikasi', icon: Bell, count: unreadCount },
    { id: 'profile', label: 'Profil Saya', icon: UserIcon },
    { id: 'audit-logs', label: 'Audit Log (Riwayat)', icon: History },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  return (
    <div className="flex min-h-screen w-full bg-slate-50 font-sans text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed bottom-0 top-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 transition-transform duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-6 shrink-0 dark:border-slate-800/80">
          <div
            onClick={() => {
              setCurrentTab('dashboard');
              setSidebarOpen(false);
            }}
            className="flex cursor-pointer items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/20 font-bold">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 dark:text-slate-100 tracking-tight text-sm">Sigma Tracker</h1>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Activity Management</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Items List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="mb-2 px-3 text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Menu Utama
          </div>
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-600/20'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 font-medium'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="rounded-md bg-blue-100 dark:bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300">
                      {item.badge}
                    </span>
                  )}
                  {item.count !== undefined && item.count > 0 && (
                    <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-extrabold text-white">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer User Info */}
        <div className="border-t border-slate-200/80 p-3 shrink-0 dark:border-slate-800/80">
          <div className="flex items-center justify-between rounded-xl bg-slate-100/80 border border-slate-200/80 p-2.5 dark:bg-slate-800/50 dark:border-slate-800">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <img
                src={currentUser.foto || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
                alt={currentUser.nama}
                className="h-8 w-8 rounded-lg object-cover shrink-0"
              />
              <div className="truncate">
                <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-200">{currentUser.nama}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">{currentUser.role === 'admin' ? 'System Admin' : 'User Active'}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Right Area */}
      <div className="flex flex-1 flex-col min-w-0 min-h-screen">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 md:px-6 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden transition"
              aria-label="Toggle Sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Logo & Brand for Mobile */}
            <div
              onClick={() => setCurrentTab('dashboard')}
              className="flex cursor-pointer items-center gap-2.5 font-bold tracking-tight text-slate-900 dark:text-white md:hidden"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-base leading-none font-extrabold text-slate-900 dark:text-white">SIGMA</span>
                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Activity Tracker</span>
              </div>
            </div>
          </div>

          {/* Global Search Bar */}
          <div className="hidden max-w-md flex-1 items-center px-6 md:flex">
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cari kegiatan, kategori, atau deskripsi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2 pl-10 pr-4 text-xs font-medium text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-200 dark:focus:border-blue-400 dark:focus:bg-slate-900"
              />
            </div>
          </div>

          {/* Header Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Add Button */}
            <button
              onClick={onOpenNewActivity}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 active:scale-95 transition sm:text-xs"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Kegiatan Baru</span>
            </button>

            {/* Pomodoro Timer Trigger */}
            <button
              onClick={onOpenPomodoro}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700/80 transition"
              title="Pomodoro Timer"
            >
              <Clock className="h-4 w-4 text-amber-500" />
              <span className="hidden text-xs font-semibold md:inline">Focus Mode</span>
            </button>

            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 active:scale-95 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition shadow-2xs"
              title="Ganti Tema Dark/Light"
            >
              {settings.theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400 shrink-0" />
                  <span className="hidden sm:inline">Mode Terang</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-indigo-600 shrink-0" />
                  <span className="hidden sm:inline">Mode Gelap</span>
                </>
              )}
            </button>

            {/* Notifications Trigger */}
            <button
              onClick={onOpenNotifications}
              className="relative rounded-xl border border-slate-200/80 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700/80 transition"
              title="Notifikasi"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* User Profile Menu */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 rounded-xl border border-slate-200/80 p-1 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/80 transition"
              >
                <img
                  src={currentUser.foto || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
                  alt={currentUser.nama}
                  className="h-7 w-7 rounded-lg object-cover"
                />
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900 z-50">
                  <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{currentUser.nama}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{currentUser.email}</p>
                    <div className="mt-1.5 flex items-center gap-1 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Role: {currentUser.role.toUpperCase()}
                    </div>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => {
                        setCurrentTab('profile');
                        setProfileDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition"
                    >
                      <UserIcon className="h-4 w-4 text-slate-400" />
                      Profil Saya
                    </button>
                    <button
                      onClick={() => {
                        setCurrentTab('settings');
                        setProfileDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition"
                    >
                      <Settings className="h-4 w-4 text-slate-400" />
                      Pengaturan System
                    </button>
                  </div>

                  <div className="border-t border-slate-100 pt-1 dark:border-slate-800">
                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        onOpenAuthModal();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 transition"
                    >
                      <LogOut className="h-4 w-4" />
                      Ganti Akun / Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Children */}
        {children}
      </div>
    </div>
  );
};
