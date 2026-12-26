import { useState } from 'react';
import api from '../services/api';
import { useResource } from '../lib/useResource';
import { useToast } from '../lib/toast';
import { errorText, longDate, rupiah, shortDate } from '../lib/format';
import { Alert, Button, ChoicePills, Field, PageHeader, PatientCell, Status } from '../components/ui';
import DataTable from '../components/DataTable';

const EMPTY_FORM = { id_kunjungan: '', total_biaya: '', metode: 'Tunai' };
const METHODS = ['Tunai', 'Transfer', 'Debit', 'BPJS', 'Asuransi'].map((value) => ({ value, label: value }));

const COLUMNS = [
  { label: 'Pasien', render: (p) => <PatientCell name={p.nama_pasien} rm={p.no_rm} /> },
  { label: 'Tanggal', className: 'whitespace-nowrap', render: (p) => shortDate(p.tgl_bayar) },
  { label: 'Metode', render: (p) => p.metode },
  { label: 'Kasir', render: (p) => p.kasir || '-' },
  { label: 'Status', render: (p) => <Status value={p.status} /> },
  { label: 'Total', className: 'num', render: (p) => <span className="data font-semibold">{rupiah(p.total_biaya)}</span> },
];

function ReceiptLine({ label, children }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-[15px]">
      <dt className="text-[#526077]">{label}</dt>
      <dd className="text-right font-semibold">{children}</dd>
    </div>
  );
}

function Receipt({ visit, form, cashier }) {
  return (
    <section aria-label="Pratinjau struk" className="receipt">
      <p className="text-lg font-extrabold tracking-tight">MedCore</p>
      <p className="text-sm text-[#526077]">{longDate(new Date())}</p>
      <dl className="my-5 py-4 border-y border-dashed border-[#A9B4C4]">
        <ReceiptLine label="Pasien">{visit ? visit.nama_pasien : 'Belum dipilih'}</ReceiptLine>
        <ReceiptLine label="No. RM">{visit ? <span className="data">{visit.no_rm}</span> : '-'}</ReceiptLine>
        <ReceiptLine label="Layanan">{visit ? `${visit.nama_poli}, ${visit.jenis_kunjungan}` : '-'}</ReceiptLine>
        <ReceiptLine label="Metode">{form.metode}</ReceiptLine>
        <ReceiptLine label="Kasir">{cashier}</ReceiptLine>
      </dl>
      <p className="text-sm text-[#526077]">Total</p>
      <p className="data text-3xl font-bold">{rupiah(form.total_biaya)}</p>
    </section>
  );
}

export default function KasirPage({ user }) {
  const pembayaran = useResource('/pembayaran');
  const kunjungan = useResource('/kunjungan/laporan');
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);

  const paid = new Set(pembayaran.data.filter((p) => p.status === 'Lunas').map((p) => p.id_kunjungan));
  const visit = kunjungan.data.find((k) => String(k.id_kunjungan) === String(form.id_kunjungan));

  const handleBayar = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.post('/pembayaran', { ...form, id_user: user.id_user });
      toast(res.data.message);
      setForm(EMPTY_FORM);
      pembayaran.reload();
    } catch (err) {
      setError(errorText(err, 'Pembayaran belum tersimpan. Coba lagi.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="Kasir" />

      <form onSubmit={handleBayar} className="panel p-5 sm:p-7 mb-5 grid lg:grid-cols-[minmax(0,1fr)_340px] gap-8 lg:gap-12 items-center">
        <div className="space-y-6">
          <Field label="Kunjungan" hint={visit && paid.has(visit.id_kunjungan) ? 'Kunjungan ini sudah pernah dibayar. Pastikan bukan tagihan ganda.' : undefined}>
            <select className="field" value={form.id_kunjungan} onChange={(e) => setForm({ ...form, id_kunjungan: e.target.value })} required>
              <option value="">Pilih kunjungan</option>
              {kunjungan.data.map((k) => (
                <option key={k.id_kunjungan} value={k.id_kunjungan}>
                  {k.nama_pasien}, {k.nama_poli} ({shortDate(k.tgl_kunjungan)}){paid.has(k.id_kunjungan) ? ', sudah dibayar' : ''}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Total biaya (Rp)">
            <input type="number" min="1" className="field data text-xl! min-h-14! font-semibold" placeholder="Contoh: 150000" value={form.total_biaya || ''} onChange={(e) => setForm({ ...form, total_biaya: Number(e.target.value) || '' })} required />
          </Field>
          <ChoicePills legend="Metode pembayaran" name="metode" options={METHODS} value={form.metode} onChange={(v) => setForm({ ...form, metode: v })} />
          {error && <Alert>{error}</Alert>}
          <Button type="submit" busy={busy}>Catat pembayaran lunas</Button>
        </div>
        <Receipt visit={visit} form={form} cashier={user.nama_lengkap} />
      </form>

      <DataTable
        title="Riwayat pembayaran"
        resource={pembayaran}
        rowKey="id_pembayaran"
        columns={COLUMNS}
        searchLabel="Cari pasien atau metode"
        searchText={(p) => `${p.nama_pasien} ${p.no_rm} ${p.metode}`}
        empty="Belum ada pembayaran tercatat."
      />
    </div>
  );
}
