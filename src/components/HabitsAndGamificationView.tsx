import React, { useState } from 'react';
import { Habit, Badge, Activity } from '../types';
import { Award, CheckCircle2, Flame, Plus, Zap, Star, Target } from 'lucide-react';

interface HabitsAndGamificationViewProps {
  habits: Habit[];
  badges: Badge[];
  activities: Activity[];
  onToggleHabit: (habitId: string) => void;
  onAddHabit: (title: string, targetDays: number, category: string) => void;
}

export const HabitsAndGamificationView: React.FC<HabitsAndGamificationViewProps> = ({
  habits,
  badges,
  activities,
  onToggleHabit,
  onAddHabit,
}) => {
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitTarget, setNewHabitTarget] = useState(5);
  const [newHabitCategory, setNewHabitCategory] = useState('Pribadi');

  const completedActivitiesCount = activities.filter((a) => a.status === 'Selesai').length;
  const totalPoints = completedActivitiesCount * 10 + habits.reduce((acc, h) => acc + h.streak * 15, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitTitle.trim()) return;
    onAddHabit(newHabitTitle, newHabitTarget, newHabitCategory);
    setNewHabitTitle('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Gamification */}
      <div className="rounded-3xl bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 p-6 text-white shadow-xl sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-md">
              <Zap className="h-4 w-4 text-amber-200" />
              <span>Sigma Gamification & Habits</span>
            </div>
            <h1 className="mt-2 text-2xl font-black sm:text-3xl">Poin & Habit Tracker</h1>
            <p className="text-xs text-amber-100 mt-1">
              Bangun kebiasaan positif harian dan kumpulkan poin produktivitas!
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur-md border border-white/20">
            <Star className="h-8 w-8 text-amber-200 fill-amber-200" />
            <div>
              <span className="text-xs font-semibold text-amber-100">Total Poin Sigma</span>
              <p className="text-2xl font-black text-white">{totalPoints} PTS</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 Cols: Habit Tracker */}
        <div className="space-y-6 lg:col-span-2">
          {/* Add Habit Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Tambah Habit Baru</h2>
            <form onSubmit={handleAdd} className="flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                placeholder="Contoh: Baca Buku 20 Menit"
                value={newHabitTitle}
                onChange={(e) => setNewHabitTitle(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 focus:border-amber-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <select
                value={newHabitTarget}
                onChange={(e) => setNewHabitTarget(Number(e.target.value))}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-amber-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value={3}>3 Hari / Minggu</option>
                <option value={5}>5 Hari / Minggu</option>
                <option value={7}>Setiap Hari (7 Hari)</option>
              </select>
              <button
                type="submit"
                className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-amber-600 active:scale-95"
              >
                Tambah
              </button>
            </form>
          </div>

          {/* Habits List */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="h-4 w-4 text-amber-500" />
              <span>Daftar Habit Aktif ({habits.length})</span>
            </h2>

            <div className="space-y-2.5">
              {habits.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => onToggleHabit(h.id)}
                      className="rounded-lg p-1 text-slate-400 hover:text-emerald-500 dark:hover:text-emerald-400"
                    >
                      <CheckCircle2 className="h-6 w-6" />
                    </button>
                    <div>
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white">{h.title}</h3>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        Target: {h.targetDaysPerWeek} hari/minggu
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 rounded-full bg-orange-500/10 px-2.5 py-1 text-xs font-bold text-orange-600 dark:text-orange-400">
                    <Flame className="h-3.5 w-3.5 fill-orange-500" />
                    <span>{h.streak} Hari Streak</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Achievement Badges Grid */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-500" />
            <span>Badge Prestasi</span>
          </h2>

          <div className="space-y-3">
            {badges.map((b) => (
              <div
                key={b.id}
                className={`flex items-start gap-3 rounded-xl border p-3.5 transition ${
                  b.unlocked
                    ? 'border-amber-200 bg-amber-50/50 dark:border-amber-900/40 dark:bg-amber-950/20'
                    : 'border-slate-100 bg-slate-50 opacity-50 dark:border-slate-800 dark:bg-slate-800/40'
                }`}
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl shrink-0 ${
                  b.unlocked ? 'bg-amber-500 text-white shadow-xs' : 'bg-slate-200 text-slate-500'
                }`}>
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white">{b.title}</h3>
                    {b.unlocked && <span className="text-[10px] font-bold text-emerald-600">Unlocked</span>}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{b.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
