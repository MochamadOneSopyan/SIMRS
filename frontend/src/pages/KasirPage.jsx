import { useEffect, useState } from 'react';
import api from '../services/api';

export default function KasirPage({ user }) {
  const [pembayaran, setPembayaran] = useState([]);
  const [kunjungan, setKunjungan] = useState([]);
  const [form, setForm] = useState({ id_kunjungan: '', total_biaya: 150000, metode: 'Tunai' });

  const loadAll = () => {
    api.get('/pembayaran').then((r) => setPembayaran(r.data));
    api.get('/kunjungan/laporan').then((r) => setKunjungan(r.data));
  };
  useEffect(() => { loadAll(); }, []);

  const handleBayar = async (e) => {
    e.preventDefault();
    await api.post('/pembayaran', { ...form, id_user: user.id_user });
    setForm({ id_kunjungan: '', total_biaya: 150000, metode: 'Tunai' });
    loadAll();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">Kasir & Transaksi Pembayaran</h2>

      <form onSubmit={handleBayar} className="m3-card p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <select value={form.id_kunjungan} onChange={(e) => setForm({ ...form, id_kunjungan: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" required>
          <option value="">-- Pilih Kunjungan --</option>
          {kunjungan.map((k) => <option key={k.id_kunjungan} value={k.id_kunjungan}>#{k.id_kunjungan} - {k.nama_pasien}</option>)}
        </select>
        <input type="number" placeholder="Total Biaya (Rp)" value={form.total_biaya} onChange={(e) => setForm({ ...form, total_biaya: Number(e.target.value) })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm font-mono" required />
        <select value={form.metode} onChange={(e) => setForm({ ...form, metode: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm">
          <option value="Tunai">Tunai</option>
          <option value="Transfer">Transfer</option>
          <option value="Debit">Debit</option>
          <option value="BPJS">BPJS</option>
          <option value="Asuransi">Asuransi</option>
        </select>
        <button type="submit" className="py-2.5 rounded-full bg-[#FF6B00] hover:bg-orange-600 text-white font-semibold glow-orange cursor-pointer">
          Proses Pelunasan
        </button>
      </form>

      <div className="m3-card p-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase">
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Pasien</th>
              <th className="py-3 px-4">Total Biaya</th>
              <th className="py-3 px-4">Metode</th>
              <th className="py-3 px-4">Kasir</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {pembayaran.map((pb) => (
              <tr key={pb.id_pembayaran} className="border-b border-slate-800/50">
                <td className="py-3 px-4 font-mono">#{pb.id_pembayaran}</td>
                <td className="py-3 px-4">{pb.no_rm} — {pb.nama_pasien}</td>
                <td className="py-3 px-4 font-mono text-emerald-400">Rp {Number(pb.total_biaya).toLocaleString('id-ID')}</td>
                <td className="py-3 px-4">{pb.metode}</td>
                <td className="py-3 px-4 text-slate-400">{pb.kasir || '-'}</td>
                <td className="py-3 px-4">
                  <span className="px-2.5 py-1 rounded-full text-xs bg-emerald-500/15 text-emerald-400">{pb.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}