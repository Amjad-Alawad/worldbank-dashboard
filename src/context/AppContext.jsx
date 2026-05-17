import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AppContext = createContext(null);

const COUNTRIES = [
  { code: 'TR', name: 'Türkiye' },
  { code: 'US', name: 'ABD' },
  { code: 'DE', name: 'Almanya' },
  { code: 'GB', name: 'İngiltere' },
  { code: 'FR', name: 'Fransa' },
  { code: 'JP', name: 'Japonya' },
  { code: 'CN', name: 'Çin' },
  { code: 'IN', name: 'Hindistan' },
  { code: 'BR', name: 'Brezilya' },
  { code: 'RU', name: 'Rusya' },
  { code: 'KR', name: 'Güney Kore' },
  { code: 'IT', name: 'İtalya' },
  { code: 'CA', name: 'Kanada' },
  { code: 'AU', name: 'Avustralya' },
  { code: 'MX', name: 'Meksika' },
  { code: 'ZA', name: 'Güney Afrika' },
  { code: 'NG', name: 'Nijerya' },
  { code: 'AR', name: 'Arjantin' },
  { code: 'ID', name: 'Endonezya' },
  { code: 'SA', name: 'Suudi Arabistan' },
];

export function AppProvider({ children }) {
  // Global state
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });
  const [selectedCountry, setSelectedCountry] = useState('TR');
  const [compareCountry1, setCompareCountry1] = useState('TR');
  const [compareCountry2, setCompareCountry2] = useState('US');
  const [selectedYear, setSelectedYear] = useState('2022');
  const [filters, setFilters] = useState({ search: '', sortBy: 'country', sortDir: 'asc' });
  const [toasts, setToasts] = useState([]);

  // CRUD records in localStorage
  const [records, setRecords] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wbd_records') || '[]');
    } catch { return []; }
  });

  // Contact messages in localStorage
  const [contacts, setContacts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wbd_contacts') || '[]');
    } catch { return []; }
  });

  // Dark mode effect
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  // Persist records
  useEffect(() => {
    localStorage.setItem('wbd_records', JSON.stringify(records.slice(0, 100)));
  }, [records]);

  // Persist contacts
  useEffect(() => {
    localStorage.setItem('wbd_contacts', JSON.stringify(contacts));
  }, [contacts]);

  // Toast system
  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  // CRUD operations
  const addRecord = useCallback((data) => {
    const newRecord = { ...data, id: Date.now(), createdAt: new Date().toISOString() };
    setRecords(prev => [newRecord, ...prev].slice(0, 100));
    addToast('✓ Veri başarıyla eklendi!', 'success');
    return newRecord;
  }, [addToast]);

  const updateRecord = useCallback((id, data) => {
    setRecords(prev => prev.map(r => r.id === id ? { ...r, ...data, updatedAt: new Date().toISOString() } : r));
    addToast('✓ Veri başarıyla güncellendi!', 'success');
  }, [addToast]);

  const deleteRecord = useCallback((id) => {
    setRecords(prev => prev.filter(r => r.id !== id));
    addToast('✓ Veri başarıyla silindi!', 'info');
  }, [addToast]);

  const addContact = useCallback((data) => {
    const newContact = { ...data, id: Date.now(), createdAt: new Date().toISOString() };
    setContacts(prev => [newContact, ...prev]);
    addToast('✓ Mesajınız kaydedildi!', 'success');
    return newContact;
  }, [addToast]);

  const value = {
    // Theme
    darkMode, setDarkMode,
    // Selections
    selectedCountry, setSelectedCountry,
    compareCountry1, setCompareCountry1,
    compareCountry2, setCompareCountry2,
    selectedYear, setSelectedYear,
    filters, setFilters,
    // Data
    countries: COUNTRIES,
    records, addRecord, updateRecord, deleteRecord,
    contacts, addContact,
    // UI
    toasts, addToast,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export { COUNTRIES };
