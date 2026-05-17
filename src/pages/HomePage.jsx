import React, { useMemo } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { useApp } from '../context/AppContext.jsx';
import useApi from '../hooks/useApi.js';
import {
  wbUrl, INDICATORS, fmt, latestValue, timeSeries, pctChange, countryName
} from '../utils/worldbank.js';
import { StatCard, LoadingSpinner, ErrorAlert, PageHeader } from '../components/UI.jsx';

const COUNTRY_LIST = ['TR','US','DE','GB','FR','JP','CN','IN','BR'];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="card px-3 py-2 text-xs shadow-xl border border-slate-200 dark:border-slate-600">
      <p className="font-semibold text-slate-700 dark:text-slate-200 mb-1">📅 {label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-mono">
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) : p.value}
        </p>
      ))}
    </div>
  );
}

export default function HomePage() {
  const { selectedCountry, setSelectedCountry, countries } = useApp();

  // Fetch indicators for selected country
  const gdpUrl    = wbUrl(selectedCountry, INDICATORS.GDP);
  const lifeUrl   = wbUrl(selectedCountry, INDICATORS.LIFE_EXP);
  const netUrl    = wbUrl(selectedCountry, INDICATORS.INTERNET);
  const popUrl    = wbUrl(selectedCountry, INDICATORS.POPULATION);
  const inflUrl   = wbUrl(selectedCountry, INDICATORS.INFLATION);

  const { data: gdpData,  loading: l1, error: e1 } = useApi(gdpUrl);
  const { data: lifeData, loading: l2, error: e2 } = useApi(lifeUrl);
  const { data: netData,  loading: l3, error: e3 } = useApi(netUrl);
  const { data: popData,  loading: l4, error: e4 } = useApi(popUrl);
  const { data: inflData, loading: l5 } = useApi(inflUrl);

  const loading = l1 || l2 || l3 || l4 || l5;
  const error   = e1 || e2 || e3 || e4;

  // Latest values
  const gdpLatest  = useMemo(() => latestValue(gdpData),  [gdpData]);
  const lifeLatest = useMemo(() => latestValue(lifeData), [lifeData]);
  const netLatest  = useMemo(() => latestValue(netData),  [netData]);
  const popLatest  = useMemo(() => latestValue(popData),  [popData]);

  // % change for GDP (vs prev year)
  const gdpSorted = useMemo(() => (gdpData || []).filter(d => d.value != null).sort((a,b) => b.date - a.date), [gdpData]);
  const gdpTrend  = useMemo(() => pctChange(gdpSorted[0]?.value, gdpSorted[1]?.value), [gdpSorted]);

  // Line chart: GDP time series
  const gdpSeries  = useMemo(() => timeSeries(gdpData),  [gdpData]);
  const lifeSeries = useMemo(() => timeSeries(lifeData), [lifeData]);

  // Bar chart data — multi-country internet usage (latest)
  const barLabels = COUNTRY_LIST.map(c => ({ code: c, name: countryName(c, countries) }));

  // Download chart as PNG
  const downloadChart = (id, name) => {
    const svg = document.querySelector(`#${id} svg`);
    if (!svg) return;
    const canvas = document.createElement('canvas');
    const bb = svg.getBoundingClientRect();
    canvas.width = bb.width; canvas.height = bb.height;
    const ctx = canvas.getContext('2d');
    const data = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    img.onload = () => { ctx.drawImage(img, 0, 0); const a = document.createElement('a'); a.download = `${name}.png`; a.href = canvas.toDataURL(); a.click(); };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(data)));
  };

  if (error) return <ErrorAlert message={error.message} />;

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="🌍 Dünya Kalkınma Paneli"
        subtitle={`World Bank API • Son güncelleme: ${new Date().toLocaleString('tr-TR')}`}
        actions={
          <select
            value={selectedCountry}
            onChange={e => setSelectedCountry(e.target.value)}
            className="input-field w-auto"
            aria-label="Ülke seçimi"
          >
            {countries.map(c => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>
        }
      />

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon="💰" label="GSYH" loading={loading}
          value={fmt(gdpLatest?.value, INDICATORS.GDP)}
          trendValue={gdpTrend}
          sub={`Yıl: ${gdpLatest?.date ?? '—'}`}
        />
        <StatCard
          icon="❤️" label="Yaşam Süresi" loading={loading}
          value={fmt(lifeLatest?.value, INDICATORS.LIFE_EXP)}
          sub={`Yıl: ${lifeLatest?.date ?? '—'}`}
        />
        <StatCard
          icon="🌐" label="İnternet Kullanımı" loading={loading}
          value={fmt(netLatest?.value, INDICATORS.INTERNET)}
          sub={`Yıl: ${netLatest?.date ?? '—'}`}
        />
        <StatCard
          icon="👥" label="Nüfus" loading={loading}
          value={fmt(popLatest?.value, INDICATORS.POPULATION)}
          sub={`Yıl: ${popLatest?.date ?? '—'}`}
        />
      </div>

      {/* ── Line Chart: GDP Trend ── */}
      <div className="card p-5" id="chart-line">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <h2 className="section-title">📈 GSYH Zaman Serisi Trendi</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Yıllara göre Gayri Safi Yurt İçi Hasıla değişimi</p>
          </div>
          <button
            onClick={() => downloadChart('chart-line', 'gsyh-trend')}
            className="btn-secondary text-sm self-start sm:self-auto"
            title="PNG olarak indir"
          >
            📥 PNG İndir
          </button>
        </div>
        {loading ? <LoadingSpinner text="Grafik yükleniyor..." /> : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={gdpSeries} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                tickFormatter={v => v >= 1e12 ? `$${(v/1e12).toFixed(1)}T` : v >= 1e9 ? `$${(v/1e9).toFixed(0)}B` : v}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line
                type="monotone" dataKey="value" name="GSYH (USD)"
                stroke="#4f46e5" strokeWidth={2.5} dot={{ r: 3, fill: '#4f46e5' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ── Line Chart: Yaşam Süresi ── */}
      <div className="card p-5" id="chart-life">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <h2 className="section-title">❤️ Yaşam Süresi Trendi</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Doğumda beklenen yaşam süresinin yıllara göre değişimi</p>
          </div>
          <button
            onClick={() => downloadChart('chart-life', 'yasam-suresi-trend')}
            className="btn-secondary text-sm self-start sm:self-auto"
          >
            📥 PNG İndir
          </button>
        </div>
        {loading ? <LoadingSpinner text="Grafik yükleniyor..." /> : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={lifeSeries} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line
                type="monotone" dataKey="value" name="Yaşam Süresi (yıl)"
                stroke="#10b981" strokeWidth={2.5} dot={{ r: 3, fill: '#10b981' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ── Footer info ── */}
      <div className="text-center text-xs text-slate-400 dark:text-slate-600 pb-4">
        Veri Kaynağı: <a href="https://api.worldbank.org/v2" target="_blank" rel="noreferrer" className="underline hover:text-indigo-500">World Bank Open Data API</a>
        {' '}| Son Güncelleme: {new Date().toLocaleString('tr-TR')} | v1.0
      </div>
    </div>
  );
}
