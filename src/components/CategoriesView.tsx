import React, { useState } from 'react';
import { Tag, Plus, Trash2, Edit2, Palette, Hash } from 'lucide-react';
import { Category } from '../types';

interface CategoriesViewProps {
  categories: Category[];
  onAddCategory: (category: Partial<Category>) => void;
  onDeleteCategory: (categoryId: string) => void;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  onAddCategory,
  onDeleteCategory,
}) => {
  const [nama, setNama] = useState('');
  const [warna, setWarna] = useState('#2563eb');
  const [icon, setIcon] = useState('Tag');

  const presetColors = [
    '#3b82f6', '#10b981', '#ec4899', '#f59e0b',
    '#8b5cf6', '#06b6d4', '#14b8a6', '#64748b', '#ef4444'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) return;

    onAddCategory({
      nama,
      warna,
      icon,
      createdAt: new Date().toISOString().slice(0, 10),
    });

    setNama('');
    setWarna('#2563eb');
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Manajemen Kategori Kegiatan</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Kelola label kategori dan warna penanda untuk mempermudah pengelompokan aktivitas.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Form Tambah Kategori */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 mb-4 text-blue-600 dark:text-blue-400">
            <Plus className="h-5 w-5" />
            <h2 className="text-sm font-bold">Tambah Kategori Baru</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Nama Kategori *</label>
              <input
                type="text"
                required
                placeholder="Contoh: Proyek Sampingan"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Warna Badge</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {presetColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setWarna(color)}
                    className={`h-7 w-7 rounded-full transition transform hover:scale-110 ${
                      warna === color ? 'ring-2 ring-slate-900 ring-offset-2 dark:ring-white' : ''
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="color"
                  value={warna}
                  onChange={(e) => setWarna(e.target.value)}
                  className="h-8 w-12 cursor-pointer rounded-md border border-slate-200 bg-transparent"
                />
                <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400">{warna}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white shadow-md hover:bg-blue-700 active:scale-95"
            >
              Simpan Kategori
            </button>
          </form>
        </div>

        {/* Categories Grid List */}
        <div className="md:col-span-2 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Daftar Kategori Aktif ({categories.length})</h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-white font-bold shadow-xs"
                    style={{ backgroundColor: cat.warna }}
                  >
                    <Tag className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{cat.nama}</h3>
                    <p className="text-[10px] font-mono text-slate-400">Color: {cat.warna}</p>
                  </div>
                </div>

                <button
                  onClick={() => onDeleteCategory(cat.id)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                  title="Hapus Kategori"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
