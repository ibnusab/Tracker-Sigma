import { Activity, Category } from '../types';

export const formatDateID = (dateStr: string): string => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateStr;
  }
};

export const formatDateTimeID = (dateTimeStr: string): string => {
  if (!dateTimeStr) return '-';
  try {
    const date = new Date(dateTimeStr.replace(' ', 'T'));
    if (isNaN(date.getTime())) return dateTimeStr;
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return dateTimeStr;
  }
};

export const getCountdownString = (deadlineStr: string, status: string): { text: string; isOverdue: boolean } => {
  if (status === 'Selesai' || status === 'Dibatalkan') {
    return { text: status === 'Selesai' ? 'Selesai' : 'Dibatalkan', isOverdue: false };
  }
  if (!deadlineStr) return { text: 'Tanpa Deadline', isOverdue: false };

  try {
    const deadlineDate = new Date(deadlineStr.replace(' ', 'T'));
    const now = new Date();
    const diffMs = deadlineDate.getTime() - now.getTime();

    if (diffMs < 0) {
      const overdueHours = Math.abs(Math.floor(diffMs / (1000 * 60 * 60)));
      const overdueDays = Math.floor(overdueHours / 24);
      if (overdueDays > 0) {
        return { text: `Terlambat ${overdueDays} hari`, isOverdue: true };
      }
      return { text: `Terlambat ${overdueHours || 1} jam`, isOverdue: true };
    }

    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (diffDays > 0) {
      return { text: `${diffDays} hari ${diffHours % 24} jam lagi`, isOverdue: false };
    }
    if (diffHours > 0) {
      return { text: `${diffHours} jam ${diffMinutes} mnt lagi`, isOverdue: false };
    }
    return { text: `${diffMinutes} mnt lagi`, isOverdue: false };
  } catch {
    return { text: 'Format tanggal salah', isOverdue: false };
  }
};

export const exportToCSV = (activities: Activity[], categories: Category[]): void => {
  const categoryMap = new Map(categories.map((c) => [c.id, c.nama]));

  const headers = ['ID', 'Judul', 'Kategori', 'Prioritas', 'Status', 'Tanggal', 'Jam Mulai', 'Jam Selesai', 'Deadline', 'Progress (%)', 'Deskripsi'];
  const rows = activities.map((a) => [
    a.id,
    `"${a.judul.replace(/"/g, '""')}"`,
    `"${categoryMap.get(a.categoryId) || 'Lainnya'}"`,
    a.prioritas,
    a.status,
    a.tanggal,
    a.jamMulai,
    a.jamSelesai,
    a.deadline,
    a.progress,
    `"${a.deskripsi.replace(/"/g, '""')}"`,
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Sigma_Activity_Report_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const printReportHTML = (activities: Activity[], categories: Category[]): void => {
  const categoryMap = new Map(categories.map((c) => [c.id, c.nama]));
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const rowsHtml = activities
    .map(
      (a, idx) => `
    <tr>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${idx + 1}</td>
      <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${a.judul}</td>
      <td style="padding: 8px; border: 1px solid #ddd;">${categoryMap.get(a.categoryId) || '-'}</td>
      <td style="padding: 8px; border: 1px solid #ddd;">${a.prioritas}</td>
      <td style="padding: 8px; border: 1px solid #ddd;">${a.status}</td>
      <td style="padding: 8px; border: 1px solid #ddd;">${a.tanggal} (${a.jamMulai} - ${a.jamSelesai})</td>
      <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${a.progress}%</td>
    </tr>
  `
    )
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Laporan Kegiatan - Sigma Activity Tracker</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; color: #1e293b; }
          h1 { color: #2563eb; font-size: 24px; margin-bottom: 4px; }
          p.subtitle { font-size: 14px; color: #64748b; margin-top: 0; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 10px; }
          th { background-color: #f1f5f9; color: #334155; padding: 10px 8px; border: 1px solid #cbd5e1; text-align: left; }
          .summary { display: flex; gap: 20px; margin-bottom: 20px; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; }
          .stat { flex: 1; text-align: center; }
          .stat-val { font-size: 20px; font-weight: bold; color: #2563eb; }
          .stat-lbl { font-size: 12px; color: #64748b; }
        </style>
      </head>
      <body>
        <h1>Sigma Activity Tracker</h1>
        <p class="subtitle">Laporan Kegiatan Resmi &bull; Dicetak pada: ${formatDateTimeID(new Date().toISOString())}</p>

        <div class="summary">
          <div class="stat"><div class="stat-val">${activities.length}</div><div class="stat-lbl">Total Kegiatan</div></div>
          <div class="stat"><div class="stat-val">${activities.filter((a) => a.status === 'Selesai').length}</div><div class="stat-lbl">Selesai</div></div>
          <div class="stat"><div class="stat-val">${activities.filter((a) => a.status === 'Sedang Berjalan').length}</div><div class="stat-lbl">Sedang Berjalan</div></div>
          <div class="stat"><div class="stat-val">${
            activities.length ? Math.round((activities.filter((a) => a.status === 'Selesai').length / activities.length) * 100) : 0
          }%</div><div class="stat-lbl">Tingkat Penyelesaian</div></div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 40px; text-align: center;">#</th>
              <th>Judul Kegiatan</th>
              <th>Kategori</th>
              <th>Prioritas</th>
              <th>Status</th>
              <th>Jadwal</th>
              <th style="width: 70px; text-align: center;">Progress</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
};

export const getPriorityBadgeColor = (prioritas: string): string => {
  switch (prioritas) {
    case 'Sangat Tinggi':
      return 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20';
    case 'Tinggi':
      return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
    case 'Sedang':
      return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
    case 'Rendah':
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    default:
      return 'bg-slate-500/10 text-slate-600 border-slate-500/20';
  }
};

export const getStatusBadgeColor = (status: string): string => {
  switch (status) {
    case 'Selesai':
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    case 'Sedang Berjalan':
      return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
    case 'Belum Dimulai':
      return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20';
    case 'Ditunda':
      return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
    case 'Dibatalkan':
      return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
    default:
      return 'bg-slate-500/10 text-slate-600 border-slate-500/20';
  }
};

// Google Calendar Direct Link
export const getGoogleCalendarUrl = (act: Activity): string => {
  const formatGCalDateTime = (dateStr: string, timeStr?: string) => {
    if (!dateStr) return '';
    const cleanDate = dateStr.replace(/-/g, '');
    const cleanTime = (timeStr || '09:00').replace(/:/g, '') + '00';
    return `${cleanDate}T${cleanTime}`;
  };

  const start = formatGCalDateTime(act.tanggal, act.jamMulai);
  const end = formatGCalDateTime(act.tanggal, act.jamSelesai || act.jamMulai || '10:00');
  const details = encodeURIComponent(
    `${act.deskripsi || ''}\n\nPrioritas: ${act.prioritas}\nStatus: ${act.status}\nProgress: ${act.progress}%`
  );
  const location = encodeURIComponent((act as any).lokasi || 'Sigma Activity Tracker');
  const title = encodeURIComponent(act.judul);

  return `https://calendar.google.com/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}&location=${location}`;
};

// Export Activities to iCalendar (.ics) File
export const exportActivitiesToICS = (activities: Activity[], filename = 'Sigma_Calendar_Sync.ics'): void => {
  const formatICSDate = (dateStr: string, timeStr?: string) => {
    if (!dateStr) return '20260101T090000Z';
    const cleanDate = dateStr.replace(/-/g, '');
    const cleanTime = (timeStr || '09:00').replace(/:/g, '') + '00';
    return `${cleanDate}T${cleanTime}00Z`;
  };

  const eventsStr = activities
    .map(
      (a) => `BEGIN:VEVENT
UID:sigma-${a.id}-${Date.now()}@sigmatracker.app
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART:${formatICSDate(a.tanggal, a.jamMulai)}
DTEND:${formatICSDate(a.tanggal, a.jamSelesai || '10:00')}
SUMMARY:${a.judul.replace(/\n/g, ' ')}
DESCRIPTION:${(a.deskripsi || '').replace(/\n/g, ' ')} [Prioritas: ${a.prioritas}]
LOCATION:${(a as any).lokasi || 'Sigma Tracker'}
STATUS:${a.status === 'Selesai' ? 'COMPLETED' : 'CONFIRMED'}
END:VEVENT`
    )
    .join('\n');

  const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Sigma Activity Tracker//ID//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
X-WR-CALNAME:Sigma Activity Tracker Calendar
${eventsStr}
END:VCALENDAR`;

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

// Sound Alert Synthesizer
export const playNotificationSound = (): void => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);

    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch (err) {
    console.warn('Sound play disabled or blocked:', err);
  }
};

// Browser Push Notification
export const requestBrowserNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  return false;
};

export const sendBrowserNotification = (title: string, options?: NotificationOptions): void => {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, {
      icon: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=192&auto=format&fit=crop&q=80',
      badge: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=192&auto=format&fit=crop&q=80',
      ...options,
    });
  }
};

