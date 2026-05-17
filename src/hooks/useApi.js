import { useState, useEffect, useRef } from 'react';

const TIMEOUT_MS = 10000;
const cache = {};

export default function useApi(url, options = {}) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(!!url);
  const [error, setError]     = useState(null);
  const abortRef = useRef(null);

  useEffect(() => {
    if (!url) { setLoading(false); return; }

    // Return cached
    if (cache[url]) {
      setData(cache[url]);
      setLoading(false);
      setError(null);
      return;
    }

    // Abort previous
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      const timeout = setTimeout(() => {
        controller.abort();
      }, TIMEOUT_MS);

      try {
        const res = await fetch(url, {
          signal: controller.signal,
          ...options,
        });

        clearTimeout(timeout);

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        }

        const json = await res.json();

        // World Bank API returns [metadata, data] array
        const result = Array.isArray(json) ? json[1] : json;

        if (!result || (Array.isArray(result) && result.length === 0)) {
          throw new Error('API boş veri döndürdü');
        }

        cache[url] = result;
        setData(result);
        setError(null);
      } catch (err) {
        clearTimeout(timeout);
        if (err.name === 'AbortError') {
          setError({ message: 'Zaman aşımı: İstek 10 saniyede tamamlanamadı.' });
        } else {
          setError({ message: err.message || 'Veri yüklenemedi', timestamp: new Date().toLocaleString('tr-TR') });
        }
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    return () => {
      abortRef.current?.abort();
    };
  }, [url]); // eslint-disable-line

  const refetch = () => {
    delete cache[url];
    setData(null);
    setLoading(true);
    setError(null);
  };

  return { data, loading, error, refetch };
}
