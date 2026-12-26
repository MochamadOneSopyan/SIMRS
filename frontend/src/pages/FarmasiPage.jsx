import { useState } from 'react';
import api from '../services/api';
import { useResource } from '../lib/useResource';
import { useToast } from '../lib/toast';
import { errorText, rupiah } from '../lib/format';
import { Alert, AnimatedNumber, Button, ConfirmButton, DbName, Field, LoadError, PageHeader } from '../components/ui';

const LOW_STOCK = 20;

function StockRow({ item, scale, selected, onSelect }) {
  const low = item.stok < LOW_STOCK;
  const [seen, setSeen] = useState({ stok: item.stok, changes: 0 });
  if (seen.stok !== item.stok) setSeen({ stok: item.stok, changes: seen.changes + 1 });

  return (
    <li>
      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className={`relative w-full grid grid-cols-[1fr_auto] items-end gap-x-4 gap-y-2.5 px-4 py-3.5 rounded-2xl text-left transition-colors ${selected ? 'bg-surface-3' : 'hover:bg-surface-2'}`}
      >
        {seen.changes > 0 && <span key={seen.changes} className="stock-flash absolute inset-0 rounded-2xl pointer-events-none" />}
        <span>
          <span className="block font-semibold">{item.nama_obat}</span>
          <span className="block text-sm text-muted">{rupiah(item.harga)} per {item.satuan}</span>
        </span>
        <span className="text-right">
          <span className={`text-2xl font-extrabold tabular-nums ${low ? 'text-orange' : ''}`}><AnimatedNumber value={item.stok} /></span>
          <span className="text-sm text-muted"> {item.satuan}</span>
          {low && <span className="block text-sm font-semibold text-orange-soft">Stok kritis</span>}
        </span>
        <span className="col-span-2 h-1.5 rounded-full bg-root overflow-hidden">
          <span className={`block h-full rounded-full transition-[width] duration-700 ${low ? 'bg-orange' : 'bg-blue'}`} style={{ width: `${(item.stok / scale) * 100}%` }} />
        </span>
      </button>
    </li>
  );
}

export default function FarmasiPage() {
  const [chosenResep, setChosenResep] = useState(null);
  const obat = useResource('/farmasi/obat');
  const resep = useResource('/farmasi/resep');
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ id_obat: '', jumlah: '', aturan_pakai: '' });

  const selectedResep = chosenResep ?? resep.data.at(-1)?.id_resep ?? 1;
  const detail = useResource(`/farmasi/resep/${selectedResep}/detail`);
  const activeResep = resep.data.find((r) => r.id_resep === selectedResep);
  const scale = Math.max(200, ...obat.data.map((o) => o.stok));
  const total = detail.data.reduce((sum, d) => sum + d.jumlah * Number(d.harga), 0);

  const update = (patch) => {
    setError('');
    setForm({ ...form, ...patch });
  };

  const reload = () => Promise.all([obat.reload(), detail.reload()]);

  const handleTambahObat = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.post('/farmasi/resep/detail', { ...form, id_resep: selectedResep });
      toast(res.data.message);
      await reload();
    } catch (err) {
      // SIGNAL SQLSTATE '45000' dari trg_kurangi_stok: 'Stok obat tidak mencukupi!'
      setError(errorText(err, 'Obat belum masuk ke resep. Coba lagi.'));
    } finally {
      setBusy(false);
    }
  };

  const handleHapusDetail = async (id_detail) => {
    try {
      const res = await api.delete(`/farmasi/resep/detail/${id_detail}`);
      toast(res.data.message);
      await reload();
    } catch (err) {
      toast(errorText(err, 'Item belum dibatalkan. Coba lagi.'), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Apotek"
        source={<>Stok berkurang lewat trigger <DbName>trg_kurangi_stok</DbName> dan kembali lewat <DbName>trg_kembalikan_stok</DbName>.</>}
      />

      <div className="grid xl:grid-cols-[400px_minmax(0,1fr)] gap-5 items-start">
        <section className="panel p-3 max-xl:order-2">
          <h2 className="px-4 pt-3 pb-3 text-xl font-bold">Rak obat</h2>
          {obat.error && <LoadError onRetry={obat.reload} />}
          <ul className="space-y-1">
            {obat.data.map((o) => (
              <StockRow key={o.id_obat} item={o} scale={scale} selected={o.id_obat === form.id_obat} onSelect={() => update({ id_obat: o.id_obat })} />
            ))}
          </ul>
        </section>

        <section className="on-raised rounded-3xl bg-surface-2 p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-5 mb-6">
            <div>
              <h2 className="text-xl font-bold">Resep <span className="data">#{selectedResep}</span></h2>
              {activeResep && <p className="mt-0.5 text-[15px] text-muted">{activeResep.nama_pasien}, dari {activeResep.nama_dokter}</p>}
            </div>
            <Field label="Ganti resep" className="w-full sm:w-64">
              <select className="field" value={selectedResep} onChange={(e) => { setError(''); setChosenResep(Number(e.target.value)); }}>
                {resep.data.map((r) => <option key={r.id_resep} value={r.id_resep}>#{r.id_resep} {r.nama_pasien}</option>)}
              </select>
            </Field>
          </div>

          {detail.error && <LoadError onRetry={detail.reload} />}
          {!detail.loading && !detail.error && detail.data.length === 0 && (
            <p className="py-8 text-center text-[15px] text-muted">Resep ini masih kosong. Tambahkan obat di bawah.</p>
          )}
          <ul>
            {detail.data.map((d) => (
              <li key={d.id_detail} className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_7rem_auto] items-center gap-x-5 gap-y-1 py-4 border-t border-surface-3">
                <div>
                  <p className="font-semibold">{d.nama_obat}</p>
                  <p className="text-[15px] text-muted">{d.aturan_pakai}</p>
                </div>
                <span className="text-right text-[15px]">{d.jumlah} {d.satuan}</span>
                <span className="data sm:text-right text-[15px]">{rupiah(d.jumlah * Number(d.harga))}</span>
                <ConfirmButton label="Batalkan" confirmLabel="Ya, batalkan" onConfirm={() => handleHapusDetail(d.id_detail)} />
              </li>
            ))}
          </ul>
          {detail.data.length > 0 && (
            <p className="flex justify-between py-4 border-t border-surface-3 font-bold">Perkiraan harga obat <span className="data">{rupiah(total)}</span></p>
          )}

          <form onSubmit={handleTambahObat} className="mt-4 pt-6 border-t border-surface-3 space-y-5">
            <h3 className="text-lg font-bold">Tambah obat</h3>
            <div className="grid sm:grid-cols-[1.4fr_110px_1.4fr] gap-5">
              <Field label="Obat">
                <select className="field" value={form.id_obat} onChange={(e) => update({ id_obat: Number(e.target.value) || '' })} required>
                  <option value="">Pilih obat</option>
                  {obat.data.map((o) => <option key={o.id_obat} value={o.id_obat}>{o.nama_obat} (sisa {o.stok})</option>)}
                </select>
              </Field>
              <Field label="Jumlah">
                <input type="number" min="1" className="field data" placeholder="Mis. 10" value={form.jumlah || ''} onChange={(e) => update({ jumlah: Number(e.target.value) })} required />
              </Field>
              <Field label="Aturan pakai">
                <input className="field" placeholder="Contoh: 3 x 1 sesudah makan" value={form.aturan_pakai} onChange={(e) => update({ aturan_pakai: e.target.value })} required />
              </Field>
            </div>
            {error && <Alert>{error}</Alert>}
            <Button type="submit" busy={busy}>Tambahkan ke resep</Button>
          </form>
        </section>
      </div>
    </div>
  );
}
