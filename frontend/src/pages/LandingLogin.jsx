import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { motion } from 'framer-motion';
import { Activity, ShieldCheck, Stethoscope, ArrowRight } from 'lucide-react';
import api from '../services/api';

gsap.registerPlugin(ScrollTrigger);

export default function LandingLogin({ onLoginSuccess }) {
  const containerRef = useRef(null);
  const bgLayerRef = useRef(null);
  const cardLayerRef = useRef(null);

  const [username, setUsername] = useState('widi_admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [dokterList, setDokterList] = useState([]);

  useEffect(() => {
    // 1. Setup Lenis Smooth Scroll
    const lenis = new Lenis({ duration: 1.2, smoothWheel: true });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // 2. Setup GSAP Parallax Scrolling
    const ctx = gsap.context(() => {
      gsap.to(bgLayerRef.current, {
        yPercent: 35,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to(cardLayerRef.current, {
        y: -45,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, containerRef);

    api.get('/dokter').then((res) => setDokterList(res.data)).catch(() => {});

    return () => {
      ctx.revert();
      lenis.destroy();
    };
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/login', { username, password });
      localStorage.setItem('medcore_token', res.data.token);
      localStorage.setItem('medcore_user', JSON.stringify(res.data.user));
      onLoginSuccess(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal terhubung ke server');
    }
  };

  return (
    <div ref={containerRef} className="min-h-screen bg-[#090B10] text-slate-100 relative overflow-hidden">
      {/* Parallax Ambient Glow Layer */}
      <div ref={bgLayerRef} className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full bg-[#007BFF]/15 blur-[130px]" />
        <div className="absolute top-64 -right-24 w-[420px] h-[420px] rounded-full bg-[#FF6B00]/12 blur-[120px]" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#007BFF] flex items-center justify-center glow-blue">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight">
            MEDCORE <span className="text-[#FF6B00]">HIS</span>
          </span>
        </div>
        <a href="#jadwal-section" className="text-sm text-slate-400 hover:text-white transition">
          Jadwal Poliklinik & Dokter
        </a>
      </nav>

      {/* Hero + Portal Login */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-8 pb-24 grid lg:grid-cols-12 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-7 space-y-6"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#181E2C] border border-[#007BFF]/30 text-xs font-medium text-[#007BFF]">
            <ShieldCheck className="w-4 h-4 text-[#FF6B00]" />
            Sistem Basis Data II • MariaDB & Express Engine
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight">
            Orkestrasi Layanan <span className="text-[#007BFF]">Medis</span> &{' '}
            <span className="text-[#FF6B00]">Farmasi</span> Real-Time.
          </h1>
          <p className="text-slate-400 text-lg max-w-xl leading-relaxed">
            Terintegrasi langsung dengan 12 entitas relasional, Database View laporan kunjungan, serta Trigger validasi stok apotek otomatis.
          </p>
        </motion.div>

        {/* Material You Login Card */}
        <motion.div
          ref={cardLayerRef}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="lg:col-span-5 m3-card p-8 shadow-2xl"
        >
          <h2 className="text-2xl font-bold mb-1">Portal Autentikasi</h2>
          <p className="text-sm text-slate-400 mb-6">Masuk menggunakan akun Admin, Dokter, Apoteker, atau Kasir.</p>

          {error && (
            <div className="mb-4 p-3 rounded-2xl bg-[#FF6B00]/15 border border-[#FF6B00]/40 text-[#FF6B00] text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl bg-[#090B10] border border-slate-800 focus:border-[#007BFF] focus:outline-none text-white"
                placeholder="Contoh: widi_admin"
                required
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl bg-[#090B10] border border-slate-800 focus:border-[#007BFF] focus:outline-none text-white"
                placeholder="••••••••"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-[#007BFF] hover:bg-blue-600 text-white font-semibold flex items-center justify-center gap-2 glow-blue transition cursor-pointer"
            >
              Masuk ke Workspace <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </motion.div>
      </section>

      {/* Parallax Section 2: Jadwal Dokter Real-Time dari MySQL */}
      <section id="jadwal-section" className="relative z-10 max-w-7xl mx-auto px-6 pb-24">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-2xl font-bold">Jadwal Praktik Dokter Aktif</h3>
            <p className="text-slate-400 text-sm">Data langsung dari relasi tabel dokter, poliklinik & jadwal_dokter</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#FF6B00]/15 text-[#FF6B00] text-xs font-mono">
            LIVE MYSQL SYNC
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {dokterList.map((dok) => (
            <div key={dok.id_dokter} className="m3-card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-[#007BFF]/15 text-[#007BFF] text-xs font-medium">
                  {dok.nama_poli}
                </span>
                <Stethoscope className="w-4 h-4 text-[#FF6B00]" />
              </div>
              <h4 className="font-bold text-lg">{dok.nama_dokter}</h4>
              <p className="text-xs text-slate-400 font-mono">{dok.no_str} • {dok.spesialisasi}</p>
              <div className="pt-2 border-t border-slate-800/80 text-xs text-slate-300">
                {dok.jadwal || 'Jadwal belum diatur'}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}