import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BrandModal from './components/BrandModal';
import CreatorFrameModal from './components/CreatorFrameModal';
import MyCreationsModal from './components/MyCreationsModal';
import HomePage from './pages/HomePage';
import PhotoFramesPage from './pages/PhotoFramesPage';
import TemplatesPage from './pages/TemplatesPage';
import NewsCardMakerPage from './pages/NewsCardMakerPage';
import VideoNewsEditorPage from './pages/VideoNewsEditorPage';
import FreeToolsPage from './pages/FreeToolsPage';
import AdminPage from './pages/AdminPage';
import {
  DEFAULT_ADSENSE_CONFIG,
  ensureAdsenseScript,
  isValidPublisherId,
  loadAdsenseConfig,
  saveAdsenseConfig,
} from './config/adsense';
import { DEFAULT_SITE_INFO } from './config/siteInfo';
import { fetchFramesAndStats, fetchSiteSettings } from './utils/api';

const BRAND_STORAGE_KEY = 'photocardbd_brand_setup_v1';

const DEFAULT_BRAND = {
  name: 'দৈনিক বাংলা বার্তা',
  logoDataUrl: '',
  website: 'www.photocardbd.com',
  facebook: 'fb.com/photocardbd',
  primaryColor: '#007a52',
};

function isAdminPath() {
  return typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');
}

export default function App() {
  const [inAdminRoute, setInAdminRoute] = useState(() => isAdminPath());
  const [activePage, setActivePage] = useState('home');
  const [selectedNewsTemplateId, setSelectedNewsTemplateId] = useState('breaking-1');
  const [selectedPhotoFrameId, setSelectedPhotoFrameId] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem('photocardbd_theme') || 'light');

  const [adConfig, setAdConfig] = useState(() => loadAdsenseConfig());
  const [siteInfo, setSiteInfo] = useState(DEFAULT_SITE_INFO);
  const [anchorDismissed, setAnchorDismissed] = useState(false);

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
  const [brandModalOpen, setBrandModalOpen] = useState(false);
  const [creatorModalOpen, setCreatorModalOpen] = useState(false);
  const [creationsModalOpen, setCreationsModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Listen for browser back/forward navigation between / and /admin
  useEffect(() => {
    const onPop = () => setInAdminRoute(isAdminPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('photocardbd_theme', theme);
  }, [theme]);

  const hydratePublicData = useCallback(() => {
    fetchSiteSettings().then((res) => {
      if (res?.ok && res.settings) {
        if (res.settings.adsense) {
          const mergedAds = {
            ...DEFAULT_ADSENSE_CONFIG,
            ...res.settings.adsense,
            slots: { ...DEFAULT_ADSENSE_CONFIG.slots, ...(res.settings.adsense.slots || {}) },
          };
          setAdConfig(mergedAds);
          saveAdsenseConfig(mergedAds);
        }
        if (res.settings.site_info) {
          setSiteInfo({ ...DEFAULT_SITE_INFO, ...res.settings.site_info });
        }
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
    hydratePublicData();
  }, [hydratePublicData]);

  useEffect(() => {
    if (!inAdminRoute && adConfig?.enabled && isValidPublisherId(adConfig?.publisherId)) {
      ensureAdsenseScript(adConfig.publisherId);
    }
  }, [inAdminRoute, adConfig]);

  useEffect(() => {
    if (siteInfo?.siteName) {
      document.title = inAdminRoute
        ? `অ্যাডমিন প্যানেল — ${siteInfo.siteName}`
        : `${siteInfo.siteName} — অনলাইন ফটো ফ্রেম, নিউজ কার্ড ও ভিডিও নিউজ মেকার`;
    }
  }, [siteInfo?.siteName, inAdminRoute]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 3200);
  };

  const handleSaveBrand = (next) => {
    setBrand(next);
    try {
      localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota
    }
  };

  const handleExitAdmin = () => {
    window.history.pushState({}, '', '/');
    setInAdminRoute(false);
    hydratePublicData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Dedicated, completely separated Admin Route (/admin)
  if (inAdminRoute) {
    return (
      <>
        <AdminPage
          onExitAdmin={handleExitAdmin}
          onSettingsUpdated={(updated) => {
            if (updated.adsense) {
              setAdConfig(updated.adsense);
              saveAdsenseConfig(updated.adsense);
            }
            if (updated.site_info) {
              setSiteInfo({ ...DEFAULT_SITE_INFO, ...updated.site_info });
            }
          }}
          onNotify={notify}
        />
        {toast && (
          <div className="toast-banner" role="status">
            <CheckCircle2 size={18} color="#10b981" />
            <span>{toast}</span>
          </div>
        )}
      </>
    );
  }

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

  const effectiveAdConfig = {
    ...adConfig,
    showAnchorAd: adConfig.showAnchorAd && !anchorDismissed,
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenBrandModal={() => setBrandModalOpen(true)}
        onOpenCreationsModal={() => setCreationsModalOpen(true)}
        brand={brand}
        siteInfo={siteInfo}
      />

      <main style={{ flex: 1 }}>
        {activePage === 'home' && (
          <HomePage
            brand={brand}
            siteInfo={siteInfo}
            adConfig={effectiveAdConfig}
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
            adConfig={effectiveAdConfig}
            onNotify={notify}
          />
        )}

        {activePage === 'templates' && (
          <TemplatesPage
            brand={brand}
            adConfig={effectiveAdConfig}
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
            adConfig={effectiveAdConfig}
            onNotify={notify}
          />
        )}

        {activePage === 'video-news' && (
          <VideoNewsEditorPage
            brand={brand}
            onOpenBrandModal={() => setBrandModalOpen(true)}
            adConfig={effectiveAdConfig}
            onNotify={notify}
          />
        )}

        {activePage === 'tools' && (
          <FreeToolsPage
            brand={brand}
            adConfig={effectiveAdConfig}
            onNotify={notify}
          />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        adConfig={effectiveAdConfig}
        siteInfo={siteInfo}
        onDismissAnchor={() => setAnchorDismissed(true)}
      />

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
