import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MuseumLayout } from './components/MuseumLayout';
import { LanguageProvider } from './i18n/LanguageContext';

const DiscoverPage = lazy(() => import('./pages/DiscoverPage').then((m) => ({ default: m.DiscoverPage })));
const UniversePage = lazy(() => import('./pages/UniversePage').then((m) => ({ default: m.UniversePage })));
const QuantumPage = lazy(() => import('./pages/QuantumPage').then((m) => ({ default: m.QuantumPage })));
const WavesPage = lazy(() => import('./pages/WavesPage').then((m) => ({ default: m.WavesPage })));
const ElectricAgePage = lazy(() => import('./pages/ElectricAgePage').then((m) => ({ default: m.ElectricAgePage })));
const GreatMindsPage = lazy(() => import('./pages/GreatMindsPage').then((m) => ({ default: m.GreatMindsPage })));
const TimelinePage = lazy(() => import('./pages/TimelinePage').then((m) => ({ default: m.TimelinePage })));
const ScienceLabPage = lazy(() => import('./pages/ScienceLabPage').then((m) => ({ default: m.ScienceLabPage })));

const GalleryFallback: React.FC = () => (
  <div className="museum-container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
    <div className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--accent-gold)', letterSpacing: '0.18em' }}>
      ENTERING GALLERY…
    </div>
  </div>
);

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <MuseumLayout>
          <Suspense fallback={<GalleryFallback />}>
            <Routes>
              <Route path="/" element={<DiscoverPage />} />
              <Route path="/universe" element={<UniversePage />} />
              <Route path="/einstein" element={<Navigate to="/great-minds" replace />} />
              <Route path="/quantum" element={<QuantumPage />} />
              <Route path="/waves" element={<WavesPage />} />
              <Route path="/electric-age" element={<ElectricAgePage />} />
              <Route path="/great-minds" element={<GreatMindsPage />} />
              <Route path="/timeline" element={<TimelinePage />} />
              <Route path="/lab" element={<ScienceLabPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </MuseumLayout>
      </BrowserRouter>
    </LanguageProvider>
  );
};

export default App;
