import React, { useState } from 'react';
import {
  Sparkles,
  Sun,
  Moon,
  Building2,
  FolderHeart,
  Menu,
  X,
  Film,
  Newspaper,
  Image as ImageIcon,
  LayoutGrid,
  Wrench,
  Type,
  Home,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'হোম', icon: Home },
  { id: 'frames', label: 'ফটো ফ্রেম', icon: ImageIcon },
  { id: 'text-frames', label: 'টেক্সট ফ্রেম', icon: Type },
  { id: 'news-maker', label: 'নিউজ কার্ড', icon: Newspaper, pill: 'নতুন', pillClass: '' },
  { id: 'video-news', label: 'ভিডিও নিউজ', icon: Film, pill: 'রিল', pillClass: 'video-tag' },
  { id: 'templates', label: '১৮৪+ টেমপ্লেট', icon: LayoutGrid },
  { id: 'tools', label: 'ফ্রি টুলস', icon: Wrench },
];

export default function Navbar({
  activePage,
  onNavigate,
  theme,
  onToggleTheme,
  onOpenBrandModal,
  onOpenCreationsModal,
  brand,
  siteInfo,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id) => {
    onNavigate(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tickerItems =
    siteInfo?.announcements && siteInfo.announcements.length > 0
      ? siteInfo.announcements
      : ['🎬 ভিডিও নিউজ স্টুডিও ও ১৮৪+ বাংলা নিউজ কার্ড মেকার সম্পূর্ণ ফ্রি!'];

  return (
    <>
      <div className="top-news-strip">
        <div className="container top-news-strip-inner">
          <span className="strip-label">
            <span className="live-dot" /> আপডেট
          </span>
          <div className="strip-marquee">
            <div className="strip-marquee-track">
              {[...tickerItems, ...tickerItems].map((msg, idx) => (
                <span key={idx}>{msg}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <header className="navbar">
        <div className="container navbar-inner">
          <button
            type="button"
            className="brand-logo"
            style={{ background: 'none', border: 'none', padding: 0, textAlign: 'left' }}
            onClick={() => handleNav('home')}
          >
            <div className="brand-icon">
              <Sparkles size={20} />
            </div>
            <div>
              <div>{siteInfo?.siteName || 'ফটো কার্ড বিডি'}</div>
              <span className="brand-sub">{siteInfo?.tagline || 'Photo, News & Video Studio'}</span>
            </div>
          </button>

          <nav className="nav-links" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-link ${activePage === item.id ? 'active' : ''}`}
                  onClick={() => handleNav(item.id)}
                >
                  <Icon size={15} />
                  <span>{item.label}</span>
                  {item.pill && (
                    <span className={`nav-pill-tag ${item.pillClass}`}>{item.pill}</span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onOpenBrandModal}
              title="আপনার পত্রিকা বা প্রতিষ্ঠানের লোগো সেটআপ"
            >
              <Building2 size={15} />
              <span style={{ maxWidth: 88, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {brand?.name ? brand.name : 'লোগো সেটআপ'}
              </span>
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={onOpenCreationsModal}
              title="আমার সেভ করা কার্ড"
              aria-label="My Saved Cards"
            >
              <FolderHeart size={16} />
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'লাইট মোড' : 'ডার্ক মোড'}
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="mobile-drawer">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-link ${activePage === item.id ? 'active' : ''}`}
                style={{ justifyContent: 'flex-start' }}
                onClick={() => handleNav(item.id)}
              >
                <Icon size={16} />
                <span>{item.label}</span>
                {item.pill && <span className={`nav-pill-tag ${item.pillClass}`}>{item.pill}</span>}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
