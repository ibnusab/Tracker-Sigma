import React, { useState } from 'react';
import { Activity, Category } from '../types';
import { FileSpreadsheet, Printer, Download, Filter, FileText } from 'lucide-react';
import { exportToCSV, formatDateID, printReportHTML } from '../utils/helpers';

interface ReportsViewProps {
  activities: Activity[];
  categories: Category[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({ activities, categories }) => {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const filtered = activities.filter((a) => {
    if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
    if (categoryFilter !== 'ALL' && a.categoryId !== categoryFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Laporan Kegiatan Resmi</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cetak atau ekspor rekap seluruh kegiatan harian Anda ke format PDF dan Excel.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportToCSV(filtered, categories)}
            className="flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Ekspor Excel (.CSV)</span>
          </button>

          <button
            onClick={() => printReportHTML(filtered, categories)}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-blue-700 active:scale-95"
          >
            <Printer className="h-4 w-4" />
            <span>Cetak / Ekspor PDF</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
          <Filter className="h-4 w-4" />
          <span>Filter Laporan:</span>
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="ALL">Semua Kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nama}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="ALL">Semua Status</option>
          <option value="Selesai">Selesai</option>
          <option value="Sedang Berjalan">Sedang Berjalan</option>
          <option value="Belum Dimulai">Belum Dimulai</option>
          <option value="Ditunda">Ditunda</option>
          <option value="Dibatalkan">Dibatalkan</option>
        </select>
      </div>

      {/* Report Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:bg-slate-800/80 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">No</th>
              <th className="px-4 py-3">Judul Kegiatan</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Prioritas</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Tanggal & Jam</th>
              <th className="px-4 py-3 text-center">Progress</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-500">
                  Tidak ada data untuk laporan ini.
                </td>
              </tr>
            ) : (
              filtered.map((item, index) => {
                const category = categories.find((c) => c.id === item.categoryId);
                return (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3 font-mono text-slate-400">{index + 1}</td>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{item.judul}</td>
                    <td className="px-4 py-3">{category?.nama || 'Lainnya'}</td>
                    <td className="px-4 py-3 font-semibold">{item.prioritas}</td>
                    <td className="px-4 py-3 font-semibold">{item.status}</td>
                    <td className="px-4 py-3">{formatDateID(item.tanggal)} ({item.jamMulai} - {item.jamSelesai})</td>
                    <td className="px-4 py-3 text-center font-bold text-blue-600">{item.progress}%</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
