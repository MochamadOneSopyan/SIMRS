import { useEffect, useState } from 'react';
import api from '../services/api';

export default function RawatInapPage() {
  const [ruangan, setRuangan] = useState([]);
  const [rawatInap, setRawatInap] = useState([]);
  const [kunjungan, setKunjungan] = useState([]);
  const [form, setForm] = useState({ id_kunjungan: '', id_ruangan: '', tgl_masuk: new Date().toISOString().slice(0, 10) });

  const loadAll = () => {
    api.get('/rawat-inap/ruangan').then((r) => setRuangan(r.data));
    api.get('/rawat-inap').then((r) => setRawatInap(r.data));
    api.get('/kunjungan/laporan').then((r) => setKunjungan(r.data));
  };
  useEffect(() => { loadAll(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/rawat-inap', form);
    loadAll();
  };

  const handleCheckout = async (id) => {
    const tgl_keluar = new Date().toISOString().slice(0, 10);
    await api.patch(`/rawat-inap/${id}/checkout`, { tgl_keluar });
    loadAll();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">Manajemen Kamar & Rawat Inap</h2>

      {/* Kartu Ketersediaan Ruangan */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {ruangan.map((rm) => (
          <div key={rm.id_ruangan} className="m3-card p-4 space-y-1">
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#007BFF]/15 text-[#007BFF]">Kelas {rm.kelas}</span>
            <h4 className="font-bold text-base pt-1">{rm.nama_ruangan}</h4>
            <p className="text-xs text-slate-400 font-mono">Sisa Bed: {rm.sisa_bed} / {rm.kapasitas}</p>
            <p className="text-xs text-[#FF6B00] font-mono">Rp {Number(rm.tarif_per_hari).toLocaleString('id-ID')}/hari</p>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="m3-card p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <select value={form.id_kunjungan} onChange={(e) => setForm({ ...form, id_kunjungan: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" required>
          <option value="">-- Pilih Kunjungan --</option>
          {kunjungan.map((k) => <option key={k.id_kunjungan} value={k.id_kunjungan}>#{k.id_kunjungan} - {k.nama_pasien}</option>)}
        </select>
        <select value={form.id_ruangan} onChange={(e) => setForm({ ...form, id_ruangan: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" required>
          <option value="">-- Pilih Ruangan --</option>
          {ruangan.map((r) => <option key={r.id_ruangan} value={r.id_ruangan}>{r.nama_ruangan} (Kelas {r.kelas})</option>)}
        </select>
        <input type="date" value={form.tgl_masuk} onChange={(e) => setForm({ ...form, tgl_masuk: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" required />
        <button type="submit" className="py-2.5 rounded-full bg-[#007BFF] text-white font-semibold glow-blue cursor-pointer">
          Check-In Kamar
        </button>
      </form>

      <div className="m3-card p-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase">
              <th className="py-3 px-4">Pasien</th>
              <th className="py-3 px-4">Ruangan</th>
              <th className="py-3 px-4">Tgl Masuk</th>
              <th className="py-3 px-4">Tgl Keluar</th>
              <th className="py-3 px-4">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rawatInap.map((ri) => (
              <tr key={ri.id_rawat_inap} className="border-b border-slate-800/50">
                <td className="py-3 px-4">{ri.no_rm} — {ri.nama_pasien}</td>
                <td className="py-3 px-4">{ri.nama_ruangan} (Kelas {ri.kelas})</td>
                <td className="py-3 px-4 font-mono text-xs">{ri.tgl_masuk?.slice(0, 10)}</td>
                <td className="py-3 px-4 font-mono text-xs">{ri.tgl_keluar ? ri.tgl_keluar.slice(0, 10) : 'Masih Dirawat'}</td>
                <td className="py-3 px-4">
                  {!ri.tgl_keluar && (
                    <button onClick={() => handleCheckout(ri.id_rawat_inap)} className="px-3 py-1 rounded-full bg-[#FF6B00]/15 text-[#FF6B00] text-xs cursor-pointer">
                      Checkout
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}