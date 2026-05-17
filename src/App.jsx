import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { LoadingSpinner, ToastContainer } from './components/UI.jsx';
import { useApp } from './context/AppContext.jsx';

// Lazy-loaded pages
const HomePage         = lazy(() => import('./pages/HomePage.jsx'));
const TablePage        = lazy(() => import('./pages/TablePage.jsx'));
const ComparisonPage   = lazy(() => import('./pages/ComparisonPage.jsx'));
const ManagementPage   = lazy(() => import('./pages/ManagementPage.jsx'));
const VisualizationPage= lazy(() => import('./pages/VisualizationPage.jsx'));
const AboutPage        = lazy(() => import('./pages/AboutPage.jsx'));

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="text-6xl">🌍</div>
      <h2 className="text-2xl font-bold text-slate-700 dark:text-slate-200">404 — Sayfa Bulunamadı</h2>
      <a href="/" className="btn-primary">Ana Sayfaya Dön</a>
    </div>
  );
}

export default function App() {
  const { toasts } = useApp();

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
        <Navbar />

        <main
          className="max-w-7xl mx-auto px-4 sm:px-6 py-6"
          id="main-content"
          role="main"
        >
          <Suspense fallback={<LoadingSpinner text="Sayfa yükleniyor..." />}>
            <Routes>
              <Route path="/"              element={<HomePage />} />
              <Route path="/table"         element={<TablePage />} />
              <Route path="/comparison"    element={<ComparisonPage />} />
              <Route path="/management"    element={<ManagementPage />} />
              <Route path="/visualization" element={<VisualizationPage />} />
              <Route path="/about"         element={<AboutPage />} />
              <Route path="*"              element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>

        <ToastContainer toasts={toasts} />
      </div>
    </ErrorBoundary>
  );
}
