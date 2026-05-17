import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useApp } from '../context/AppContext.jsx';
import { PageHeader } from '../components/UI.jsx';

function ContactForm() {
  const { addContact, addToast } = useApp();
  const [submitted, setSubmitted] = useState(false);

  const {
    register, handleSubmit, reset,
    formState: { errors, isValid }
  } = useForm({ mode: 'onChange' });

  const onSubmit = (data) => {
    addContact(data);
    setSubmitted(true);
    reset();
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {submitted && (
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl px-4 py-3 text-emerald-700 dark:text-emerald-300 text-sm font-medium animate-slide-up">
          ✓ Mesajınız başarıyla kaydedildi! LocalStorage'a eklendi.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Ad Soyad <span className="text-red-500">*</span></label>
          <input
            type="text"
            placeholder="Adınız Soyadınız"
            {...register('name', {
              required: 'Ad Soyad zorunlu',
              minLength: { value: 3, message: 'En az 3 karakter' }
            })}
            className={`input-field ${errors.name ? 'input-error' : ''}`}
          />
          {errors.name && <p className="error-msg">⚠ {errors.name.message}</p>}
        </div>
        <div>
          <label className="label">E-posta <span className="text-red-500">*</span></label>
          <input
            type="email"
            placeholder="ornek@email.com"
            {...register('email', {
              required: 'E-posta zorunlu',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Geçerli bir e-posta adresi girin'
              }
            })}
            className={`input-field ${errors.email ? 'input-error' : ''}`}
          />
          {errors.email && <p className="error-msg">⚠ {errors.email.message}</p>}
        </div>
      </div>

      <div>
        <label className="label">Konu <span className="text-red-500">*</span></label>
        <input
          type="text"
          placeholder="Mesajınızın konusu"
          {...register('subject', {
            required: 'Konu zorunlu',
            minLength: { value: 5, message: 'En az 5 karakter' }
          })}
          className={`input-field ${errors.subject ? 'input-error' : ''}`}
        />
        {errors.subject && <p className="error-msg">⚠ {errors.subject.message}</p>}
      </div>

      <div>
        <label className="label">Mesaj <span className="text-red-500">*</span></label>
        <textarea
          rows={4}
          placeholder="Mesajınızı buraya yazın..."
          {...register('message', {
            required: 'Mesaj zorunlu',
            minLength: { value: 10, message: 'En az 10 karakter yazın' }
          })}
          className={`input-field resize-none ${errors.message ? 'input-error' : ''}`}
        />
        {errors.message && <p className="error-msg">⚠ {errors.message.message}</p>}
      </div>

      <button
        type="submit"
        disabled={!isValid}
        className="btn-primary w-full"
      >
        📨 Mesajı Gönder
      </button>
      <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
        ✓ Mesajınız tarayıcınızın LocalStorage alanında saklanacaktır.
      </p>
    </form>
  );
}

export default function AboutPage() {
  const { contacts } = useApp();

  const techStack = [
    { label: 'Framework',     value: 'React 18 + Vite' },
    { label: 'Styling',       value: 'Tailwind CSS 3' },
    { label: 'State',         value: 'Context API + useState/useEffect' },
    { label: 'Grafikler',     value: 'Recharts' },
    { label: 'Form',          value: 'react-hook-form' },
    { label: 'Routing',       value: 'React Router v6' },
    { label: 'Veri Depolama', value: 'LocalStorage (JSON)' },
    { label: 'API',           value: 'World Bank Open Data' },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="ℹ️ Hakkında"
        subtitle="Proje bilgileri ve teknik detaylar"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column */}
        <div className="space-y-5">
          {/* Project info */}
          <div className="card p-6">
            <h2 className="section-title mb-3">📊 Proje Tanımı</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Bu uygulama, <strong>World Bank Open Data API</strong>'sini kullanarak Türkiye ve 
              dünyanın önde gelen ülkelerinin ekonomik ve sosyal göstergelerini gerçek zamanlı 
              olarak izleyen, interaktif bir dashboard uygulamasıdır.
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
              GSYH, yaşam süresi, internet kullanım oranı, nüfus, enflasyon ve işsizlik verileri 
              çeşitli grafik türleriyle görselleştirilmekte; ülkeler arası karşılaştırma yapılabilmektedir.
            </p>
          </div>

          {/* API info */}
          <div className="card p-6">
            <h2 className="section-title mb-3">📡 Veri Kaynağı</h2>
            <div className="space-y-2 text-sm">
              {[
                { k: 'API URL',            v: 'https://api.worldbank.org/v2' },
                { k: 'Format',             v: 'JSON (REST API)' },
                { k: 'Güncelleme Sıklığı', v: 'Yıllık (World Bank veritabanı)' },
                { k: 'Veri Sağlayıcı',     v: 'World Bank Group' },
                { k: 'Lisans',             v: 'CC BY 4.0 (Açık Veri)' },
                { k: 'Kapsam',             v: '200+ ülke, 100+ yıl' },
              ].map(({ k, v }) => (
                <div key={k} className="flex flex-col sm:flex-row sm:items-center gap-1">
                  <span className="text-slate-500 dark:text-slate-400 font-medium w-40 flex-shrink-0">{k}:</span>
                  <span className="text-slate-700 dark:text-slate-200 font-mono text-xs break-all">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tech stack */}
          <div className="card p-6">
            <h2 className="section-title mb-3">🛠️ Teknik Detaylar</h2>
            <div className="space-y-2">
              {techStack.map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between text-sm py-1.5 border-b border-slate-50 dark:border-slate-700/50 last:border-0">
                  <span className="text-slate-500 dark:text-slate-400">{label}</span>
                  <span className="badge badge-blue font-mono text-xs">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Features */}
          <div className="card p-6">
            <h2 className="section-title mb-3">✨ Özellikler</h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              {[
                '🌍 Gerçek zamanlı World Bank API entegrasyonu',
                '📊 Line, Bar, Area, Pie, Radar grafik türleri',
                '⚖️ Ülkeler arası karşılaştırma',
                '📋 Sıralama, sayfalama ve arama destekli tablo',
                '🗄️ Tam CRUD işlemleri (localStorage)',
                '🌙 Dark / Light tema geçişi',
                '📱 Tam responsive (Mobile-First) tasarım',
                '🔍 SEO meta etiketleri ve JSON-LD',
                '⚡ Hata yönetimi ve loading state\'leri',
                '📥 PNG ve CSV/JSON indirme desteği',
              ].map(f => (
                <li key={f} className="flex items-start gap-2">{f}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Contact form */}
          <div className="card p-6">
            <h2 className="section-title mb-4">📧 İletişim Formu</h2>
            <ContactForm />
          </div>

          {/* Saved messages count */}
          {contacts.length > 0 && (
            <div className="card p-5">
              <h2 className="section-title mb-3">💬 Kaydedilen Mesajlar</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                LocalStorage'da <strong>{contacts.length}</strong> mesaj kayıtlı.
              </p>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {contacts.slice(0, 5).map(c => (
                  <div key={c.id} className="bg-slate-50 dark:bg-slate-700/40 rounded-xl px-4 py-3 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">{c.name}</span>
                      <span className="text-slate-400">{new Date(c.createdAt).toLocaleDateString('tr-TR')}</span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400">{c.subject}</p>
                  </div>
                ))}
                {contacts.length > 5 && (
                  <p className="text-xs text-slate-400 text-center">+{contacts.length - 5} mesaj daha...</p>
                )}
              </div>
            </div>
          )}

          {/* Course info */}
          <div className="card p-6 bg-gradient-to-br from-indigo-50 to-slate-50 dark:from-indigo-900/20 dark:to-slate-800 border-indigo-100 dark:border-indigo-800">
            <h2 className="section-title mb-3 text-indigo-700 dark:text-indigo-300">🎓 Proje Bilgileri</h2>
            <div className="space-y-2 text-sm">
              {[
                { k: 'Ders',      v: 'YBS314 - İnternet ve Web Tasarımı' },
                { k: 'Proje',     v: 'Dünya Kalkınma Gösterge Paneli' },
                { k: 'API',       v: 'World Bank Open Data (No.2)' },
                { k: 'Deadline',  v: '18 Mayıs 2026 23:59' },
              ].map(({ k, v }) => (
                <div key={k} className="flex flex-col gap-0.5">
                  <span className="text-indigo-500 dark:text-indigo-400 font-medium text-xs">{k}</span>
                  <span className="text-slate-700 dark:text-slate-200">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-slate-400 dark:text-slate-600 py-4 border-t border-slate-100 dark:border-slate-800">
        v1.0 © 2026 | YBS314 Final Projesi | Veri: World Bank Open Data CC BY 4.0 | MIT License
      </div>
    </div>
  );
}
