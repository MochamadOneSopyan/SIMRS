import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, CalendarPlus, FileText,
  BedDouble, Pill, CreditCard, LogOut
} from 'lucide-react';
import LandingLogin from './pages/LandingLogin';
import DashboardOverview from './pages/DashboardOverview';
import PasienPage from './pages/PasienPage';
import KunjunganPage from './pages/KunjunganPage';
import RekamMedisPage from './pages/RekamMedisPage';
import RawatInapPage from './pages/RawatInapPage';
import FarmasiPage from './pages/FarmasiPage';
import KasirPage from './pages/KasirPage';

const MENU_ITEMS = [
  { id: 'overview', label: 'Dashboard & View', icon: LayoutDashboard, roles: ['admin', 'dokter', 'apoteker', 'kasir'] },
  { id: 'pasien', label: 'Data Pasien', icon: Users, roles: ['admin', 'kasir'] },
  { id: 'kunjungan', label: 'Pendaftaran Poli', icon: CalendarPlus, roles: ['admin', 'dokter'] },
  { id: 'rekam-medis', label: 'Rekam Medis', icon: FileText, roles: ['admin', 'dokter'] },
  { id: 'rawat-inap', label: 'Rawat Inap', icon: BedDouble, roles: ['admin', 'dokter'] },
  { id: 'farmasi', label: 'Apotek (Trigger)', icon: Pill, roles: ['admin', 'apoteker', 'dokter'] },
  { id: 'kasir', label: 'Kasir Pembayaran', icon: CreditCard, roles: ['admin', 'kasir'] },
];

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('medcore_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeTab, setActiveTab] = useState('overview');

  if (!user) {
    return <LandingLogin onLoginSuccess={(u) => setUser(u)} />;
  }

  const allowedMenus = MENU_ITEMS.filter((m) => m.roles.includes(user.role));

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <div className="min-h-screen bg-[#090B10] text-slate-100 flex">
      {/* Material You Navigation Sidebar */}
      <aside className="w-72 bg-[#0E121B] border-r border-slate-800/70 p-5 flex flex-col justify-between">
        <div>
          <div className="px-3 py-4 mb-6">
            <h1 className="text-xl font-extrabold tracking-tight">
              MEDCORE <span className="text-[#FF6B00]">DB2</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {user.nama_lengkap} • <span className="uppercase text-[#007BFF] font-mono">{user.role}</span>
            </p>
          </div>

          <nav className="space-y-1.5">
            {allowedMenus.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-medium transition cursor-pointer ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activePill"
                      className="absolute inset-0 rounded-full bg-[#007BFF] glow-blue"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <Icon className="w-4 h-4 relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-full text-sm text-[#FF6B00] hover:bg-[#FF6B00]/10 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Keluar Sistem
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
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