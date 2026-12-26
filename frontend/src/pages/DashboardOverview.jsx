import { useResource } from '../lib/useResource';
import { rupiah, shortDate } from '../lib/format';
import { AnimatedNumber, DbName, LoadError, PageHeader, PatientCell, Status, VisitKind } from '../components/ui';
import DataTable from '../components/DataTable';
import VisitPulse from '../components/VisitPulse';

const COLUMNS = [
  { label: 'Pasien', render: (r) => <PatientCell name={r.nama_pasien} rm={r.no_rm} /> },
  { label: 'Tanggal', className: 'whitespace-nowrap', render: (r) => shortDate(r.tgl_kunjungan) },
  { label: 'Poli', className: 'whitespace-nowrap', render: (r) => r.nama_poli },
  { label: 'Dokter', render: (r) => r.nama_dokter },
  { label: 'Jenis', render: (r) => <VisitKind value={r.jenis_kunjungan} /> },
  { label: 'Diagnosa', render: (r) => r.diagnosa || <span className="text-muted">Belum ada</span> },
  { label: 'Status', render: (r) => <Status value={r.status} /> },
];

function Stat({ label, alert = false, children }) {
  return (
    <div>
      <dt className="text-[15px] text-muted">{label}</dt>
      <dd className={`mt-1 text-xl sm:text-3xl whitespace-nowrap font-extrabold tracking-tight tabular-nums ${alert ? 'text-orange' : ''}`}>{children}</dd>
    </div>
  );
}

export default function DashboardOverview() {
  const stats = useResource('/dashboard/stats');
  const laporan = useResource('/kunjungan/laporan');

  const { total_pasien = 0, total_kunjungan = 0, stok_kritis = 0, total_pendapatan = 0, poli_stats = [] } = stats.data;
  const busiest = Math.max(1, ...poli_stats.map((p) => p.jumlah));
  const poliByLoad = [...poli_stats].sort((a, b) => b.jumlah - a.jumlah);

  return (
    <div>
      <PageHeader title="Dashboard" />

      <section className="panel p-5 sm:p-7 mb-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 mb-6">
          <h2 className="text-xl font-bold">Denyut kunjungan</h2>
          <p className="flex items-center gap-x-5 text-sm text-muted">
            <span className="flex items-center gap-2"><span className="w-5 h-[3px] rounded bg-blue" /> Kunjungan per hari</span>
            <span className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-orange" /> Ada pasien IGD</span>
          </p>
        </div>
        {laporan.error && <LoadError onRetry={laporan.reload} />}
        {laporan.loading && <div className="h-60 rounded-2xl bg-surface-2 animate-pulse" />}
        {!laporan.loading && !laporan.error && <VisitPulse visits={laporan.data} />}
      </section>

      <div className="grid xl:grid-cols-[1.25fr_1fr] gap-5 mb-5">
        <dl className="panel p-5 sm:p-7 grid grid-cols-2 gap-x-6 gap-y-7 content-center">
          <Stat label="Pasien terdaftar"><AnimatedNumber value={total_pasien} /></Stat>
          <Stat label="Total kunjungan"><AnimatedNumber value={total_kunjungan} /></Stat>
          <Stat label="Pendapatan lunas"><AnimatedNumber value={Number(total_pendapatan)} format={rupiah} /></Stat>
          <Stat label="Obat dengan stok di bawah 20" alert={stok_kritis > 0}><AnimatedNumber value={stok_kritis} /></Stat>
        </dl>

        <section className="panel p-5 sm:p-7">
          <h2 className="text-xl font-bold mb-5">Beban tiap poli</h2>
          <ul className="space-y-4">
            {poliByLoad.map((poli) => (
              <li key={poli.nama_poli} className="grid grid-cols-[7.5rem_1fr_2rem] items-center gap-3 text-[15px]">
                <span>{poli.nama_poli}</span>
                <span className="h-3">
                  <span className="block h-full rounded-r bg-blue transition-[width] duration-700" style={{ width: `${(poli.jumlah / busiest) * 100}%` }} />
                </span>
                <span className="data text-right">{poli.jumlah}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <DataTable
        title="Laporan kunjungan"
        note={<>Dibaca dari view <DbName>v_laporan_kunjungan</DbName></>}
        resource={laporan}
        rowKey="id_kunjungan"
        columns={COLUMNS}
        searchLabel="Cari pasien, RM, atau poli"
        searchText={(r) => `${r.nama_pasien} ${r.no_rm} ${r.nama_poli}`}
        filter={{ options: ['Rawat Jalan', 'Rawat Inap', 'IGD'], match: (r) => r.jenis_kunjungan }}
        empty="Belum ada kunjungan tercatat."
      />
    </div>
  );
}
