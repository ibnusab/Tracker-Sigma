import React, { useState } from 'react';
import { NotificationItem } from '../types';
import { Bell, Check, Trash2, Clock, AlertTriangle, Calendar, Volume2, ShieldCheck } from 'lucide-react';
import { formatDateTimeID, playNotificationSound, requestBrowserNotificationPermission, sendBrowserNotification } from '../utils/helpers';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onMarkRead: (id: string) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  onMarkAllRead,
  onClearAll,
  onMarkRead,
}) => {
  const [filter, setFilter] = useState<'all' | 'unread' | 'overdue'>('all');
  const [pushStatus, setPushStatus] = useState<string | null>(null);

  const handleEnablePush = async () => {
    const granted = await requestBrowserNotificationPermission();
    if (granted) {
      setPushStatus('Notifikasi browser berhasil diaktifkan!');
      sendBrowserNotification('Pengingat Aktif 🔔', {
        body: 'Notifikasi browser untuk Sigma Activity Tracker telah berhasil diaktifkan!',
      });
      playNotificationSound();
    } else {
      setPushStatus('Izin notifikasi ditolak oleh browser.');
    }
  };

  const handleTestSound = () => {
    playNotificationSound();
  };

  const filtered = notifications.filter((n) => {
    if (filter === 'unread') return n.status === 'unread';
    if (filter === 'overdue') return n.type === 'overdue';
    return true;
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Notifikasi Pengingat</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Daftar pengingat otomatis untuk deadline hari ini, besok, maupun tugas terlewat.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleEnablePush}
            className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-600 hover:bg-blue-100 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-400"
            title="Aktifkan notifikasi desktop"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Aktifkan Notifikasi Browser</span>
          </button>
          <button
            onClick={handleTestSound}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            title="Tes efek suara pengingat"
          >
            <Volume2 className="h-4 w-4 text-amber-500" />
            <span>Tes Suara</span>
          </button>
          <button
            onClick={onMarkAllRead}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Check className="h-4 w-4 text-emerald-500" />
            <span>Tandai Dibaca</span>
          </button>
          <button
            onClick={onClearAll}
            className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
            <span>Bersihkan</span>
          </button>
        </div>
      </div>

      {pushStatus && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/80 p-3 text-xs font-bold text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300">
          {pushStatus}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex rounded-xl bg-slate-100 p-1 w-fit dark:bg-slate-800">
        <button
          onClick={() => setFilter('all')}
          className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
            filter === 'all' ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Semua ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
            filter === 'unread' ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Belum Dibaca ({notifications.filter((n) => n.status === 'unread').length})
        </button>
        <button
          onClick={() => setFilter('overdue')}
          className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
            filter === 'overdue' ? 'bg-white text-red-600 shadow-xs dark:bg-slate-900 dark:text-red-400' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Terlewat
        </button>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900">
            <Bell className="mx-auto mb-2 h-8 w-8 text-slate-400" />
            Tidak ada notifikasi saat ini.
          </div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              onClick={() => onMarkRead(n.id)}
              className={`flex items-start justify-between rounded-2xl border p-4 transition cursor-pointer ${
                n.status === 'unread'
                  ? 'border-blue-200 bg-blue-50/40 dark:border-blue-900/40 dark:bg-blue-950/20'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-xl bg-blue-500/10 p-2 text-blue-600 dark:text-blue-400">
                  {n.type === 'overdue' ? (
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                  ) : (
                    <Clock className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">{n.judul}</h3>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{n.isi}</p>
                  <span className="mt-2 block text-[10px] text-slate-400">{formatDateTimeID(n.createdAt)}</span>
                </div>
              </div>

              {n.status === 'unread' && (
                <span className="h-2.5 w-2.5 rounded-full bg-blue-600 shrink-0 mt-1" />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
