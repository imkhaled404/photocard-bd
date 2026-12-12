import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdSenseModal from './components/AdSenseModal';
import BrandModal from './components/BrandModal';
import CreatorFrameModal from './components/CreatorFrameModal';
import MyCreationsModal from './components/MyCreationsModal';
import HomePage from './pages/HomePage';
import PhotoFramesPage from './pages/PhotoFramesPage';
import TemplatesPage from './pages/TemplatesPage';
import NewsCardMakerPage from './pages/NewsCardMakerPage';
import VideoNewsEditorPage from './pages/VideoNewsEditorPage';
import FreeToolsPage from './pages/FreeToolsPage';
import {
  DEFAULT_ADSENSE_CONFIG,
  ensureAdsenseScript,
  isValidPublisherId,
  loadAdsenseConfig,
  saveAdsenseConfig,
} from './config/adsense';
import {
  fetchFramesAndStats,
  fetchSiteSettings,
  saveSiteSetting,
} from './utils/api';

const BRAND_STORAGE_KEY = 'photocardbd_brand_setup_v1';

const DEFAULT_BRAND = {
  name: 'দৈনিক বাংলা বার্তা',
  logoDataUrl: '',
  website: 'www.photocardbd.com',
  facebook: 'fb.com/photocardbd',
  primaryColor: '#007a52',
};

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [selectedNewsTemplateId, setSelectedNewsTemplateId] = useState('breaking-1');
  const [selectedPhotoFrameId, setSelectedPhotoFrameId] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem('photocardbd_theme') || 'light');

  const [adConfig, setAdConfig] = useState(() => loadAdsenseConfig());
  const [brand, setBrand] = useState(() => {
    try {
      const saved = localStorage.getItem(BRAND_STORAGE_KEY);
      return saved ? { ...DEFAULT_BRAND, ...JSON.parse(saved) } : DEFAULT_BRAND;
    } catch {
      return DEFAULT_BRAND;
    }
  });

  const [customFrames, setCustomFrames] = useState([]);
  const [frameStats, setFrameStats] = useState({});
  const [adModalOpen, setAdModalOpen] = useState(false);
  const [brandModalOpen, setBrandModalOpen] = useState(false);
  const [creatorModalOpen, setCreatorModalOpen] = useState(false);
  const [creationsModalOpen, setCreationsModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('photocardbd_theme', theme);
  }, [theme]);

  // Hydrate global AdSense settings, creator frames & stats from Neon Postgres on mount
  useEffect(() => {
    fetchSiteSettings().then((res) => {
      if (res?.ok && res.settings?.adsense) {
        const merged = {
          ...DEFAULT_ADSENSE_CONFIG,
          ...res.settings.adsense,
          slots: { ...DEFAULT_ADSENSE_CONFIG.slots, ...(res.settings.adsense.slots || {}) },
        };
        setAdConfig(merged);
        saveAdsenseConfig(merged);
      }
    });

    fetchFramesAndStats().then((res) => {
      if (res?.ok) {
        if (Array.isArray(res.customFrames)) setCustomFrames(res.customFrames);
        if (res.stats) setFrameStats(res.stats);
      }
    });
  }, []);

  useEffect(() => {
    if (adConfig?.enabled && isValidPublisherId(adConfig?.publisherId)) {
      ensureAdsenseScript(adConfig.publisherId);
    }
  }, [adConfig]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 3200);
  };

  const handleSaveAdConfig = async (next) => {
    setAdConfig(next);
    saveAdsenseConfig(next);
    await saveSiteSetting('adsense', next);
  };

  const handleSaveBrand = async (next) => {
    setBrand(next);
    try {
      localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota
    }
    await saveSiteSetting('default_brand', {
      name: next.name,
      website: next.website,
      facebook: next.facebook,
      primaryColor: next.primaryColor,
    });
  };

  const handleNavigate = (page) => {
    setActivePage(page);
    if (page !== 'frames' && page !== 'text-frames') {
      setSelectedPhotoFrameId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectNewsTemplate = (tplId) => {
    setSelectedNewsTemplateId(tplId);
    setActivePage('news-maker');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPhotoFrame = (frameId) => {
    setSelectedPhotoFrameId(frameId);
    setActivePage(frameId?.startsWith('tf-') ? 'text-frames' : 'frames');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenAdModal={() => setAdModalOpen(true)}
        onOpenBrandModal={() => setBrandModalOpen(true)}
        onOpenCreationsModal={() => setCreationsModalOpen(true)}
        brand={brand}
      />

      <main style={{ flex: 1 }}>
        {activePage === 'home' && (
          <HomePage
            brand={brand}
            adConfig={adConfig}
            onOpenAdModal={() => setAdModalOpen(true)}
            onOpenCreatorModal={() => setCreatorModalOpen(true)}
            onNavigate={handleNavigate}
            onSelectNewsTemplate={handleSelectNewsTemplate}
            onSelectPhotoFrame={handleSelectPhotoFrame}
          />
        )}

        {(activePage === 'frames' || activePage === 'text-frames') && (
          <PhotoFramesPage
            mode={activePage}
            initialFrameId={selectedPhotoFrameId}
            customFrames={customFrames}
            frameStats={frameStats}
            onOpenCreatorModal={() => setCreatorModalOpen(true)}
            adConfig={adConfig}
            onOpenAdModal={() => setAdModalOpen(true)}
            onNotify={notify}
          />
        )}

        {activePage === 'templates' && (
          <TemplatesPage
            brand={brand}
            adConfig={adConfig}
            onOpenAdModal={() => setAdModalOpen(true)}
            onSelectTemplate={handleSelectNewsTemplate}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'news-maker' && (
          <NewsCardMakerPage
            selectedTemplateId={selectedNewsTemplateId}
            onSelectTemplate={setSelectedNewsTemplateId}
            brand={brand}
            onOpenBrandModal={() => setBrandModalOpen(true)}
            onOpenCreationsModal={() => setCreationsModalOpen(true)}
            adConfig={adConfig}
            onOpenAdModal={() => setAdModalOpen(true)}
            onNotify={notify}
          />
        )}

        {activePage === 'video-news' && (
          <VideoNewsEditorPage
            brand={brand}
            onOpenBrandModal={() => setBrandModalOpen(true)}
            onOpenCreationsModal={() => setCreationsModalOpen(true)}
            adConfig={adConfig}
            onOpenAdModal={() => setAdModalOpen(true)}
            onNotify={notify}
          />
        )}

        {activePage === 'tools' && (
          <FreeToolsPage
            brand={brand}
            adConfig={adConfig}
            onOpenAdModal={() => setAdModalOpen(true)}
            onNotify={notify}
          />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onOpenAdModal={() => setAdModalOpen(true)}
        adConfig={adConfig}
        onDismissAnchor={() => handleSaveAdConfig({ ...adConfig, showAnchorAd: false })}
      />

      {adModalOpen && (
        <AdSenseModal
          adConfig={adConfig}
          onSave={handleSaveAdConfig}
          onClose={() => setAdModalOpen(false)}
          onNotify={notify}
        />
      )}

      {brandModalOpen && (
        <BrandModal
          brand={brand}
          onSave={handleSaveBrand}
          onClose={() => setBrandModalOpen(false)}
          onNotify={notify}
        />
      )}

      {creatorModalOpen && (
        <CreatorFrameModal
          onPublished={(frame) => setCustomFrames((prev) => [frame, ...prev])}
          onClose={() => setCreatorModalOpen(false)}
          onNotify={notify}
        />
      )}

      {creationsModalOpen && (
        <MyCreationsModal
          onClose={() => setCreationsModalOpen(false)}
          onNotify={notify}
        />
      )}

      {toast && (
        <div className="toast-banner" role="status">
          <CheckCircle2 size={18} color="#10b981" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
