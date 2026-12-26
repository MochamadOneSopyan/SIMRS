import { useState } from 'react';
import api from '../services/api';
import { useResource } from '../lib/useResource';
import { useToast } from '../lib/toast';
import { dateKey, errorText, rupiah, shortDate, stayDays } from '../lib/format';
import { Alert, Button, ConfirmButton, Field, LoadError, PageHeader, PatientCell } from '../components/ui';
import DataTable from '../components/DataTable';

function Bed({ occupied }) {
  const color = occupied ? 'var(--color-blue)' : 'none';
  const stroke = occupied ? 'var(--color-blue)' : '#64748B';
  return (
    <svg viewBox="0 0 30 46" className="h-12 w-auto" aria-hidden="true">
      <rect x="1.5" y="1.5" width="27" height="43" rx="6" fill={color} stroke={stroke} strokeWidth="2" />
      <rect x="7" y="6.5" width="16" height="8" rx="3" fill={occupied ? 'var(--color-blue-ink)' : 'none'} stroke={occupied ? 'none' : stroke} strokeWidth="2" />
      {occupied && <path d="M3 21h24" stroke="var(--color-blue-ink)" strokeWidth="2" />}
    </svg>
  );
}

function Room({ room, checked, onSelect }) {
  const free = Math.max(0, Number(room.sisa_bed));
  const full = free === 0;
  return (
    <label className={`relative flex flex-col gap-5 p-5 rounded-3xl bg-surface-1 transition has-focus-visible:outline-2 has-focus-visible:outline-blue ${
      checked ? 'ring-2 ring-blue bg-surface-2' : ''} ${full ? 'opacity-60' : 'cursor-pointer hover:bg-surface-2'}`}>
      <input type="radio" name="ruangan" className="absolute opacity-0" checked={checked} disabled={full} onChange={() => onSelect(room.id_ruangan)} />
      <span>
        <span className="flex justify-between gap-3 text-lg font-bold">{room.nama_ruangan}<span>{room.kelas}</span></span>
        <span className="block text-sm text-muted">{rupiah(room.tarif_per_hari)} per hari</span>
      </span>
      <span className="flex flex-wrap gap-2">
        {Array.from({ length: room.kapasitas }, (_, i) => <Bed key={i} occupied={i < room.kapasitas - free} />)}
      </span>
      <span className="mt-auto text-[15px] font-semibold">{full ? 'Penuh' : `${free} dari ${room.kapasitas} tempat tidur kosong`}</span>
    </label>
  );
}

const newForm = () => ({ id_kunjungan: '', id_ruangan: '', tgl_masuk: dateKey() });

export default function RawatInapPage() {
  const ruangan = useResource('/rawat-inap/ruangan');
  const rawatInap = useResource('/rawat-inap');
  const kunjungan = useResource('/kunjungan/laporan');
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(newForm);

  const reloadBeds = () => Promise.all([ruangan.reload(), rawatInap.reload()]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.post('/rawat-inap', form);
      toast(res.data.message);
      setForm(newForm());
      reloadBeds();
    } catch (err) {
      setError(errorText(err, 'Pasien belum masuk kamar. Coba lagi.'));
    } finally {
      setBusy(false);
    }
  };

  const handleCheckout = async (id) => {
    try {
      const res = await api.patch(`/rawat-inap/${id}/checkout`, { tgl_keluar: dateKey() });
      toast(res.data.message);
      await reloadBeds();
    } catch (err) {
      toast(errorText(err, 'Checkout belum tersimpan. Coba lagi.'), 'error');
    }
  };

  const columns = [
    { label: 'Pasien', render: (r) => <PatientCell name={r.nama_pasien} rm={r.no_rm} /> },
    { label: 'Kamar', render: (r) => `${r.nama_ruangan}, kelas ${r.kelas}` },
    { label: 'Masuk', className: 'whitespace-nowrap', render: (r) => shortDate(r.tgl_masuk) },
    { label: 'Keluar', className: 'whitespace-nowrap', render: (r) => (r.tgl_keluar ? shortDate(r.tgl_keluar) : <span className="font-semibold text-blue">Masih dirawat</span>) },
    { label: 'Lama', className: 'whitespace-nowrap', render: (r) => `${stayDays(r.tgl_masuk, r.tgl_keluar)} hari` },
    { label: '', className: 'num', render: (r) => !r.tgl_keluar && <ConfirmButton label="Checkout" confirmLabel="Ya, checkout" onConfirm={() => handleCheckout(r.id_rawat_inap)} /> },
  ];

  return (
    <div>
      <PageHeader title="Rawat inap" source="Pilih kamar yang masih kosong, lalu tentukan pasiennya." />

      <form onSubmit={handleSubmit} className="mb-5">
        {ruangan.error && <div className="panel mb-4"><LoadError onRetry={ruangan.reload} /></div>}
        <fieldset className="grid sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5 gap-4 mb-4">
          <legend className="sr-only">Kamar</legend>
          {ruangan.data.map((room) => (
            <Room key={room.id_ruangan} room={room} checked={form.id_ruangan === room.id_ruangan} onSelect={(id_ruangan) => setForm({ ...form, id_ruangan })} />
          ))}
        </fieldset>

        <div className="on-raised rounded-3xl bg-surface-2 p-5 sm:p-7 space-y-5">
          <div className="grid md:grid-cols-[1fr_220px_auto] gap-5 items-end">
            <Field label="Pasien">
              <select className="field" value={form.id_kunjungan} onChange={(e) => setForm({ ...form, id_kunjungan: e.target.value })} required>
                <option value="">Pilih kunjungan pasien</option>
                {kunjungan.data.map((k) => <option key={k.id_kunjungan} value={k.id_kunjungan}>{k.nama_pasien}, {k.jenis_kunjungan} ({shortDate(k.tgl_kunjungan)})</option>)}
              </select>
            </Field>
            <Field label="Tanggal masuk">
              <input type="date" className="field" value={form.tgl_masuk} onChange={(e) => setForm({ ...form, tgl_masuk: e.target.value })} required />
            </Field>
            <Button type="submit" busy={busy} disabled={!form.id_ruangan}>{form.id_ruangan ? 'Masukkan ke kamar' : 'Pilih kamar dulu'}</Button>
          </div>
          {error && <Alert>{error}</Alert>}
        </div>
      </form>

      <DataTable
        title="Riwayat rawat inap"
        resource={rawatInap}
        rowKey="id_rawat_inap"
        columns={columns}
        searchLabel="Cari pasien atau kamar"
        searchText={(r) => `${r.nama_pasien} ${r.no_rm} ${r.nama_ruangan}`}
        filter={{ options: ['Dirawat', 'Sudah pulang'], match: (r) => (r.tgl_keluar ? 'Sudah pulang' : 'Dirawat') }}
        empty="Belum ada pasien rawat inap."
      />
    </div>
  );
}
