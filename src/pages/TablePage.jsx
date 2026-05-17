import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext.jsx';
import useApi from '../hooks/useApi.js';
import { wbMultiUrl, INDICATORS, fmt, latestValue, countryName } from '../utils/worldbank.js';
import { LoadingSpinner, ErrorAlert, EmptyState, PageHeader } from '../components/UI.jsx';

const COUNTRY_CODES = ['TR','US','DE','GB','FR','JP','CN','IN','BR','RU','KR','IT','CA','AU','MX','ZA','NG','AR','ID','SA'];
const PER_PAGE_OPTIONS = [10, 25, 50];
const INDICATORS_LIST = [
  { key: INDICATORS.GDP,          label: 'GSYH (USD)' },
  { key: INDICATORS.GDP_PER_CAP,  label: 'Kişi Başı GSYH' },
  { key: INDICATORS.LIFE_EXP,     label: 'Yaşam Süresi' },
  { key: INDICATORS.INTERNET,     label: 'İnternet (%)' },
  { key: INDICATORS.POPULATION,   label: 'Nüfus' },
  { key: INDICATORS.INFLATION,    label: 'Enflasyon (%)' },
  { key: INDICATORS.UNEMPLOYMENT, label: 'İşsizlik (%)' },
];

export default function TablePage() {
  const { countries, filters, setFilters } = useApp();
  const [indicator, setIndicator] = useState(INDICATORS.GDP);
  const [page, setPage]           = useState(1);
  const [perPage, setPerPage]     = useState(10);
  const [sortBy, setSortBy]       = useState('country');
  const [sortDir, setSortDir]     = useState('asc');
  const [search, setSearch]       = useState('');

  const url = useMemo(() => wbMultiUrl(COUNTRY_CODES, indicator), [indicator]);
  const { data, loading, error, refetch } = useApi(url);

  // Build flat rows: one per country, latest value
  const rows = useMemo(() => {
    if (!data) return [];
    // Group by 2-letter country id (e.g. "TR", "US")
    const grouped = {};
    data.forEach(d => {
      const id = d.country?.id || d.countryiso3code;
      if (!grouped[id]) grouped[id] = [];
      grouped[id].push(d);
    });
    return COUNTRY_CODES.map((code, idx) => {
      const entries = grouped[code] || [];
      const latest  = latestValue(entries);
      return {
        id:      idx + 1,
        code,
        country: countryName(code, countries),
        value:   latest?.value ?? null,
        year:    latest?.date  ?? '—',
        raw:     latest?.value ?? -Infinity,
      };
    });
  }, [data, countries]);

  // Search filter
  const searched = useMemo(() =>
    search.trim()
      ? rows.filter(r => r.country.toLowerCase().includes(search.toLowerCase()) || r.code.toLowerCase().includes(search.toLowerCase()))
      : rows
  , [rows, search]);

  // Sort
  const sorted = useMemo(() => {
    const arr = [...searched];
    arr.sort((a, b) => {
      let va, vb;
      if (sortBy === 'country') { va = a.country; vb = b.country; }
      else if (sortBy === 'value') { va = a.raw; vb = b.raw; }
      else if (sortBy === 'year') { va = a.year; vb = b.year; }
      else { va = a.id; vb = b.id; }
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return arr;
  }, [searched, sortBy, sortDir]);

  // Pagination
  const totalPages  = Math.max(1, Math.ceil(sorted.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const paginated   = sorted.slice((currentPage - 1) * perPage, currentPage * perPage);

  useEffect(() => { setPage(1); }, [search, indicator, perPage]);

  const handleSort = (col) => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('asc'); }
  };
  const SortIcon = ({ col }) => sortBy === col ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ' ↕';

  // CSV export
  const exportCSV = () => {
    const header = 'Sıra,Kod,Ülke,Değer,Yıl\n';
    const body   = sorted.map(r => `${r.id},${r.code},${r.country},${r.value ?? ''},${r.year}`).join('\n');
    const blob   = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const link   = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'veriler.csv'; link.click();
  };

  const indicatorLabel = INDICATORS_LIST.find(i => i.key === indicator)?.label || '';

  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader
        title="📋 Veri Tablosu"
        subtitle="Dünya ülkelerine ait ekonomik ve sosyal göstergeler"
        actions={
          <button onClick={exportCSV} className="btn-secondary text-sm">📤 CSV İndir</button>
        }
      />

      {/* Controls */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
            <input
              type="text"
              placeholder="Ülke ara..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-9"
              aria-label="Ülke ara"
            />
          </div>
          {/* Indicator selector */}
          <select
            value={indicator}
            onChange={e => setIndicator(e.target.value)}
            className="input-field w-auto"
            aria-label="Gösterge seç"
          >
            {INDICATORS_LIST.map(i => (
              <option key={i.key} value={i.key}>{i.label}</option>
            ))}
          </select>
          {/* Per page */}
          <select
            value={perPage}
            onChange={e => { setPerPage(Number(e.target.value)); setPage(1); }}
            className="input-field w-auto"
            aria-label="Sayfa başına kayıt"
          >
            {PER_PAGE_OPTIONS.map(n => <option key={n} value={n}>{n} kayıt</option>)}
          </select>
          <button onClick={refetch} className="btn-secondary text-sm" title="Verileri yenile">🔄</button>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <LoadingSpinner text="Tablo verisi yükleniyor..." />
        ) : error ? (
          <ErrorAlert message={error.message} onRetry={refetch} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" role="table" aria-label="Ülke verileri tablosu">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-100 dark:border-slate-700">
                    {[
                      { key: 'id',      label: '#'    },
                      { key: 'country', label: 'Ülke' },
                      { key: 'value',   label: indicatorLabel },
                      { key: 'year',    label: 'Yıl'  },
                    ].map(col => (
                      <th
                        key={col.key}
                        onClick={() => handleSort(col.key)}
                        className="text-left px-4 py-3 font-semibold text-slate-600 dark:text-slate-300 cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 select-none whitespace-nowrap"
                        role="columnheader"
                        aria-sort={sortBy === col.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                      >
                        {col.label}<SortIcon col={col.key} />
                      </th>
                    ))}
                    <th className="text-left px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">Durum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8">
                        <EmptyState title="Sonuç bulunamadı" sub="Arama kriterini değiştirin" />
                      </td>
                    </tr>
                  ) : paginated.map((row, i) => (
                    <tr key={row.code} className="data-row transition-colors">
                      <td className="px-4 py-3 text-slate-400 dark:text-slate-500 font-mono text-xs">
                        {(currentPage - 1) * perPage + i + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400">
                            {row.code}
                          </span>
                          <span className="font-medium text-slate-700 dark:text-slate-200">{row.country}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-slate-800 dark:text-slate-100">
                        {row.value != null ? fmt(row.value, indicator) : <span className="text-slate-300 dark:text-slate-600">—</span>}
                      </td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{row.year}</td>
                      <td className="px-4 py-3">
                        {row.value != null
                          ? <span className="badge badge-green">✓ Mevcut</span>
                          : <span className="badge badge-yellow">— Yok</span>
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Toplam <strong>{sorted.length}</strong> kayıt |
                Sayfa <strong>{currentPage}</strong> / <strong>{totalPages}</strong>
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage(1)}
                  disabled={currentPage === 1}
                  className="btn-secondary text-xs px-2 py-1.5 disabled:opacity-40"
                >«</button>
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40"
                >‹ Önceki</button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
                  const pg = start + i;
                  return pg <= totalPages ? (
                    <button
                      key={pg}
                      onClick={() => setPage(pg)}
                      className={`text-xs px-3 py-1.5 rounded-xl font-medium transition-all ${
                        pg === currentPage
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'btn-secondary'
                      }`}
                    >{pg}</button>
                  ) : null;
                })}
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40"
                >Sonraki ›</button>
                <button
                  onClick={() => setPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="btn-secondary text-xs px-2 py-1.5 disabled:opacity-40"
                >»</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
