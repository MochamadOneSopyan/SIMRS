import { useMemo, useState } from 'react';
import { dateKey, longDate, shortDate } from '../lib/format';

const WIDTH = 1000;
const HEIGHT = 240;
const BASE = 192;
const TOP = 34;
const MAX_DAYS = 60;

const buildDays = (visits) => {
  if (visits.length === 0) return [];
  const byDay = new Map();
  for (const visit of visits) {
    const key = dateKey(visit.tgl_kunjungan);
    const entry = byDay.get(key) || { total: 0, igd: 0 };
    entry.total += 1;
    if (visit.jenis_kunjungan === 'IGD') entry.igd += 1;
    byDay.set(key, entry);
  }
  const keys = [...byDay.keys()].sort();
  const end = new Date(`${keys.at(-1)}T12:00:00`);
  const span = Math.round((end - new Date(`${keys[0]}T12:00:00`)) / 86400000) + 1;
  const length = Math.min(MAX_DAYS, Math.max(14, span));
  return Array.from({ length }, (_, i) => {
    const date = new Date(end);
    date.setDate(end.getDate() - (length - 1 - i));
    return { date, total: 0, igd: 0, ...byDay.get(dateKey(date)) };
  });
};

/**
 * Kunjungan per hari digambar sebagai denyut EKG: tinggi puncak = jumlah kunjungan,
 * garis datar = tidak ada kunjungan, titik oranye = ada pasien IGD.
 */
export default function VisitPulse({ visits }) {
  const [hover, setHover] = useState(null);
  const days = useMemo(() => buildDays(visits), [visits]);

  if (days.length === 0) {
    return <p className="py-20 text-center text-[15px] text-muted">Belum ada kunjungan. Denyutnya muncul setelah pasien pertama didaftarkan.</p>;
  }

  const max = Math.max(...days.map((d) => d.total));
  const step = WIDTH / days.length;
  const x = (i) => (i + 0.5) * step;
  const y = (total) => BASE - (total / max) * (BASE - TOP);
  const w = Math.min(step, 34);

  const path = days.reduce((d, day, i) => {
    if (day.total === 0) return d;
    const c = x(i);
    return `${d} L${c - w * 0.42} ${BASE} L${c - w * 0.24} ${BASE + 7} L${c} ${y(day.total)} L${c + w * 0.22} ${BASE + 20} L${c + w * 0.42} ${BASE}`;
  }, `M0 ${BASE}`) + ` L${WIDTH} ${BASE}`;

  const labelEvery = Math.ceil(days.length / 6);
  const gridValues = [...new Set([Math.ceil(max / 2), max])];
  const active = hover === null ? null : days[hover];

  return (
    <figure>
      <div className="relative" onPointerLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" className="pulse-reveal block w-full h-52 sm:h-60" role="img"
          aria-label={`Kunjungan per hari, ${longDate(days[0].date)} sampai ${longDate(days.at(-1).date)}. Hari tersibuk ${max} kunjungan.`}>
          {gridValues.map((v) => (
            <line key={v} x1="0" x2={WIDTH} y1={y(v)} y2={y(v)} stroke="#232B3D" vectorEffect="non-scaling-stroke" />
          ))}
          {hover !== null && (
            <line x1={x(hover)} x2={x(hover)} y1={TOP - 14} y2={BASE + 20} stroke="#94A3B8" vectorEffect="non-scaling-stroke" />
          )}
          <path d={path} fill="none" stroke="#1D9BF0" strokeOpacity="0.16" strokeWidth="10" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          <path d={path} fill="none" stroke="#1D9BF0" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          {days.map((day, i) => (
            <rect key={day.date.getTime()} x={i * step} y="0" width={step} height={HEIGHT} fill="transparent" onPointerEnter={() => setHover(i)} onPointerDown={() => setHover(i)} />
          ))}
        </svg>

        {gridValues.map((v) => (
          <span key={v} className="data absolute left-0 -translate-y-full text-xs text-muted pointer-events-none" style={{ top: `${(y(v) / HEIGHT) * 100}%` }}>{v}</span>
        ))}
        {days.map((day, i) => day.igd > 0 && (
          <span key={day.date.getTime()} className="absolute size-3 -translate-1/2 rounded-full bg-orange ring-2 ring-surface-1 pointer-events-none"
            style={{ left: `${(x(i) / WIDTH) * 100}%`, top: `${(y(day.total) / HEIGHT) * 100}%` }} />
        ))}

        {active && (
          <div className="absolute top-0 z-10 px-3.5 py-2.5 rounded-2xl bg-surface-3 text-sm whitespace-nowrap pointer-events-none"
            style={{ left: `${(x(hover) / WIDTH) * 100}%`, transform: `translateX(${hover > days.length / 2 ? 'calc(-100% - 12px)' : '12px'})` }}>
            <p className="font-bold">{active.total === 0 ? 'Tidak ada kunjungan' : `${active.total} kunjungan`}</p>
            <p className="text-muted">{longDate(active.date)}{active.igd > 0 && `, ${active.igd} lewat IGD`}</p>
          </div>
        )}
      </div>

      <div aria-hidden="true" className="relative h-5 text-[13px] text-muted">
        {days.map((day, i) => i % labelEvery === 0 && (
          <span key={day.date.getTime()} className="absolute whitespace-nowrap" style={{ left: `${(i * step / WIDTH) * 100}%` }}>{shortDate(day.date)}</span>
        ))}
      </div>
    </figure>
  );
}
