import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import api from '../services/api';
import { useResource } from '../lib/useResource';
import { useToast } from '../lib/toast';
import { age, dateKey, errorText } from '../lib/format';
import { Alert, Button, ChoicePills, ConfirmButton, Drawer, Field, PageHeader, PatientCell } from '../components/ui';
import DataTable from '../components/DataTable';

const EMPTY_FORM = {
  no_rm: '', nik: '', nama_pasien: '', tgl_lahir: '',
  jenis_kelamin: 'L', gol_darah: 'O', alamat: '', no_hp: ''
};

const GENDERS = [{ value: 'L', label: 'Laki-laki' }, { value: 'P', label: 'Perempuan' }];
const BLOOD_TYPES = [
  { value: 'A', label: 'A' }, { value: 'B', label: 'B' }, { value: 'AB', label: 'AB' },
  { value: 'O', label: 'O' }, { value: '-', label: 'Belum tahu' }
];

export default function PasienPage() {
  const pasien = useResource('/pasien');
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.post('/pasien', form);
      toast(res.data.message);
      setForm(EMPTY_FORM);
      setOpen(false);
      pasien.reload();
    } catch (err) {
      setError(errorText(err, 'Data pasien belum tersimpan. Coba lagi.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await api.delete(`/pasien/${id}`);
      toast(res.data.message);
      await pasien.reload();
    } catch (err) {
      toast(errorText(err, 'Pasien belum terhapus. Coba lagi.'), 'error');
    }
  };

  const columns = [
    { label: 'Pasien', render: (p) => <PatientCell name={p.nama_pasien} rm={p.no_rm} /> },
    { label: 'NIK', render: (p) => <span className="data text-sm">{p.nik}</span> },
    { label: 'Umur', className: 'whitespace-nowrap', render: (p) => `${age(p.tgl_lahir)} th, ${p.jenis_kelamin === 'L' ? 'laki-laki' : 'perempuan'}` },
    { label: 'Gol. darah', render: (p) => <span className="font-semibold">{p.gol_darah}</span> },
    { label: 'No. HP', render: (p) => <span className="data text-sm">{p.no_hp || '-'}</span> },
    { label: 'Alamat', className: 'md:max-w-64', render: (p) => p.alamat || '-' },
    { label: '', className: 'num', render: (p) => <ConfirmButton label="Hapus" confirmLabel="Ya, hapus" onConfirm={() => handleDelete(p.id_pasien)} /> },
  ];

  return (
    <div>
      <PageHeader title="Pasien">
        <Button onClick={() => setOpen(true)}><UserPlus className="size-[18px]" /> Daftarkan pasien</Button>
      </PageHeader>

      <DataTable
        title="Semua pasien"
        resource={pasien}
        rowKey="id_pasien"
        columns={columns}
        searchLabel="Cari nama, RM, atau NIK"
        searchText={(p) => `${p.nama_pasien} ${p.no_rm} ${p.nik}`}
        filter={{ options: ['Laki-laki', 'Perempuan'], match: (p) => (p.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan') }}
        empty="Belum ada pasien. Daftarkan pasien pertama dari tombol di atas."
      />

      <Drawer open={open} onClose={() => setOpen(false)} title="Daftarkan pasien">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Field label="Nama lengkap">
            <input className="field" placeholder="Contoh: Siti Aminah" value={form.nama_pasien} onChange={set('nama_pasien')} required />
          </Field>
          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="No. rekam medis">
              <input className="field data" placeholder="Contoh: RM-3001" value={form.no_rm} onChange={set('no_rm')} required />
            </Field>
            <Field label="Tanggal lahir">
              <input type="date" className="field" max={dateKey()} value={form.tgl_lahir} onChange={set('tgl_lahir')} required />
            </Field>
          </div>
          <Field label="NIK" hint={`${form.nik.length} dari 16 digit`}>
            <input className="field data" inputMode="numeric" placeholder="16 digit sesuai KTP" maxLength={16} value={form.nik} onChange={set('nik')} required />
          </Field>
          <ChoicePills legend="Jenis kelamin" name="jenis_kelamin" options={GENDERS} value={form.jenis_kelamin} onChange={(v) => setForm({ ...form, jenis_kelamin: v })} />
          <ChoicePills legend="Golongan darah" name="gol_darah" options={BLOOD_TYPES} value={form.gol_darah} onChange={(v) => setForm({ ...form, gol_darah: v })} />
          <Field label="No. HP (opsional)">
            <input type="tel" className="field data" placeholder="Contoh: 081234567890" value={form.no_hp} onChange={set('no_hp')} />
          </Field>
          <Field label="Alamat (opsional)">
            <textarea rows={2} className="field" placeholder="Contoh: Jl. Merdeka No. 10, Bogor" value={form.alamat} onChange={set('alamat')} />
          </Field>
          {error && <Alert>{error}</Alert>}
          <Button type="submit" busy={busy} className="w-full">Daftarkan pasien</Button>
        </form>
      </Drawer>
    </div>
  );
}
