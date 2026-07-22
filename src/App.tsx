import React, { useState, useEffect } from 'react';
import {
  Activity,
  ActivityLog,
  AppSettings,
  Badge,
  Category,
  Habit,
  NotificationItem,
  Status,
  User,
} from './types';
import {
  INITIAL_ACTIVITIES,
  INITIAL_BADGES,
  INITIAL_CATEGORIES,
  INITIAL_HABITS,
  INITIAL_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_USERS,
} from './data/initialData';
import { Navigation } from './components/Navigation';
import { DashboardView } from './components/DashboardView';
import { ActivitiesView } from './components/ActivitiesView';
import { ActivityModal } from './components/ActivityModal';
import { CategoriesView } from './components/CategoriesView';
import { StatisticsView } from './components/StatisticsView';
import { ReportsView } from './components/ReportsView';
import { AiRecommendationView } from './components/AiRecommendationView';
import { HabitsAndGamificationView } from './components/HabitsAndGamificationView';
import { PomodoroTimerModal } from './components/PomodoroTimerModal';
import { NotificationsView } from './components/NotificationsView';
import { ProfileView } from './components/ProfileView';
import { AuditLogView } from './components/AuditLogView';
import { SettingsView } from './components/SettingsView';
import { AuthModal } from './components/AuthModal';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // LocalStorage state initialization
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('sigma_user');
    return saved ? JSON.parse(saved) : INITIAL_USERS[1];
  });

  const [users, setUsers] = useState<User[]>(INITIAL_USERS);

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('sigma_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  const [activities, setActivities] = useState<Activity[]>(() => {
    const saved = localStorage.getItem('sigma_activities');
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITIES;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('sigma_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [logs, setLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('sigma_logs');
    return saved ? JSON.parse(saved) : INITIAL_LOGS;
  });

  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('sigma_habits');
    return saved ? JSON.parse(saved) : INITIAL_HABITS;
  });

  const [badges, setBadges] = useState<Badge[]>(INITIAL_BADGES);

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('sigma_settings');
    return saved
      ? JSON.parse(saved)
      : {
          theme: 'light',
          language: 'id',
          timezone: 'Asia/Jakarta',
          browserNotifications: true,
          soundAlerts: true,
        };
  });

  // Modal states
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [detailViewActivity, setDetailViewActivity] = useState<Activity | null>(null);
  const [pomodoroModalOpen, setPomodoroModalOpen] = useState(false);

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('sigma_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('sigma_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('sigma_activities', JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem('sigma_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('sigma_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('sigma_habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('sigma_settings', JSON.stringify(settings));
  }, [settings]);

  // Dark mode HTML class handler
  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }
  }, [settings.theme]);

  // Activity CRUD Handlers
  const handleSaveActivity = (data: Partial<Activity>) => {
    const now = new Date().toISOString();

    if (data.id) {
      // Edit
      setActivities((prev) =>
        prev.map((act) =>
          act.id === data.id
            ? ({ ...act, ...data, updatedAt: now } as Activity)
            : act
        )
      );

      // Add log
      const newLog: ActivityLog = {
        id: `log-${Date.now()}`,
        activityId: data.id,
        activityTitle: data.judul || 'Kegiatan',
        aksi: `Mengubah data kegiatan (${data.status}, ${data.progress}%)`,
        userId: currentUser.id,
        userName: currentUser.nama,
        createdAt: now,
      };
      setLogs((prev) => [newLog, ...prev]);
    } else {
      // Create
      const newAct: Activity = {
        id: `act-${Date.now()}`,
        userId: currentUser.id,
        categoryId: data.categoryId || categories[0]?.id || 'cat-1',
        judul: data.judul || 'Kegiatan Baru',
        deskripsi: data.deskripsi || '',
        prioritas: data.prioritas || 'Sedang',
        status: data.status || 'Belum Dimulai',
        tanggal: data.tanggal || new Date().toISOString().slice(0, 10),
        jamMulai: data.jamMulai || '09:00',
        jamSelesai: data.jamSelesai || '10:00',
        deadline: data.deadline || `${data.tanggal} 17:00`,
        progress: data.progress || 0,
        createdAt: now,
        updatedAt: now,
      };

      setActivities((prev) => [newAct, ...prev]);

      const newLog: ActivityLog = {
        id: `log-${Date.now()}`,
        activityId: newAct.id,
        activityTitle: newAct.judul,
        aksi: 'Membuat kegiatan baru',
        userId: currentUser.id,
        userName: currentUser.nama,
        createdAt: now,
      };
      setLogs((prev) => [newLog, ...prev]);
    }
  };

  const handleDeleteActivity = (activityId: string) => {
    const act = activities.find((a) => a.id === activityId);
    setActivities((prev) => prev.filter((a) => a.id !== activityId));

    if (act) {
      const newLog: ActivityLog = {
        id: `log-${Date.now()}`,
        activityId,
        activityTitle: act.judul,
        aksi: 'Menghapus kegiatan',
        userId: currentUser.id,
        userName: currentUser.nama,
        createdAt: new Date().toISOString(),
      };
      setLogs((prev) => [newLog, ...prev]);
    }
  };

  const handleDuplicateActivity = (activity: Activity) => {
    const now = new Date().toISOString();
    const duplicated: Activity = {
      ...activity,
      id: `act-${Date.now()}`,
      judul: `${activity.judul} (Salinan)`,
      status: 'Belum Dimulai',
      progress: 0,
      createdAt: now,
      updatedAt: now,
    };
    setActivities((prev) => [duplicated, ...prev]);

    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      activityId: duplicated.id,
      activityTitle: duplicated.judul,
      aksi: 'Menduplikasi kegiatan',
      userId: currentUser.id,
      userName: currentUser.nama,
      createdAt: now,
    };
    setLogs((prev) => [newLog, ...prev]);
  };

  const handleToggleArchiveActivity = (activityId: string) => {
    setActivities((prev) =>
      prev.map((a) =>
        a.id === activityId ? { ...a, isArchived: !a.isArchived } : a
      )
    );
  };

  const handleUpdateActivityStatus = (
    activityId: string,
    status: Status,
    progress: number
  ) => {
    const now = new Date().toISOString();
    setActivities((prev) =>
      prev.map((a) =>
        a.id === activityId ? { ...a, status, progress, updatedAt: now } : a
      )
    );

    const act = activities.find((a) => a.id === activityId);
    if (act) {
      const newLog: ActivityLog = {
        id: `log-${Date.now()}`,
        activityId,
        activityTitle: act.judul,
        aksi: `Mengubah status kegiatan menjadi ${status} (${progress}%)`,
        userId: currentUser.id,
        userName: currentUser.nama,
        createdAt: now,
      };
      setLogs((prev) => [newLog, ...prev]);
    }
  };

  // Category Handlers
  const handleAddCategory = (catData: Partial<Category>) => {
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      nama: catData.nama || 'Kategori Baru',
      warna: catData.warna || '#3b82f6',
      icon: catData.icon || 'Tag',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setCategories((prev) => [...prev, newCat]);
  };

  const handleDeleteCategory = (categoryId: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
  };

  // Notification Handlers
  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, status: 'read' })));
  };

  const handleClearAllNotifications = () => {
    setNotifications([]);
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, status: 'read' } : n))
    );
  };

  // Habits Handlers
  const handleToggleHabit = (habitId: string) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === habitId
          ? {
              ...h,
              streak: h.streak + 1,
              completedDaysCount: h.completedDaysCount + 1,
            }
          : h
      )
    );
  };

  const handleAddHabit = (title: string, targetDays: number, category: string) => {
    const newH: Habit = {
      id: `h-${Date.now()}`,
      userId: currentUser.id,
      title,
      targetDaysPerWeek: targetDays,
      completedDaysCount: 0,
      streak: 1,
      category,
    };
    setHabits((prev) => [...prev, newH]);
  };

  // Settings & Database Backup Handlers
  const handleExportBackup = () => {
    const backupData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      user: currentUser,
      categories,
      activities,
      notifications,
      logs,
      habits,
      settings,
    };

    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute(
      'download',
      `Sigma_Database_Backup_${new Date().toISOString().slice(0, 10)}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportBackup = (jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.categories) setCategories(parsed.categories);
      if (parsed.activities) setActivities(parsed.activities);
      if (parsed.notifications) setNotifications(parsed.notifications);
      if (parsed.logs) setLogs(parsed.logs);
      if (parsed.habits) setHabits(parsed.habits);
      alert('Database berhasil dipulihkan dari cadangan!');
    } catch (err) {
      alert('File backup JSON tidak valid!');
    }
  };

  const handleResetData = () => {
    if (confirm('Apakah Anda yakin ingin mereset seluruh data kembali ke kondisi awal?')) {
      setCategories(INITIAL_CATEGORIES);
      setActivities(INITIAL_ACTIVITIES);
      setNotifications(INITIAL_NOTIFICATIONS);
      setLogs(INITIAL_LOGS);
      setHabits(INITIAL_HABITS);
      localStorage.clear();
      alert('Seluruh data berhasil direset.');
    }
  };

  return (
    <>
      {/* Navigation & Layout Wrapper */}
      <Navigation
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        currentUser={currentUser}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        notifications={notifications}
        onOpenNotifications={() => setCurrentTab('notifications')}
        onOpenPomodoro={() => setPomodoroModalOpen(true)}
        onOpenNewActivity={() => {
          setEditingActivity(null);
          setDetailViewActivity(null);
          setActivityModalOpen(true);
        }}
        settings={settings}
        onToggleTheme={() =>
          setSettings((prev) => ({
            ...prev,
            theme: prev.theme === 'dark' ? 'light' : 'dark',
          }))
        }
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      >
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        {currentTab === 'dashboard' && (
          <DashboardView
            activities={activities}
            categories={categories}
            onOpenNewActivity={() => {
              setEditingActivity(null);
              setDetailViewActivity(null);
              setActivityModalOpen(true);
            }}
            onNavigateTab={setCurrentTab}
            onUpdateActivityStatus={handleUpdateActivityStatus}
          />
        )}

        {currentTab === 'activities' && (
          <ActivitiesView
            activities={activities}
            categories={categories}
            initialMode="list"
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onOpenNewActivity={() => {
              setEditingActivity(null);
              setDetailViewActivity(null);
              setActivityModalOpen(true);
            }}
            onEditActivity={(act) => {
              setEditingActivity(act);
              setDetailViewActivity(null);
              setActivityModalOpen(true);
            }}
            onDeleteActivity={handleDeleteActivity}
            onDuplicateActivity={handleDuplicateActivity}
            onToggleArchiveActivity={handleToggleArchiveActivity}
            onViewDetail={(act) => {
              setDetailViewActivity(act);
              setEditingActivity(null);
              setActivityModalOpen(true);
            }}
            onUpdateActivityStatus={handleUpdateActivityStatus}
          />
        )}

        {currentTab === 'kanban' && (
          <ActivitiesView
            activities={activities}
            categories={categories}
            initialMode="kanban"
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onOpenNewActivity={() => {
              setEditingActivity(null);
              setDetailViewActivity(null);
              setActivityModalOpen(true);
            }}
            onEditActivity={(act) => {
              setEditingActivity(act);
              setDetailViewActivity(null);
              setActivityModalOpen(true);
            }}
            onDeleteActivity={handleDeleteActivity}
            onDuplicateActivity={handleDuplicateActivity}
            onToggleArchiveActivity={handleToggleArchiveActivity}
            onViewDetail={(act) => {
              setDetailViewActivity(act);
              setEditingActivity(null);
              setActivityModalOpen(true);
            }}
            onUpdateActivityStatus={handleUpdateActivityStatus}
          />
        )}

        {currentTab === 'calendar' && (
          <ActivitiesView
            activities={activities}
            categories={categories}
            initialMode="calendar"
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onOpenNewActivity={() => {
              setEditingActivity(null);
              setDetailViewActivity(null);
              setActivityModalOpen(true);
            }}
            onEditActivity={(act) => {
              setEditingActivity(act);
              setDetailViewActivity(null);
              setActivityModalOpen(true);
            }}
            onDeleteActivity={handleDeleteActivity}
            onDuplicateActivity={handleDuplicateActivity}
            onToggleArchiveActivity={handleToggleArchiveActivity}
            onViewDetail={(act) => {
              setDetailViewActivity(act);
              setEditingActivity(null);
              setActivityModalOpen(true);
            }}
            onUpdateActivityStatus={handleUpdateActivityStatus}
          />
        )}

        {currentTab === 'categories' && (
          <CategoriesView
            categories={categories}
            onAddCategory={handleAddCategory}
            onDeleteCategory={handleDeleteCategory}
          />
        )}

        {currentTab === 'statistics' && (
          <StatisticsView activities={activities} categories={categories} />
        )}

        {currentTab === 'reports' && (
          <ReportsView activities={activities} categories={categories} />
        )}

        {currentTab === 'ai-recommendations' && (
          <AiRecommendationView activities={activities} />
        )}

        {currentTab === 'habits' && (
          <HabitsAndGamificationView
            habits={habits}
            badges={badges}
            activities={activities}
            onToggleHabit={handleToggleHabit}
            onAddHabit={handleAddHabit}
          />
        )}

        {currentTab === 'notifications' && (
          <NotificationsView
            notifications={notifications}
            onMarkAllRead={handleMarkAllRead}
            onClearAll={handleClearAllNotifications}
            onMarkRead={handleMarkNotificationRead}
          />
        )}

        {currentTab === 'profile' && (
          <ProfileView
            currentUser={currentUser}
            onUpdateProfile={(updated) =>
              setCurrentUser((prev) => ({ ...prev, ...updated }))
            }
          />
        )}

        {currentTab === 'audit-logs' && <AuditLogView logs={logs} />}

        {currentTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={(newSt) =>
              setSettings((prev) => ({ ...prev, ...newSt }))
            }
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onResetData={handleResetData}
          />
        )}
      </main>
      </Navigation>

      {/* Global Modals */}
      <ActivityModal
        isOpen={activityModalOpen}
        onClose={() => {
          setActivityModalOpen(false);
          setEditingActivity(null);
          setDetailViewActivity(null);
        }}
        onSave={handleSaveActivity}
        activityToEdit={editingActivity}
        detailViewActivity={detailViewActivity}
        categories={categories}
      />

      <PomodoroTimerModal
        isOpen={pomodoroModalOpen}
        onClose={() => setPomodoroModalOpen(false)}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={(user) => setCurrentUser(user)}
        users={users}
      />
    </>
  );
}
