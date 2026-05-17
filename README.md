# 🌍 Dünya Kalkınma Gösterge Paneli
### YBS314 — İnternet ve Web Tasarımı | Final Projesi

---

## 📋 Proje Özeti

World Bank Open Data API kullanılarak geliştirilen, ülkelerin ekonomik ve sosyal göstergelerini gerçek zamanlı izleyen tam fonksiyonel bir React dashboard uygulaması.

---

## 🚀 Kurulum ve Çalıştırma

```bash
# 1. Bağımlılıkları kur
npm install

# 2. Geliştirme sunucusunu başlat
npm run dev

# 3. Tarayıcıda aç
# http://localhost:5173

# 4. Production build
npm run build
```

---

## 🛠️ Teknoloji Stack

| Katman | Teknoloji |
|--------|-----------|
| Framework | React 18 + Vite |
| Styling | Tailwind CSS 3 |
| State Management | Context API (useState, useEffect, useContext) |
| Routing | React Router v6 |
| Grafikler | Recharts (Line, Bar, Area, Pie, Radar) |
| Form & Validasyon | react-hook-form |
| API | World Bank Open Data REST API |
| Depolama | LocalStorage (JSON) |

---

## 📊 API Bilgisi

- **API:** World Bank Open Data API
- **Base URL:** `https://api.worldbank.org/v2`
- **Format:** JSON
- **Auth:** Gereksiz (açık API)
- **Kapsam:** 200+ ülke, 100+ yıl veri
- **Lisans:** Creative Commons CC BY 4.0

### Kullanılan Göstergeler

| Kod | Açıklama |
|-----|----------|
| `NY.GDP.MKTP.CD` | GSYH (cari USD) |
| `NY.GDP.PCAP.CD` | Kişi Başı GSYH |
| `SP.DYN.LE00.IN` | Yaşam Süresi |
| `IT.NET.USER.ZS` | İnternet Kullanımı (%) |
| `SP.POP.TOTL` | Toplam Nüfus |
| `FP.CPI.TOTL.ZG` | Enflasyon (%) |
| `SL.UEM.TOTL.ZS` | İşsizlik Oranı (%) |

---

## 📄 Sayfa Yapısı (6 Sayfa)

1. **Dashboard (/)** — Stat card'lar + Line & Bar grafikler
2. **Veri Tablosu (/table)** — Sıralama, sayfalama, arama, CSV export
3. **Karşılaştırma (/comparison)** — İki ülke yan yana, Bar + Radar grafik
4. **Veri Yönetimi (/management)** — Tam CRUD, modal form, localStorage
5. **Grafikler (/visualization)** — Line, Bar, Area, Pie, Radar
6. **Hakkında (/about)** — Proje bilgisi + İletişim formu

---

## ✅ Kriter Kontrol Listesi

- [x] React 18 (Functional Components + Hooks)
- [x] useState, useEffect, useContext kullanıldı
- [x] Tailwind CSS ile Responsive Design (Mobile-First)
- [x] Hamburger menü (mobilde açılıp kapanır)
- [x] Context API ile global state
- [x] fetch() + async/await + try-catch
- [x] Error handling (hata mesajları)
- [x] Loading state (Spinner/Skeleton)
- [x] Error Boundary bileşeni
- [x] Recharts: Line, Bar, Area, Pie, Radar
- [x] Tooltip (grafiklerde)
- [x] PNG indirme desteği
- [x] Veri tablosu: Sorting, Pagination, Search
- [x] Aksiyonlar (Düzenle, Sil)
- [x] Modal formlar
- [x] Client-side validasyon (react-hook-form)
- [x] Hata mesajları kırmızı, inline
- [x] LocalStorage CRUD (max 100 kayıt)
- [x] 4 Stat Card (GSYH, Yaşam Süresi, İnternet, Nüfus)
- [x] Karşılaştırma sayfası (dropdown + hesaplama)
- [x] SEO meta etiketleri (title, description, og, twitter)
- [x] JSON-LD structured data
- [x] Dark / Light mode
- [x] İletişim formu (localStorage'a kaydeder)
- [x] CSV ve JSON export

---

## 📁 Proje Yapısı

```
worldbank-dashboard/
├── public/
│   └── favicon.svg
├── src/
│   ├── context/
│   │   └── AppContext.jsx      # Global state (Context API)
│   ├── hooks/
│   │   └── useApi.js           # Custom API hook
│   ├── utils/
│   │   └── worldbank.js        # API URL builder + formatters
│   ├── components/
│   │   ├── Navbar.jsx          # Responsive navbar + hamburger
│   │   ├── UI.jsx              # StatCard, Modal, Toast, vb.
│   │   └── ErrorBoundary.jsx   # Class component error boundary
│   ├── pages/
│   │   ├── HomePage.jsx        # Dashboard
│   │   ├── TablePage.jsx       # Veri Tablosu
│   │   ├── ComparisonPage.jsx  # Karşılaştırma
│   │   ├── ManagementPage.jsx  # CRUD Yönetimi
│   │   ├── VisualizationPage.jsx # Grafikler
│   │   └── AboutPage.jsx       # Hakkında + İletişim
│   ├── App.jsx                 # Router
│   ├── main.jsx                # Entry point
│   └── index.css              # Tailwind + custom styles
├── index.html                  # SEO meta etiketleri
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

---

## 👨‍💻 Geliştirici

YBS314 — İnternet ve Web Tasarımı Final Projesi  
Dünya Kalkınma Gösterge Paneli | World Bank API  
Mayıs 2026
