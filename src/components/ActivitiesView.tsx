import React, { useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Grid,
  List as ListIcon,
  FolderKanban,
  Calendar as CalendarIcon,
  MoreVertical,
  Edit2,
  Trash2,
  Copy,
  Archive,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ChevronRight,
  Eye,
  SlidersHorizontal,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Sparkles,
  ExternalLink,
  Download,
  Share2
} from 'lucide-react';
import { Activity, Category, Priority, Status } from '../types';
import {
  formatDateID,
  getCountdownString,
  getPriorityBadgeColor,
  getStatusBadgeColor,
  getGoogleCalendarUrl,
  exportActivitiesToICS
} from '../utils/helpers';

interface ActivitiesViewProps {
  activities: Activity[];
  categories: Category[];
  initialMode?: 'list' | 'kanban' | 'calendar';
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onOpenNewActivity: (prefilledDate?: string) => void;
  onEditActivity: (activity: Activity) => void;
  onDeleteActivity: (activityId: string) => void;
  onDuplicateActivity: (activity: Activity) => void;
  onToggleArchiveActivity: (activityId: string) => void;
  onViewDetail: (activity: Activity) => void;
  onUpdateActivityStatus: (activityId: string, status: Status, progress: number) => void;
}

export const ActivitiesView: React.FC<ActivitiesViewProps> = ({
  activities,
  categories,
  initialMode = 'list',
  searchQuery,
  setSearchQuery,
  onOpenNewActivity,
  onEditActivity,
  onDeleteActivity,
  onDuplicateActivity,
  onToggleArchiveActivity,
  onViewDetail,
  onUpdateActivityStatus,
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'grid' | 'kanban' | 'calendar'>(initialMode);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [selectedYear, setSelectedYear] = useState<string>('ALL');
  const [showArchived, setShowArchived] = useState<boolean>(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  // Drag and Drop state for Kanban
  const [draggedActivityId, setDraggedActivityId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<Status | null>(null);

  // Calendar state
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [calendarViewLevel, setCalendarViewLevel] = useState<'month' | 'year' | 'decade'>('month');

  // Available Years
  const availableYears = Array.from(
    new Set(activities.map((a) => a.tanggal.slice(0, 4)))
  ).sort().reverse();

  // Filter logic
  const filteredActivities = activities.filter((a) => {
    // Archived filter
    if (showArchived) {
      if (!a.isArchived) return false;
    } else {
      if (a.isArchived) return false;
    }

    // Text search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const cat = categories.find((c) => c.id === a.categoryId);
      const matchTitle = a.judul.toLowerCase().includes(q);
      const matchDesc = a.deskripsi.toLowerCase().includes(q);
      const matchCat = cat?.nama.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchCat) return false;
    }

    // Category
    if (selectedCategory !== 'ALL' && a.categoryId !== selectedCategory) return false;

    // Priority
    if (selectedPriority !== 'ALL' && a.prioritas !== selectedPriority) return false;

    // Status
    if (selectedStatus !== 'ALL' && a.status !== selectedStatus) return false;

    // Month
    if (selectedMonth !== 'ALL') {
      const monthNum = a.tanggal.slice(5, 7);
      if (monthNum !== selectedMonth) return false;
    }

    // Year
    if (selectedYear !== 'ALL') {
      const yearStr = a.tanggal.slice(0, 4);
      if (yearStr !== selectedYear) return false;
    }

    return true;
  });

  const statuses: Status[] = ['Belum Dimulai', 'Sedang Berjalan', 'Ditunda', 'Selesai', 'Dibatalkan'];
  const priorities: Priority[] = ['Rendah', 'Sedang', 'Tinggi', 'Sangat Tinggi'];

  // Drag Handlers for Kanban
  const handleDragStart = (e: React.DragEvent, activityId: string) => {
    e.dataTransfer.setData('text/plain', activityId);
    setDraggedActivityId(activityId);
  };

  const handleDragOver = (e: React.DragEvent, st: Status) => {
    e.preventDefault();
    if (dragOverColumn !== st) {
      setDragOverColumn(st);
    }
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, targetStatus: Status) => {
    e.preventDefault();
    setDragOverColumn(null);
    const actId = e.dataTransfer.getData('text/plain') || draggedActivityId;
    if (actId) {
      const newProgress = targetStatus === 'Selesai' ? 100 : targetStatus === 'Belum Dimulai' ? 0 : 50;
      onUpdateActivityStatus(actId, targetStatus, newProgress);
      setDraggedActivityId(null);
    }
  };

  // Calendar Helpers
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const renderCalendar = () => {
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();

    const monthNames = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];

    const monthNamesShort = [
      'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
      'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'
    ];

    // Format selected date nicely
    const formatSelectedDateFull = (dateStr: string) => {
      try {
        const [y, m, d] = dateStr.split('-').map(Number);
        const date = new Date(y, m - 1, d);
        return new Intl.DateTimeFormat('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }).format(date);
      } catch {
        return dateStr;
      }
    };

    // Filter activities for selected date
    const selectedDateActivities = filteredActivities.filter((a) => a.tanggal === selectedCalendarDate);

    // Header title depending on view level
    let viewTitle = '';
    if (calendarViewLevel === 'month') {
      viewTitle = `${monthNames[month]} ${year}`;
    } else if (calendarViewLevel === 'year') {
      viewTitle = `${year}`;
    } else {
      const startDecade = Math.floor(year / 10) * 10;
      viewTitle = `${startDecade} - ${startDecade + 9}`;
    }

    // Toggle view level up/down
    const handleToggleLevelUp = () => {
      if (calendarViewLevel === 'month') setCalendarViewLevel('year');
      else if (calendarViewLevel === 'year') setCalendarViewLevel('decade');
    };

    const handleToggleLevelDown = () => {
      if (calendarViewLevel === 'decade') setCalendarViewLevel('year');
      else if (calendarViewLevel === 'year') setCalendarViewLevel('month');
    };

    // Navigate previous/next
    const handlePrev = () => {
      if (calendarViewLevel === 'month') {
        setCurrentCalendarDate(new Date(year, month - 1, 1));
      } else if (calendarViewLevel === 'year') {
        setCurrentCalendarDate(new Date(year - 1, month, 1));
      } else {
        setCurrentCalendarDate(new Date(year - 10, month, 1));
      }
    };

    const handleNext = () => {
      if (calendarViewLevel === 'month') {
        setCurrentCalendarDate(new Date(year, month + 1, 1));
      } else if (calendarViewLevel === 'year') {
        setCurrentCalendarDate(new Date(year + 1, month, 1));
      } else {
        setCurrentCalendarDate(new Date(year + 10, month, 1));
      }
    };

    // Month view days generation
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const prevMonthDays = getDaysInMonth(year, month - 1);
    const gridDays = [];

    // Leading days from previous month
    for (let i = firstDay - 1; i >= 0; i--) {
      const pDay = prevMonthDays - i;
      const pMonth = month === 0 ? 11 : month - 1;
      const pYear = month === 0 ? year - 1 : year;
      const dateStr = `${pYear}-${String(pMonth + 1).padStart(2, '0')}-${String(pDay).padStart(2, '0')}`;
      gridDays.push({
        day: pDay,
        dateStr,
        isCurrentMonth: false
      });
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      gridDays.push({
        day,
        dateStr,
        isCurrentMonth: true
      });
    }

    // Trailing days for next month to complete rows
    const remainingCells = (7 - (gridDays.length % 7)) % 7;
    for (let day = 1; day <= remainingCells; day++) {
      const nMonth = month === 11 ? 0 : month + 1;
      const nYear = month === 11 ? year + 1 : year;
      const dateStr = `${nYear}-${String(nMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      gridDays.push({
        day,
        dateStr,
        isCurrentMonth: false
      });
    }

    const todayStr = new Date().toISOString().slice(0, 10);

    return (
      <div className="space-y-6">
        {/* Main Grid Layout: Calendar Widget (Left) + Selected Day Events Section (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT: Clean Date Picker Style Calendar Widget */}
          <div className="lg:col-span-5 xl:col-span-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            {/* Header with Title and Caret Navigation */}
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
              <button
                onClick={handleToggleLevelUp}
                className="group flex items-center gap-1.5 text-base font-extrabold text-slate-800 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400 transition"
                title="Ubah Mode Tampilan Kalender"
              >
                <span>{viewTitle}</span>
                {calendarViewLevel !== 'decade' && (
                  <ChevronUp className="h-4 w-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition" />
                )}
              </button>

              <div className="flex items-center gap-1">
                <button
                  onClick={handleToggleLevelUp}
                  disabled={calendarViewLevel === 'decade'}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 transition"
                  title="Level Lebih Tinggi"
                >
                  <ChevronUp className="h-4 w-4" />
                </button>
                <button
                  onClick={handleToggleLevelDown}
                  disabled={calendarViewLevel === 'month'}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800 transition"
                  title="Level Lebih Detail"
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
                <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 my-auto mx-1" />
                <button
                  onClick={handlePrev}
                  className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={handleNext}
                  className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* LEVEL 1: MONTH VIEW */}
            {calendarViewLevel === 'month' && (
              <div>
                {/* Day Names Header */}
                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                  {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d, idx) => (
                    <span
                      key={d}
                      className={`text-[11px] font-bold py-1 ${
                        idx === 0 || idx === 6
                          ? 'text-rose-500 dark:text-rose-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {d}
                    </span>
                  ))}
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {gridDays.map((item, idx) => {
                    const isSelected = item.dateStr === selectedCalendarDate;
                    const isToday = item.dateStr === todayStr;
                    const dayActs = filteredActivities.filter((a) => a.tanggal === item.dateStr);
                    const hasActs = dayActs.length > 0;

                    return (
                      <button
                        key={`${item.dateStr}-${idx}`}
                        onClick={() => {
                          setSelectedCalendarDate(item.dateStr);
                          if (!item.isCurrentMonth) {
                            const [y, m] = item.dateStr.split('-').map(Number);
                            setCurrentCalendarDate(new Date(y, m - 1, 1));
                          }
                        }}
                        className={`group relative aspect-square flex flex-col items-center justify-center rounded-full text-xs font-semibold transition-all ${
                          isSelected
                            ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30 scale-105'
                            : isToday
                            ? 'border-2 border-blue-600 text-blue-600 dark:text-blue-400 font-bold'
                            : item.isCurrentMonth
                            ? 'text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                            : 'text-slate-300 dark:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <span>{item.day}</span>
                        {/* Event indicator dot */}
                        {hasActs && (
                          <span
                            className={`absolute bottom-1 h-1 w-1 rounded-full ${
                              isSelected
                                ? 'bg-white'
                                : isToday
                                ? 'bg-blue-600'
                                : 'bg-blue-500 dark:bg-blue-400'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Quick Today Button & ICS Export */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <button
                    onClick={() => {
                      const now = new Date();
                      setCurrentCalendarDate(now);
                      setSelectedCalendarDate(now.toISOString().slice(0, 10));
                    }}
                    className="font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                  >
                    Hari Ini ({todayStr})
                  </button>
                  <button
                    onClick={() => exportActivitiesToICS(filteredActivities, `Calendar_Export.ics`)}
                    className="flex items-center gap-1 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                  >
                    <Download className="h-3.5 w-3.5 text-blue-500" />
                    <span>Ekspor .ics</span>
                  </button>
                </div>
              </div>
            )}

            {/* LEVEL 2: YEAR VIEW (4x3 Grid) */}
            {calendarViewLevel === 'year' && (
              <div className="grid grid-cols-3 gap-2 py-2">
                {monthNamesShort.map((mName, mIdx) => {
                  const isCurrentMonth = month === mIdx;
                  return (
                    <button
                      key={mName}
                      onClick={() => {
                        setCurrentCalendarDate(new Date(year, mIdx, 1));
                        setCalendarViewLevel('month');
                      }}
                      className={`h-14 rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                        isCurrentMonth
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      {mName}
                    </button>
                  );
                })}
              </div>
            )}

            {/* LEVEL 3: DECADE VIEW (4x3 Grid) */}
            {calendarViewLevel === 'decade' && (
              <div className="grid grid-cols-3 gap-2 py-2">
                {(() => {
                  const startDecade = Math.floor(year / 10) * 10 - 1;
                  const yearGrid = [];
                  for (let i = 0; i < 12; i++) {
                    yearGrid.push(startDecade + i);
                  }
                  return yearGrid.map((yVal) => {
                    const isSelectedYear = year === yVal;
                    return (
                      <button
                        key={yVal}
                        onClick={() => {
                          setCurrentCalendarDate(new Date(yVal, month, 1));
                          setCalendarViewLevel('year');
                        }}
                        className={`h-14 rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                          isSelectedYear
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                        }`}
                      >
                        {yVal}
                      </button>
                    );
                  });
                })()}
              </div>
            )}
          </div>

          {/* RIGHT: Selected Date Events / Acara Section */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-4">
            {/* Header of Events Section */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white capitalize">
                    {formatSelectedDateFull(selectedCalendarDate)}
                  </h3>
                  <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-extrabold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    {selectedDateActivities.length} Kegiatan
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Daftar agenda dan tugas yang dijadwalkan untuk tanggal terpilih.
                </p>
              </div>

              <button
                onClick={() => onOpenNewActivity(selectedCalendarDate)}
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-md hover:bg-blue-700 active:scale-95 shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Kegiatan</span>
              </button>
            </div>

            {/* List of Activities for Selected Date */}
            {selectedDateActivities.length > 0 ? (
              <div className="space-y-3">
                {selectedDateActivities.map((act) => {
                  const category = categories.find((c) => c.id === act.categoryId);
                  const countdown = getCountdownString(act.deadline, act.status);

                  return (
                    <div
                      key={act.id}
                      className="group relative rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="rounded-md px-2.5 py-0.5 text-[10px] font-extrabold text-white"
                              style={{ backgroundColor: category?.warna || '#3b82f6' }}
                            >
                              {category?.nama || 'Lainnya'}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${getPriorityBadgeColor(act.prioritas)}`}>
                              {act.prioritas}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${getStatusBadgeColor(act.status)}`}>
                              {act.status}
                            </span>
                          </div>

                          <h4
                            onClick={() => onViewDetail(act)}
                            className="cursor-pointer text-sm font-bold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400 transition"
                          >
                            {act.judul}
                          </h4>

                          {act.deskripsi && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                              {act.deskripsi}
                            </p>
                          )}

                          {/* Time & Deadline info */}
                          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400 pt-1">
                            {(act.jamMulai || act.jamSelesai) && (
                              <div className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                                <Clock className="h-3.5 w-3.5 text-blue-500" />
                                <span>{act.jamMulai} - {act.jamSelesai}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <AlertTriangle className={`h-3.5 w-3.5 ${countdown.isOverdue ? 'text-rose-500' : 'text-amber-500'}`} />
                              <span className={countdown.isOverdue ? 'text-rose-600 dark:text-rose-400 font-bold' : ''}>
                                {countdown.text}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 border-t sm:border-t-0 border-slate-100 pt-2 sm:pt-0 dark:border-slate-800 shrink-0">
                          <a
                            href={getGoogleCalendarUrl(act)}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600 hover:bg-blue-100 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-400 transition"
                            title="Tambah ke Google Calendar"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>GCalendar</span>
                          </a>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => onViewDetail(act)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition"
                              title="Lihat Detail"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => onEditActivity(act)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition"
                              title="Edit Kegiatan"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => onDuplicateActivity(act)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition"
                              title="Duplikat Kegiatan"
                            >
                              <Copy className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => onDeleteActivity(act.id)}
                              className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                              title="Hapus Kegiatan"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
                        <div className="flex-1 space-y-1">
                          <div className="flex justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            <span>Progress Selesai</span>
                            <span>{act.progress}%</span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-blue-600 transition-all duration-300"
                              style={{ width: `${act.progress}%` }}
                            />
                          </div>
                        </div>

                        <select
                          value={act.status}
                          onChange={(e) => {
                            const newSt = e.target.value as Status;
                            const newProg = newSt === 'Selesai' ? 100 : act.progress;
                            onUpdateActivityStatus(act.id, newSt, newProg);
                          }}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {statuses.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Empty state for selected date */
              <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 mb-3">
                  <CalendarIcon className="h-6 w-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  Tidak Ada Kegiatan Ditentukan
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1 mb-4">
                  Belum ada jadwal kegiatan untuk tanggal {formatSelectedDateFull(selectedCalendarDate)}.
                </p>
                <button
                  onClick={() => onOpenNewActivity(selectedCalendarDate)}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-blue-700 active:scale-95 transition"
                >
                  <Plus className="h-4 w-4" />
                  <span>Buat Kegiatan Sekarang</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            {showArchived ? 'Arsip Kegiatan' : 'Manajemen Kegiatan'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Kelola, filter, dan ubah status kegiatan harian Anda.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowArchived(!showArchived)}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              showArchived
                ? 'border-indigo-500 bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <Archive className="h-4 w-4" />
            <span>{showArchived ? 'Lihat Kegiatan Aktif' : 'Lihat Arsip'}</span>
          </button>

          <button
            onClick={onOpenNewActivity}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-blue-700 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Kegiatan</span>
          </button>
        </div>
      </div>

      {/* View Mode & Search Filters Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        {/* View Mode Buttons & Text Search */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === 'list'
                  ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <ListIcon className="h-4 w-4" />
              <span>Tabel</span>
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === 'grid'
                  ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <Grid className="h-4 w-4" />
              <span>Kartu</span>
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === 'kanban'
                  ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <FolderKanban className="h-4 w-4" />
              <span>Kanban</span>
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === 'calendar'
                  ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <CalendarIcon className="h-4 w-4" />
              <span>Kalender</span>
            </button>
          </div>

          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari kata kunci kegiatan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-4 text-xs font-medium text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            />
          </div>
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 pt-2 border-t border-slate-100 dark:border-slate-800">
          {/* Category Filter */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase">Kategori</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white py-1.5 px-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="ALL">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nama}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase">Prioritas</label>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white py-1.5 px-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="ALL">Semua Prioritas</option>
              {priorities.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white py-1.5 px-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="ALL">Semua Status</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Month Filter */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase">Bulan</label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white py-1.5 px-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="ALL">Semua Bulan</option>
              <option value="01">Januari</option>
              <option value="02">Februari</option>
              <option value="03">Maret</option>
              <option value="04">April</option>
              <option value="05">Mei</option>
              <option value="06">Juni</option>
              <option value="07">Juli</option>
              <option value="08">Agustus</option>
              <option value="09">September</option>
              <option value="10">Oktober</option>
              <option value="11">November</option>
              <option value="12">Desember</option>
            </select>
          </div>

          {/* Year Filter */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase">Tahun</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white py-1.5 px-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="ALL">Semua Tahun</option>
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Render Selected View */}
      {viewMode === 'calendar' ? (
        renderCalendar()
      ) : viewMode === 'kanban' ? (
        /* KANBAN BOARD VIEW WITH INTERACTIVE DRAG AND DROP */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {statuses.map((st) => {
            const columnActivities = filteredActivities.filter((a) => a.status === st);
            const isOver = dragOverColumn === st;

            return (
              <div
                key={st}
                onDragOver={(e) => handleDragOver(e, st)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, st)}
                className={`flex flex-col rounded-2xl border p-3.5 transition-all ${
                  isOver
                    ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 shadow-lg ring-2 ring-blue-400/20'
                    : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/50'
                }`}
              >
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${getStatusBadgeColor(st).split(' ')[0]}`} />
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">{st}</h3>
                  </div>
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {columnActivities.length}
                  </span>
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto min-h-[180px] max-h-[650px] p-0.5">
                  {columnActivities.length === 0 ? (
                    <div className="h-28 flex items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-[11px] text-slate-400 font-medium">
                      Tarik kegiatan ke sini
                    </div>
                  ) : (
                    columnActivities.map((act) => {
                      const category = categories.find((c) => c.id === act.categoryId);
                      const countdown = getCountdownString(act.deadline, act.status);

                      return (
                        <div
                          key={act.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, act.id)}
                          className="group relative cursor-grab active:cursor-grabbing rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs transition hover:shadow-md dark:border-slate-800 dark:bg-slate-800"
                        >
                          <div className="flex items-center justify-between gap-1 mb-1.5">
                            <span
                              className="rounded-md px-2 py-0.5 text-[10px] font-extrabold text-white"
                              style={{ backgroundColor: category?.warna || '#3b82f6' }}
                            >
                              {category?.nama || 'Lainnya'}
                            </span>
                            <div className="flex items-center gap-1">
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${getPriorityBadgeColor(act.prioritas)}`}>
                                {act.prioritas}
                              </span>
                              <a
                                href={getGoogleCalendarUrl(act)}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="rounded p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-700"
                                title="Tambah ke Google Calendar"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </div>
                          </div>

                          <h4
                            onClick={() => onViewDetail(act)}
                            className="cursor-pointer text-xs font-bold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                          >
                            {act.judul}
                          </h4>
                          <p className="mt-1 text-[11px] text-slate-500 line-clamp-2 dark:text-slate-400">
                            {act.deskripsi}
                          </p>

                          <div className="mt-3 space-y-1.5">
                            <div className="flex justify-between text-[10px] text-slate-500">
                              <span>Progress</span>
                              <span>{act.progress}%</span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-700">
                              <div
                                className="h-full rounded-full bg-blue-600"
                                style={{ width: `${act.progress}%` }}
                              />
                            </div>
                          </div>

                          {/* Move status dropdown */}
                          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 dark:border-slate-700/60">
                            <span className="text-[10px] font-semibold text-slate-400">{countdown.text}</span>
                            <select
                              value={act.status}
                              onChange={(e) => {
                                const newSt = e.target.value as Status;
                                const newProg = newSt === 'Selesai' ? 100 : act.progress;
                                onUpdateActivityStatus(act.id, newSt, newProg);
                              }}
                              className="rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                            >
                              {statuses.map((s) => (
                                <option key={s} value={s}>
                                  &rarr; {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID CARDS VIEW */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredActivities.map((act) => {
            const category = categories.find((c) => c.id === act.categoryId);
            const countdown = getCountdownString(act.deadline, act.status);

            return (
              <div
                key={act.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className="rounded-md px-2.5 py-1 text-[11px] font-extrabold text-white"
                      style={{ backgroundColor: category?.warna || '#3b82f6' }}
                    >
                      {category?.nama || 'Lainnya'}
                    </span>

                    <div className="flex items-center gap-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getStatusBadgeColor(act.status)}`}>
                        {act.status}
                      </span>
                      <button
                        onClick={() => onViewDetail(act)}
                        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Detail Kegiatan"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <h3
                    onClick={() => onViewDetail(act)}
                    className="cursor-pointer text-sm font-bold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                  >
                    {act.judul}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2 dark:text-slate-400">{act.deskripsi}</p>

                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <span>Jadwal: {formatDateID(act.tanggal)} ({act.jamMulai} - {act.jamSelesai})</span>
                      <span>{act.progress}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-600"
                        style={{ width: `${act.progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${getPriorityBadgeColor(act.prioritas)}`}>
                      {act.prioritas}
                    </span>
                    <a
                      href={getGoogleCalendarUrl(act)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-400"
                      title="Sync ke Google Calendar"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>GCalendar</span>
                    </a>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEditActivity(act)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Edit"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onDuplicateActivity(act)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Duplicate"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onToggleArchiveActivity(act.id)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                      title={act.isArchived ? 'Buka Arsip' : 'Arsipkan'}
                    >
                      <Archive className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteActivity(act.id)}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                      title="Hapus"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE LIST VIEW */
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:bg-slate-800/80 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Judul Kegiatan</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Prioritas</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Tanggal & Waktu</th>
                <th className="px-4 py-3 text-center">Progress</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredActivities.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    Tidak ada kegiatan ditemukan sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredActivities.map((act) => {
                  const category = categories.find((c) => c.id === act.categoryId);

                  return (
                    <tr
                      key={act.id}
                      className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/50"
                    >
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                        <div
                          onClick={() => onViewDetail(act)}
                          className="cursor-pointer hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          {act.judul}
                        </div>
                        <p className="text-[11px] font-normal text-slate-400 line-clamp-1">{act.deskripsi}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="inline-block rounded-md px-2 py-0.5 text-[10px] font-bold text-white"
                          style={{ backgroundColor: category?.warna || '#3b82f6' }}
                        >
                          {category?.nama || 'Lainnya'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block font-bold px-2 py-0.5 rounded ${getPriorityBadgeColor(act.prioritas)}`}>
                          {act.prioritas}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block font-bold px-2 py-0.5 rounded-full ${getStatusBadgeColor(act.status)}`}>
                          {act.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        <div>{formatDateID(act.tanggal)}</div>
                        <div className="text-[10px] text-slate-400">
                          {act.jamMulai} - {act.jamSelesai}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 flex-1 rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full bg-blue-600"
                              style={{ width: `${act.progress}%` }}
                            />
                          </div>
                          <span className="font-bold text-slate-700 dark:text-slate-300">{act.progress}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => onViewDetail(act)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Lihat Detail"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => onEditActivity(act)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Edit"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => onDuplicateActivity(act)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Duplicate"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => onDeleteActivity(act.id)}
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
