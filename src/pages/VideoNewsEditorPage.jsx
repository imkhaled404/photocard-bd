import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Film,
  Upload,
  Play,
  Pause,
  RotateCcw,
  Download,
  Volume2,
  VolumeX,
  Camera,
  Building2,
  Sparkles,
  Square,
  CheckCircle2,
  CloudUpload,
} from 'lucide-react';
import { DEFAULT_VIDEO_STATE, VIDEO_ASPECTS, VIDEO_TEMPLATES } from '../data/videoTemplates';
import { renderVideoNewsFrame } from '../utils/videoNewsRenderer';
import { loadImageCached } from '../utils/canvasHelpers';
import { SAMPLE_IMAGES } from '../assets/samples';
import { createCanvasThumbnail, saveCreationToDb } from '../utils/api';
import AdSlot from '../components/AdSlot';

const ACCENT_SWATCHES = ['', '#dc2626', '#007a52', '#1d4ed8', '#d97706', '#0f172a'];

export default function VideoNewsEditorPage({
  brand,
  onOpenBrandModal,
  adConfig,
  onOpenAdModal,
  onNotify,
}) {
  const [state, setState] = useState(DEFAULT_VIDEO_STATE);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoName, setVideoName] = useState('');
  const [customLogoUrl, setCustomLogoUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [duration, setDuration] = useState(12);
  const [currentTime, setCurrentTime] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(12);
  const [playbackRate, setPlaybackRate] = useState(1);

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const logoImgRef = useRef(null);
  const demoImgRef = useRef(null);
  const recorderRef = useRef(null);
  const audioCtxRef = useRef(null);
  const audioDestRef = useRef(null);
  const sourceNodeRef = useRef(null);

  const activeTemplate = useMemo(
    () => VIDEO_TEMPLATES.find((t) => t.id === state.templateId) || VIDEO_TEMPLATES[0],
    [state.templateId]
  );

  const dims = VIDEO_ASPECTS[state.aspectRatio] || VIDEO_ASPECTS['1:1'];

  // Load demo backdrop image + brand/custom logo image
  useEffect(() => {
    loadImageCached(SAMPLE_IMAGES.dhaka).then((img) => {
      demoImgRef.current = img;
    });
  }, []);

  // Animate demo playback timer when no custom video is uploaded
  useEffect(() => {
    if (videoUrl || !isPlaying) return;
    const id = setInterval(() => {
      setCurrentTime((t) => (t + 0.2 >= 12 ? 0 : +(t + 0.2).toFixed(1)));
    }, 200);
    return () => clearInterval(id);
  }, [videoUrl, isPlaying]);

  useEffect(() => {
    const logoSrc = customLogoUrl || brand?.logoDataUrl || '';
    if (!logoSrc) {
      logoImgRef.current = null;
      return;
    }
    loadImageCached(logoSrc).then((img) => {
      logoImgRef.current = img;
    });
  }, [customLogoUrl, brand?.logoDataUrl]);

  // Cleanup object URL on unmount
  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  // Continuous 30fps live canvas compositor loop
  useEffect(() => {
    let rafId;
    let startTs = performance.now();

    const loop = (now) => {
      const canvas = canvasRef.current;
      const vid = videoRef.current;
      if (canvas) {
        if (canvas.width !== dims.w) canvas.width = dims.w;
        if (canvas.height !== dims.h) canvas.height = dims.h;

        let elapsed = (now - startTs) / 1000;
        if (videoUrl && vid && !vid.paused && !Number.isNaN(vid.currentTime)) {
          elapsed = vid.currentTime;
          // Enforce trim loop during preview
          if (!isExporting && trimEnd > trimStart && vid.currentTime >= trimEnd) {
            vid.currentTime = trimStart;
          }
        } else if (!videoUrl && !isPlaying) {
          elapsed = currentTime;
        }

        const ctx = canvas.getContext('2d');
        renderVideoNewsFrame(ctx, {
          template: activeTemplate,
          state,
          brand,
          logoImg: logoImgRef.current,
          videoEl: videoUrl ? vid : null,
          demoImg: demoImgRef.current,
          width: dims.w,
          height: dims.h,
          elapsedSec: elapsed,
        });
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [activeTemplate, state, brand, dims, videoUrl, isPlaying, currentTime, trimStart, trimEnd, isExporting]);

  // Sync HTML video playback state
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !videoUrl) return;
    vid.muted = isMuted;
    vid.playbackRate = playbackRate;
    if (isPlaying) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [isPlaying, isMuted, playbackRate, videoUrl]);

  const handleVideoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setVideoName(file.name);
    setIsPlaying(true);
    onNotify?.(`ভিডিও লোড হয়েছে: ${file.name}`);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomLogoUrl(reader.result);
      onNotify?.('পত্রিকার লোগো ভিডিওর ওপর যুক্ত হয়েছে!');
    };
    reader.readAsDataURL(file);
  };

  const handleLoadedMetadata = () => {
    const vid = videoRef.current;
    if (!vid) return;
    const d = Math.max(1, vid.duration || 10);
    setDuration(d);
    setTrimStart(0);
    setTrimEnd(d);
    setCurrentTime(0);
    vid.play().catch(() => {});
  };

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid) return;
    setCurrentTime(vid.currentTime);
    if (isExporting && trimEnd > trimStart) {
      const pct = Math.min(100, Math.max(0, ((vid.currentTime - trimStart) / (trimEnd - trimStart)) * 100));
      setExportProgress(Math.round(pct));
      if (vid.currentTime >= trimEnd - 0.08) {
        stopExport();
      }
    }
  };

  const handleDownloadThumbnail = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `video-news-thumb-${activeTemplate.id}.png`;
    a.click();
    onNotify?.('ভিডিও থাম্বনেইল (PNG) ডাউনলোড হয়েছে!');
  };

  const handleSavePresetToCloud = async () => {
    const thumb = createCanvasThumbnail(canvasRef.current, 360);
    const res = await saveCreationToDb({
      type: 'video-news',
      title: (state.bottomText || state.topText || activeTemplate.name).replace(/\*/g, '').slice(0, 120),
      templateId: activeTemplate.id,
      thumbnail: thumb,
      payload: {
        templateId: state.templateId,
        aspectRatio: state.aspectRatio,
        topText: state.topText,
        bottomText: state.bottomText,
        tickerText: state.tickerText,
      },
    });
    if (res?.ok) {
      onNotify?.('ভিডিও নিউজ প্রিসেট Neon Cloud ডাটাবেজে সেভ হয়েছে!');
    } else {
      onNotify?.('ডাটাবেজে সেভ করতে পারেনি — আবার চেষ্টা করুন।');
    }
  };

  const stopExport = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setIsExporting(false);
  };

  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined') {
      onNotify?.('আপনার ব্রাউজার ভিডিও এক্সপোর্ট সাপোর্ট করছে না — Chrome বা Edge ব্যবহার করুন।');
      return;
    }

    try {
      setIsExporting(true);
      setExportProgress(0);

      const canvasStream = canvas.captureStream(30);
      const tracks = [...canvasStream.getVideoTracks()];

      // Attach original video audio via Web Audio API if user uploaded a video and isn't muted
      const vid = videoRef.current;
      if (videoUrl && vid && !isMuted) {
        try {
          if (!audioCtxRef.current) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            audioCtxRef.current = new AudioCtx();
            sourceNodeRef.current = audioCtxRef.current.createMediaElementSource(vid);
            audioDestRef.current = audioCtxRef.current.createMediaStreamDestination();
            sourceNodeRef.current.connect(audioDestRef.current);
            sourceNodeRef.current.connect(audioCtxRef.current.destination);
          }
          if (audioCtxRef.current.state === 'suspended') {
            await audioCtxRef.current.resume();
          }
          const audioTracks = audioDestRef.current.stream.getAudioTracks();
          if (audioTracks.length > 0) tracks.push(audioTracks[0]);
        } catch {
          // Proceed with video-only stream if audio capture is unavailable
        }
      }

      const combinedStream = new MediaStream(tracks);
      const preferredTypes = [
        'video/mp4;codecs=avc1,mp4a.40.2',
        'video/mp4',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ];
      const mimeType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || '';
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';

      const chunks = [];
      const recorder = new MediaRecorder(combinedStream, {
        ...(mimeType ? { mimeType } : {}),
        videoBitsPerSecond: 4_500_000,
      });

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
        const dlUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = dlUrl;
        a.download = `photocardbd-video-news-${activeTemplate.id}.${ext}`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(dlUrl), 3000);
        setIsExporting(false);
        setExportProgress(100);
        onNotify?.(`আপনার নিউজ ভিডিও (.${ext.toUpperCase()}) সফলভাবে ডাউনলোড হয়েছে!`);
      };

      recorderRef.current = recorder;

      if (videoUrl && vid) {
        vid.currentTime = trimStart;
        setIsPlaying(true);
        await vid.play().catch(() => {});
        recorder.start(250);
      } else {
        // Record 8-second Demo Newspaper Video clip automatically
        const demoSecs = 8;
        recorder.start(250);
        const started = performance.now();
        const timer = setInterval(() => {
          const pct = Math.min(100, Math.round(((performance.now() - started) / (demoSecs * 1000)) * 100));
          setExportProgress(pct);
          if (pct >= 100) {
            clearInterval(timer);
            if (recorder.state !== 'inactive') recorder.stop();
          }
        }, 120);
      }
    } catch {
      setIsExporting(false);
      onNotify?.('ভিডিও রেকর্ড করতে সমস্যা হয়েছে — আবার চেষ্টা করুন।');
    }
  };

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">🎬 ভিডিও নিউজ স্টুডিও · পত্রিকা ও টিভি স্টাইল</div>
          <h1 className="section-title">নিউজ ভিডিও কার্ড এডিটর (লোগো + উপরে/নিচে লেখা + টিকার)</h1>
          <p className="section-subtitle">
            নিজের ভিডিও আপলোড করুন, ভিডিওর ওপর পত্রিকার লোগো বসান, উপরে বা নিচে হেডলাইন ও স্ক্রলিং টিকার দিন — সরাসরি প্রফেশনাল নিউজ ভিডিও ডাউনলোড করুন!
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onOpenBrandModal}>
          <Building2 size={16} /> স্থায়ী পত্রিকা লোগো সেটআপ
        </button>
      </div>

      <AdSlot variant="leaderboard" adConfig={adConfig} onOpenSettings={onOpenAdModal} />

      {/* Hidden native video source driving the real-time Canvas */}
      {videoUrl && (
        <video
          ref={videoRef}
          src={videoUrl}
          playsInline
          crossOrigin="anonymous"
          onLoadedMetadata={handleLoadedMetadata}
          onTimeUpdate={handleTimeUpdate}
          onEnded={() => {
            if (isExporting) stopExport();
            else if (videoRef.current) {
              videoRef.current.currentTime = trimStart;
              videoRef.current.play().catch(() => {});
            }
          }}
          style={{ display: 'none' }}
        />
      )}

      <div className="studio-layout">
        {/* LEFT CONTROLS */}
        <div className="studio-controls">
          <div className="control-section-title">
            <Film size={16} color="var(--brand-crimson)" /> ১. ভিডিও ও পত্রিকার লোগো দিন
          </div>

          <div className="form-group">
            <label className="upload-dropzone">
              <Upload size={22} color="var(--brand-crimson)" />
              <strong style={{ fontSize: '0.92rem' }}>
                {videoName ? `ভিডিও নির্বাচিত: ${videoName}` : 'আপনার ভিডিও আপলোড করুন (MP4 / WebM / MOV)'}
              </strong>
              <span className="form-hint">ক্লিক করে ফোনের গ্যালারি বা কম্পিউটার থেকে ভিডিও বাছুন</span>
              <input type="file" accept="video/*" hidden onChange={handleVideoUpload} />
            </label>
            {videoUrl && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  URL.revokeObjectURL(videoUrl);
                  setVideoUrl('');
                  setVideoName('');
                }}
              >
                <RotateCcw size={13} /> ডেমো ভিডিওতে ফিরে যান
              </button>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">
              <span>পত্রিকা / চ্যানেলের লোগো (ভিডিওর ওপর বসবে)</span>
              {customLogoUrl && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCustomLogoUrl('')}>
                  মুছুন
                </button>
              )}
            </label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> লোগো আপলোড (PNG)
                <input type="file" accept="image/*" hidden onChange={handleLogoUpload} />
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={state.logoPillBg}
                  onChange={(e) => setState({ ...state, logoPillBg: e.target.checked })}
                />
                সাদা ব্যাকগ্রাউন্ড বক্স
              </label>
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label">লোগোর অবস্থান</label>
              <select
                className="select"
                value={state.logoPosition}
                onChange={(e) => setState({ ...state, logoPosition: e.target.value })}
              >
                <option value="top-left">উপরে বামে (Top Left)</option>
                <option value="top-right">উপরে ডানে (Top Right)</option>
                <option value="top-center">উপরে মাঝে (Top Center)</option>
                <option value="bottom-right">ভিডিওর নিচে ডানে</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">
                <span>লোগো সাইজ</span>
                <span>{Math.round(state.logoScale * 100)}%</span>
              </label>
              <input
                type="range"
                min="0.6"
                max="1.6"
                step="0.05"
                className="range-slider"
                value={state.logoScale}
                onChange={(e) => setState({ ...state, logoScale: parseFloat(e.target.value) })}
              />
            </div>
          </div>

          <div className="control-section-title">
            <Sparkles size={16} color="var(--brand-primary)" /> ২. উপরে ও নিচে লেখা (হেডলাইন ও টিকার)
          </div>

          <div className="form-group">
            <label className="form-label">
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="checkbox"
                  checked={state.showTopText}
                  onChange={(e) => setState({ ...state, showTopText: e.target.checked })}
                />
                ভিডিওর উপরের লেখা (Top Text)
              </span>
              <span className="form-hint">*শব্দ* দিলে রঙিন</span>
            </label>
            <textarea
              className="textarea"
              style={{ minHeight: 62 }}
              disabled={!state.showTopText}
              value={state.topText}
              onChange={(e) => setState({ ...state, topText: e.target.value })}
              placeholder="ভিডিওর উপরে যে শিরোনাম দেখাতে চান..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="checkbox"
                  checked={state.showBottomText}
                  onChange={(e) => setState({ ...state, showBottomText: e.target.checked })}
                />
                ভিডিওর নিচের লেখা (Bottom Headline)
              </span>
            </label>
            <textarea
              className="textarea"
              style={{ minHeight: 72 }}
              disabled={!state.showBottomText}
              value={state.bottomText}
              onChange={(e) => setState({ ...state, bottomText: e.target.value })}
              placeholder="ভিডিওর নিচে যে হেডলাইন দেখাতে চান..."
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label">ব্রেকিং / ক্যাটাগরি ব্যাজ</label>
              <input
                type="text"
                className="input"
                value={state.categoryBadge}
                onChange={(e) => setState({ ...state, categoryBadge: e.target.value })}
                placeholder="ব্রেকিং নিউজ / সর্বশেষ"
              />
            </div>
            <div className="form-group">
              <label className="form-label">ফুটার লেখা</label>
              <input
                type="text"
                className="input"
                value={state.footerCta}
                onChange={(e) => setState({ ...state, footerCta: e.target.value })}
                placeholder="বিস্তারিত কমেন্টে"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="checkbox"
                  checked={state.showTicker}
                  onChange={(e) => setState({ ...state, showTicker: e.target.checked })}
                />
                নিচে চলমান নিউজ টিকার (Scrolling Ticker)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem' }}>
                <input
                  type="checkbox"
                  checked={state.showLiveDot}
                  onChange={(e) => setState({ ...state, showLiveDot: e.target.checked })}
                />
                LIVE ডট
              </span>
            </label>
            <input
              type="text"
              className="input"
              disabled={!state.showTicker}
              value={state.tickerText}
              onChange={(e) => setState({ ...state, tickerText: e.target.value })}
              placeholder="চলমান খবরের টিকার লিখুন..."
            />
          </div>

          {/* Aspect Ratio, Video Fit & Accent */}
          <div className="form-group">
            <label className="form-label">ভিডিও সাইজ (Facebook / Reels / TV)</label>
            <div className="toggle-chip-row">
              {Object.entries(VIDEO_ASPECTS).map(([key, info]) => (
                <button
                  key={key}
                  type="button"
                  className={`toggle-chip ${state.aspectRatio === key ? 'active' : ''}`}
                  onClick={() => setState({ ...state, aspectRatio: key })}
                >
                  {info.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label">ভিডিও ফিট মোড</label>
              <select
                className="select"
                value={state.videoFit}
                onChange={(e) => setState({ ...state, videoFit: e.target.value })}
              >
                <option value="cover">পূর্ণ ফ্রেম (Fill / Crop)</option>
                <option value="contain-blur">সম্পূর্ণ ভিডিও + ব্লার ব্যাকগ্রাউন্ড</option>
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

          <div className="form-group">
            <label className="form-label">অ্যাকসেন্ট রঙ (ব্যানার ও টিকার)</label>
            <div className="color-swatch-row">
              {ACCENT_SWATCHES.map((hex, i) => (
                <button
                  key={i}
                  type="button"
                  className={`color-swatch ${state.customAccent === hex ? 'active' : ''}`}
                  style={{
                    background: hex || activeTemplate.accent,
                    outline: !hex ? '2px dashed var(--text-muted)' : 'none',
                  }}
                  title={hex ? hex : 'টেমপ্লেটের ডিফল্ট রঙ'}
                  onClick={() => setState({ ...state, customAccent: hex })}
                />
              ))}
            </div>
          </div>

          {videoUrl && (
            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label">শুরু ({trimStart.toFixed(1)}s)</label>
                <input
                  type="range"
                  min={0}
                  max={Math.max(0.5, trimEnd - 0.5)}
                  step={0.1}
                  className="range-slider"
                  value={trimStart}
                  onChange={(e) => setTrimStart(parseFloat(e.target.value))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">শেষ ({trimEnd.toFixed(1)}s)</label>
                <input
                  type="range"
                  min={Math.min(duration, trimStart + 0.5)}
                  max={duration}
                  step={0.1}
                  className="range-slider"
                  value={trimEnd}
                  onChange={(e) => setTrimEnd(parseFloat(e.target.value))}
                />
              </div>
            </div>
          )}

          {/* High-RPM Sidebar Google AdSense */}
          <AdSlot variant="rectangle" adConfig={adConfig} onOpenSettings={onOpenAdModal} compact />
        </div>

        {/* RIGHT: LIVE VIDEO STAGE & EXPORT */}
        <div className="studio-stage">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <div>
              <span className="badge badge-red" style={{ marginRight: 8 }}>LIVE PREVIEW</span>
              <strong>{activeTemplate.name}</strong>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleSavePresetToCloud}>
                <CloudUpload size={14} /> ক্লাউডে সেভ
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleDownloadThumbnail}>
                <Camera size={14} /> থাম্বনেইল (PNG)
              </button>
              {!isExporting ? (
                <button type="button" className="btn btn-crimson btn-sm" onClick={handleExportVideo}>
                  <Download size={15} /> ভিডিও এক্সপোর্ট ও ডাউনলোড
                </button>
              ) : (
                <button type="button" className="btn btn-secondary btn-sm" onClick={stopExport}>
                  <Square size={14} /> রেকর্ড থামান ({exportProgress}%)
                </button>
              )}
            </div>
          </div>

          {isExporting && (
            <div style={{ marginBottom: 14, padding: '10px 14px', borderRadius: 10, background: 'var(--brand-primary-soft)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 700, color: 'var(--brand-primary)' }}>
                <span>🎬 নিউজ ভিডিও রেন্ডার হচ্ছে (অডিও ও টিকারসহ)...</span>
                <span>{exportProgress}%</span>
              </div>
              <div className="export-progress-bar">
                <div className="export-progress-fill" style={{ width: `${exportProgress}%` }} />
              </div>
            </div>
          )}

          {!isExporting && exportProgress === 100 && (
            <div style={{ marginBottom: 12, fontSize: '0.84rem', color: 'var(--brand-primary)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle2 size={16} /> ভিডিও ডাউনলোড সম্পন্ন হয়েছে! আপনি ফেসবুক, রিলস বা ইউটিউবে সরাসরি আপলোড করতে পারেন।
            </div>
          )}

          <div className="canvas-preview-frame">
            <canvas ref={canvasRef} width={dims.w} height={dims.h} />
          </div>

          {/* Video Transport Controls */}
          <div className="video-transport-bar">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setIsPlaying((p) => !p)}
            >
              {isPlaying ? <Pause size={15} /> : <Play size={15} />}
              {isPlaying ? 'বিরতি' : 'চালান'}
            </button>

            <input
              type="range"
              min={0}
              max={duration || 10}
              step={0.1}
              className="range-slider"
              value={currentTime}
              onChange={(e) => {
                const t = parseFloat(e.target.value);
                setCurrentTime(t);
                if (videoRef.current) videoRef.current.currentTime = t;
              }}
            />

            <span style={{ fontSize: '0.78rem', fontWeight: 700, minWidth: 74, textAlign: 'right' }}>
              {currentTime.toFixed(1)}s / {duration.toFixed(1)}s
            </span>

            <button
              type="button"
              className="icon-btn"
              onClick={() => setIsMuted((m) => !m)}
              title={isMuted ? 'সাউন্ড চালু' : 'মিউট'}
            >
              {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>

            <select
              className="select"
              style={{ width: 76, padding: '5px 8px', fontSize: '0.78rem' }}
              value={playbackRate}
              onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
            >
              <option value={0.75}>0.75x</option>
              <option value={1}>1.0x</option>
              <option value={1.25}>1.25x</option>
              <option value={1.5}>1.5x</option>
            </select>
          </div>

          {/* 12 Newspaper & TV Video Templates Selector */}
          <div style={{ marginTop: 20 }}>
            <div style={{ fontWeight: 800, fontSize: '0.94rem', marginBottom: 10 }}>
              ৩. ভিডিও নিউজ টেমপ্লেট বাছুন (১২টি পত্রিকা ও টিভি স্টাইল)
            </div>
            <div className="cards-grid-3" style={{ gap: 10 }}>
              {VIDEO_TEMPLATES.map((tpl) => {
                const active = tpl.id === activeTemplate.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        templateId: tpl.id,
                        aspectRatio: tpl.defaultAspect,
                      }))
                    }
                    style={{
                      textAlign: 'left',
                      padding: '11px 12px',
                      borderRadius: 12,
                      border: `2px solid ${active ? 'var(--brand-primary)' : 'var(--border-subtle)'}`,
                      background: active ? 'var(--brand-primary-soft)' : 'var(--bg-subtle)',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          background: tpl.accent,
                          display: 'inline-block',
                        }}
                      />
                      <span className="badge badge-dark" style={{ fontSize: '0.65rem' }}>
                        {tpl.defaultAspect}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 2 }}>
                      {tpl.name}
                    </div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', lineHeight: 1.35 }}>
                      {tpl.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <AdSlot variant="preDownload" adConfig={adConfig} onOpenSettings={onOpenAdModal} compact />
          </div>
        </div>
      </div>
    </div>
  );
}
