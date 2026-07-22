import React, { useRef } from 'react';
import { AppSettings } from '../types';
import { Settings, Moon, Sun, Globe, Clock, Download, Upload, RotateCcw, Shield } from 'lucide-react';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onExportBackup: () => void;
  onImportBackup: (jsonString: string) => void;
  onResetData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onResetData,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        onImportBackup(content);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Pengaturan Aplikasi</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Atur preferensi tampilan, bahasa, zona waktu, dan pemulihan cadangan data (backup database).
        </p>
      </div>

      {/* Preferences Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Settings className="h-4 w-4 text-blue-600" />
          <span>Preferensi Tampilan & Tampilan</span>
        </h2>

        {/* Theme Toggle */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">Mode Tema Tampilan</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Pilih mode terang (Light) atau gelap (Dark)</p>
          </div>
          <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              onClick={() => onUpdateSettings({ theme: 'light' })}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                settings.theme === 'light' ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Sun className="h-4 w-4 text-amber-500" />
              <span>Light</span>
            </button>
            <button
              onClick={() => onUpdateSettings({ theme: 'dark' })}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                settings.theme === 'dark' ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-900 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Moon className="h-4 w-4 text-indigo-400" />
              <span>Dark</span>
            </button>
          </div>
        </div>

        {/* Language */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">Bahasa Sistem</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Pilih bahasa pengantar antarmuka</p>
          </div>
          <select
            value={settings.language}
            onChange={(e) => onUpdateSettings({ language: e.target.value as any })}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="id">Bahasa Indonesia 🇮🇩</option>
            <option value="en">English 🇺🇸</option>
          </select>
        </div>

        {/* Timezone */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">Zona Waktu Default</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Zona waktu untuk pengingat deadline kegiatan</p>
          </div>
          <select
            value={settings.timezone}
            onChange={(e) => onUpdateSettings({ timezone: e.target.value })}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="Asia/Jakarta">Asia/Jakarta (WIB)</option>
            <option value="Asia/Makassar">Asia/Makassar (WITA)</option>
            <option value="Asia/Jayapura">Asia/Jayapura (WIT)</option>
          </select>
        </div>

        {/* PWA & Offline App Section */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">Aplikasi PWA & Akses Offline</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Pasang aplikasi ke layar HP/Desktop untuk digunakan tanpa koneksi internet</p>
          </div>
          <button
            onClick={() => {
              alert('Aplikasi Sigma Activity Tracker mendukung PWA! Gunakan menu "Tambah ke Layar Utama" (Add to Home Screen) pada browser Chrome/Safari Anda.');
            }}
            className="rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700"
          >
            Status PWA Aktif ⚡
          </button>
        </div>
      </div>

      {/* Backup Database Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Shield className="h-4 w-4 text-emerald-600" />
          <span>Cadangan Database & Pemulihan (Backup & Restore)</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Unduh salinan JSON database seluruh kegiatan, kategori, dan log Anda. Anda dapat memulihkannya kapan saja.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            onClick={onExportBackup}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-emerald-700 active:scale-95"
          >
            <Download className="h-4 w-4" />
            <span>Unduh Cadangan Database (.JSON)</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Upload className="h-4 w-4" />
            <span>Pulihkan Database (Upload JSON)</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            onClick={onResetData}
            className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Data Awal</span>
          </button>
        </div>
      </div>
    </div>
  );
};
