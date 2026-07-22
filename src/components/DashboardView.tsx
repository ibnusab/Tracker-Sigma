import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  PlayCircle,
  Calendar,
  Sparkles,
  TrendingUp,
  ArrowUpRight,
  ChevronRight,
  Plus,
  Flame,
  Award
} from 'lucide-react';
import { Activity, Category } from '../types';
import { formatDateID, getCountdownString, getPriorityBadgeColor, getStatusBadgeColor } from '../utils/helpers';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid
} from 'recharts';

interface DashboardViewProps {
  activities: Activity[];
  categories: Category[];
  onOpenNewActivity: () => void;
  onNavigateTab: (tab: string) => void;
  onUpdateActivityStatus: (activityId: string, status: any, progress: number) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  activities,
  categories,
  onOpenNewActivity,
  onNavigateTab,
  onUpdateActivityStatus,
}) => {
  const todayStr = new Date().toISOString().slice(0, 10);

  // Metrics calculation
  const totalKegiatan = activities.length;
  const kegiatanHariIni = activities.filter((a) => a.tanggal === todayStr);
  const kegiatanSelesai = activities.filter((a) => a.status === 'Selesai');
  const kegiatanAktif = activities.filter((a) => a.status === 'Sedang Berjalan' || a.status === 'Belum Dimulai');

  // Overdue check
  const now = new Date();
  const kegiatanTerlambat = activities.filter((a) => {
    if (a.status === 'Selesai' || a.status === 'Dibatalkan') return false;
    if (!a.deadline) return false;
    const deadlineDate = new Date(a.deadline.replace(' ', 'T'));
    return deadlineDate < now;
  });

  const overallProgress = totalKegiatan
    ? Math.round(activities.reduce((acc, curr) => acc + (curr.progress || 0), 0) / totalKegiatan)
    : 0;

  // Recharts Category Data
  const categoryCountMap = new Map<string, number>();
  categories.forEach((cat) => categoryCountMap.set(cat.nama, 0));
  activities.forEach((a) => {
    const cat = categories.find((c) => c.id === a.categoryId);
    const catName = cat ? cat.nama : 'Lainnya';
    categoryCountMap.set(catName, (categoryCountMap.get(catName) || 0) + 1);
  });

  const pieData = Array.from(categoryCountMap.entries())
    .filter(([_, count]) => count > 0)
    .map(([name, value], idx) => {
      const catObj = categories.find((c) => c.nama === name);
      return {
        name,
        value,
        color: catObj?.warna || ['#3b82f6', '#10b981', '#ec4899', '#f59e0b', '#8b5cf6', '#06b6d4'][idx % 6],
      };
    });

  // Recharts Status Bar Chart Data
  const statusBarData = [
    { status: 'Belum Dimulai', jumlah: activities.filter((a) => a.status === 'Belum Dimulai').length, fill: '#64748b' },
    { status: 'Sedang Berjalan', jumlah: activities.filter((a) => a.status === 'Sedang Berjalan').length, fill: '#3b82f6' },
    { status: 'Ditunda', jumlah: activities.filter((a) => a.status === 'Ditunda').length, fill: '#f59e0b' },
    { status: 'Selesai', jumlah: activities.filter((a) => a.status === 'Selesai').length, fill: '#10b981' },
  ];

  // Productivity Trend calculated 100% from real system activities
  const getDayNameID = (dayIndex: number) => {
    const names = ['Ming', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    return names[dayIndex];
  };

  const today = new Date();
  const currentDayOfWeek = today.getDay(); // 0 = Sun, 1 = Mon, ...
  const distanceToMon = currentDayOfWeek === 0 ? 6 : currentDayOfWeek - 1;
  const mondayOfCurrentWeek = new Date(today);
  mondayOfCurrentWeek.setDate(today.getDate() - distanceToMon);

  const trendData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(mondayOfCurrentWeek);
    d.setDate(mondayOfCurrentWeek.getDate() + i);
    const dateStr = d.toISOString().slice(0, 10);
    const dayLabel = getDayNameID(d.getDay());

    const dayActivities = activities.filter((a) => a.tanggal === dateStr);
    const total = dayActivities.length;
    const selesai = dayActivities.filter((a) => a.status === 'Selesai').length;

    return {
      day: dayLabel,
      dateStr,
      selesai,
      total,
    };
  });

  const totalCompletedThisWeek = trendData.reduce((acc, curr) => acc + curr.selesai, 0);
  const mondayOfLastWeek = new Date(mondayOfCurrentWeek);
  mondayOfLastWeek.setDate(mondayOfCurrentWeek.getDate() - 7);

  let totalCompletedLastWeek = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(mondayOfLastWeek);
    d.setDate(mondayOfLastWeek.getDate() + i);
    const dateStr = d.toISOString().slice(0, 10);
    totalCompletedLastWeek += activities.filter((a) => a.tanggal === dateStr && a.status === 'Selesai').length;
  }

  let trendPercentText = '0% Minggu Ini';
  if (totalCompletedLastWeek === 0) {
    trendPercentText = totalCompletedThisWeek > 0 ? `+${totalCompletedThisWeek * 100}%` : '0% Minggu Ini';
  } else {
    const diff = Math.round(((totalCompletedThisWeek - totalCompletedLastWeek) / totalCompletedLastWeek) * 100);
    trendPercentText = `${diff >= 0 ? '+' : ''}${diff}% vs Minggu Lalu`;
  }

  // Upcoming Deadlines (Sorted by deadline date)
  const sortedUpcoming = [...activities]
    .filter((a) => a.status !== 'Selesai' && a.status !== 'Dibatalkan')
    .sort((a, b) => new Date(a.deadline.replace(' ', 'T')).getTime() - new Date(b.deadline.replace(' ', 'T')).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-slate-900 p-6 text-white shadow-xl shadow-blue-600/10 sm:p-8">
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur-md border border-white/10">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Sigma AI Assistant Ready</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Selamat Datang di Sigma Tracker! 🚀
            </h1>
            <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
              Pantau seluruh kegiatan harian Anda dengan presisi. Saat ini Anda memiliki{' '}
              <span className="font-bold text-amber-300">{kegiatanHariIni.length} kegiatan hari ini</span> dan{' '}
              <span className="font-bold text-amber-300">{kegiatanTerlambat.length} kegiatan perlu perhatian</span>.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={() => onNavigateTab('ai-recommendations')}
              className="flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/25 backdrop-blur-md border border-white/10 active:scale-95"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>AI Rekomendasi Jadwal</span>
            </button>
            <button
              onClick={onOpenNewActivity}
              className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-blue-700 shadow-sm transition hover:bg-slate-50 active:scale-95"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Kegiatan</span>
            </button>
          </div>
        </div>

        {/* Decorative background blurs */}
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-blue-500/20 blur-2xl pointer-events-none" />
      </div>

      {/* Top Metrics Cards Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {/* Total Kegiatan */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Kegiatan</span>
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <Calendar className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{totalKegiatan}</p>
            <span className="text-[10px] font-semibold text-slate-400">Item</span>
          </div>
        </div>

        {/* Hari Ini */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Hari Ini</span>
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{kegiatanHariIni.length}</p>
            <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">Jadwal</span>
          </div>
        </div>

        {/* Kegiatan Aktif */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Berjalan</span>
            <div className="rounded-lg bg-sky-50 p-2 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400">
              <PlayCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{kegiatanAktif.length}</p>
            <span className="text-[10px] font-semibold text-sky-600 dark:text-sky-400">Aktif</span>
          </div>
        </div>

        {/* Kegiatan Terlambat */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Terlambat</span>
            <div className="rounded-lg bg-rose-50 p-2 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-2xl font-bold tracking-tight text-rose-600 dark:text-rose-400">{kegiatanTerlambat.length}</p>
            <span className="text-[10px] font-semibold text-rose-500">Mendesak</span>
          </div>
        </div>

        {/* Kegiatan Selesai */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Selesai</span>
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{kegiatanSelesai.length}</p>
            <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">Tuntas</span>
          </div>
        </div>

        {/* Progress Overall */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Progress</span>
            <div className="rounded-lg bg-purple-50 p-2 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-2xl font-bold tracking-tight text-purple-600 dark:text-purple-400">{overallProgress}%</p>
            <span className="text-[10px] font-semibold text-slate-400">Rata-rata</span>
          </div>
        </div>
      </div>

      {/* Main Grid Section: Charts + Upcoming Deadlines */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 Columns: Charts & Analytics */}
        <div className="space-y-6 lg:col-span-2">
          {/* Status Distribution & Category Breakdown */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Status Bar Chart */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Status Kegiatan</h3>
                <button
                  onClick={() => onNavigateTab('statistics')}
                  className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Detail
                </button>
              </div>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusBarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="status" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                    />
                    <Bar dataKey="jumlah" radius={[6, 6, 0, 0]}>
                      {statusBarData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Pie Chart */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Sebaran Kategori</h3>
                <button
                  onClick={() => onNavigateTab('categories')}
                  className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Kelola
                </button>
              </div>
              <div className="flex h-52 items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-pie-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Productivity Trend Line Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Tren Produktivitas Mingguan</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Jumlah kegiatan yang diselesaikan per hari</p>
              </div>
              <div className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <Flame className="h-3.5 w-3.5" />
                <span>{trendPercentText}</span>
              </div>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} />
                  <XAxis dataKey="day" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                  />
                  <Line type="monotone" dataKey="selesai" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Kegiatan Selesai" />
                  <Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 3 }} name="Total Target" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column: Deadline Terdekat & Hari Ini List */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Deadline Terdekat</h3>
              </div>
              <button
                onClick={() => onNavigateTab('activities')}
                className="flex items-center text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                <span>Semua</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {sortedUpcoming.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-500" />
                  Tidak ada deadline mendesak! Seluruh kegiatan aman tuntas.
                </div>
              ) : (
                sortedUpcoming.map((item) => {
                  const countdown = getCountdownString(item.deadline, item.status);
                  const category = categories.find((c) => c.id === item.categoryId);

                  return (
                    <div
                      key={item.id}
                      className="group rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition hover:border-blue-200 hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-slate-700"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <span
                            className="inline-block rounded-md px-2 py-0.5 text-[10px] font-extrabold text-white"
                            style={{ backgroundColor: category?.warna || '#3b82f6' }}
                          >
                            {category?.nama || 'Lainnya'}
                          </span>
                          <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                            {item.judul}
                          </h4>
                          <p className="text-[11px] text-slate-500 line-clamp-1 dark:text-slate-400">
                            {item.deskripsi}
                          </p>
                        </div>

                        <button
                          onClick={() => onUpdateActivityStatus(item.id, 'Selesai', 100)}
                          className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-950/30"
                          title="Tandai Selesai"
                        >
                          <CheckCircle2 className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-slate-200/60 pt-2 text-[11px] dark:border-slate-700/60">
                        <span className={`font-semibold ${getPriorityBadgeColor(item.prioritas)} px-1.5 py-0.5 rounded`}>
                          {item.prioritas}
                        </span>

                        <span
                          className={`font-bold ${
                            countdown.isOverdue
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {countdown.text}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Productivity Target Card */}
          <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50/50 p-5 shadow-sm dark:border-slate-800 dark:from-slate-800/80 dark:to-slate-900">
            <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
              <Award className="h-5 w-5" />
              <h3 className="text-sm font-bold">Target Produktivitas</h3>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Pertahankan streak pengerjaan tugas setiap hari untuk membuka badge prestasi!
            </p>
            <div className="mt-3 space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                <span>Pencapaian Hari Ini</span>
                <span>{kegiatanSelesai.length} / {totalKegiatan || 1} Tugas ({overallProgress}%)</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-500"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
