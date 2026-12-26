import { useRef, useState } from 'react';
import { PenLine, Search } from 'lucide-react';
import api from '../services/api';
import { useResource } from '../lib/useResource';
import { useToast } from '../lib/toast';
import { errorText, longDate, shortDate } from '../lib/format';
import { Alert, Button, Drawer, Field, LoadError, PageHeader } from '../components/ui';

const EMPTY_FORM = { id_kunjungan: '', diagnosa: '', tindakan: '', catatan: '' };

function Entry({ label, children }) {
  return (
    <div className="py-5 border-t border-surface-3">
      <dt className="text-[15px] text-muted">{label}</dt>
      <dd className="mt-1 text-lg leading-relaxed max-w-[60ch]">{children || 'Tidak diisi'}</dd>
    </div>
  );
}

export default function RekamMedisPage() {
  const rekam = useResource('/rekam-medis');
  const kunjungan = useResource('/kunjungan/laporan');
  const toast = useToast();
  const [selectedId, setSelectedId] = useState(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);

  const articleRef = useRef(null);

  // Di layar kecil detail berada di atas daftar, jadi bawa pengguna ke sana
  const handleSelect = (id) => {
    setSelectedId(id);
    if (window.matchMedia('(max-width: 1023px)').matches) {
      articleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const needle = query.trim().toLowerCase();
  const rows = rekam.data.filter((r) => `${r.nama_pasien} ${r.no_rm} ${r.diagnosa}`.toLowerCase().includes(needle));
  const selected = rows.find((r) => r.id_rekam === selectedId) || rows[0];

  // Satu kunjungan hanya boleh punya satu rekam medis
  const recorded = new Set(rekam.data.map((r) => r.id_kunjungan));
  const waiting = kunjungan.data.filter((k) => !recorded.has(k.id_kunjungan));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.post('/rekam-medis', form);
      toast(res.data.message);
      setForm(EMPTY_FORM);
      setSelectedId(null);
      setQuery('');
      setOpen(false);
      rekam.reload();
      kunjungan.reload();
    } catch (err) {
      setError(errorText(err, 'Rekam medis belum tersimpan. Coba lagi.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="Rekam medis">
        <Button onClick={() => setOpen(true)}><PenLine className="size-[18px]" /> Tulis rekam medis</Button>
      </PageHeader>

      {rekam.error ? (
        <div className="panel"><LoadError onRetry={rekam.reload} /></div>
      ) : (
        <div className="grid lg:grid-cols-[340px_minmax(0,1fr)] gap-5 items-start">
          <section className="panel p-3 lg:order-none order-2">
            <div className="relative p-2">
              <Search className="size-4 text-muted absolute left-6 top-[23px] pointer-events-none" />
              <input type="search" aria-label="Cari pasien atau diagnosa" placeholder="Cari pasien atau diagnosa" value={query} onChange={(e) => setQuery(e.target.value)} className="field pl-11! rounded-full!" />
            </div>
            <ul className="lg:max-h-[calc(100vh-15rem)] overflow-y-auto">
              {rows.map((r) => {
                const isActive = selected?.id_rekam === r.id_rekam;
                return (
                  <li key={r.id_rekam}>
                    <button
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelect(r.id_rekam)}
                      className={`w-full px-4 py-3 rounded-2xl text-left transition ${isActive ? 'bg-surface-3' : 'hover:bg-surface-2'}`}
                    >
                      <span className="flex justify-between gap-3">
                        <span className="font-semibold">{r.nama_pasien}</span>
                        <span className="text-sm text-muted whitespace-nowrap">{shortDate(r.tgl_kunjungan)}</span>
                      </span>
                      <span className="block text-[15px] text-muted truncate">{r.diagnosa}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {!rekam.loading && rows.length === 0 && (
              <p className="px-4 py-8 text-center text-[15px] text-muted">
                {needle ? 'Tidak ada rekam medis yang cocok.' : 'Belum ada rekam medis.'}
              </p>
            )}
          </section>

          {selected && (
            <article ref={articleRef} className="scroll-mt-20 panel p-6 sm:p-9 lg:sticky lg:top-8" aria-live="polite">
              <p className="text-[15px] text-muted">
                {selected.nama_pasien}, <span className="data">{selected.no_rm}</span>
              </p>
              <h2 className="mt-2 mb-8 text-3xl sm:text-[2.75rem] leading-[1.1] font-extrabold">{selected.diagnosa}</h2>
              <dl>
                <Entry label="Tindakan">{selected.tindakan}</Entry>
                <Entry label="Catatan dokter">{selected.catatan}</Entry>
                <Entry label="Diperiksa oleh">{selected.nama_dokter}, {longDate(selected.tgl_kunjungan)}</Entry>
              </dl>
            </article>
          )}
        </div>
      )}

      <Drawer open={open} onClose={() => setOpen(false)} title="Tulis rekam medis">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Field label="Kunjungan" hint={waiting.length === 0 ? 'Semua kunjungan sudah punya rekam medis. Daftarkan kunjungan baru lebih dulu.' : 'Hanya kunjungan yang belum punya rekam medis.'}>
            <select className="field" value={form.id_kunjungan} onChange={(e) => setForm({ ...form, id_kunjungan: e.target.value })} required>
              <option value="">Pilih kunjungan</option>
              {waiting.map((k) => <option key={k.id_kunjungan} value={k.id_kunjungan}>{k.nama_pasien}, {k.nama_poli} ({shortDate(k.tgl_kunjungan)})</option>)}
            </select>
          </Field>
          <Field label="Diagnosa">
            <input className="field" placeholder="Contoh: ISPA ringan" value={form.diagnosa} onChange={(e) => setForm({ ...form, diagnosa: e.target.value })} required />
          </Field>
          <Field label="Tindakan (opsional)">
            <textarea rows={2} className="field" placeholder="Contoh: pemeriksaan fisik dan EKG" value={form.tindakan} onChange={(e) => setForm({ ...form, tindakan: e.target.value })} />
          </Field>
          <Field label="Catatan (opsional)">
            <textarea rows={3} className="field" placeholder="Contoh: kontrol ulang jika belum membaik dalam 3 hari" value={form.catatan} onChange={(e) => setForm({ ...form, catatan: e.target.value })} />
          </Field>
          {error && <Alert>{error}</Alert>}
          <Button type="submit" busy={busy} className="w-full">Simpan dan selesaikan kunjungan</Button>
        </form>
      </Drawer>
    </div>
  );
}
