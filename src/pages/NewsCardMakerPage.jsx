import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  Upload,
  Trash2,
  Building2,
  Sparkles,
  Grid,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  CloudUpload,
} from 'lucide-react';
import { DEFAULT_NEWS_STATE, NEWS_CATEGORIES, NEWS_TEMPLATES } from '../data/newsTemplates';
import NewsCardCanvas from '../components/NewsCardCanvas';
import AdSlot from '../components/AdSlot';
import { SAMPLE_IMAGES } from '../assets/samples';
import { createCanvasThumbnail, saveCreationToDb } from '../utils/api';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const FONTS = [
  { id: 'Hind Siliguri', label: 'হিন্দ শিলিগুড়ি (আধুনিক)' },
  { id: 'Tiro Bangla', label: 'তিরো বাংলা (পত্রিকা সেরিফ)' },
  { id: 'Noto Sans Bengali', label: 'নোটো বাংলা (ক্লিন)' },
  { id: 'Galada', label: 'গালদা (স্টাইলিশ)' },
];

export default function NewsCardMakerPage({
  selectedTemplateId,
  onSelectTemplate,
  brand,
  onOpenBrandModal,
  adConfig,
  onOpenAdModal,
  onNotify,
}) {
  const [state, setState] = useState(DEFAULT_NEWS_STATE);
  const [photoUrls, setPhotoUrls] = useState([]);
  const [activeCat, setActiveCat] = useState('all');
  const [showBatchView, setShowBatchView] = useState(false);
  const [savingCloud, setSavingCloud] = useState(false);
  const [openExtras, setOpenExtras] = useState({
    meta: false,
    quote: false,
    condolence: false,
    special: false,
    qr: false,
  });

  const mainCanvasRef = useRef(null);

  const activeTemplate = useMemo(
    () => NEWS_TEMPLATES.find((t) => t.id === selectedTemplateId) || NEWS_TEMPLATES[0],
    [selectedTemplateId]
  );

  const filteredTemplates = useMemo(() => {
    if (activeCat === 'all') return NEWS_TEMPLATES;
    return NEWS_TEMPLATES.filter((t) => t.category === activeCat);
  }, [activeCat]);

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 4 - photoUrls.length);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setPhotoUrls((prev) => [...prev, reader.result].slice(0, 4));
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleDownload = (format = 'png') => {
    const canvas = mainCanvasRef.current;
    if (!canvas) return;
    const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
    const url = canvas.toDataURL(mime, 0.95);
    const a = document.createElement('a');
    a.href = url;
    a.download = `photocardbd-${activeTemplate.id}.${format}`;
    a.click();
    onNotify?.(`হাই-কোয়ালিটি ${format.toUpperCase()} নিউজ কার্ড ডাউনলোড হয়েছে!`);
  };

  const handleSaveToCloud = async () => {
    setSavingCloud(true);
    const thumb = createCanvasThumbnail(mainCanvasRef.current, 360);
    const res = await saveCreationToDb({
      type: 'news-card',
      title: (state.headline || activeTemplate.name).replace(/\*/g, '').slice(0, 120),
      templateId: activeTemplate.id,
      thumbnail: thumb,
      payload: { headline: state.headline, category: state.category, aspectRatio: state.aspectRatio },
    });
    setSavingCloud(false);
    if (res?.ok) {
      onNotify?.('নিউজ কার্ডটি Neon Cloud ডাটাবেজে ("আমার কার্ড") সেভ হয়েছে!');
    } else {
      onNotify?.('ডাটাবেজে সেভ করতে পারেনি — আবার চেষ্টা করুন।');
    }
  };

  const toggleExtra = (key) => setOpenExtras((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">নিউজ কার্ড স্টুডিও · {NEWS_TEMPLATES.length} ডিজাইন একসাথে</div>
          <h1 className="section-title">বাংলা নিউজ ফটোকার্ড মেকার</h1>
          <p className="section-subtitle">
            একবার হেডলাইন লিখুন ও ছবি দিন — এক ক্লিকেই সব টিভি, পত্রিকা ও অনলাইন পোর্টাল ডিজাইনে কার্ড তৈরি হয়ে যাবে।
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={onOpenBrandModal}>
            <Building2 size={16} /> প্রতিষ্ঠান ও লোগো সেটআপ
          </button>
          <button
            type="button"
            className={`btn ${showBatchView ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setShowBatchView((v) => !v)}
          >
            <Grid size={16} /> {showBatchView ? 'এডিটর ভিউ' : 'সব ডিজাইনে একসাথে দেখুন'}
          </button>
        </div>
      </div>

      <AdSlot variant="leaderboard" adConfig={adConfig} onOpenSettings={onOpenAdModal} />

      <div className="studio-layout">
        {/* LEFT: CONTROLS */}
        <div className="studio-controls">
          <div className="control-section-title">
            <Sparkles size={16} color="var(--brand-primary)" /> ১. সংবাদের তথ্য লিখুন
          </div>

          <div className="form-group">
            <label className="form-label">
              <span>হেডলাইন *</span>
              <span className="form-hint">*তারকা* দিলে রঙিন হবে</span>
            </label>
            <textarea
              className="textarea"
              value={state.headline}
              onChange={(e) => setState({ ...state, headline: e.target.value })}
              placeholder="যেমন: ঢাকায় *নতুন মেট্রোরেল* প্রকল্পের অনুমোদন"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <span>খবরের ছবি (সর্বোচ্চ ৪টি — কোলাজ/পোলের জন্য)</span>
              {photoUrls.length > 0 && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPhotoUrls([])}>
                  রিসেট
                </button>
              )}
            </label>
            <label className="upload-dropzone">
              <Upload size={20} color="var(--brand-primary)" />
              <strong style={{ fontSize: '0.88rem' }}>ছবি আপলোড করুন ({photoUrls.length}/4)</strong>
              <span className="form-hint">গ্যালারি থেকে JPG/PNG/WebP বাছুন</span>
              <input type="file" accept="image/*" multiple hidden onChange={handlePhotoUpload} />
            </label>

            {photoUrls.length > 0 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                {photoUrls.map((src, i) => (
                  <div key={i} style={{ position: 'relative', width: 64, height: 64 }}>
                    <img
                      src={src}
                      alt={`Upload ${i + 1}`}
                      style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border-strong)' }}
                    />
                    <button
                      type="button"
                      onClick={() => setPhotoUrls((prev) => prev.filter((_, idx) => idx !== i))}
                      style={{
                        position: 'absolute',
                        top: -6,
                        right: -6,
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        border: 'none',
                        background: '#dc2626',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="toggle-chip-row" style={{ marginTop: 4 }}>
              <button
                type="button"
                className="toggle-chip"
                onClick={() => setPhotoUrls([SAMPLE_IMAGES.dhaka])}
              >
                স্যাম্পল: ঢাকা সংসদ
              </button>
              <button
                type="button"
                className="toggle-chip"
                onClick={() => setPhotoUrls([SAMPLE_IMAGES.cricket])}
              >
                স্যাম্পল: ক্রিকেট
              </button>
              <button
                type="button"
                className="toggle-chip"
                onClick={() => setPhotoUrls([SAMPLE_IMAGES.portrait])}
              >
                স্যাম্পল: পোর্ট্রেট
              </button>
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label">ক্যাটাগরি ব্যাজ</label>
              <input
                type="text"
                className="input"
                value={state.category}
                onChange={(e) => setState({ ...state, category: e.target.value })}
                placeholder="জাতীয় / ব্রেকিং"
              />
            </div>
            <div className="form-group">
              <label className="form-label">নিচের লেখা (CTA)</label>
              <select
                className="select"
                value={state.bottomCta}
                onChange={(e) => setState({ ...state, bottomCta: e.target.value })}
              >
                <option value="বিস্তারিত কমেন্টে">বিস্তারিত কমেন্টে</option>
                <option value="বিস্তারিত লিংকে">বিস্তারিত লিংকে</option>
                <option value="বিস্তারিত পড়ুন">বিস্তারিত পড়ুন</option>
                <option value="">-- কিছু না --</option>
              </select>
            </div>
          </div>

          {/* Aspect Ratio & Typography */}
          <div className="form-group">
            <label className="form-label">কার্ডের সাইজ (Aspect Ratio)</label>
            <div className="toggle-chip-row">
              {[
                ['1:1', '1:1 বর্গাকার (FB)'],
                ['4:5', '4:5 পোর্ট্রেট'],
                ['16:9', '16:9 টিভি'],
                ['9:16', '9:16 স্টোরি'],
              ].map(([ratio, label]) => (
                <button
                  key={ratio}
                  type="button"
                  className={`toggle-chip ${state.aspectRatio === ratio ? 'active' : ''}`}
                  onClick={() => setState({ ...state, aspectRatio: ratio })}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label">বাংলা ফন্ট</label>
              <select
                className="select"
                value={state.fontFamily}
                onChange={(e) => setState({ ...state, fontFamily: e.target.value })}
              >
                {FONTS.map((f) => (
                  <option key={f.id} value={f.id}>{f.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">
                <span>ফন্ট সাইজ</span>
                <span>{Math.round(state.fontScale * 100)}%</span>
              </label>
              <input
                type="range"
                min="0.75"
                max="1.35"
                step="0.05"
                className="range-slider"
                value={state.fontScale}
                onChange={(e) => setState({ ...state, fontScale: parseFloat(e.target.value) })}
              />
            </div>
          </div>

          {/* Collapsible Extra Sections (matching photocardbd.com/news-card/maker) */}
          {[
            {
              key: 'meta',
              title: 'উপ-শিরোনাম ও ক্যাপশন',
              body: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <input
                    className="input"
                    placeholder="উপ-শিরোনাম (ঐচ্ছিক)"
                    value={state.subtitle}
                    onChange={(e) => setState({ ...state, subtitle: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="ছবির ক্যাপশন / শোকের ওপরের লাইন"
                    value={state.caption}
                    onChange={(e) => setState({ ...state, caption: e.target.value })}
                  />
                </div>
              ),
            },
            {
              key: 'quote',
              title: 'উক্তি কার্ড (বক্তার নাম ও পদবি)',
              body: (
                <div className="form-row-2">
                  <input
                    className="input"
                    placeholder="বক্তার নাম"
                    value={state.speakerName}
                    onChange={(e) => setState({ ...state, speakerName: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="পদবি ও পরিচয়"
                    value={state.speakerTitle}
                    onChange={(e) => setState({ ...state, speakerTitle: e.target.value })}
                  />
                </div>
              ),
            },
            {
              key: 'condolence',
              title: 'শোক সংবাদ (নাম ও সাল)',
              body: (
                <div className="form-row-2">
                  <input
                    className="input"
                    placeholder="মরহুমের নাম"
                    value={state.deceasedName}
                    onChange={(e) => setState({ ...state, deceasedName: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="সাল (যেমন: ১৯৫০ — ২০২৬)"
                    value={state.deceasedYears}
                    onChange={(e) => setState({ ...state, deceasedYears: e.target.value })}
                  />
                </div>
              ),
            },
            {
              key: 'special',
              title: 'স্কোর / রক্তের প্রয়োজন / সংখ্যায় খবর',
              body: (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <input
                    className="input"
                    placeholder="খেলার স্কোর বা নির্বাচনী ফলাফল"
                    value={state.scoreText}
                    onChange={(e) => setState({ ...state, scoreText: e.target.value })}
                  />
                  <div className="form-row-2">
                    <input
                      className="input"
                      placeholder="বড় সংখ্যা (যেমন: ১,০০,০০০+)"
                      value={state.specialNumber}
                      onChange={(e) => setState({ ...state, specialNumber: e.target.value })}
                    />
                    <input
                      className="input"
                      placeholder="একক (যেমন: ফলোয়ার / টাকা)"
                      value={state.specialUnit}
                      onChange={(e) => setState({ ...state, specialUnit: e.target.value })}
                    />
                  </div>
                  <div className="toggle-chip-row">
                    {BLOOD_GROUPS.map((bg) => (
                      <button
                        key={bg}
                        type="button"
                        className={`toggle-chip ${state.bloodGroup === bg ? 'active' : ''}`}
                        onClick={() => setState({ ...state, bloodGroup: bg })}
                      >
                        {bg}
                      </button>
                    ))}
                  </div>
                  <div className="form-row-2">
                    <input
                      className="input"
                      placeholder="হাসপাতাল / ঠিকানা"
                      value={state.hospitalName}
                      onChange={(e) => setState({ ...state, hospitalName: e.target.value })}
                    />
                    <input
                      className="input"
                      placeholder="যোগাযোগ নম্বর"
                      value={state.contactPhone}
                      onChange={(e) => setState({ ...state, contactPhone: e.target.value })}
                    />
                  </div>
                </div>
              ),
            },
            {
              key: 'qr',
              title: 'QR কোড লিংক (খবরের লিংক)',
              body: (
                <input
                  className="input"
                  placeholder="https://yournewsbd.com/article-123"
                  value={state.qrUrl}
                  onChange={(e) => setState({ ...state, qrUrl: e.target.value })}
                />
              ),
            },
          ].map((sec) => (
            <div key={sec.key} style={{ border: '1px solid var(--border-subtle)', borderRadius: 10, padding: '10px 12px' }}>
              <button
                type="button"
                onClick={() => toggleExtra(sec.key)}
                style={{
                  width: '100%',
                  background: 'none',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontWeight: 700,
                  fontSize: '0.86rem',
                }}
              >
                <span>{sec.title}</span>
                {openExtras[sec.key] ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openExtras[sec.key] && <div style={{ marginTop: 10 }}>{sec.body}</div>}
            </div>
          ))}

          {/* Editor Sidebar Google AdSense Box (High-RPM 300x250) */}
          <AdSlot variant="rectangle" adConfig={adConfig} onOpenSettings={onOpenAdModal} compact />
        </div>

        {/* RIGHT: LIVE STAGE & TEMPLATE SWITCHER */}
        <div className="studio-stage">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <div>
              <span className="badge badge-green" style={{ marginRight: 8 }}>
                {NEWS_CATEGORIES.find((c) => c.id === activeTemplate.category)?.name}
              </span>
              <strong style={{ fontSize: '1rem' }}>{activeTemplate.name}</strong>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setState(DEFAULT_NEWS_STATE)}
                title="রিসেট"
              >
                <RotateCcw size={14} /> রিসেট
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleSaveToCloud}
                disabled={savingCloud}
              >
                <CloudUpload size={14} /> {savingCloud ? 'সেভ হচ্ছে...' : 'ক্লাউডে সেভ'}
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleDownload('jpg')}>
                <Download size={14} /> JPG
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleDownload('png')}>
                <Download size={14} /> HD PNG ডাউনলোড
              </button>
            </div>
          </div>

          {!showBatchView ? (
            <div className="canvas-preview-frame">
              <NewsCardCanvas
                template={activeTemplate}
                state={state}
                brand={brand}
                photoUrls={photoUrls}
                thumbScale={1}
                canvasRef={mainCanvasRef}
              />
            </div>
          ) : (
            <div>
              <p className="form-hint" style={{ marginBottom: 12 }}>
                আপনার লেখা হেডলাইন দিয়ে {filteredTemplates.slice(0, 24).length}টি ডিজাইন একসাথে দেখুন — যেকোনোটিতে ক্লিক করে ডাউনলোড করুন:
              </p>
              <div className="cards-grid-3" style={{ maxHeight: 540, overflowY: 'auto', paddingRight: 4 }}>
                {filteredTemplates.slice(0, 24).map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    className={`template-mini-item ${tpl.id === activeTemplate.id ? 'active' : ''}`}
                    onClick={() => {
                      onSelectTemplate(tpl.id);
                      setShowBatchView(false);
                    }}
                  >
                    <NewsCardCanvas
                      template={tpl}
                      state={state}
                      brand={brand}
                      photoUrls={photoUrls}
                      thumbScale={0.32}
                      lazy={true}
                    />
                    <div className="template-mini-name">{tpl.name}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Category Filter + Instant 184-Template Strip */}
          <div style={{ marginTop: 18 }}>
            <div style={{ fontWeight: 800, fontSize: '0.92rem', marginBottom: 10 }}>
              ২. ডিজাইন বদলান ({filteredTemplates.length}টি টেমপ্লেট)
            </div>
            <div className="pill-tabs" style={{ marginBottom: 12 }}>
              {NEWS_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`pill-tab ${activeCat === cat.id ? 'active' : ''}`}
                  style={{ padding: '5px 11px', fontSize: '0.78rem' }}
                  onClick={() => setActiveCat(cat.id)}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="template-mini-grid">
              {filteredTemplates.slice(0, 48).map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className={`template-mini-item ${tpl.id === activeTemplate.id ? 'active' : ''}`}
                  onClick={() => onSelectTemplate(tpl.id)}
                >
                  <NewsCardCanvas
                    template={tpl}
                    state={state}
                    brand={brand}
                    photoUrls={photoUrls}
                    thumbScale={0.22}
                    lazy={true}
                  />
                  <div className="template-mini-name">{tpl.name}</div>
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <AdSlot variant="preDownload" adConfig={adConfig} onOpenSettings={onOpenAdModal} compact />
          </div>
        </div>
      </div>
    </div>
  );
}
