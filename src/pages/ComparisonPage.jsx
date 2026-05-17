import React, { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts';
import { useApp } from '../context/AppContext.jsx';
import useApi from '../hooks/useApi.js';
import { wbUrl, INDICATORS, fmt, latestValue, countryName } from '../utils/worldbank.js';
import { LoadingSpinner, ErrorAlert, PageHeader } from '../components/UI.jsx';

const COMPARE_INDICATORS = [
  { key: INDICATORS.GDP,          label: 'GSYH',              icon: '💰', unit: '' },
  { key: INDICATORS.GDP_PER_CAP,  label: 'Kişi Başı GSYH',   icon: '👤', unit: '' },
  { key: INDICATORS.LIFE_EXP,     label: 'Yaşam Süresi',      icon: '❤️', unit: 'yıl' },
  { key: INDICATORS.INTERNET,     label: 'İnternet Kullanımı',icon: '🌐', unit: '%' },
  { key: INDICATORS.POPULATION,   label: 'Nüfus',             icon: '👥', unit: '' },
  { key: INDICATORS.INFLATION,    label: 'Enflasyon',         icon: '📈', unit: '%' },
  { key: INDICATORS.UNEMPLOYMENT, label: 'İşsizlik',          icon: '💼', unit: '%' },
];

function useCountryData(code) {
  const urls = COMPARE_INDICATORS.map(ind => wbUrl(code, ind.key));
  const r0 = useApi(urls[0]);
  const r1 = useApi(urls[1]);
  const r2 = useApi(urls[2]);
  const r3 = useApi(urls[3]);
  const r4 = useApi(urls[4]);
  const r5 = useApi(urls[5]);
  const r6 = useApi(urls[6]);
  const results = [r0, r1, r2, r3, r4, r5, r6];
  const loading = results.some(r => r.loading);
  const error   = results.find(r => r.error)?.error;
  const values  = results.map(r => latestValue(r.data));
  return { values, loading, error };
}

function pctDiff(a, b) {
  if (!a || !b || b === 0) return null;
  return ((a - b) / Math.abs(b)) * 100;
}

export default function ComparisonPage() {
  const { compareCountry1, setCompareCountry1, compareCountry2, setCompareCountry2, countries } = useApp();

  const { values: vals1, loading: l1, error: e1 } = useCountryData(compareCountry1);
  const { values: vals2, loading: l2, error: e2 } = useCountryData(compareCountry2);

  const loading = l1 || l2;
  const error   = e1 || e2;

  const name1 = countryName(compareCountry1, countries);
  const name2 = countryName(compareCountry2, countries);

  // Bar chart data — normalized values for comparison
  const barData = useMemo(() => {
    if (loading) return [];
    return COMPARE_INDICATORS.map((ind, i) => {
      const v1 = vals1[i]?.value;
      const v2 = vals2[i]?.value;
      return { name: ind.label, [name1]: v1 ?? 0, [name2]: v2 ?? 0 };
    }).filter((_, i) => [2, 3, 5, 6].includes(i)); // life, internet, inflation, unemployment
  }, [vals1, vals2, name1, name2, loading]);

  // Radar chart data — normalized 0-100
  const radarData = useMemo(() => {
    if (loading) return [];
    const indicesToUse = [2, 3, 5, 6]; // life, internet, inflation, unemployment
    return indicesToUse.map(i => {
      const v1 = vals1[i]?.value ?? 0;
      const v2 = vals2[i]?.value ?? 0;
      const max = Math.max(v1, v2, 1);
      return {
        subject: COMPARE_INDICATORS[i].label,
        [name1]: Math.round((v1 / max) * 100),
        [name2]: Math.round((v2 / max) * 100),
      };
    });
  }, [vals1, vals2, name1, name2, loading]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="card px-3 py-2 text-xs shadow-xl">
        <p className="font-semibold mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>{p.name}: {typeof p.value === 'number' ? p.value.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) : p.value}</p>
        ))}
      </div>
    );
  };

  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader
        title="⚖️ Ülke Karşılaştırma"
        subtitle="İki ülkenin ekonomik ve sosyal göstergelerini yan yana karşılaştırın"
      />

      {/* Country selectors */}
      <div className="card p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div>
            <label className="label">Ülke 1</label>
            <select
              value={compareCountry1}
              onChange={e => setCompareCountry1(e.target.value)}
              className="input-field"
            >
              {countries.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
          </div>
          <div className="text-center">
            <span className="text-3xl font-bold text-slate-300 dark:text-slate-600">VS</span>
          </div>
          <div>
            <label className="label">Ülke 2</label>
            <select
              value={compareCountry2}
              onChange={e => setCompareCountry2(e.target.value)}
              className="input-field"
            >
              {countries.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Karşılaştırma verileri yükleniyor..." />
      ) : error ? (
        <ErrorAlert message={error.message} />
      ) : (
        <>
          {/* Side-by-side comparison table */}
          <div className="card overflow-hidden">
            <div className="grid grid-cols-3 bg-slate-50 dark:bg-slate-700/40 border-b border-slate-100 dark:border-slate-700">
              <div className="px-5 py-3 font-semibold text-slate-600 dark:text-slate-300 text-sm">Gösterge</div>
              <div className="px-5 py-3 font-semibold text-indigo-600 dark:text-indigo-400 text-sm text-center">{name1}</div>
              <div className="px-5 py-3 font-semibold text-emerald-600 dark:text-emerald-400 text-sm text-center">{name2}</div>
            </div>
            {COMPARE_INDICATORS.map((ind, i) => {
              const v1  = vals1[i]?.value;
              const v2  = vals2[i]?.value;
              const pct = pctDiff(v1, v2);
              return (
                <div
                  key={ind.key}
                  className="grid grid-cols-3 border-b border-slate-50 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/20 transition-colors"
                >
                  <div className="px-5 py-4 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <span>{ind.icon}</span>{ind.label}
                  </div>
                  <div className="px-5 py-4 text-center">
                    <span className="font-mono font-semibold text-slate-800 dark:text-white text-sm">
                      {v1 != null ? fmt(v1, ind.key) : '—'}
                    </span>
                    {pct != null && (
                      <p className={`text-xs mt-0.5 font-medium ${pct > 0 ? 'text-emerald-600 dark:text-emerald-400' : pct < 0 ? 'text-red-500' : 'text-slate-400'}`}>
                        {pct > 0 ? `%${pct.toFixed(1)} fazla` : pct < 0 ? `%${Math.abs(pct).toFixed(1)} az` : 'Eşit'}
                      </p>
                    )}
                  </div>
                  <div className="px-5 py-4 text-center">
                    <span className="font-mono font-semibold text-slate-800 dark:text-white text-sm">
                      {v2 != null ? fmt(v2, ind.key) : '—'}
                    </span>
                    {pct != null && (
                      <p className={`text-xs mt-0.5 font-medium ${pct < 0 ? 'text-emerald-600 dark:text-emerald-400' : pct > 0 ? 'text-red-500' : 'text-slate-400'}`}>
                        {pct < 0 ? `%${Math.abs(pct).toFixed(1)} fazla` : pct > 0 ? `%${pct.toFixed(1)} az` : 'Eşit'}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bar chart comparison */}
          <div className="card p-5">
            <h2 className="section-title mb-1">📊 Karşılaştırma Grafiği (Bar Chart)</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">Yaşam süresi, internet, enflasyon ve işsizlik karşılaştırması</p>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey={name1} fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey={name2} fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Radar chart */}
          <div className="card p-5">
            <h2 className="section-title mb-1">🕸️ Radar Karşılaştırması</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">Normalize edilmiş göstergeler (0-100 ölçeği)</p>
            <ResponsiveContainer width="100%" height={320}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Radar name={name1} dataKey={name1} stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.2} />
                <Radar name={name2} dataKey={name2} stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}
