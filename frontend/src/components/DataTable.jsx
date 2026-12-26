import { useState } from 'react';
import { Search } from 'lucide-react';
import { LoadError } from './ui';

/**
 * Tabel dengan pencarian dan filter bawaan.
 * columns: [{ label, render(row), className? }]
 * filter: { options: string[], match(row) } menghasilkan pill "Semua" + setiap opsi.
 */
export default function DataTable({ title, note, resource, columns, rowKey, searchText, searchLabel, filter, empty, actions }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState('Semua');

  const needle = query.trim().toLowerCase();
  const rows = resource.data.filter(
    (row) =>
      (!needle || searchText(row).toLowerCase().includes(needle)) &&
      (active === 'Semua' || filter.match(row) === active)
  );

  const reset = () => {
    setQuery('');
    setActive('Semua');
  };

  return (
    <section className="panel p-5 sm:p-7">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 mb-5">
        <div className="mr-auto">
          <h2 className="text-xl font-bold">
            {title} <span className="data ml-1 text-base font-medium text-muted">{rows.length}</span>
          </h2>
          {note && <p className="mt-0.5 text-sm text-muted">{note}</p>}
        </div>

        {filter && (
          <div role="group" aria-label="Saring" className="flex flex-wrap gap-1">
            {['Semua', ...filter.options].map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={active === option}
                onClick={() => setActive(option)}
                className={`min-h-10 px-4 rounded-full text-sm font-semibold transition ${
                  active === option ? 'bg-surface-3 text-ice' : 'text-muted hover:text-ice'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        )}

        <div className="relative w-full sm:w-64">
          <Search className="size-4 text-muted absolute left-4 top-[15px] pointer-events-none" />
          <input
            type="search"
            aria-label={searchLabel}
            placeholder={searchLabel}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="field pl-11! rounded-full!"
          />
        </div>
        {actions}
      </div>

      {resource.error && <LoadError onRetry={resource.reload} />}

      {resource.loading && (
        <div aria-label="Memuat data" className="space-y-3 animate-pulse">
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-11 rounded-2xl bg-surface-2" />)}
        </div>
      )}

      {!resource.loading && !resource.error && rows.length === 0 && (
        <div className="py-12 text-center text-[15px] text-muted">
          {resource.data.length === 0 ? (
            <p>{empty}</p>
          ) : (
            <>
              <p>Tidak ada data yang cocok dengan pencarian ini.</p>
              <button type="button" onClick={reset} className="mt-3 font-semibold text-blue hover:underline">
                Hapus pencarian
              </button>
            </>
          )}
        </div>
      )}

      {rows.length > 0 && (
        <div className="md:-mx-3.5 md:overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                {columns.map((col) => <th key={col.label} scope="col" className={col.className}>{col.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[rowKey]}>
                  {columns.map((col) => (
                    <td key={col.label} data-label={col.label} className={col.className}>{col.render(row)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
