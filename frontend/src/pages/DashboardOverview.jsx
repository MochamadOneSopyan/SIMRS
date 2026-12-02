import { useEffect, useState } from 'react';
import { Users, Activity, AlertTriangle, Wallet, Search } from 'lucide-react';
import api from '../services/api';

export default function DashboardOverview() {
  const [stats, setStats] = useState({
    total_pasien: 0,
    total_kunjungan: 0,
    stok_kritis: 0,
    total_pendapatan: 0,
  });
  const [laporan, setLaporan] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/dashboard/stats').then((res) => setStats(res.data)).catch(() => {});
    api.get('/kunjungan/laporan').then((res) => setLaporan(res.data)).catch(() => {});
  }, []);

  const filtered = laporan.filter(
    (item) =>
      item.nama_pasien.toLowerCase().includes(search.toLowerCase()) ||
      item.no_rm.toLowerCase().includes(search.toLowerCase()) ||
      item.nama_poli.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold">Dashboard & Database View</h2>
        <p className="text-slate-400 text-sm mt-1">
          Ringkasan real-time dan laporan gabungan dari <code className="text-[#007BFF]">v_laporan_kunjungan</code>
        </p>
      </div>

      {/* Bento Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="m3-card p-6">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs uppercase tracking-wider">Total Pasien</span>
            <Users className="w-5 h-5 text-[#007BFF]" />
          </div>
          <p className="text-3xl font-extrabold font-mono">{stats.total_pasien}</p>
        </div>

        <div className="m3-card p-6">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs uppercase tracking-wider">Total Kunjungan</span>
            <Activity className="w-5 h-5 text-[#007BFF]" />
          </div>
          <p className="text-3xl font-extrabold font-mono">{stats.total_kunjungan}</p>
        </div>

        <div className="m3-card p-6">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs uppercase tracking-wider">Obat Stok Kritis</span>
            <AlertTriangle className="w-5 h-5 text-[#FF6B00]" />
          </div>
          <p className="text-3xl font-extrabold font-mono text-[#FF6B00]">{stats.stok_kritis}</p>
        </div>

        <div className="m3-card p-6">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs uppercase tracking-wider">Pendapatan Lunas</span>
            <Wallet className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-2xl font-extrabold font-mono text-emerald-400">
            Rp {Number(stats.total_pendapatan).toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      {/* Tabel v_laporan_kunjungan */}
      <div className="m3-card p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold">Laporan Kunjungan Terpadu (VIEW)</h3>
            <p className="text-xs text-slate-400">JOIN 5 Tabel: kunjungan, pasien, dokter, poliklinik, rekam_medis</p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Cari No. RM / Pasien / Poli..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-full bg-[#090B10] border border-slate-800 text-sm focus:border-[#007BFF] focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase">
                <th className="py-3 px-4">No. RM</th>
                <th className="py-3 px-4">Pasien</th>
                <th className="py-3 px-4">Poliklinik</th>
                <th className="py-3 px-4">Dokter</th>
                <th className="py-3 px-4">Jenis</th>
                <th className="py-3 px-4">Diagnosa</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id_kunjungan} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                  <td className="py-3 px-4 font-mono text-[#007BFF]">{row.no_rm}</td>
                  <td className="py-3 px-4 font-medium">{row.nama_pasien}</td>
                  <td className="py-3 px-4">{row.nama_poli}</td>
                  <td className="py-3 px-4 text-slate-300">{row.nama_dokter}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs ${
                      row.jenis_kunjungan === 'IGD'
                        ? 'bg-[#FF6B00]/15 text-[#FF6B00]'
                        : 'bg-[#007BFF]/15 text-[#007BFF]'
                    }`}>
                      {row.jenis_kunjungan}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-300">{row.diagnosa || '-'}</td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-1 rounded-full text-xs bg-emerald-500/15 text-emerald-400">
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}