import React from 'react';

/* ─── LoadingSpinner ─────────────────────────────────── */
export function LoadingSpinner({ text = 'Yükleniyor...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4 animate-fade-in">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-4 border-indigo-100 dark:border-slate-700" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-600 animate-spin" />
      </div>
      <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{text}</p>
    </div>
  );
}

/* ─── SkeletonCard ─────────────────────────────────── */
export function SkeletonCard() {
  return (
    <div className="card p-5 space-y-3">
      <div className="skeleton h-4 w-24" />
      <div className="skeleton h-8 w-32" />
      <div className="skeleton h-3 w-16" />
    </div>
  );
}

/* ─── ErrorAlert ─────────────────────────────────── */
export function ErrorAlert({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-4 animate-fade-in">
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-6 max-w-md w-full text-center">
        <div className="text-3xl mb-2">⚠️</div>
        <h3 className="font-semibold text-red-700 dark:text-red-400 mb-1">Veri Yüklenemedi</h3>
        <p className="text-sm text-red-600 dark:text-red-300 font-mono">{message}</p>
        {onRetry && (
          <button onClick={onRetry} className="mt-4 btn-primary text-sm">
            Tekrar Dene
          </button>
        )}
      </div>
    </div>
  );
}

/* ─── StatCard ─────────────────────────────────── */
export function StatCard({ icon, label, value, trend, trendValue, sub, loading }) {
  if (loading) return <SkeletonCard />;

  const up = trendValue > 0;
  const down = trendValue < 0;

  return (
    <div className="card p-5 hover:shadow-md hover:border-indigo-100 dark:hover:border-indigo-800 transition-all duration-200 animate-slide-up cursor-default group">
      <div className="flex items-start justify-between mb-3">
        <span className="text-2xl">{icon}</span>
        {trendValue != null && (
          <span className={`badge ${up ? 'badge-green' : down ? 'badge-red' : 'badge-yellow'}`}>
            {up ? '▲' : down ? '▼' : '—'} {Math.abs(trendValue).toFixed(1)}%
          </span>
        )}
      </div>
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">{label}</p>
      <p className="text-2xl font-bold text-slate-800 dark:text-white leading-tight font-mono">{value}</p>
      {sub && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{sub}</p>}
    </div>
  );
}

/* ─── Toast Notifications ─────────────────────────────────── */
export function ToastContainer({ toasts }) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div
          key={t.id}
          className={`
            pointer-events-auto toast-enter px-4 py-3 rounded-xl shadow-lg text-sm font-medium
            flex items-center gap-2 max-w-xs
            ${t.type === 'success' ? 'bg-emerald-600 text-white' :
              t.type === 'info'    ? 'bg-indigo-600 text-white' :
              t.type === 'error'   ? 'bg-red-600    text-white' :
                                     'bg-slate-700  text-white'}
          `}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}

/* ─── Modal ─────────────────────────────────── */
export function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  if (!isOpen) return null;

  const sizeClass = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
  }[size];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={`card w-full ${sizeClass} animate-slide-up shadow-2xl`}>
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-700">
          <h2 className="font-bold text-lg text-slate-800 dark:text-white">{title}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors"
          >
            ✕
          </button>
        </div>
        {/* Body */}
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

/* ─── ConfirmDialog ─────────────────────────────────── */
export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Sil' }) {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="card w-full max-w-sm animate-slide-up shadow-2xl">
        <div className="p-6 text-center">
          <div className="text-4xl mb-3">⚠️</div>
          <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-2">{title}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">{message}</p>
          <div className="flex gap-3 justify-center">
            <button onClick={onConfirm} className="btn-danger">{confirmLabel}</button>
            <button onClick={onClose}   className="btn-secondary">İptal</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Empty State ─────────────────────────────────── */
export function EmptyState({ icon = '📭', title = 'Henüz kayıt yok', sub = '' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center animate-fade-in">
      <div className="text-5xl mb-3">{icon}</div>
      <p className="font-semibold text-slate-600 dark:text-slate-400">{title}</p>
      {sub && <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">{sub}</p>}
    </div>
  );
}

/* ─── Page Header ─────────────────────────────────── */
export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
