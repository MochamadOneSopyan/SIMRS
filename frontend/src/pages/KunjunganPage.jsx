import { useEffect, useState } from 'react';
import api from '../services/api';

export default function KunjunganPage() {
  const [pasien, setPasien] = useState([]);
  const [dokter, setDokter] = useState([]);
  const [kunjungan, setKunjungan] = useState([]);
  const [form, setForm] = useState({ id_pasien: '', id_dokter: '', id_poli: '', jenis_kunjungan: 'Rawat Jalan', keluhan: '' });

  const loadAll = () => {
    api.get('/pasien').then((r) => setPasien(r.data));
    api.get('/dokter').then((r) => setDokter(r.data));
    api.get('/kunjungan/laporan').then((r) => setKunjungan(r.data));
  };
  useEffect(() => { loadAll(); }, []);

  const handleDokterChange = (id_dokter) => {
    const selected = dokter.find((d) => String(d.id_dokter) === String(id_dokter));
    setForm({ ...form, id_dokter, id_poli: selected ? selected.id_poli : '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/kunjungan', form);
    setForm({ id_pasien: '', id_dokter: '', id_poli: '', jenis_kunjungan: 'Rawat Jalan', keluhan: '' });
    loadAll();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">Pendaftaran Kunjungan Poliklinik</h2>

      <form onSubmit={handleSubmit} className="m3-card p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <select value={form.id_pasien} onChange={(e) => setForm({ ...form, id_pasien: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" required>
          <option value="">-- Pilih Pasien --</option>
          {pasien.map((p) => <option key={p.id_pasien} value={p.id_pasien}>{p.no_rm} - {p.nama_pasien}</option>)}
        </select>

        <select value={form.id_dokter} onChange={(e) => handleDokterChange(e.target.value)} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" required>
          <option value="">-- Pilih Dokter & Poli --</option>
          {dokter.map((d) => <option key={d.id_dokter} value={d.id_dokter}>{d.nama_dokter} ({d.nama_poli})</option>)}
        </select>

        <select value={form.jenis_kunjungan} onChange={(e) => setForm({ ...form, jenis_kunjungan: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm">
          <option value="Rawat Jalan">Rawat Jalan</option>
          <option value="Rawat Inap">Rawat Inap</option>
          <option value="IGD">IGD</option>
        </select>

        <input placeholder="Keluhan Utama" value={form.keluhan} onChange={(e) => setForm({ ...form, keluhan: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" required />

        <button type="submit" className="md:col-span-4 py-3 rounded-full bg-[#007BFF] hover:bg-blue-600 text-white font-semibold glow-blue cursor-pointer">
          Buat Tiket Kunjungan
        </button>
      </form>

      <div className="m3-card p-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase">
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Pasien</th>
              <th className="py-3 px-4">Poli / Dokter</th>
              <th className="py-3 px-4">Jenis</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {kunjungan.map((k) => (
              <tr key={k.id_kunjungan} className="border-b border-slate-800/50">
                <td className="py-3 px-4 font-mono">#{k.id_kunjungan}</td>
                <td className="py-3 px-4">{k.no_rm} — {k.nama_pasien}</td>
                <td className="py-3 px-4">{k.nama_poli} ({k.nama_dokter})</td>
                <td className="py-3 px-4">{k.jenis_kunjungan}</td>
                <td className="py-3 px-4 text-[#007BFF]">{k.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}