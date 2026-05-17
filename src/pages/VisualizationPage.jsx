import React, { useState, useMemo } from 'react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { useApp } from '../context/AppContext.jsx';
import useApi from '../hooks/useApi.js';
import { wbUrl, wbMultiUrl, INDICATORS, INDICATOR_LABELS, fmt, latestValue, timeSeries, countryName } from '../utils/worldbank.js';
import { LoadingSpinner, ErrorAlert, PageHeader } from '../components/UI.jsx';

const CHART_COLORS = ['#4f46e5','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#84cc16'];
const COUNTRY_CODES = ['TR','US','DE','GB','FR','JP','CN','IN','BR','RU'];

const CHART_OPTIONS = [
  { value: 'line-gdp',     label: '📈 GSYH Zaman Serisi (Line)' },
  { value: 'line-life',    label: '❤️ Yaşam Süresi Trendi (Line)' },
  { value: 'area-internet',label: '🌐 İnternet Kullanımı (Area)' },
  { value: 'bar-compare',  label: '📊 Ülke Karşılaştırma (Bar)' },
  { value: 'pie-gdp',      label: '🥧 GSYH Dağılımı (Pie)' },
  { value: 'bar-inflation',label: '📉 Enflasyon Karşılaştırma (Bar)' },
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="card px-3 py-2 text-xs shadow-xl border border-slate-200 dark:border-slate-600">
      <p className="font-semibold text-slate-700 dark:text-slate-200 mb-1">📅 {label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || p.fill }} className="font-mono">
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) : p.value}
        </p>
      ))}
    </div>
  );
}

function PieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="card px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold">{p.name}</p>
      <p className="font-mono text-slate-600 dark:text-slate-300">{p.value.toLocaleString('tr-TR')} USD</p>
      <p className="text-slate-400">%{(p.percent * 100).toFixed(1)}</p>
    </div>
  );
}

export default function VisualizationPage() {
  const { selectedCountry, setSelectedCountry, countries } = useApp();
  const [chart1, setChart1] = useState('line-gdp');
  const [chart2, setChart2] = useState('bar-compare');

  // Data fetches
  const gdpUrl    = wbUrl(selectedCountry, INDICATORS.GDP);
  const lifeUrl   = wbUrl(selectedCountry, INDICATORS.LIFE_EXP);
  const netUrl    = wbUrl(selectedCountry, INDICATORS.INTERNET);
  const inflMulti = wbMultiUrl(COUNTRY_CODES, INDICATORS.INFLATION);
  const gdpMulti  = wbMultiUrl(COUNTRY_CODES, INDICATORS.GDP);

  const { data: gdpData,  loading: l1, error: e1 } = useApi(gdpUrl);
  const { data: lifeData, loading: l2, error: e2 } = useApi(lifeUrl);
  const { data: netData,  loading: l3, error: e3 } = useApi(netUrl);
  const { data: inflData, loading: l4, error: e4 } = useApi(inflMulti);
  const { data: gdpMultiData, loading: l5, error: e5 } = useApi(gdpMulti);

  // Series
  const gdpSeries   = useMemo(() => timeSeries(gdpData),  [gdpData]);
  const lifeSeries  = useMemo(() => timeSeries(lifeData), [lifeData]);
  const netSeries   = useMemo(() => timeSeries(netData),  [netData]);

  // Multi-country bar data: inflation latest
  const inflBarData = useMemo(() => {
    if (!inflData) return [];
    const grouped = {};
    inflData.forEach(d => { const id = d.country?.id || d.countryiso3code; if (!grouped[id]) grouped[id] = []; grouped[id].push(d); });
    return COUNTRY_CODES.map(code => ({
      name: countryName(code, countries),
      Enflasyon: latestValue(grouped[code])?.value ?? 0,
    })).filter(d => d.Enflasyon > 0).sort((a,b) => b.Enflasyon - a.Enflasyon);
  }, [inflData, countries]);

  // GDP multi bar data
  const gdpBarData = useMemo(() => {
    if (!gdpMultiData) return [];
    const grouped = {};
    gdpMultiData.forEach(d => { const id = d.country?.id || d.countryiso3code; if (!grouped[id]) grouped[id] = []; grouped[id].push(d); });
    return COUNTRY_CODES.map(code => ({
      name: countryName(code, countries),
      code,
      value: latestValue(grouped[code])?.value ?? 0,
    })).filter(d => d.value > 0).sort((a,b) => b.value - a.value);
  }, [gdpMultiData, countries]);

  // Pie chart: GDP distribution top 8
  const pieData = useMemo(() => gdpBarData.slice(0, 8).map(d => ({
    name: d.name,
    value: Math.round(d.value / 1e9),
  })), [gdpBarData]);

  const anyLoading = l1 || l2 || l3 || l4 || l5;
  const anyError   = e1 || e2 || e3 || e4 || e5;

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

  function renderChart(type, id) {
    if (anyLoading) return <LoadingSpinner text="Grafik yükleniyor..." />;
    if (anyError)   return <ErrorAlert message={anyError.message} />;

    switch (type) {
      case 'line-gdp':
        return (
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={gdpSeries} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickFormatter={v => v >= 1e12 ? `$${(v/1e12).toFixed(1)}T` : `$${(v/1e9).toFixed(0)}B`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="value" name="GSYH (USD)" stroke="#4f46e5" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        );
      case 'line-life':
        return (
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={lifeSeries} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis domain={['auto','auto']} tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="value" name="Yaşam Süresi (yıl)" stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        );
      case 'area-internet':
        return (
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={netSeries} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="netGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#4f46e5" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} tickFormatter={v => `${v}%`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="value" name="İnternet Kullanımı (%)" stroke="#4f46e5" fill="url(#netGrad)" strokeWidth={2.5} activeDot={{ r: 6 }} />
            </AreaChart>
          </ResponsiveContainer>
        );
      case 'bar-compare':
        return (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={gdpBarData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickFormatter={v => v >= 1e12 ? `$${(v/1e12).toFixed(1)}T` : `$${(v/1e9).toFixed(0)}B`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="value" name="GSYH (USD)" radius={[4,4,0,0]}>
                {gdpBarData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );
      case 'pie-gdp':
        return (
          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} label={({ name, percent }) => `${name} %${(percent*100).toFixed(1)}`}>
                {pieData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Pie>
              <Tooltip content={<PieTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        );
      case 'bar-inflation':
        return (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={inflBarData} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} tickFormatter={v => `${v}%`} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} width={70} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Enflasyon" name="Enflasyon (%)" radius={[0,4,4,0]}>
                {inflBarData.map((d, i) => <Cell key={i} fill={d.Enflasyon > 10 ? '#ef4444' : d.Enflasyon > 5 ? '#f59e0b' : '#10b981'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );
      default:
        return null;
    }
  }

  const chartTitle = (type) => CHART_OPTIONS.find(o => o.value === type)?.label || '';

  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader
        title="📊 Grafik & Görselleştirme"
        subtitle="Farklı grafik türleriyle veri görselleştirme"
        actions={
          <select
            value={selectedCountry}
            onChange={e => setSelectedCountry(e.target.value)}
            className="input-field w-auto"
            aria-label="Ülke seçimi"
          >
            {countries.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        }
      />

      {/* Chart 1 */}
      <div className="card p-5" id="viz-chart1">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h2 className="section-title">{chartTitle(chart1)}</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">World Bank Open Data</p>
          </div>
          <div className="flex items-center gap-2">
            <select value={chart1} onChange={e => setChart1(e.target.value)} className="input-field w-auto text-xs">
              {CHART_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <button onClick={() => downloadChart('viz-chart1', 'grafik-1')} className="btn-secondary text-xs" title="PNG İndir">📥</button>
          </div>
        </div>
        {renderChart(chart1, 'viz-chart1')}
      </div>

      {/* Chart 2 */}
      <div className="card p-5" id="viz-chart2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h2 className="section-title">{chartTitle(chart2)}</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">World Bank Open Data</p>
          </div>
          <div className="flex items-center gap-2">
            <select value={chart2} onChange={e => setChart2(e.target.value)} className="input-field w-auto text-xs">
              {CHART_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <button onClick={() => downloadChart('viz-chart2', 'grafik-2')} className="btn-secondary text-xs" title="PNG İndir">📥</button>
          </div>
        </div>
        {renderChart(chart2, 'viz-chart2')}
      </div>

      {/* Chart legend info */}
      <div className="card p-4 text-sm text-slate-500 dark:text-slate-400">
        <p>💡 <strong>İpucu:</strong> Grafik türlerini yukarıdaki dropdown'dan değiştirebilirsiniz. PNG İndir butonuyla grafiği kayıt edebilirsiniz. Tüm veriler World Bank Open Data API'sinden gerçek zamanlı çekilmektedir.</p>
      </div>
    </div>
  );
}
