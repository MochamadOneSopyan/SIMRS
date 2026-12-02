import { useEffect, useState } from 'react';
import { UserPlus, Trash2 } from 'lucide-react';
import api from '../services/api';

export default function PasienPage() {
  const [pasien, setPasien] = useState([]);
  const [notif, setNotif] = useState(null);
  const [form, setForm] = useState({
    no_rm: '', nik: '', nama_pasien: '', tgl_lahir: '',
    jenis_kelamin: 'L', gol_darah: 'O', alamat: '', no_hp: ''
  });

  const loadData = () => api.get('/pasien').then((res) => setPasien(res.data));
  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/pasien', form);
      setNotif({ type: 'ok', text: res.data.message });
      setForm({ no_rm: '', nik: '', nama_pasien: '', tgl_lahir: '', jenis_kelamin: 'L', gol_darah: 'O', alamat: '', no_hp: '' });
      loadData();
    } catch (err) {
      setNotif({ type: 'err', text: err.response?.data?.message || 'Gagal menyimpan' });
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await api.delete(`/pasien/${id}`);
      setNotif({ type: 'ok', text: res.data.message });
      loadData();
    } catch (err) {
      setNotif({ type: 'err', text: err.response?.data?.message || 'Gagal menghapus' });
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">Manajemen Data Pasien</h2>

      {notif && (
        <div className={`p-4 rounded-2xl text-sm ${notif.type === 'err' ? 'bg-[#FF6B00]/15 text-[#FF6B00] border border-[#FF6B00]/30' : 'bg-emerald-500/15 text-emerald-400'}`}>
          {notif.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="m3-card p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <input placeholder="No. RM (cth: RM-3001)" value={form.no_rm} onChange={(e) => setForm({ ...form, no_rm: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" required />
        <input placeholder="NIK (16 Digit)" maxLength={16} value={form.nik} onChange={(e) => setForm({ ...form, nik: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" required />
        <input placeholder="Nama Lengkap" value={form.nama_pasien} onChange={(e) => setForm({ ...form, nama_pasien: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" required />
        <input type="date" value={form.tgl_lahir} onChange={(e) => setForm({ ...form, tgl_lahir: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" required />
        <select value={form.jenis_kelamin} onChange={(e) => setForm({ ...form, jenis_kelamin: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm">
          <option value="L">Laki-laki</option>
          <option value="P">Perempuan</option>
        </select>
        <select value={form.gol_darah} onChange={(e) => setForm({ ...form, gol_darah: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm">
          <option value="A">Gol. A</option><option value="B">Gol. B</option>
          <option value="AB">Gol. AB</option><option value="O">Gol. O</option><option value="-">-</option>
        </select>
        <input placeholder="No. HP" value={form.no_hp} onChange={(e) => setForm({ ...form, no_hp: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" />
        <input placeholder="Alamat" value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" />
        <button type="submit" className="md:col-span-4 py-3 rounded-full bg-[#007BFF] hover:bg-blue-600 text-white font-semibold flex items-center justify-center gap-2 glow-blue cursor-pointer">
          <UserPlus className="w-4 h-4" /> Daftarkan Pasien Baru
        </button>
      </form>

      <div className="m3-card p-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase">
              <th className="py-3 px-4">No. RM</th>
              <th className="py-3 px-4">NIK</th>
              <th className="py-3 px-4">Nama Pasien</th>
              <th className="py-3 px-4">JK / Gol</th>
              <th className="py-3 px-4">No. HP</th>
              <th className="py-3 px-4">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {pasien.map((p) => (
              <tr key={p.id_pasien} className="border-b border-slate-800/50">
                <td className="py-3 px-4 font-mono text-[#007BFF]">{p.no_rm}</td>
                <td className="py-3 px-4 font-mono text-xs">{p.nik}</td>
                <td className="py-3 px-4 font-medium">{p.nama_pasien}</td>
                <td className="py-3 px-4">{p.jenis_kelamin} / {p.gol_darah}</td>
                <td className="py-3 px-4">{p.no_hp}</td>
                <td className="py-3 px-4">
                  <button onClick={() => handleDelete(p.id_pasien)} className="text-[#FF6B00] hover:underline flex items-center gap-1 text-xs cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" /> Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}