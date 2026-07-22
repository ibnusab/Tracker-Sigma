import React, { useState } from 'react';
import { Activity, AiRecommendationResult } from '../types';
import { Sparkles, Loader2, Clock, CheckCircle2, AlertCircle, ArrowRight, Zap } from 'lucide-react';

interface AiRecommendationViewProps {
  activities: Activity[];
}

export const AiRecommendationView: React.FC<AiRecommendationViewProps> = ({ activities }) => {
  const [userGoals, setUserGoals] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiRecommendationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFetchRecommendation = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai-recommendation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activities, userGoals }),
      });

      if (!res.ok) {
        throw new Error('Gagal menghubungi AI rekomendasi.');
      }

      const data = await res.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError('Terjadi kendala saat meminta rekomendasi AI. Menggunakan saran otomatis lokal.');
      setResult({
        summary: 'Berdasarkan jadwal Anda saat ini, terdapat beberapa tumpukan kegiatan di siang hari.',
        recommendations: [
          {
            title: 'Prioritaskan Tugas Sangat Tinggi di Pagi Hari',
            detail: 'Selesaikan tugas berprioritas Sangat Tinggi di jam 08:00 - 11:00 saat fokus berada di tingkat puncak.',
          },
          {
            title: 'Sisipkan Istirahat Singkat',
            detail: 'Gunakan teknik Pomodoro 25 menit pengerjaan + 5 menit istirahat agar tidak mengalami burnout.',
          },
          {
            title: 'Selesaikan Tugas Terlambat Terlebih Dahulu',
            detail: 'Segera selesaikan tugas yang sudah melewati deadline sebelum menambah tugas baru.',
          },
        ],
        suggestedTimeSlots: ['08:00 - 11:00: Fokus Tugas Utama', '13:00 - 15:00: Meeting & Kolaborasi', '16:00 - 17:00: Review & Evaluasi'],
        productivityScoreEstimate: 85,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-6 text-white shadow-xl sm:p-8">
        <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md w-fit mb-3">
          <Sparkles className="h-4 w-4 text-amber-300" />
          <span>Gemini 3.6 Flash AI Engine</span>
        </div>
        <h1 className="text-2xl font-black sm:text-3xl">AI Rekomendasi Jadwal & Produktivitas</h1>
        <p className="mt-2 text-sm text-indigo-100 max-w-2xl">
          Asisten AI kami menganalisis seluruh jadwal kegiatan, tingkat prioritas, dan deadline Anda untuk menyusun strategi waktu tercepat dan ter-efisien.
        </p>
      </div>

      {/* Input Box */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div>
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
            Catatan / Tujuan Tambahan (Opsional)
          </label>
          <input
            type="text"
            placeholder="Contoh: Ingin selesai bekerja sebelum jam 5 sore / Ingin waktu istirahat lebih banyak"
            value={userGoals}
            onChange={(e) => setUserGoals(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        <button
          onClick={handleFetchRecommendation}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-indigo-700 active:scale-95 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Menganalisis Jadwal dengan AI...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>Generate Rekomendasi Jadwal</span>
            </>
          )}
        </button>
      </div>

      {/* Result Display */}
      {result && (
        <div className="space-y-6">
          {/* Summary & Score */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5 dark:border-indigo-900/40 dark:bg-indigo-950/20">
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">Analisis AI</span>
              <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
                {result.summary}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-center items-center text-center">
              <span className="text-xs font-bold text-slate-400 uppercase">Estimasi Skor Produktivitas</span>
              <div className="mt-2 text-3xl font-black text-indigo-600 dark:text-indigo-400">
                {result.productivityScoreEstimate}%
              </div>
              <span className="text-[11px] font-semibold text-emerald-600 mt-1">Sangat Efisien</span>
            </div>
          </div>

          {/* Detailed Recommendations */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Zap className="h-4 w-4 text-indigo-600" />
              <span>Saran Strategis AI</span>
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {result.recommendations.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60"
                >
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{item.title}</h4>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Time Slots */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
              <Clock className="h-4 w-4 text-blue-600" />
              <span>Rekomendasi Alokasi Waktu Optimal</span>
            </h3>

            <div className="space-y-2">
              {result.suggestedTimeSlots.map((slot, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 rounded-xl bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>{slot}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
