import React from 'react';
import { ActivityLog } from '../types';
import { History, User, Activity, Clock } from 'lucide-react';
import { formatDateTimeID } from '../utils/helpers';

interface AuditLogViewProps {
  logs: ActivityLog[];
}

export const AuditLogView: React.FC<AuditLogViewProps> = ({ logs }) => {
  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Audit Log & Riwayat Aktivitas</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Catatan riwayat perubahan data, aksi pengubahan status, dan aktivitas sistem.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:bg-slate-800/80 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3">Pengguna</th>
              <th className="px-4 py-3">Kegiatan Terkait</th>
              <th className="px-4 py-3">Aksi / Perubahan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-12 text-center text-slate-500">
                  Belum ada log riwayat tercatat.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                    {formatDateTimeID(log.createdAt)}
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-800 dark:text-slate-200">{log.userName}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600 dark:text-blue-400">{log.activityTitle}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{log.aksi}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
