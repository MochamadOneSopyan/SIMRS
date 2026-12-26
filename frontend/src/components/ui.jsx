import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Check, CircleDashed, LoaderCircle, Stethoscope, X } from 'lucide-react';

export function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight ${className}`}>
      <img src="/favicon.svg" alt="" className="size-8" />
      MedCore
    </span>
  );
}

export function PageHeader({ title, source, children }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 mb-7">
      <div>
        <h1 className="text-[1.75rem] sm:text-[2.125rem] leading-tight font-extrabold">{title}</h1>
        {source && <p className="mt-1.5 text-[15px] text-muted max-w-[62ch]">{source}</p>}
      </div>
      {children}
    </header>
  );
}

/** Nama objek database (view, trigger) di dalam kalimat. */
export function DbName({ children }) {
  return <code className="data text-[0.9em] text-ice">{children}</code>;
}

const BUTTON_VARIANTS = {
  primary: 'bg-blue text-blue-ink hover:bg-[#4DB3F6]',
  quiet: 'bg-surface-2 text-ice hover:bg-surface-3',
};

export function Button({ variant = 'primary', busy = false, className = '', children, disabled, ...props }) {
  return (
    <button
      type="button"
      disabled={busy || disabled}
      className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-full text-[15px] font-bold transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${BUTTON_VARIANTS[variant]} ${className}`}
      {...props}
    >
      {busy && <LoaderCircle className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

/** Tombol hapus dua langkah: klik pertama meminta konfirmasi di tempat. */
export function ConfirmButton({ label, confirmLabel, onConfirm }) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!armed) return undefined;
    const timer = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(timer);
  }, [armed]);

  const handleClick = async () => {
    if (!armed) {
      setArmed(true);
      return;
    }
    setBusy(true);
    await onConfirm();
    setBusy(false);
    setArmed(false);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      className={`min-h-9 px-3.5 rounded-full text-sm font-semibold whitespace-nowrap transition ${
        armed ? 'bg-orange text-[#1A0B00]' : 'text-muted hover:text-ice hover:bg-surface-3'
      }`}
    >
      {armed ? confirmLabel : label}
    </button>
  );
}

export function Field({ label, hint, className = '', children }) {
  return (
    <label className={`block ${className}`}>
      <span className="block mb-2 text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="block mt-2 text-sm text-muted">{hint}</span>}
    </label>
  );
}

/** Pilihan tunggal berbentuk pill untuk daftar pendek. */
export function ChoicePills({ legend, name, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="relative min-h-10 px-4 inline-flex items-center rounded-full bg-surface-2 text-sm font-semibold text-muted cursor-pointer transition hover:text-ice has-checked:bg-blue has-checked:text-blue-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="absolute opacity-0"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const STATUS_STYLE = {
  Menunggu: { icon: CircleDashed, className: 'text-ice' },
  Diperiksa: { icon: Stethoscope, className: 'text-blue' },
  Selesai: { icon: Check, className: 'text-muted' },
  Lunas: { icon: Check, className: 'text-muted' },
  Batal: { icon: X, className: 'text-muted line-through' },
  'Belum Lunas': { icon: AlertTriangle, className: 'text-orange-soft' },
};

export function Status({ value }) {
  const { icon: Icon, className } = STATUS_STYLE[value] || STATUS_STYLE.Menunggu;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap font-medium ${className}`}>
      <Icon className="size-4" /> {value}
    </span>
  );
}

/** Hanya IGD yang diberi warna, karena hanya itu yang mendesak. */
export function VisitKind({ value }) {
  if (value !== 'IGD') return <span className="whitespace-nowrap">{value}</span>;
  return <span className="px-2.5 py-1 rounded-full bg-orange text-[#1A0B00] text-[13px] font-bold">IGD</span>;
}

export function PatientCell({ name, rm }) {
  return (
    <span className="block">
      <span className="block font-semibold">{name}</span>
      <span className="data block text-[13px] text-muted">{rm}</span>
    </span>
  );
}

export function Alert({ children }) {
  return (
    <p role="alert" className="flex items-start gap-3 p-4 rounded-2xl bg-orange/15 text-orange-soft text-[15px] font-semibold">
      <AlertTriangle className="size-5 shrink-0" /> <span>{children}</span>
    </p>
  );
}

export function LoadError({ onRetry }) {
  return (
    <div className="py-12 text-center">
      <p className="font-semibold">Data tidak bisa dimuat</p>
      <p className="mt-1 mb-5 text-[15px] text-muted">Periksa apakah server API sudah berjalan, lalu coba lagi.</p>
      <Button variant="quiet" onClick={onRetry}>Muat ulang</Button>
    </div>
  );
}

export function AnimatedNumber({ value, format = (n) => n.toLocaleString('id-ID') }) {
  const ref = useRef(null);
  const previous = useRef(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const controls = animate(previous.current, value, {
      duration: reduced ? 0 : 0.7,
      ease: [0.2, 0.8, 0.2, 1],
      onUpdate: (n) => {
        previous.current = n;
        if (ref.current) ref.current.textContent = format(Math.round(n));
      },
    });
    return () => controls.stop();
  }, [value, format, reduced]);

  return <span ref={ref}>{format(value)}</span>;
}

/** Panel geser dari kanan memakai <dialog>, jadi fokus dan tombol Esc ditangani browser. */
export function Drawer({ open, onClose, title, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="drawer"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
    >
      <div className="min-h-full p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4 mb-7">
          <h2 className="text-2xl font-extrabold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="size-11 grid place-items-center rounded-full bg-surface-2 hover:bg-surface-3 transition">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
