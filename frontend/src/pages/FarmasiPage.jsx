import { useEffect, useState } from 'react';
import { Pill, Trash2 } from 'lucide-react';
import api from '../services/api';

export default function FarmasiPage() {
  const [obat, setObat] = useState([]);
  const [resep, setResep] = useState([]);
  const [selectedResep, setSelectedResep] = useState(1);
  const [detailResep, setDetailResep] = useState([]);
  const [notif, setNotif] = useState(null);
  const [form, setForm] = useState({ id_obat: 1, jumlah: 1, aturan_pakai: '3 x 1 sesudah makan' });

  const loadAll = () => {
    api.get('/farmasi/obat').then((r) => setObat(r.data));
    api.get('/farmasi/resep').then((r) => setResep(r.data));
    if (selectedResep) {
      api.get(`/farmasi/resep/${selectedResep}/detail`).then((r) => setDetailResep(r.data));
    }
  };

  useEffect(() => { loadAll(); }, [selectedResep]);

  const handleTambahObat = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/farmasi/resep/detail', { id_resep: selectedResep, ...form });
      setNotif({ type: 'ok', text: res.data.message });
      loadAll();
    } catch (err) {
      // Menangkap SIGNAL SQLSTATE '45000' ('Stok obat tidak mencukupi!')
      setNotif({ type: 'err', text: err.response?.data?.message || 'Error Trigger MySQL' });
    }
  };

  const handleHapusDetail = async (id_detail) => {
    const res = await api.delete(`/farmasi/resep/detail/${id_detail}`);
    setNotif({ type: 'ok', text: res.data.message });
    loadAll();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Apotek & Uji Trigger Stok Obat</h2>
        <p className="text-slate-400 text-sm">
          Terhubung dengan <code className="text-[#FF6B00]">trg_kurangi_stok</code> & <code className="text-[#007BFF]">trg_kembalikan_stok</code>
        </p>
      </div>

      {notif && (
        <div className={`p-4 rounded-2xl text-sm font-medium ${notif.type === 'err' ? 'bg-[#FF6B00]/15 text-[#FF6B00] border border-[#FF6B00]/40' : 'bg-emerald-500/15 text-emerald-400'}`}>
          {notif.text}
        </div>
      )}

      {/* Monitor Stok Obat Real-Time */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {obat.map((o) => (
          <div key={o.id_obat} className="m3-card p-5 space-y-2">
            <div className="flex justify-between items-center">
              <Pill className="w-5 h-5 text-[#007BFF]" />
              <span className="font-mono text-xs text-slate-400">Rp {Number(o.harga).toLocaleString('id-ID')}</span>
            </div>
            <h4 className="font-bold">{o.nama_obat}</h4>
            <p className={`text-2xl font-extrabold font-mono ${o.stok < 20 ? 'text-[#FF6B00]' : 'text-emerald-400'}`}>
              {o.stok} <span className="text-xs font-normal text-slate-400">{o.satuan}</span>
            </p>
          </div>
        ))}
      </div>

      {/* Form Input Detail Resep */}
      <form onSubmit={handleTambahObat} className="m3-card p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <select value={selectedResep} onChange={(e) => setSelectedResep(Number(e.target.value))} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm">
          {resep.map((r) => <option key={r.id_resep} value={r.id_resep}>Resep #{r.id_resep} ({r.nama_pasien})</option>)}
        </select>
        <select value={form.id_obat} onChange={(e) => setForm({ ...form, id_obat: Number(e.target.value) })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm">
          {obat.map((o) => <option key={o.id_obat} value={o.id_obat}>{o.nama_obat} (Sisa: {o.stok})</option>)}
        </select>
        <input type="number" min="1" value={form.jumlah} onChange={(e) => setForm({ ...form, jumlah: Number(e.target.value) })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" required />
        <input placeholder="Aturan Pakai" value={form.aturan_pakai} onChange={(e) => setForm({ ...form, aturan_pakai: e.target.value })} className="px-4 py-2.5 rounded-2xl bg-[#090B10] border border-slate-800 text-sm" required />
        <button type="submit" className="md:col-span-4 py-3 rounded-full bg-[#007BFF] hover:bg-blue-600 text-white font-semibold glow-blue cursor-pointer">
          Tambahkan ke Resep (Picu Trigger Kurangi Stok)
        </button>
      </form>

      {/* Detail Item Resep */}
      <div className="m3-card p-6 overflow-x-auto">
        <h3 className="font-bold mb-4">Rincian Obat pada Resep #{selectedResep}</h3>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase">
              <th className="py-3 px-4">Nama Obat</th>
              <th className="py-3 px-4">Jumlah</th>
              <th className="py-3 px-4">Aturan Pakai</th>
              <th className="py-3 px-4">Aksi (Trigger Kembalikan Stok)</th>
            </tr>
          </thead>
          <tbody>
            {detailResep.map((d) => (
              <tr key={d.id_detail} className="border-b border-slate-800/50">
                <td className="py-3 px-4 font-medium">{d.nama_obat}</td>
                <td className="py-3 px-4 font-mono">{d.jumlah} {d.satuan}</td>
                <td className="py-3 px-4">{d.aturan_pakai}</td>
                <td className="py-3 px-4">
                  <button onClick={() => handleHapusDetail(d.id_detail)} className="text-[#FF6B00] hover:underline flex items-center gap-1 text-xs cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" /> Batalkan Item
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