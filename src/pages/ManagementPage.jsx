import React, { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useApp } from '../context/AppContext.jsx';
import { INDICATORS, INDICATOR_LABELS } from '../utils/worldbank.js';
import { Modal, ConfirmDialog, EmptyState, PageHeader } from '../components/UI.jsx';

const INDICATOR_OPTIONS = Object.entries(INDICATOR_LABELS).map(([k, v]) => ({ value: k, label: v }));
const PER_PAGE = 10;

function RecordForm({ defaultValues, onSave, onClose, isEdit }) {
  const { countries } = useApp();
  const {
    register, handleSubmit, formState: { errors, isValid }
  } = useForm({
    defaultValues: defaultValues || { country: '', indicator: INDICATORS.GDP, value: '', date: '', notes: '' },
    mode: 'onChange',
  });

  const onSubmit = (data) => onSave(data);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* Country */}
      <div>
        <label className="label">Ülke <span className="text-red-500">*</span></label>
        <select
          {...register('country', { required: 'Ülke seçimi zorunlu' })}
          className={`input-field ${errors.country ? 'input-error' : ''}`}
        >
          <option value="">— Ülke seçin —</option>
          {countries.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
        {errors.country && <p className="error-msg">⚠ {errors.country.message}</p>}
      </div>

      {/* Indicator */}
      <div>
        <label className="label">Gösterge <span className="text-red-500">*</span></label>
        <select
          {...register('indicator', { required: 'Gösterge seçimi zorunlu' })}
          className={`input-field ${errors.indicator ? 'input-error' : ''}`}
        >
          {INDICATOR_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {errors.indicator && <p className="error-msg">⚠ {errors.indicator.message}</p>}
      </div>

      {/* Value */}
      <div>
        <label className="label">Değer <span className="text-red-500">*</span></label>
        <input
          type="number"
          step="any"
          placeholder="0.00"
          {...register('value', {
            required: 'Değer zorunlu',
            min: { value: 0, message: '0\'dan büyük bir değer girin' },
            max: { value: 1e15, message: 'Değer çok büyük' },
          })}
          className={`input-field ${errors.value ? 'input-error' : ''}`}
        />
        {errors.value && <p className="error-msg">⚠ {errors.value.message}</p>}
      </div>

      {/* Date */}
      <div>
        <label className="label">Tarih <span className="text-red-500">*</span></label>
        <input
          type="date"
          {...register('date', { required: 'Tarih seçimi zorunlu' })}
          className={`input-field ${errors.date ? 'input-error' : ''}`}
          max={new Date().toISOString().split('T')[0]}
        />
        {errors.date && <p className="error-msg">⚠ {errors.date.message}</p>}
      </div>

      {/* Notes */}
      <div>
        <label className="label">Notlar <span className="text-slate-400">(isteğe bağlı)</span></label>
        <textarea
          rows={2}
          {...register('notes', { maxLength: { value: 500, message: 'En fazla 500 karakter' } })}
          className="input-field resize-none"
          placeholder="Ekstra bilgi..."
        />
        {errors.notes && <p className="error-msg">⚠ {errors.notes.message}</p>}
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={!isValid}
          className="btn-primary flex-1"
        >
          {isEdit ? '💾 Güncelle' : '➕ Kaydet'}
        </button>
        <button type="button" onClick={onClose} className="btn-secondary flex-1">
          İptal
        </button>
      </div>
    </form>
  );
}

export default function ManagementPage() {
  const { records, addRecord, updateRecord, deleteRecord, countries } = useApp();
  const [page, setPage]           = useState(1);
  const [search, setSearch]       = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editRecord, setEditRecord] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const countryName = (code) => countries.find(c => c.code === code)?.name || code;

  // Filter records
  const filtered = useMemo(() => {
    if (!search.trim()) return records;
    const q = search.toLowerCase();
    return records.filter(r =>
      countryName(r.country).toLowerCase().includes(q) ||
      r.country?.toLowerCase().includes(q) ||
      (INDICATOR_LABELS[r.indicator] || '').toLowerCase().includes(q) ||
      (r.notes || '').toLowerCase().includes(q)
    );
  }, [records, search, countries]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const curPage    = Math.min(page, totalPages);
  const paginated  = filtered.slice((curPage - 1) * PER_PAGE, curPage * PER_PAGE);

  const openAdd  = () => { setEditRecord(null); setShowModal(true); };
  const openEdit = (rec) => { setEditRecord(rec); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setEditRecord(null); };

  const handleSave = (data) => {
    if (editRecord) updateRecord(editRecord.id, data);
    else addRecord(data);
    closeModal();
  };

  const confirmDelete = () => {
    if (deleteTarget) { deleteRecord(deleteTarget.id); setDeleteTarget(null); }
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(records, null, 2)], { type: 'application/json' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'kayitlar.json'; link.click();
  };

  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader
        title="🗄️ Veri Yönetimi (CRUD)"
        subtitle={`${records.length} kayıt — LocalStorage'da saklanıyor`}
        actions={
          <div className="flex items-center gap-2">
            <button onClick={exportJSON} className="btn-secondary text-sm">📤 JSON</button>
            <button onClick={openAdd} className="btn-primary text-sm">➕ Yeni Ekle</button>
          </div>
        }
      />

      {/* Search */}
      <div className="card p-4">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          <input
            type="text"
            placeholder="Kayıt ara (ülke, gösterge, not)..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="input-field pl-9"
          />
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {records.length === 0 ? (
          <div className="py-12">
            <EmptyState
              icon="📝"
              title="Henüz kayıt yok"
              sub="'Yeni Ekle' butonuna tıklayarak ilk kaydınızı oluşturun"
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-100 dark:border-slate-700">
                    <th className="text-left px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">#</th>
                    <th className="text-left px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Ülke</th>
                    <th className="text-left px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Gösterge</th>
                    <th className="text-left px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Değer</th>
                    <th className="text-left px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Tarih</th>
                    <th className="text-left px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                  {paginated.length === 0 ? (
                    <tr><td colSpan={6} className="py-8 text-center text-slate-400">Sonuç bulunamadı</td></tr>
                  ) : paginated.map((rec, i) => (
                    <tr key={rec.id} className="data-row transition-colors">
                      <td className="px-4 py-3 text-slate-400 font-mono text-xs">
                        {(curPage - 1) * PER_PAGE + i + 1}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-slate-500 mr-2">
                          {rec.country}
                        </span>
                        <span className="font-medium text-slate-700 dark:text-slate-200">{countryName(rec.country)}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 text-xs">
                        {INDICATOR_LABELS[rec.indicator] || rec.indicator}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-slate-800 dark:text-slate-100">
                        {Number(rec.value).toLocaleString('tr-TR', { maximumFractionDigits: 4 })}
                      </td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400 text-xs">
                        {rec.date}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => openEdit(rec)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-xs font-medium transition-colors"
                            title="Düzenle"
                          >✏️ Düzenle</button>
                          <button
                            onClick={() => setDeleteTarget(rec)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 text-xs font-medium transition-colors"
                            title="Sil"
                          >🗑️ Sil</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {filtered.length} kayıt | Sayfa {curPage}/{totalPages}
              </p>
              <div className="flex items-center gap-1">
                <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={curPage===1} className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40">‹ Önceki</button>
                <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={curPage===totalPages} className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40">Sonraki ›</button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* LocalStorage info */}
      <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-2xl p-4 text-sm text-indigo-700 dark:text-indigo-300">
        💡 Tüm kayıtlar tarayıcınızın LocalStorage alanında saklanmaktadır. Maksimum 100 kayıt tutulabilir. Mevcut: <strong>{records.length}/100</strong>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editRecord ? '✏️ Kaydı Düzenle' : '➕ Yeni Veri Ekle'}
        size="md"
      >
        <RecordForm
          defaultValues={editRecord ? {
            country:   editRecord.country,
            indicator: editRecord.indicator,
            value:     editRecord.value,
            date:      editRecord.date,
            notes:     editRecord.notes || '',
          } : null}
          onSave={handleSave}
          onClose={closeModal}
          isEdit={!!editRecord}
        />
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Kaydı Sil"
        message={deleteTarget
          ? `"${countries.find(c => c.code === deleteTarget.country)?.name || deleteTarget.country} — ${deleteTarget.date}" kaydı silinecek. Bu işlem geri alınamaz.`
          : ''}
        confirmLabel="🗑️ Evet, Sil"
      />
    </div>
  );
}
