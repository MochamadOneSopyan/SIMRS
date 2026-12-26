import { DAYS, clock, parseSchedule } from '../lib/format';

const dayLabel = (day, today) => (day === today ? `${day}, hari ini` : day);

/** Jadwal mingguan: satu baris per dokter, satu kolom per hari. */
export default function DoctorSchedule({ doctors }) {
  const now = new Date();
  const today = DAYS[(now.getDay() + 6) % 7];
  const time = clock(now);
  const isOpen = (day, slot) => day === today && time >= slot.start && time < slot.end;

  return (
    <div role="table" aria-label="Jadwal praktik dokter" className="panel p-4 sm:p-6">
      <div role="row" className="hidden lg:grid grid-cols-[minmax(230px,1.6fr)_repeat(7,1fr)] gap-1.5 pb-3 text-[15px]">
        <span role="columnheader" className="px-3 text-muted">Dokter</span>
        {DAYS.map((day) => (
          <span key={day} role="columnheader" className={`text-center ${day === today ? 'font-bold text-ice' : 'text-muted'}`}>{day}</span>
        ))}
      </div>

      {doctors.map((doctor) => {
        const schedule = parseSchedule(doctor.jadwal);
        const hasSchedule = Object.keys(schedule).length > 0;
        return (
          <div key={doctor.id_dokter} role="row" className="grid lg:grid-cols-[minmax(230px,1.6fr)_repeat(7,1fr)] gap-1.5 py-4 lg:py-1.5 not-nth-2:border-t border-surface-3 lg:border-0!">
            <div role="rowheader" className="px-3 py-1.5">
              <p className="font-bold">{doctor.nama_dokter}</p>
              <p className="text-sm text-muted">{doctor.nama_poli}, {doctor.lokasi}</p>
            </div>
            {DAYS.map((day) => {
              const slots = schedule[day] || [];
              return (
                <div key={day} role="cell"
                  className={`lg:flex flex-col gap-1.5 rounded-2xl ${day === today ? 'lg:bg-surface-3' : 'lg:bg-surface-2/50'} ${slots.length ? 'flex max-lg:flex-row max-lg:items-center max-lg:px-3' : 'hidden'}`}>
                  {slots.length > 0 && <span className="lg:hidden w-32 text-[15px]">{dayLabel(day, today)}</span>}
                  {slots.map((slot) => (
                    <span key={slot.start}
                      className={`data grow grid lg:place-content-center lg:text-center rounded-2xl px-3 py-2 text-sm leading-snug font-semibold ${isOpen(day, slot) ? 'bg-ice text-root' : 'bg-blue text-blue-ink'}`}>
                      <span>{slot.start}<span className="lg:hidden">–</span><br className="max-lg:hidden" />{slot.end}</span>
                      {isOpen(day, slot) && <span className="font-sans text-xs">Buka</span>}
                    </span>
                  ))}
                </div>
              );
            })}
            {!hasSchedule && <p className="lg:hidden px-3 text-[15px] text-muted">Jadwal belum diatur</p>}
          </div>
        );
      })}
    </div>
  );
}
