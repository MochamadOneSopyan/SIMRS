import { useEffect, useState } from 'react';
import api from '../services/api';

export default function RekamMedisPage() {
  const [rekam, setRekam] = useState([]);
  const [kunjungan, setKunjungan] = useState([]);
  const [notif, setNotif] = useState('');
  const [form, setForm] = useState({ id_kunjungan: '', diagnosa: '', tindakan: '', catatan: '' });

  const loadData = () => {
    api.get('/rekam-medis').then((r) => setRekam(r.data));
    api.get('/kunjungan/laporan').then((r) => setKunjungan(r.data));
  };
  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotif('');
    try {
      await api.post('/rekam-medis', form);
      setForm({ id_kunjungan: '', diagnosa: '', tindakan: '', catatan: '' });
      loadData();
    } catch (err) {
      setNotif(err.response?.data?.message || 'Gagal menyimpan rekam medis');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">Rekam Medis Pasien (1-to-1)</h2>
      {notif && <div className="p-3 rounded-2xl bg-[#FF6B00]/15 text-[#FF6B00] text-sm">{notif}</div>}

      <form onSubmit={handleSubmit} className="m3-card p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <select value={form.id_kunjungan} onChange={(e) => setForm({ ...form, id_kunjungan: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" required>
          <option value="">-- Pilih Kunjungan --</option>
          {kunjungan.map((k) => <option key={k.id_kunjungan} value={k.id_kunjungan}>#{k.id_kunjungan} - {k.nama_pasien}</option>)}
        </select>
        <input placeholder="Diagnosa Dokter" value={form.diagnosa} onChange={(e) => setForm({ ...form, diagnosa: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" required />
        <input placeholder="Tindakan Medis" value={form.tindakan} onChange={(e) => setForm({ ...form, tindakan: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" />
        <input placeholder="Catatan Tambahan" value={form.catatan} onChange={(e) => setForm({ ...form, catatan: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" />
        <button type="submit" className="md:col-span-4 py-3 rounded-full bg-[#007BFF] hover:bg-blue-600 text-white font-semibold glow-blue cursor-pointer">
          Simpan Rekam Medis & Selesaikan Kunjungan
        </button>
      </form>

      <div className="m3-card p-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase">
              <th className="py-3 px-4">No. RM</th>
              <th className="py-3 px-4">Pasien</th>
              <th className="py-3 px-4">Dokter</th>
              <th className="py-3 px-4">Diagnosa</th>
              <th className="py-3 px-4">Tindakan</th>
            </tr>
          </thead>
          <tbody>
            {rekam.map((r) => (
              <tr key={r.id_rekam} className="border-b border-slate-800/50">
                <td className="py-3 px-4 font-mono text-[#007BFF]">{r.no_rm}</td>
                <td className="py-3 px-4 font-medium">{r.nama_pasien}</td>
                <td className="py-3 px-4">{r.nama_dokter}</td>
                <td className="py-3 px-4 text-emerald-400">{r.diagnosa}</td>
                <td className="py-3 px-4">{r.tindakan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}