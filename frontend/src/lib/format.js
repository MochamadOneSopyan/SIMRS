const pad = (n) => String(n).padStart(2, '0');

export const rupiah = (value) => `Rp ${Number(value || 0).toLocaleString('id-ID')}`;

/** Kunci tanggal lokal (YYYY-MM-DD), tanpa pergeseran hari akibat UTC. */
export const dateKey = (value = new Date()) => {
  const d = new Date(value);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const shortDate = (value) =>
  value ? new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : '-';

export const longDate = (value) =>
  value ? new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';

export const clock = (value) => {
  const d = new Date(value);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const age = (birth) => {
  const b = new Date(birth);
  const now = new Date();
  const hadBirthday =
    now.getMonth() > b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() >= b.getDate());
  return now.getFullYear() - b.getFullYear() - (hadBirthday ? 0 : 1);
};

/** Lama rawat dalam hari, minimal satu hari. */
export const stayDays = (start, end) =>
  Math.max(1, Math.round((new Date(end || Date.now()) - new Date(start)) / 86400000));

export const errorText = (err, fallback) =>
  err.response?.data?.message || (err.request && !err.response ? 'Server tidak merespons. Periksa apakah API sudah berjalan.' : fallback);

export const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

/** "Senin (08:00-14:00), Rabu (08:00-14:00)" menjadi { Senin: [{ start, end }], ... } */
export const parseSchedule = (text) => {
  const result = {};
  for (const [, day, start, end] of (text || '').matchAll(/(\p{L}+) \((\d{2}:\d{2})-(\d{2}:\d{2})\)/gu)) {
    (result[day] ||= []).push({ start, end });
  }
  return result;
};
