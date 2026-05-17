// World Bank API base
export const WB_BASE = 'https://api.worldbank.org/v2';

// Indicators
export const INDICATORS = {
  GDP:           'NY.GDP.MKTP.CD',       // GSYH (cari USD)
  GDP_PER_CAP:   'NY.GDP.PCAP.CD',       // Kişi başı GSYH
  LIFE_EXP:      'SP.DYN.LE00.IN',       // Yaşam süresi
  INTERNET:      'IT.NET.USER.ZS',       // İnternet kullanımı %
  POPULATION:    'SP.POP.TOTL',          // Nüfus
  INFLATION:     'FP.CPI.TOTL.ZG',       // Enflasyon %
  UNEMPLOYMENT:  'SL.UEM.TOTL.ZS',       // İşsizlik %
  CO2:           'EN.ATM.CO2E.PC',       // CO2 per capita
};

export const INDICATOR_LABELS = {
  [INDICATORS.GDP]:          'GSYH (USD)',
  [INDICATORS.GDP_PER_CAP]:  'Kişi Başı GSYH',
  [INDICATORS.LIFE_EXP]:     'Yaşam Süresi',
  [INDICATORS.INTERNET]:     'İnternet Kullanımı',
  [INDICATORS.POPULATION]:   'Nüfus',
  [INDICATORS.INFLATION]:    'Enflasyon',
  [INDICATORS.UNEMPLOYMENT]: 'İşsizlik',
  [INDICATORS.CO2]:          'CO2 (kişi başı ton)',
};

// Build API URL
export function wbUrl(country, indicator, extra = '') {
  return `${WB_BASE}/country/${country}/indicator/${indicator}?format=json&per_page=30&mrv=25${extra}`;
}

// Multi-country URL (e.g. TR;US;DE)
export function wbMultiUrl(codes, indicator) {
  return `${WB_BASE}/country/${codes.join(';')}/indicator/${indicator}?format=json&per_page=200&mrv=5`;
}

// Format numbers
export function fmt(val, indicator) {
  if (val == null || val === '') return '—';
  const n = Number(val);
  if (isNaN(n)) return '—';
  switch (indicator) {
    case INDICATORS.GDP:
      if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
      if (n >= 1e9)  return `$${(n / 1e9).toFixed(1)}B`;
      return `$${n.toLocaleString('tr-TR')}`;
    case INDICATORS.POPULATION:
      if (n >= 1e9)  return `${(n / 1e9).toFixed(2)}B`;
      if (n >= 1e6)  return `${(n / 1e6).toFixed(1)}M`;
      return n.toLocaleString('tr-TR');
    case INDICATORS.LIFE_EXP:
      return `${n.toFixed(1)} yıl`;
    case INDICATORS.INTERNET:
    case INDICATORS.INFLATION:
    case INDICATORS.UNEMPLOYMENT:
      return `${n.toFixed(1)}%`;
    case INDICATORS.CO2:
      return `${n.toFixed(2)} ton`;
    case INDICATORS.GDP_PER_CAP:
      return `$${n.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}`;
    default:
      return n.toLocaleString('tr-TR', { maximumFractionDigits: 2 });
  }
}

// Get latest non-null value from WB data array
export function latestValue(arr) {
  if (!Array.isArray(arr)) return null;
  const valid = arr.filter(d => d.value != null).sort((a, b) => b.date - a.date);
  return valid[0] || null;
}

// Prepare time series [{year, value}]
export function timeSeries(arr) {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter(d => d.value != null)
    .map(d => ({ year: d.date, value: Number(d.value) }))
    .sort((a, b) => a.year - b.year);
}

// Country label helper
export function countryName(code, countries) {
  return countries.find(c => c.code === code)?.name || code;
}

// % change
export function pctChange(current, previous) {
  if (!current || !previous || previous === 0) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}
