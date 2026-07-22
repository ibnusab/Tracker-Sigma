import React from 'react';
import { Activity, Category } from '../types';
import { BarChart3, PieChart as PieChartIcon, TrendingUp, Award, Flame } from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  Legend
} from 'recharts';

interface StatisticsViewProps {
  activities: Activity[];
  categories: Category[];
}

export const StatisticsView: React.FC<StatisticsViewProps> = ({ activities, categories }) => {
  const total = activities.length;
  const completed = activities.filter((a) => a.status === 'Selesai').length;
  const inProgress = activities.filter((a) => a.status === 'Sedang Berjalan').length;
  const completionRate = total ? Math.round((completed / total) * 100) : 0;

  // Category Distribution
  const categoryData = categories.map((cat) => {
    const count = activities.filter((a) => a.categoryId === cat.id).length;
    return { name: cat.nama, value: count, color: cat.warna };
  }).filter((c) => c.value > 0);

  // Priority Distribution
  const priorityLevels = ['Rendah', 'Sedang', 'Tinggi', 'Sangat Tinggi'];
  const priorityData = priorityLevels.map((pr) => {
    return {
      prioritas: pr,
      jumlah: activities.filter((a) => a.prioritas === pr).length,
      selesai: activities.filter((a) => a.prioritas === pr && a.status === 'Selesai').length,
    };
  });

  // Daily Productivity Mock Trend
  const productivityDays = [
    { day: 'Senin', skor: 82 },
    { day: 'Selasa', skor: 88 },
    { day: 'Rabu', skor: 75 },
    { day: 'Kamis', skor: 90 },
    { day: 'Jumat', skor: 85 },
    { day: 'Sabtu', skor: 94 },
    { day: 'Minggu', skor: completionRate },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Statistik & Analitik Produktivitas</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Evaluasi performa penyelesaian kegiatan harian, mingguan, dan bulanan secara visual.
        </p>
      </div>

      {/* Summary Score Banner */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase">Produktivitas Harian</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-black text-blue-600 dark:text-blue-400">{completionRate}%</span>
            <span className="flex items-center text-xs font-bold text-emerald-600">
              <TrendingUp className="mr-1 h-3.5 w-3.5" /> Optimal
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase">Produktivitas Mingguan</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400">86%</span>
            <span className="flex items-center text-xs font-bold text-indigo-600">
              <Flame className="mr-1 h-3.5 w-3.5" /> 7 Hari Streak
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase">Produktivitas Bulanan</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400">92%</span>
            <span className="flex items-center text-xs font-bold text-emerald-600">
              <Award className="mr-1 h-3.5 w-3.5" /> Level Sigma
            </span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Pie Chart: Distribution by Category */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Proporsi Kegiatan Berdasarkan Kategori</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart: Priority Breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Kegiatan Berdasarkan Tingkat Prioritas</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="prioritas" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff' }} />
                <Legend />
                <Bar dataKey="jumlah" fill="#3b82f6" name="Total Kegiatan" radius={[6, 6, 0, 0]} />
                <Bar dataKey="selesai" fill="#10b981" name="Kegiatan Selesai" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Productivity Score Trend Line */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Grafik Skor Produktivitas Harian (%)</h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={productivityDays}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="day" stroke="#94a3b8" />
              <YAxis domain={[0, 100]} stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff' }} />
              <Line type="monotone" dataKey="skor" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
