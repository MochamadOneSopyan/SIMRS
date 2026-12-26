import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Eye, EyeOff } from 'lucide-react';
import api from '../services/api';
import { errorText } from '../lib/format';
import { useResource } from '../lib/useResource';
import { Alert, Button, Field, LoadError, Logo } from '../components/ui';
import EcgMonitor from '../components/EcgMonitor';
import DoctorSchedule from '../components/DoctorSchedule';

gsap.registerPlugin(ScrollTrigger);

export default function LandingLogin({ onLoginSuccess }) {
  const heroRef = useRef(null);
  const traceRef = useRef(null);
  const headlineRef = useRef(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const doctors = useResource('/dokter');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const lenis = new Lenis({ autoRaf: true, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);

    // Paralaks: garis EKG tertinggal, judul naik sedikit lebih cepat
    const ctx = gsap.context(() => {
      const scrollTrigger = { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to(traceRef.current, { y: 140, ease: 'none', scrollTrigger });
      gsap.to(headlineRef.current, { y: -50, ease: 'none', scrollTrigger });
    });

    return () => {
      ctx.revert();
      lenis.destroy();
    };
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.post('/auth/login', { username, password });
      localStorage.setItem('medcore_token', res.data.token);
      localStorage.setItem('medcore_user', JSON.stringify(res.data.user));
      onLoginSuccess(res.data.user);
    } catch (err) {
      setError(errorText(err, 'Belum bisa masuk. Coba lagi.'));
      setBusy(false);
    }
  };

  return (
    <div className="overflow-x-clip">
      <section ref={heroRef} className="relative lg:min-h-[100svh] flex flex-col overflow-hidden">
        <div ref={traceRef} className="absolute inset-x-0 bottom-0 h-[46%] max-lg:top-52 max-lg:bottom-auto max-lg:h-56 pointer-events-none">
          <EcgMonitor tone={error ? 'alert' : 'normal'} className="size-full" />
        </div>

        <div className="relative w-full max-w-[1360px] mx-auto px-5 sm:px-8 flex items-center justify-between h-20">
          <Logo />
          <a href="#jadwal" className="py-3 text-[15px] font-semibold text-muted hover:text-ice transition">Jadwal dokter</a>
        </div>

        <div className="relative grow w-full max-w-[1360px] mx-auto px-5 sm:px-8 pt-4 pb-12 lg:pb-16 grid lg:grid-cols-[minmax(0,1fr)_420px] gap-x-16 gap-y-44">
          <div ref={headlineRef} className="lg:pt-10">
            <h1 className="text-[clamp(2.75rem,6.4vw,6rem)] leading-[0.98] tracking-[-0.045em]! font-extrabold max-w-[10.5em]">
              Satu denyut untuk seluruh rumah sakit
            </h1>
            <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-muted max-lg:hidden">
              Pendaftaran poli, rekam medis, kamar, apotek, dan kasir membaca basis data yang sama. Begitu satu bagian berubah, semua ikut tahu.
            </p>
          </div>

          <div className="self-start lg:self-center w-full max-w-[480px] on-raised rounded-[28px] bg-surface-2 p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold">Masuk</h2>
            <p className="mt-1.5 mb-6 text-[15px] text-muted">Untuk admin, dokter, apoteker, dan kasir.</p>

            <form onSubmit={handleLogin} className="space-y-5">
              {error && <Alert>{error}</Alert>}
              <Field label="Username">
                <input className="field" autoComplete="username" placeholder="Contoh: widi_admin" value={username} onChange={(e) => setUsername(e.target.value)} required />
              </Field>
              <div className="relative">
                <Field label="Password">
                  <input
                    className="field pr-14!"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Masukkan password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </Field>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute right-1 bottom-px size-11 grid place-items-center rounded-full text-muted hover:text-ice"
                >
                  {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                </button>
              </div>
              <Button type="submit" busy={busy} className="w-full min-h-[52px]">Masuk</Button>
            </form>
          </div>
        </div>
      </section>

      <section id="jadwal" className="relative max-w-[1360px] mx-auto px-5 sm:px-8 pt-16 pb-28">
        <h2 className="text-3xl sm:text-[2.75rem] leading-tight font-extrabold">Siapa yang praktik minggu ini</h2>
        <p className="mt-3 mb-8 text-lg text-muted">Cek harinya sebelum datang.</p>
        {doctors.error ? (
          <div className="panel"><LoadError onRetry={doctors.reload} /></div>
        ) : (
          <DoctorSchedule doctors={doctors.data} />
        )}
      </section>
    </div>
  );
}
