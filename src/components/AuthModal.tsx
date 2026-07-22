import React, { useState } from 'react';
import { X, Lock, Mail, User as UserIcon, ShieldCheck, Sparkles, KeyRound } from 'lucide-react';
import { User } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  users: User[];
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLoginSuccess, users }) => {
  const [tab, setTab] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nama, setNama] = useState('');
  const [role, setRole] = useState<'admin' | 'user'>('user');
  const [msg, setMsg] = useState('');

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      onLoginSuccess(found);
      onClose();
    } else {
      // Create new session user
      const newUser: User = {
        id: `usr-${Date.now()}`,
        nama: email.split('@')[0] || 'User Sigma',
        email,
        role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      onLoginSuccess(newUser);
      onClose();
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: `usr-${Date.now()}`,
      nama: nama || 'Pengguna Baru',
      email,
      role,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onLoginSuccess(newUser);
    onClose();
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('Instruksi pemulihan kata sandi telah dikirimkan ke email Anda.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
            <Sparkles className="h-5 w-5 text-blue-600" />
            <span>Sigma Autentikasi</span>
          </div>
          <button onClick={onClose} className="rounded-full p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick Demo Switchers */}
        <div className="mt-4 rounded-xl bg-blue-50/80 p-3 text-xs dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50">
          <span className="font-bold text-blue-700 dark:text-blue-300 block mb-1">
            ⚡ Quick Demo Logins:
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => {
                const admin = users.find((u) => u.role === 'admin') || users[0];
                onLoginSuccess(admin);
                onClose();
              }}
              className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs hover:bg-blue-700"
            >
              Role Admin
            </button>
            <button
              onClick={() => {
                const stdUser = users.find((u) => u.role === 'user') || users[1];
                onLoginSuccess(stdUser);
                onClose();
              }}
              className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs hover:bg-indigo-700"
            >
              Role User (Ahmad)
            </button>
          </div>
        </div>

        {/* Form Tabs */}
        <div className="mt-4 flex border-b border-slate-100 text-xs font-bold dark:border-slate-800">
          <button
            onClick={() => setTab('login')}
            className={`pb-2.5 border-b-2 flex-1 text-center transition ${
              tab === 'login' ? 'border-blue-600 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-400'
            }`}
          >
            Masuk / Login
          </button>
          <button
            onClick={() => setTab('register')}
            className={`pb-2.5 border-b-2 flex-1 text-center transition ${
              tab === 'register' ? 'border-blue-600 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-400'
            }`}
          >
            Daftar Akun
          </button>
          <button
            onClick={() => setTab('forgot')}
            className={`pb-2.5 border-b-2 flex-1 text-center transition ${
              tab === 'forgot' ? 'border-blue-600 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-400'
            }`}
          >
            Lupa Password
          </button>
        </div>

        {msg && <p className="mt-3 text-xs font-bold text-emerald-600">{msg}</p>}

        {tab === 'login' && (
          <form onSubmit={handleLogin} className="mt-4 space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Email</label>
              <input
                type="email"
                required
                placeholder="nama@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="mt-2 w-full rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white shadow-md hover:bg-blue-700 active:scale-95"
            >
              Masuk Sekarang
            </button>
          </form>
        )}

        {tab === 'register' && (
          <form onSubmit={handleRegister} className="mt-4 space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Nama Lengkap</label>
              <input
                type="text"
                required
                placeholder="Ahmad Rizky"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Email</label>
              <input
                type="email"
                required
                placeholder="nama@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Pilih Role Akun</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="user">User Biasa</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <button
              type="submit"
              className="mt-2 w-full rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white shadow-md hover:bg-blue-700 active:scale-95"
            >
              Daftar Akun Baru
            </button>
          </form>
        )}

        {tab === 'forgot' && (
          <form onSubmit={handleForgot} className="mt-4 space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Email Akun Anda</label>
              <input
                type="email"
                required
                placeholder="nama@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="mt-2 w-full rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white shadow-md hover:bg-blue-700 active:scale-95"
            >
              Kirim Link Reset Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
