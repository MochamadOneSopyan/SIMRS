import { useState } from 'react';
import api from '../services/api';
import { useResource } from '../lib/useResource';
import { useToast } from '../lib/toast';
import { clock, errorText, shortDate } from '../lib/format';
import { Alert, Button, ChoicePills, Field, PageHeader, PatientCell, Status, VisitKind } from '../components/ui';
import DataTable from '../components/DataTable';

const EMPTY_FORM = { id_pasien: '', id_dokter: '', id_poli: '', jenis_kunjungan: 'Rawat Jalan', keluhan: '' };
const KINDS = ['Rawat Jalan', 'Rawat Inap', 'IGD'].map((value) => ({ value, label: value }));

const COLUMNS = [
  { label: 'Pasien', render: (k) => <PatientCell name={k.nama_pasien} rm={k.no_rm} /> },
  { label: 'Waktu', className: 'whitespace-nowrap', render: (k) => <span>{shortDate(k.tgl_kunjungan)}, <span className="data">{clock(k.tgl_kunjungan)}</span></span> },
  { label: 'Poli dan dokter', render: (k) => <span className="block"><span className="block">{k.nama_poli}</span><span className="block text-sm text-muted">{k.nama_dokter}</span></span> },
  { label: 'Jenis', render: (k) => <VisitKind value={k.jenis_kunjungan} /> },
  { label: 'Status', render: (k) => <Status value={k.status} /> },
];

export default function KunjunganPage() {
  const pasien = useResource('/pasien');
  const dokter = useResource('/dokter');
  const kunjungan = useResource('/kunjungan/laporan');
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);

  const selectedDokter = dokter.data.find((d) => String(d.id_dokter) === String(form.id_dokter));

  const handleDokterChange = (id_dokter) => {
    const selected = dokter.data.find((d) => String(d.id_dokter) === String(id_dokter));
    setForm({ ...form, id_dokter, id_poli: selected ? selected.id_poli : '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.post('/kunjungan', form);
      toast(res.data.message);
      setForm(EMPTY_FORM);
      kunjungan.reload();
    } catch (err) {
      setError(errorText(err, 'Kunjungan belum tersimpan. Coba lagi.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="Pendaftaran poli" />

      <div className="grid xl:grid-cols-[360px_minmax(0,1fr)] gap-5 items-start">
        <form onSubmit={handleSubmit} className="on-raised rounded-3xl bg-surface-2 p-5 sm:p-7 space-y-5 xl:sticky xl:top-8">
          <h2 className="text-xl font-bold">Kunjungan baru</h2>
          <Field label="Pasien">
            <select className="field" value={form.id_pasien} onChange={(e) => setForm({ ...form, id_pasien: e.target.value })} required>
              <option value="">Pilih pasien</option>
              {pasien.data.map((p) => <option key={p.id_pasien} value={p.id_pasien}>{p.nama_pasien} ({p.no_rm})</option>)}
            </select>
          </Field>
          <Field label="Dokter" hint={selectedDokter && (selectedDokter.jadwal ? `Praktik ${selectedDokter.jadwal}` : 'Jadwal dokter ini belum diatur')}>
            <select className="field" value={form.id_dokter} onChange={(e) => handleDokterChange(e.target.value)} required>
              <option value="">Pilih dokter</option>
              {dokter.data.map((d) => <option key={d.id_dokter} value={d.id_dokter}>{d.nama_dokter} ({d.nama_poli})</option>)}
            </select>
          </Field>
          <div className="[&_fieldset_label:not(:has(:checked))]:bg-root">
            <ChoicePills legend="Jenis kunjungan" name="jenis_kunjungan" options={KINDS} value={form.jenis_kunjungan} onChange={(v) => setForm({ ...form, jenis_kunjungan: v })} />
          </div>
          <Field label="Keluhan utama">
            <textarea rows={3} className="field" placeholder="Contoh: demam dan sakit kepala sejak 3 hari" value={form.keluhan} onChange={(e) => setForm({ ...form, keluhan: e.target.value })} required />
          </Field>
          {error && <Alert>{error}</Alert>}
          <Button type="submit" busy={busy} className="w-full">Daftarkan kunjungan</Button>
        </form>

        <DataTable
          title="Kunjungan"
          resource={kunjungan}
          rowKey="id_kunjungan"
          columns={COLUMNS}
          searchLabel="Cari pasien atau dokter"
          searchText={(k) => `${k.nama_pasien} ${k.no_rm} ${k.nama_dokter} ${k.nama_poli}`}
          filter={{ options: ['Menunggu', 'Diperiksa', 'Selesai', 'Batal'], match: (k) => k.status }}
          empty="Belum ada kunjungan. Daftarkan yang pertama lewat formulir."
        />
      </div>
    </div>
  );
}
