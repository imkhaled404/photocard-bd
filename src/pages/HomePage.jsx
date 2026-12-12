import React, { useMemo } from 'react';
import {
  ArrowRight,
  Film,
  Flame,
  Image as ImageIcon,
  LayoutGrid,
  Newspaper,
  Phone,
  PlayCircle,
  Sparkles,
  Type,
  Wrench,
} from 'lucide-react';
import { DEFAULT_NEWS_STATE, NEWS_CATEGORIES, NEWS_TEMPLATES } from '../data/newsTemplates';
import { PHOTO_FRAMES } from '../data/photoFrames';
import { VIDEO_TEMPLATES } from '../data/videoTemplates';
import NewsCardCanvas from '../components/NewsCardCanvas';
import AdSlot from '../components/AdSlot';
import { renderPhotoFrame } from '../utils/photoFrameRenderer';
import { loadImageCached } from '../utils/canvasHelpers';
import { SAMPLE_IMAGES } from '../assets/samples';

function HomeFramePreview({ frame }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    let cancelled = false;
    loadImageCached(SAMPLE_IMAGES.portrait).then((img) => {
      if (cancelled || !ref.current) return;
      renderPhotoFrame(ref.current.getContext('2d'), {
        frame,
        userImg: img,
        width: 340,
        height: 340,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [frame]);
  return <canvas ref={ref} width={340} height={340} />;
}

export default function HomePage({
  brand,
  siteInfo,
  adConfig,
  onOpenCreatorModal,
  onNavigate,
  onSelectNewsTemplate,
  onSelectPhotoFrame,
}) {
  const previewState = useMemo(() => ({ ...DEFAULT_NEWS_STATE, aspectRatio: '1:1' }), []);
  const featuredNews = useMemo(
    () => [
      NEWS_TEMPLATES.find((t) => t.id === 'breaking-1'),
      NEWS_TEMPLATES.find((t) => t.id === 'newspaper-8'),
      NEWS_TEMPLATES.find((t) => t.id === 'tv-2'),
      NEWS_TEMPLATES.find((t) => t.id === 'quote-1'),
      NEWS_TEMPLATES.find((t) => t.id === 'sports-1'),
      NEWS_TEMPLATES.find((t) => t.id === 'condolence-1'),
      NEWS_TEMPLATES.find((t) => t.id === 'portal-5'),
      NEWS_TEMPLATES.find((t) => t.id === 'special-3'),
    ].filter(Boolean),
    []
  );

  const featuredFrames = PHOTO_FRAMES.slice(0, 7);
  const trendingFrames = PHOTO_FRAMES.slice(0, 4);

  return (
    <div>
      {/* HERO SECTION (mirrors photocardbd.com hero + upgrades with Video News Studio) */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">
              <Sparkles size={14} /> {siteInfo?.heroEyebrow || 'ইউনিয়ন পরিষদ নির্বাচন ২০২৭ · ১৮৪+ নিউজ কার্ড ও ভিডিও নিউজ'}
            </div>
            <h1 className="hero-title">
              {siteInfo?.heroTitle || 'আপনার পছন্দের ফটো ফ্রেম, বাংলা নিউজ কার্ড ও পত্রিকা স্টাইল ভিডিও তৈরি করুন'}
            </h1>
            <p className="hero-desc">
              মাত্র এক ক্লিকেই নিজের ছবি বা ভিডিও দিয়ে তৈরি করুন প্রফেশনাল ফ্রেম, ১৮৪+ নিউজ ফটোকার্ড এবং ভিডিওর ওপর পত্রিকার লোগো ও উপরে-নিচে হেডলাইনসহ লাইভ নিউজ ভিডিও।
            </p>

            <div className="hero-cta-row">
              <button
                type="button"
                className="btn btn-crimson btn-lg"
                onClick={() => onNavigate('video-news')}
              >
                <Film size={19} /> ভিডিও নিউজ তৈরি করুন
              </button>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => onNavigate('news-maker')}
              >
                <Newspaper size={19} /> নিউজ কার্ড মেকার
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}
                onClick={() => onNavigate('frames')}
              >
                <ImageIcon size={18} /> ফটো ফ্রেম দেখুন
              </button>
            </div>

            <div className="hero-quick-tags">
              {['ঈদ মোবারক', 'নির্বাচন ২০২৭', 'ব্রেকিং নিউজ', 'ভিডিও নিউজ টিকার', 'উক্তি কার্ড', 'শোক সংবাদ'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="quick-tag-btn"
                  onClick={() =>
                    onNavigate(
                      tag.includes('ভিডিও') ? 'video-news' : tag.includes('ঈদ') || tag.includes('নির্বাচন') ? 'frames' : 'templates'
                    )
                  }
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* 4 Action Studio Tiles */}
          <div className="hero-showcase">
            <button type="button" className="hero-feature-tile" onClick={() => onNavigate('video-news')}>
              <div className="hero-tile-icon red"><Film size={22} /></div>
              <h3>ভিডিও নিউজ এডিটর</h3>
              <p>ভিডিওর ওপর পত্রিকার লোগো, উপরে-নিচে লেখা ও চলমান টিকার দিয়ে ভিডিও ডাউনলোড</p>
            </button>

            <button type="button" className="hero-feature-tile" onClick={() => onNavigate('templates')}>
              <div className="hero-tile-icon"><LayoutGrid size={22} /></div>
              <h3>{NEWS_TEMPLATES.length}+ নিউজ টেমপ্লেট</h3>
              <p>টিভি চ্যানেল, পত্রিকা, পোর্টাল, উক্তি, শোক, খেলা ও পোল — সব এক ক্লিকে</p>
            </button>

            <button type="button" className="hero-feature-tile" onClick={() => onNavigate('frames')}>
              <div className="hero-tile-icon amber"><ImageIcon size={22} /></div>
              <h3>ফটো ও টেক্সট ফ্রেম</h3>
              <p>নির্বাচন, ঈদ, মাহফিল ও ক্যাম্পেইনের ফ্রেমে ছবি ও নাম-পদবি বসান</p>
            </button>

            <button type="button" className="hero-feature-tile" onClick={() => onNavigate('tools')}>
              <div className="hero-tile-icon blue"><Wrench size={22} /></div>
              <h3>ফ্রি বাংলা টুলস</h3>
              <p>আজকের রেডি কার্ড, নামাজের সময়সূচি, ২০২৭ ক্যালেন্ডার ও ৬৪ জেলার ম্যাপ</p>
            </button>
          </div>
        </div>
      </section>

      <div className="container">
        {/* TOP GOOGLE ADSENSE LEADERBOARD */}
        <AdSlot variant="leaderboard" adConfig={adConfig} onOpenSettings={onOpenAdModal} />

        {/* VIDEO NEWS FEATURE BANNER */}
        <section className="section" style={{ paddingBottom: 16 }}>
          <div
            style={{
              background: 'linear-gradient(120deg, #0f172a 0%, #1e293b 55%, #7f1d1d 100%)',
              color: '#ffffff',
              borderRadius: 22,
              padding: '28px 30px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 24,
              flexWrap: 'wrap',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div style={{ maxWidth: 660 }}>
              <span className="badge badge-red" style={{ marginBottom: 10 }}>
                🎬 সবচেয়ে জনপ্রিয় নতুন ফিচার
              </span>
              <h2 style={{ fontSize: 'clamp(1.35rem, 2.4vw, 1.9rem)', fontWeight: 800, marginBottom: 8 }}>
                পত্রিকা ও টিভি স্টাইল ভিডিও নিউজ মেকার — {VIDEO_TEMPLATES.length}টি রেডি টেমপ্লেট!
              </h2>
              <p style={{ color: '#cbd5e1', fontSize: '0.95rem', lineHeight: 1.6 }}>
                নিজের ভিডিও আপলোড করুন → ভিডিওর ওপর পত্রিকার লোগো বসান → উপরে বা নিচে রঙিন হেডলাইন ও চলমান ব্রেকিং টিকার যুক্ত করুন → অডিওসহ সরাসরি ফেসবুক/রিলস ভিডিও ডাউনলোড করুন।
              </p>
            </div>
            <button
              type="button"
              className="btn btn-crimson btn-lg"
              onClick={() => onNavigate('video-news')}
            >
              <PlayCircle size={20} /> এখনই ভিডিও এডিট করুন
            </button>
          </div>
        </section>

        {/* NEWS CARD TEMPLATES SHOWCASE (184+ Templates) */}
        <section className="section">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">নিউজ কার্ড স্টুডিও · ১২টি ক্যাটাগরি</div>
              <h2 className="section-title">বাংলা নিউজ ফটোকার্ড টেমপ্লেট ({NEWS_TEMPLATES.length}টি ডিজাইন)</h2>
              <p className="section-subtitle">
                পছন্দের যেকোনো ডিজাইনে ক্লিক করে নিজের হেডলাইন, ছবি ও পত্রিকার লোগো বসান
              </p>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('templates')}>
              সব {NEWS_TEMPLATES.length}টি টেমপ্লেট দেখুন <ArrowRight size={16} />
            </button>
          </div>

          <div className="pill-tabs" style={{ marginBottom: 18 }}>
            {NEWS_CATEGORIES.slice(1).map((cat) => (
              <button
                key={cat.id}
                type="button"
                className="pill-tab"
                onClick={() => onNavigate('templates')}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="cards-grid-4">
            {featuredNews.map((tpl) => (
              <article key={tpl.id} className="media-card">
                <div
                  className="media-card-thumb"
                  style={{ cursor: 'pointer' }}
                  onClick={() => onSelectNewsTemplate(tpl.id)}
                >
                  <NewsCardCanvas
                    template={tpl}
                    state={previewState}
                    brand={brand}
                    thumbScale={0.36}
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
                      onClick={() => onSelectNewsTemplate(tpl.id)}
                    >
                      কার্ড বানান
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* MID-CONTENT GOOGLE ADSENSE BANNER */}
        <AdSlot variant="midLeaderboard" adConfig={adConfig} onOpenSettings={onOpenAdModal} />

        {/* OUR COLLECTION: PHOTO FRAMES + IN-FEED AD */}
        <section className="section">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">আমাদের কালেকশন</div>
              <h2 className="section-title">সকল ফটো ফ্রেম ও টেক্সট ফ্রেম</h2>
              <p className="section-subtitle">নির্বাচন, ঈদ, সম্মেলন, মাহফিল ও সামাজিক ক্যাম্পেইনের জনপ্রিয় ফ্রেম</p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-secondary" onClick={() => onNavigate('text-frames')}>
                <Type size={16} /> টেক্সট ফ্রেম গ্যালারি
              </button>
              <button type="button" className="btn btn-primary" onClick={() => onNavigate('frames')}>
                সকল ফ্রেম <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="cards-grid-4">
            {featuredFrames.map((frame) => (
              <article key={frame.id} className="media-card">
                <div
                  className="media-card-thumb"
                  style={{ cursor: 'pointer' }}
                  onClick={() => onSelectPhotoFrame(frame.id)}
                >
                  <span className="badge badge-dark media-card-badge-tl">Photo</span>
                  <HomeFramePreview frame={frame} />
                </div>
                <div className="media-card-body">
                  <h3 className="media-card-title">{frame.title}</h3>
                  <p className="media-card-desc">{frame.subtitle}</p>
                  <div className="media-card-footer">
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      {frame.views.toLocaleString()} ভিউ
                    </span>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onSelectPhotoFrame(frame.id)}
                    >
                      ফ্রেম বানান
                    </button>
                  </div>
                </div>
              </article>
            ))}

            {/* 8th Grid Slot: Native In-Feed Google AdSense Card */}
            <AdSlot variant="infeed" adConfig={adConfig} onOpenSettings={onOpenAdModal} compact />
          </div>
        </section>

        {/* HOT COLLECTION / TRENDING */}
        <section className="section">
          <div className="section-header">
            <div>
              <div className="section-eyebrow" style={{ color: 'var(--brand-crimson)' }}>
                🔥 হট কালেকশন
              </div>
              <h2 className="section-title">সবচেয়ে জনপ্রিয় ট্রেন্ডিং ডিজাইন</h2>
            </div>
            <button type="button" className="btn btn-secondary" onClick={() => onNavigate('frames')}>
              শীর্ষ ১৬টি দেখুন <ArrowRight size={16} />
            </button>
          </div>

          <div className="cards-grid-4">
            {trendingFrames.map((frame, i) => (
              <article key={frame.id} className="media-card">
                <div
                  className="media-card-thumb"
                  style={{ cursor: 'pointer' }}
                  onClick={() => onSelectPhotoFrame(frame.id)}
                >
                  <span className="badge badge-red media-card-badge-tl">
                    <Flame size={12} /> ট্রেন্ডিং #{i + 1}
                  </span>
                  <HomeFramePreview frame={frame} />
                </div>
                <div className="media-card-body">
                  <h3 className="media-card-title">{frame.title}</h3>
                  <div className="media-card-footer">
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--brand-crimson)' }}>
                      {frame.views.toLocaleString()} বার ব্যবহৃত
                    </span>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onSelectPhotoFrame(frame.id)}
                    >
                      ব্যবহার করুন
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* TUTORIALS / HOW IT WORKS (mirrors photocardbd.com tutorial section) */}
        <section className="section">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">টিউটোরিয়াল গাইড</div>
              <h2 className="section-title">কীভাবে ডিজাইন ও ভিডিও নিউজ তৈরি করবেন?</h2>
            </div>
          </div>
          <div className="cards-grid-3">
            {[
              {
                step: 'ধাপ ১ · ভিডিও নিউজ',
                title: 'ভিডিওর ওপর পত্রিকার লোগো ও হেডলাইন বসান',
                desc: 'ভিডিও নিউজ এডিটরে আপনার MP4 ভিডিও আপলোড করুন, পত্রিকার লোগো দিন, উপরে ও নিচে হেডলাইন লিখে সরাসরি ভিডিও ডাউনলোড করুন।',
                action: () => onNavigate('video-news'),
                btn: 'ভিডিও এডিটর খুলুন',
              },
              {
                step: 'ধাপ ২ · নিউজ কার্ড',
                title: 'একবার লিখলেই ১৮০+ ডিজাইনে নিউজ কার্ড',
                desc: 'প্রতিষ্ঠান সেটআপে আপনার লোগো ও ওয়েবসাইট সেভ করুন — এরপর যেকোনো সংবাদের হেডলাইন লিখলেই সব ডিজাইনে কার্ড তৈরি হয়ে যাবে।',
                action: () => onNavigate('news-maker'),
                btn: 'নিউজ কার্ড বানান',
              },
              {
                step: 'ধাপ ৩ · ফটো ও টেক্সট ফ্রেম',
                title: 'নির্বাচন, ঈদ ও উৎসবের ফটো ফ্রেম তৈরি করুন',
                desc: 'পছন্দের ফটো বা টেক্সট ফ্রেমে নিজের ছবি, নাম ও পদবি বসিয়ে জুম/ড্র্যাগ করে এক ক্লিকেই HD PNG ডাউনলোড করুন।',
                action: () => onNavigate('frames'),
                btn: 'ফটো ফ্রেম দেখুন',
              },
            ].map((tut) => (
              <div
                key={tut.step}
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 16,
                  padding: 22,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <span className="badge badge-green" style={{ alignSelf: 'flex-start' }}>{tut.step}</span>
                <h3 style={{ fontSize: '1.08rem', fontWeight: 800 }}>{tut.title}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', flex: 1 }}>{tut.desc}</p>
                <button type="button" className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }} onClick={tut.action}>
                  {tut.btn} <ArrowRight size={14} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* CREATOR / ADD OWN FRAME CTA BANNER */}
        <section className="section">
          <div
            style={{
              background: 'var(--brand-primary-soft)',
              border: '1px solid var(--brand-primary)',
              borderRadius: 20,
              padding: '28px 30px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 20,
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: 6 }}>
                নিজের ফ্রেম যুক্ত করতে চান বা কাস্টম নিউজ পোর্টাল দরকার?
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
                ফটো ফ্রেম এডিটরে সরাসরি নিজের PNG ফ্রেম আপলোড করুন অথবা আমাদের হটলাইনে যোগাযোগ করুন: <strong>{siteInfo?.hotline || '01580-578930'}</strong>
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => (onOpenCreatorModal ? onOpenCreatorModal() : onNavigate('frames'))}
              >
                নিজের PNG ফ্রেম পাবলিশ করুন
              </button>
              <a href={`mailto:${siteInfo?.email || 'support@photocardbd.com'}`} className="btn btn-secondary">
                <Phone size={15} /> মেসেজ করুন
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
