import React, { useMemo, useState } from 'react';
import { Search, Sparkles, ArrowRight, Film } from 'lucide-react';
import { DEFAULT_NEWS_STATE, NEWS_CATEGORIES, NEWS_TEMPLATES } from '../data/newsTemplates';
import NewsCardCanvas from '../components/NewsCardCanvas';
import AdSlot from '../components/AdSlot';

export default function TemplatesPage({
  brand,
  adConfig,
  onOpenAdModal,
  onSelectTemplate,
  onNavigate,
}) {
  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // all | free | premium
  const [visibleCount, setVisibleCount] = useState(24);

  const counts = useMemo(() => {
    const map = { all: NEWS_TEMPLATES.length };
    NEWS_TEMPLATES.forEach((t) => {
      map[t.category] = (map[t.category] || 0) + 1;
    });
    return map;
  }, []);

  const filtered = useMemo(() => {
    return NEWS_TEMPLATES.filter((t) => {
      if (activeCat !== 'all' && t.category !== activeCat) return false;
      if (filterMode === 'free' && !t.free) return false;
      if (filterMode === 'premium' && t.free) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const catObj = NEWS_CATEGORIES.find((c) => c.id === t.category);
        return (
          t.name.toLowerCase().includes(q) ||
          (t.badgeText || '').toLowerCase().includes(q) ||
          (catObj?.name || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeCat, search, filterMode]);

  const previewState = useMemo(() => ({ ...DEFAULT_NEWS_STATE, aspectRatio: '1:1' }), []);
  const shown = filtered.slice(0, visibleCount);

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">সম্পূর্ণ কালেকশন · {NEWS_TEMPLATES.length}টি ডিজাইন</div>
          <h1 className="section-title">বাংলা নিউজ কার্ড টেমপ্লেট গ্যালারি</h1>
          <p className="section-subtitle">
            ব্রেকিং, শোক সংবাদ, উক্তি, খেলা, রাজনীতি, পোল, ছবি ছাড়া, টিভি চ্যানেল, পত্রিকা ও অনলাইন পোর্টাল — সব ডিজাইন এক জায়গায়।
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-crimson" onClick={() => onNavigate('video-news')}>
            <Film size={16} /> ভিডিও নিউজ এডিটর
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('news-maker')}>
            <Sparkles size={16} /> কার্ড বানানো শুরু করুন
          </button>
        </div>
      </div>

      <AdSlot variant="leaderboard" adConfig={adConfig} onOpenSettings={onOpenAdModal} />

      <div className="filter-bar">
        <div className="search-input-wrap">
          <Search size={16} />
          <input
            type="text"
            className="input"
            placeholder="টেমপ্লেট খুঁজুন (যেমন: ব্রেকিং, উক্তি, টিভি, শোক)..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(24);
            }}
          />
        </div>
        <div className="toggle-chip-row">
          {[
            ['all', `সব (${NEWS_TEMPLATES.length})`],
            ['free', 'ফ্রি ডিজাইন'],
            ['premium', 'প্রিমিয়াম স্টাইল'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`toggle-chip ${filterMode === key ? 'active' : ''}`}
              onClick={() => {
                setFilterMode(key);
                setVisibleCount(24);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="pill-tabs" style={{ marginBottom: 24 }}>
        {NEWS_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`pill-tab ${activeCat === cat.id ? 'active' : ''}`}
            onClick={() => {
              setActiveCat(cat.id);
              setVisibleCount(24);
            }}
          >
            <span>{cat.name}</span>
            <span className="pill-count">{counts[cat.id] || 0}</span>
          </button>
        ))}
      </div>

      <div className="cards-grid-4">
        {shown.map((tpl, idx) => (
          <React.Fragment key={tpl.id}>
            <article className="media-card">
              <div
                className="media-card-thumb"
                style={{ cursor: 'pointer' }}
                onClick={() => onSelectTemplate(tpl.id)}
              >
                <NewsCardCanvas
                  template={tpl}
                  state={previewState}
                  brand={brand}
                  thumbScale={0.38}
                  lazy={true}
                />
              </div>
              <div className="media-card-body">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                  <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    {NEWS_CATEGORIES.find((c) => c.id === tpl.category)?.name}
                  </span>
                  <span className={`badge ${tpl.free ? 'badge-green' : 'badge-amber'}`}>
                    {tpl.free ? 'ফ্রি' : 'প্রো স্টাইল'}
                  </span>
                </div>
                <h3 className="media-card-title">{tpl.name}</h3>
                <div className="media-card-footer">
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>১ ক্লিকে এডিট</span>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onSelectTemplate(tpl.id)}
                  >
                    ব্যবহার করুন <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            </article>

            {/* In-Feed Native Google AdSense Slot every 11 cards */}
            {(idx + 1) % 11 === 0 && (
              <AdSlot variant="infeed" adConfig={adConfig} onOpenSettings={onOpenAdModal} compact />
            )}
          </React.Fragment>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '56px 20px', color: 'var(--text-muted)' }}>
          কোনো টেমপ্লেট পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।
        </div>
      )}

      {visibleCount < filtered.length && (
        <div style={{ textAlign: 'center', marginTop: 28 }}>
          <button
            type="button"
            className="btn btn-secondary btn-lg"
            onClick={() => setVisibleCount((c) => c + 24)}
          >
            আরও টেমপ্লেট দেখুন ({filtered.length - visibleCount}টি বাকি)
          </button>
        </div>
      )}
    </div>
  );
}
