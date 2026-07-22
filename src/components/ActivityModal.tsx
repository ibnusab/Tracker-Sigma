import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, AlertCircle, Tag, Sliders, CheckCircle, Copy, ExternalLink, Download } from 'lucide-react';
import { Activity, Category, Priority, Status } from '../types';
import { getGoogleCalendarUrl, exportActivitiesToICS } from '../utils/helpers';

interface ActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (activityData: Partial<Activity>) => void;
  activityToEdit?: Activity | null;
  detailViewActivity?: Activity | null;
  categories: Category[];
}

export const ActivityModal: React.FC<ActivityModalProps> = ({
  isOpen,
  onClose,
  onSave,
  activityToEdit,
  detailViewActivity,
  categories,
}) => {
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [prioritas, setPrioritas] = useState<Priority>('Sedang');
  const [status, setStatus] = useState<Status>('Belum Dimulai');
  const [tanggal, setTanggal] = useState('');
  const [jamMulai, setJamMulai] = useState('09:00');
  const [jamSelesai, setJamSelesai] = useState('10:00');
  const [deadline, setDeadline] = useState('');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (activityToEdit) {
      setJudul(activityToEdit.judul || '');
      setDeskripsi(activityToEdit.deskripsi || '');
      setCategoryId(activityToEdit.categoryId || categories[0]?.id || '');
      setPrioritas(activityToEdit.prioritas || 'Sedang');
      setStatus(activityToEdit.status || 'Belum Dimulai');
      setTanggal(activityToEdit.tanggal || new Date().toISOString().slice(0, 10));
      setJamMulai(activityToEdit.jamMulai || '09:00');
      setJamSelesai(activityToEdit.jamSelesai || '10:00');
      setDeadline(activityToEdit.deadline || '');
      setProgress(activityToEdit.progress || 0);
    } else {
      const today = new Date().toISOString().slice(0, 10);
      setJudul('');
      setDeskripsi('');
      setCategoryId(categories[0]?.id || '');
      setPrioritas('Sedang');
      setStatus('Belum Dimulai');
      setTanggal(today);
      setJamMulai('09:00');
      setJamSelesai('10:00');
      setDeadline(`${today} 17:00`);
      setProgress(0);
    }
  }, [activityToEdit, categories, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul.trim()) return;

    onSave({
      id: activityToEdit?.id,
      judul,
      deskripsi,
      categoryId,
      prioritas,
      status,
      tanggal,
      jamMulai,
      jamSelesai,
      deadline: deadline || `${tanggal} ${jamSelesai}`,
      progress: Number(progress),
    });
    onClose();
  };

  // If detail view is requested
  if (detailViewActivity) {
    const category = categories.find((c) => c.id === detailViewActivity.categoryId);

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
        <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800">
            <span
              className="rounded-lg px-2.5 py-1 text-xs font-bold text-white"
              style={{ backgroundColor: category?.warna || '#3b82f6' }}
            >
              {category?.nama || 'Lainnya'}
            </span>
            <button
              onClick={onClose}
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <h2 className="text-xl font-black text-slate-900 dark:text-white">{detailViewActivity.judul}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{detailViewActivity.deskripsi || 'Tidak ada deskripsi.'}</p>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Prioritas</span>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{detailViewActivity.prioritas}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Status</span>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{detailViewActivity.status}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Tanggal & Jam</span>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{detailViewActivity.tanggal} ({detailViewActivity.jamMulai} - {detailViewActivity.jamSelesai})</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Deadline</span>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{detailViewActivity.deadline}</p>
              </div>
            </div>

            <div className="space-y-1 pt-2">
              <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Progress Pengerjaan</span>
                <span>{detailViewActivity.progress}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-blue-600"
                  style={{ width: `${detailViewActivity.progress}%` }}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/50 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <a
                href={getGoogleCalendarUrl(detailViewActivity)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-700"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Sync Google Calendar</span>
              </a>
              <button
                onClick={() => exportActivitiesToICS([detailViewActivity], `${detailViewActivity.judul.replace(/\s+/g, '_')}.ics`)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Download className="h-4 w-4 text-emerald-500" />
                <span>Ekspor .ics</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="rounded-xl bg-slate-200 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800">
          <h2 className="text-base font-black text-slate-900 dark:text-white">
            {activityToEdit ? 'Edit Kegiatan' : 'Tambah Kegiatan Baru'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Judul */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Judul Kegiatan *</label>
            <input
              type="text"
              required
              placeholder="Contoh: Meeting Proyek Sigma & Review Code"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {/* Deskripsi */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Deskripsi Lengkap</label>
            <textarea
              rows={3}
              placeholder="Jelaskan instruksi, tujuan, atau detail tugas..."
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {/* Kategori & Prioritas */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Kategori</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nama}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Prioritas</label>
              <select
                value={prioritas}
                onChange={(e) => setPrioritas(e.target.value as Priority)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="Rendah">Rendah</option>
                <option value="Sedang">Sedang</option>
                <option value="Tinggi">Tinggi</option>
                <option value="Sangat Tinggi">Sangat Tinggi 🔥</option>
              </select>
            </div>
          </div>

          {/* Status & Progress % */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Status Kegiatan</label>
              <select
                value={status}
                onChange={(e) => {
                  const newSt = e.target.value as Status;
                  setStatus(newSt);
                  if (newSt === 'Selesai') setProgress(100);
                }}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="Belum Dimulai">Belum Dimulai</option>
                <option value="Sedang Berjalan">Sedang Berjalan</option>
                <option value="Ditunda">Ditunda</option>
                <option value="Selesai">Selesai</option>
                <option value="Dibatalkan">Dibatalkan</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Progress (%): {progress}%</label>
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="mt-3 w-full accent-blue-600"
              />
            </div>
          </div>

          {/* Tanggal & Waktu Jam Mulai / Selesai */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Tanggal</label>
              <input
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Jam Mulai</label>
              <input
                type="time"
                value={jamMulai}
                onChange={(e) => setJamMulai(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Jam Selesai</label>
              <input
                type="time"
                value={jamSelesai}
                onChange={(e) => setJamSelesai(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Deadline */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Deadline (Tanggal & Jam)</label>
            <input
              type="text"
              placeholder="YYYY-MM-DD HH:mm (Contoh: 2026-07-22 17:00)"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-blue-700 active:scale-95"
            >
              Simpan Kegiatan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
