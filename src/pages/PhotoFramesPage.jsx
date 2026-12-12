import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Upload,
  Download,
  RotateCcw,
  FlipHorizontal,
  Search,
  Flame,
  Image as ImageIcon,
  Type,
  ArrowLeft,
} from 'lucide-react';
import { FRAME_CATEGORIES, PHOTO_FRAMES, TEXT_FRAMES } from '../data/photoFrames';
import { renderPhotoFrame } from '../utils/photoFrameRenderer';
import { loadImageCached } from '../utils/canvasHelpers';
import { SAMPLE_IMAGES } from '../assets/samples';
import { trackFrameEvent } from '../utils/api';
import AdSlot from '../components/AdSlot';

function FrameThumb({ frame }) {
  const ref = useRef(null);
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      loadImageCached(SAMPLE_IMAGES.portrait),
      frame.framePng ? loadImageCached(frame.framePng) : Promise.resolve(null),
    ]).then(([img, customPng]) => {
      if (cancelled || !ref.current) return;
      const ctx = ref.current.getContext('2d');
      renderPhotoFrame(ctx, { frame, userImg: img, customPngFrame: customPng, width: 340, height: 340 });
    });
    return () => {
      cancelled = true;
    };
  }, [frame]);

  return <canvas ref={ref} width={340} height={340} />;
}

export default function PhotoFramesPage({
  mode = 'frames', // 'frames' | 'text-frames'
  initialFrameId = null,
  customFrames = [],
  frameStats = {},
  onOpenCreatorModal,
  adConfig,
  onOpenAdModal,
  onNotify,
}) {
  const isTextMode = mode === 'text-frames';
  const catalog = useMemo(() => {
    if (isTextMode) return TEXT_FRAMES;
    const mappedCustom = (customFrames || []).map((cf) => ({
      id: cf.id,
      title: cf.title,
      subtitle: cf.subtitle || `ডিজাইনার: ${cf.creatorName || 'ক্রিয়েটর'}`,
      category: cf.category || 'campaign',
      popular: false,
      views: cf.views || 1,
      framePng: cf.framePng,
      badge: 'ক্রিয়েটর ফ্রেম',
    }));
    return [...mappedCustom, ...PHOTO_FRAMES];
  }, [isTextMode, customFrames]);

  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');
  const [editingFrame, setEditingFrame] = useState(() =>
    initialFrameId ? catalog.find((f) => f.id === initialFrameId) || null : null
  );

  // Editor state
  const [userPhotoSrc, setUserPhotoSrc] = useState(SAMPLE_IMAGES.portrait);
  const [customFrameSrc, setCustomFrameSrc] = useState('');
  const [transform, setTransform] = useState({
    x: 0,
    y: 0,
    zoom: 1,
    rotate: 0,
    flipX: false,
    brightness: 100,
  });
  const [textData, setTextData] = useState({
    name: 'মোঃ তানভীর আহমেদ',
    designation: 'সদস্য সচিব · ঢাকা উত্তর',
    note: 'সবাইকে জানাই আন্তরিক শুভেচ্ছা ও ভালোবাসা',
  });

  const editorCanvasRef = useRef(null);
  const dragRef = useRef({ dragging: false, sx: 0, sy: 0, ox: 0, oy: 0 });

  const openFrameEditor = (frame) => {
    setEditingFrame(frame);
    setCustomFrameSrc(frame.framePng || '');
    trackFrameEvent(frame.id, 'view');
  };

  useEffect(() => {
    if (initialFrameId) {
      const found = [...catalog, ...TEXT_FRAMES].find((f) => f.id === initialFrameId);
      if (found) {
        setEditingFrame(found);
        setCustomFrameSrc(found.framePng || '');
      }
    } else {
      setEditingFrame(null);
    }
  }, [initialFrameId, mode, catalog]);

  useEffect(() => {
    if (!editingFrame) return;
    let cancelled = false;
    Promise.all([
      loadImageCached(userPhotoSrc),
      customFrameSrc ? loadImageCached(customFrameSrc) : Promise.resolve(null),
    ]).then(([uImg, pngImg]) => {
      if (cancelled || !editorCanvasRef.current) return;
      const ctx = editorCanvasRef.current.getContext('2d');
      renderPhotoFrame(ctx, {
        frame: editingFrame,
        userImg: uImg,
        customPngFrame: pngImg,
        transform,
        textData,
        width: 1080,
        height: 1080,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [editingFrame, userPhotoSrc, customFrameSrc, transform, textData]);

  const filtered = useMemo(() => {
    return catalog.filter((item) => {
      if (!isTextMode) {
        if (activeCat === 'popular' && !item.popular) return false;
        if (activeCat !== 'all' && activeCat !== 'popular' && item.category !== activeCat) return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q);
      }
      return true;
    });
  }, [catalog, isTextMode, activeCat, search]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setUserPhotoSrc(reader.result);
      setTransform((t) => ({ ...t, x: 0, y: 0, zoom: 1, rotate: 0 }));
    };
    reader.readAsDataURL(file);
  };

  const handleCustomFrameUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomFrameSrc(reader.result);
      onNotify?.('কাস্টম PNG ফ্রেম লোড হয়েছে!');
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = () => {
    const canvas = editorCanvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `photocardbd-${editingFrame.id}.png`;
    a.click();
    trackFrameEvent(editingFrame.id, 'download');
    onNotify?.('আপনার HD ফটো ফ্রেম ডাউনলোড হয়েছে!');
  };

  const onPointerDown = (e) => {
    dragRef.current = {
      dragging: true,
      sx: e.clientX,
      sy: e.clientY,
      ox: transform.x,
      oy: transform.y,
    };
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.dragging) return;
    setTransform((t) => ({
      ...t,
      x: dragRef.current.ox + (e.clientX - dragRef.current.sx),
      y: dragRef.current.oy + (e.clientY - dragRef.current.sy),
    }));
  };

  const onPointerUp = () => {
    dragRef.current.dragging = false;
  };

  // Interactive Frame Editor View
  if (editingFrame) {
    return (
      <div className="container section">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          style={{ marginBottom: 16 }}
          onClick={() => {
            setEditingFrame(null);
            setCustomFrameSrc('');
          }}
        >
          <ArrowLeft size={15} /> সকল ফ্রেম গ্যালারিতে ফিরুন
        </button>

        <AdSlot variant="leaderboard" adConfig={adConfig} onOpenSettings={onOpenAdModal} />

        <div className="studio-layout">
          <div className="studio-controls">
            <div className="control-section-title">
              {editingFrame.isTextFrame ? <Type size={16} /> : <ImageIcon size={16} />}
              {editingFrame.title}
            </div>

            <label className="upload-dropzone">
              <Upload size={22} color="var(--brand-primary)" />
              <strong style={{ fontSize: '0.92rem' }}>আপনার ছবি আপলোড করুন</strong>
              <span className="form-hint">ছবি আপলোডের পর প্রিভিউর ওপর ড্র্যাগ করে পজিশন ঠিক করুন</span>
              <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
            </label>

            {editingFrame.isTextFrame && (
              <>
                <div className="form-group">
                  <label className="form-label">আপনার নাম</label>
                  <input
                    className="input"
                    value={textData.name}
                    onChange={(e) => setTextData({ ...textData, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">পদবি / প্রতিষ্ঠান / এলাকা</label>
                  <input
                    className="input"
                    value={textData.designation}
                    onChange={(e) => setTextData({ ...textData, designation: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">শুভেচ্ছাবার্তা / স্লোগান</label>
                  <input
                    className="input"
                    value={textData.note}
                    onChange={(e) => setTextData({ ...textData, note: e.target.value })}
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label">
                <span>জুম (Zoom)</span>
                <span>{Math.round(transform.zoom * 100)}%</span>
              </label>
              <input
                type="range"
                min="0.5"
                max="2.5"
                step="0.05"
                className="range-slider"
                value={transform.zoom}
                onChange={(e) => setTransform({ ...transform, zoom: parseFloat(e.target.value) })}
              />
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label">ঘোরান ({transform.rotate}°)</label>
                <input
                  type="range"
                  min="-45"
                  max="45"
                  step="1"
                  className="range-slider"
                  value={transform.rotate}
                  onChange={(e) => setTransform({ ...transform, rotate: parseInt(e.target.value, 10) })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">উজ্জ্বলতা ({transform.brightness}%)</label>
                <input
                  type="range"
                  min="70"
                  max="140"
                  step="2"
                  className="range-slider"
                  value={transform.brightness}
                  onChange={(e) => setTransform({ ...transform, brightness: parseInt(e.target.value, 10) })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setTransform((t) => ({ ...t, flipX: !t.flipX }))}
              >
                <FlipHorizontal size={14} /> ফ্লিপ
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setTransform({ x: 0, y: 0, zoom: 1, rotate: 0, flipX: false, brightness: 100 })}
              >
                <RotateCcw size={14} /> রিসেট
              </button>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> নিজের PNG ফ্রেম দিন
                <input type="file" accept="image/png" hidden onChange={handleCustomFrameUpload} />
              </label>
            </div>

            <AdSlot variant="rectangle" adConfig={adConfig} onOpenSettings={onOpenAdModal} compact />
          </div>

          <div className="studio-stage">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 10, flexWrap: 'wrap' }}>
              <span className="form-hint">💡 ছবির ওপর মাউস/আঙুল দিয়ে ড্র্যাগ করে পজিশন ঠিক করুন</span>
              <button type="button" className="btn btn-primary" onClick={handleDownload}>
                <Download size={16} /> HD ফ্রেম ডাউনলোড (PNG)
              </button>
            </div>

            <div
              className="canvas-preview-frame"
              style={{ cursor: 'grab', touchAction: 'none' }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={onPointerUp}
            >
              <canvas ref={editorCanvasRef} width={1080} height={1080} />
            </div>

            <div style={{ marginTop: 14 }}>
              <AdSlot variant="preDownload" adConfig={adConfig} onOpenSettings={onOpenAdModal} compact />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Gallery View
  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">
            {isTextMode ? '✍️ ব্যক্তিগত টেক্সট ফ্রেম' : '🖼️ বাংলাদেশের জনপ্রিয় অনলাইন ফটো ফ্রেম মেকার'}
          </div>
          <h1 className="section-title">
            {isTextMode ? 'টেক্সট ফ্রেম গ্যালারি (নাম ও পদবিসহ)' : 'সকল ও জনপ্রিয় ফটো ফ্রেম'}
          </h1>
          <p className="section-subtitle">
            {isTextMode
              ? 'নিজের ছবি, নাম, পদবি ও শুভেচ্ছাবার্তা লিখে এক ক্লিকেই প্রফেশনাল পোস্টার ফ্রেম বানান।'
              : 'নির্বাচন, ঈদ, উৎসব, সামাজিক ও ধর্মীয় মাহফিলের ফ্রেম — নিজের ছবি বসিয়ে সাথে সাথে ডাউনলোড করুন।'}
          </p>
        </div>
        {!isTextMode && onOpenCreatorModal && (
          <button type="button" className="btn btn-primary" onClick={onOpenCreatorModal}>
            <Upload size={16} /> নিজের ফ্রেম পাবলিশ করুন
          </button>
        )}
      </div>

      <AdSlot variant="leaderboard" adConfig={adConfig} onOpenSettings={onOpenAdModal} />

      <div className="filter-bar">
        <div className="search-input-wrap">
          <Search size={16} />
          <input
            className="input"
            placeholder="ফ্রেম খুঁজুন (যেমন: ঈদ, নির্বাচন, মাহফিল, রক্তদান)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {!isTextMode && (
          <div className="pill-tabs">
            {FRAME_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`pill-tab ${activeCat === cat.id ? 'active' : ''}`}
                onClick={() => setActiveCat(cat.id)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="cards-grid-4">
        {filtered.map((frame, idx) => {
          const liveViews = (frame.views || 0) + (frameStats[frame.id]?.views || 0);
          return (
            <React.Fragment key={frame.id}>
              <article className="media-card">
                <div
                  className="media-card-thumb"
                  style={{ cursor: 'pointer' }}
                  onClick={() => openFrameEditor(frame)}
                >
                  {frame.popular && (
                    <span className="badge badge-red media-card-badge-tl">
                      <Flame size={11} /> #{idx + 1}
                    </span>
                  )}
                  <span className="badge badge-dark media-card-badge-tr">
                    {frame.framePng ? 'Creator PNG' : frame.isTextFrame ? 'Text Frame' : 'Photo'}
                  </span>
                  <FrameThumb frame={frame} />
                </div>
                <div className="media-card-body">
                  <h3 className="media-card-title">{frame.title}</h3>
                  <p className="media-card-desc">{frame.subtitle}</p>
                  <div className="media-card-footer">
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      {liveViews > 0 ? `${liveViews.toLocaleString()} ভিউ` : 'এডিটেবল টেক্সট'}
                    </span>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => openFrameEditor(frame)}
                    >
                      তৈরি করুন
                    </button>
                  </div>
                </div>
              </article>

              {(idx + 1) % 7 === 0 && (
                <AdSlot variant="infeed" adConfig={adConfig} onOpenSettings={onOpenAdModal} compact />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
