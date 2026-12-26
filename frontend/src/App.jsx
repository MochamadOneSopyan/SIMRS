import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, CalendarPlus, FileText,
  BedDouble, Pill, CreditCard, LogOut, Menu, X
} from 'lucide-react';
import { Logo } from './components/ui';
import LandingLogin from './pages/LandingLogin';
import DashboardOverview from './pages/DashboardOverview';
import PasienPage from './pages/PasienPage';
import KunjunganPage from './pages/KunjunganPage';
import RekamMedisPage from './pages/RekamMedisPage';
import RawatInapPage from './pages/RawatInapPage';
import FarmasiPage from './pages/FarmasiPage';
import KasirPage from './pages/KasirPage';

const MENU_ITEMS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'dokter', 'apoteker', 'kasir'] },
  { id: 'pasien', label: 'Pasien', icon: Users, roles: ['admin', 'kasir'] },
  { id: 'kunjungan', label: 'Pendaftaran poli', icon: CalendarPlus, roles: ['admin', 'dokter'] },
  { id: 'rekam-medis', label: 'Rekam medis', icon: FileText, roles: ['admin', 'dokter'] },
  { id: 'rawat-inap', label: 'Rawat inap', icon: BedDouble, roles: ['admin', 'dokter'] },
  { id: 'farmasi', label: 'Apotek', icon: Pill, roles: ['admin', 'apoteker', 'dokter'] },
  { id: 'kasir', label: 'Kasir', icon: CreditCard, roles: ['admin', 'kasir'] },
];

const ROLE_LABELS = { admin: 'Admin', dokter: 'Dokter', apoteker: 'Apoteker', kasir: 'Kasir' };

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('medcore_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeTab, setActiveTab] = useState('overview');
  const [menuOpen, setMenuOpen] = useState(false);

  if (!user) {
    return <LandingLogin onLoginSuccess={(u) => setUser(u)} />;
  }

  const allowedMenus = MENU_ITEMS.filter((m) => m.roles.includes(user.role));

  const handleLogout = () => {
    localStorage.clear();
    setActiveTab('overview');
    setUser(null);
  };

  const openTab = (id) => {
    setActiveTab(id);
    setMenuOpen(false);
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <aside className="sticky top-0 z-30 bg-root lg:h-screen flex flex-col px-4 sm:px-6 lg:px-4 lg:py-6">
        <div className="flex items-center justify-between h-16 lg:h-auto lg:px-3 lg:mb-9">
          <Logo />
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
            className="lg:hidden size-11 grid place-items-center rounded-full bg-surface-1"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        <div className={`${menuOpen ? 'flex' : 'hidden'} lg:flex flex-1 flex-col justify-between gap-8 pb-6 lg:pb-0 max-lg:absolute max-lg:inset-x-0 max-lg:top-16 max-lg:h-[calc(100dvh-4rem)] max-lg:overflow-y-auto max-lg:bg-root max-lg:px-4 max-lg:pt-3`}>
          <nav aria-label="Modul" className="space-y-1">
            {allowedMenus.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative w-full flex items-center gap-3 px-4 min-h-12 rounded-full text-[15px] font-semibold transition-colors ${
                    isActive ? 'text-ice' : 'text-muted hover:text-ice'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activePill"
                      className="absolute inset-0 rounded-full bg-surface-2"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Icon className={`size-[18px] relative ${isActive ? 'text-blue' : ''}`} />
                  <span className="relative">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 pl-4 pr-1">
            <div className="min-w-0 mr-auto">
              <p className="font-semibold text-[15px] truncate">{user.nama_lengkap}</p>
              <p className="text-sm text-muted">{ROLE_LABELS[user.role] || user.role}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Keluar"
              title="Keluar"
              className="size-11 shrink-0 grid place-items-center rounded-full text-muted hover:text-ice hover:bg-surface-2 transition"
            >
              <LogOut className="size-[18px]" />
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 px-4 sm:px-6 lg:pl-4 lg:pr-8 pt-4 lg:pt-8 pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            className="max-w-[1320px] mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
          >
            {activeTab === 'overview' && <DashboardOverview />}
            {activeTab === 'pasien' && <PasienPage />}
            {activeTab === 'kunjungan' && <KunjunganPage />}
            {activeTab === 'rekam-medis' && <RekamMedisPage />}
            {activeTab === 'rawat-inap' && <RawatInapPage />}
            {activeTab === 'farmasi' && <FarmasiPage />}
            {activeTab === 'kasir' && <KasirPage user={user} />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
