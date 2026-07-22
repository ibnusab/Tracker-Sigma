import React, { useState, useEffect } from 'react';
import { X, Play, Pause, RotateCcw, Clock, Volume2 } from 'lucide-react';

interface PomodoroTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PomodoroTimerModal: React.FC<PomodoroTimerModalProps> = ({ isOpen, onClose }) => {
  const [mode, setMode] = useState<'focus' | 'shortBreak' | 'longBreak'>('focus');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    let timer: any = null;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0) {
      setIsRunning(false);
    }
    return () => clearInterval(timer);
  }, [isRunning, timeLeft]);

  if (!isOpen) return null;

  const handleModeChange = (newMode: 'focus' | 'shortBreak' | 'longBreak') => {
    setMode(newMode);
    setIsRunning(false);
    if (newMode === 'focus') setTimeLeft(25 * 60);
    if (newMode === 'shortBreak') setTimeLeft(5 * 60);
    if (newMode === 'longBreak') setTimeLeft(15 * 60);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2 text-amber-500 font-bold">
            <Clock className="h-5 w-5" />
            <span>Pomodoro Timer</span>
          </div>
          <button onClick={onClose} className="rounded-full p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Selector */}
        <div className="mt-4 flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            onClick={() => handleModeChange('focus')}
            className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition ${
              mode === 'focus' ? 'bg-amber-500 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Fokus (25m)
          </button>
          <button
            onClick={() => handleModeChange('shortBreak')}
            className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition ${
              mode === 'shortBreak' ? 'bg-emerald-500 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Jeda Pendek (5m)
          </button>
          <button
            onClick={() => handleModeChange('longBreak')}
            className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition ${
              mode === 'longBreak' ? 'bg-blue-500 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Jeda Panjang (15m)
          </button>
        </div>

        {/* Timer Display */}
        <div className="my-8 text-center">
          <div className="text-6xl font-black tracking-tight text-slate-900 dark:text-white font-mono">
            {formatTime(timeLeft)}
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            {mode === 'focus' ? 'Tetap Fokus Tanpa Distraksi 🔥' : 'Istirahat Sejenak, Tarik Napas 🌿'}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className="flex items-center gap-2 rounded-2xl bg-amber-500 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-amber-600 active:scale-95"
          >
            {isRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            <span>{isRunning ? 'Jeda' : 'Mulai Fokus'}</span>
          </button>

          <button
            onClick={() => {
              setIsRunning(false);
              handleModeChange(mode);
            }}
            className="rounded-2xl border border-slate-200 p-3 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            title="Reset"
          >
            <RotateCcw className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
