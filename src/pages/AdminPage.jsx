import React, { useCallback, useEffect, useState } from 'react';
import {
  ShieldCheck,
  LayoutDashboard,
  Megaphone,
  Settings,
  Image as ImageIcon,
  BarChart3,
  KeyRound,
  LogOut,
  ExternalLink,
  Upload,
  Trash2,
  Copy,
  Check,
  Plus,
  RefreshCw,
  Database,
  Lock,
} from 'lucide-react';
import { DEFAULT_ADSENSE_CONFIG, isValidPublisherId } from '../config/adsense';
import { DEFAULT_SITE_INFO } from '../config/siteInfo';
import { NEWS_TEMPLATES } from '../data/newsTemplates';
import { VIDEO_TEMPLATES } from '../data/videoTemplates';
import { PHOTO_FRAMES, TEXT_FRAMES } from '../data/photoFrames';
import {
  adminChangeCredentials,
  adminDeleteResource,
  adminLogin,
  adminLogout,
  adminSaveSiteSetting,
  adminUpdatePoll,
  checkAdminSession,
  fetchAdminOverview,
  publishCreatorFrame,
  setAdminToken,
} from '../utils/api';

const ADMIN_TABS = [
  { id: 'overview', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
  { id: 'adsense', label: 'Google AdSense', icon: Megaphone },
  { id: 'site', label: 'সাইট সেটিংস ও টিকার', icon: Settings },
  { id: 'frames', label: 'ফটো ফ্রেম যুক্ত / ম্যানেজ', icon: ImageIcon },
  { id: 'moderation', label: 'লাইভ জরিপ ও ক্লাউড কার্ড', icon: BarChart3 },
  { id: 'security', label: 'অ্যাডমিন পাসওয়ার্ড', icon: KeyRound },
];

export default function AdminPage({ onExitAdmin, onSettingsUpdated, onNotify }) {
  const [authChecking, setAuthChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState('');

  // Login form
  const [loginUser, setLoginUser] = useState('admin');
  const [loginPass, setLoginPass] = useState('');
  const [loginErr, setLoginErr] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Admin panel state
  const [activeTab, setActiveTab] = useState('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  const [counts, setCounts] = useState({});
  const [adForm, setAdForm] = useState(DEFAULT_ADSENSE_CONFIG);
  const [siteForm, setSiteForm] = useState(DEFAULT_SITE_INFO);
  const [customFrames, setCustomFrames] = useState([]);
  const [recentCreations, setRecentCreations] = useState([]);
  const [pollOptions, setPollOptions] = useState([]);

  // New frame upload form
  const [newFrame, setNewFrame] = useState({
    title: '',
    subtitle: '',
    category: 'election',
    creatorName: 'অ্যাডমিন',
    framePng: '',
  });

  // Security password form
  const [secForm, setSecForm] = useState({
    currentPassword: '',
    newUsername: '',
    newPassword: '',
    confirmPassword: '',
  });

  const loadDashboardData = useCallback(async () => {
    setLoadingData(true);
    const res = await fetchAdminOverview();
    setLoadingData(false);
    if (res?.ok) {
      setCounts(res.counts || {});
      setCustomFrames(res.customFrames || []);
      setRecentCreations(res.recentCreations || []);
      setPollOptions(res.pollOptions || []);
      if (res.settings?.adsense) {
        setAdForm({
          ...DEFAULT_ADSENSE_CONFIG,
          ...res.settings.adsense,
          slots: { ...DEFAULT_ADSENSE_CONFIG.slots, ...(res.settings.adsense.slots || {}) },
        });
      }
      if (res.settings?.site_info) {
        setSiteForm({ ...DEFAULT_SITE_INFO, ...res.settings.site_info });
      }
    } else if (res?.status === 401) {
      setAuthenticated(false);
      setAdminToken('');
    }
  }, []);

  useEffect(() => {
    let active = true;
    checkAdminSession().then((res) => {
      if (!active) return;
      if (res?.ok && res.authenticated) {
        setAuthenticated(true);
        setAdminUser(res.username || 'admin');
        setSecForm((s) => ({ ...s, newUsername: res.username || 'admin' }));
        loadDashboardData();
      }
      setAuthChecking(false);
    });
    return () => {
      active = false;
    };
  }, [loadDashboardData]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginErr('');
    setLoggingIn(true);
    const res = await adminLogin(loginUser, loginPass);
    setLoggingIn(false);
    if (res?.ok && res.token) {
      setAdminToken(res.token);
      setAuthenticated(true);
      setAdminUser(res.username || loginUser);
      setSecForm((s) => ({ ...s, newUsername: res.username || loginUser }));
      setLoginPass('');
      onNotify?.('অ্যাডমিন প্যানেলে স্বাগতম!');
      loadDashboardData();
    } else {
      setLoginErr(res?.error || 'লগইন ব্যর্থ হয়েছে — ইউজারনেম ও পাসওয়ার্ড যাচাই করুন।');
    }
  };

  const handleLogout = async () => {
    await adminLogout();
    setAuthenticated(false);
    onNotify?.('সফলভাবে লগআউট হয়েছে।');
  };

  const handleSaveAdSense = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await adminSaveSiteSetting('adsense', adForm);
    setSaving(false);
    if (res?.ok) {
      onSettingsUpdated?.({ adsense: adForm });
      onNotify?.('Google AdSense সেটিংস Neon ডাটাবেজে সেভ হয়েছে!');
    } else {
      onNotify?.(res?.error || 'সেভ করতে সমস্যা হয়েছে।');
    }
  };

  const handleSaveSiteInfo = async (e) => {
    e.preventDefault();
    setSaving(true);
    const cleaned = {
      ...siteForm,
      announcements: (siteForm.announcements || []).map((a) => a.trim()).filter(Boolean),
    };
    const res = await adminSaveSiteSetting('site_info', cleaned);
    setSaving(false);
    if (res?.ok) {
      setSiteForm(cleaned);
      onSettingsUpdated?.({ site_info: cleaned });
      onNotify?.('সাইট সেটিংস ও টিকার লাইভ আপডেট হয়েছে!');
    } else {
      onNotify?.(res?.error || 'সেভ করতে সমস্যা হয়েছে।');
    }
  };

  const handleAddFrameFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onNotify?.('PNG ফাইলটি ২ MB-এর কম হতে হবে।');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setNewFrame((prev) => ({ ...prev, framePng: reader.result }));
    reader.readAsDataURL(file);
  };

  const handlePublishFrame = async (e) => {
    e.preventDefault();
    if (!newFrame.title.trim() || !newFrame.framePng) {
      onNotify?.('ফ্রেমের নাম এবং ট্রান্সপারেন্ট PNG দিন।');
      return;
    }
    setSaving(true);
    const res = await publishCreatorFrame(newFrame);
    setSaving(false);
    if (res?.ok && res.frame) {
      setCustomFrames((prev) => [res.frame, ...prev]);
      setNewFrame({ title: '', subtitle: '', category: 'election', creatorName: 'অ্যাডমিন', framePng: '' });
      onNotify?.('নতুন ফ্রেম পাবলিশ হয়েছে — মূল সাইটে দেখা যাবে!');
      loadDashboardData();
    } else {
      onNotify?.(res?.error || 'ফ্রেম পাবলিশ ব্যর্থ হয়েছে।');
    }
  };

  const handleDeleteFrame = async (id) => {
    const res = await adminDeleteResource('frame', id);
    if (res?.ok) {
      setCustomFrames((prev) => prev.filter((f) => f.id !== id));
      onNotify?.('ফ্রেমটি ডাটাবেজ থেকে ডিলিট করা হয়েছে।');
    }
  };

  const handleDeleteCreation = async (id) => {
    const res = await adminDeleteResource('creation', id);
    if (res?.ok) {
      setRecentCreations((prev) => prev.filter((c) => c.id !== id));
      onNotify?.('সেভ করা কার্ডটি ডিলিট করা হয়েছে।');
    }
  };

  const handleSavePoll = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await adminUpdatePoll(pollOptions);
    setSaving(false);
    if (res?.ok) {
      onNotify?.('লাইভ জরিপের অপশন ও ভোট আপডেট হয়েছে!');
    } else {
      onNotify?.(res?.error || 'আপডেট করতে সমস্যা হয়েছে।');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (secForm.newPassword !== secForm.confirmPassword) {
      onNotify?.('নতুন পাসওয়ার্ড দুটি মেলেনি!');
      return;
    }
    setSaving(true);
    const res = await adminChangeCredentials({
      currentPassword: secForm.currentPassword,
      newUsername: secForm.newUsername,
      newPassword: secForm.newPassword,
    });
    setSaving(false);
    if (res?.ok) {
      setAdminUser(res.username);
      setSecForm({ currentPassword: '', newUsername: res.username, newPassword: '', confirmPassword: '' });
      onNotify?.('অ্যাডমিন ইউজারনেম ও পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!');
    } else {
      onNotify?.(res?.error || 'পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে।');
    }
  };

  const handleCopy = (text, key) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    onNotify?.('কপি করা হয়েছে!');
    setTimeout(() => setCopiedKey(''), 1800);
  };

  if (authChecking) {
    return (
      <div className="admin-login-shell">
        <div className="admin-login-card" style={{ textAlign: 'center' }}>
          <Database size={28} color="var(--brand-primary)" style={{ margin: '0 auto 10px' }} />
          <p style={{ fontWeight: 700 }}>অ্যাডমিন সেশন যাচাই হচ্ছে...</p>
        </div>
      </div>
    );
  }

  // Dedicated Admin Login Screen
  if (!authenticated) {
    return (
      <div className="admin-login-shell">
        <div className="admin-login-card">
          <div style={{ textAlign: 'center', marginBottom: 22 }}>
            <div className="brand-icon" style={{ width: 48, height: 48, margin: '0 auto 12px' }}>
              <Lock size={22} />
            </div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: 4 }}>
              অ্যাডমিন প্যানেল লগইন
            </h1>
            <p className="form-hint">
              {siteForm.siteName || 'ফটো কার্ড বিডি'} · সাইট সেটিংস, Google AdSense ও কনটেন্ট কন্ট্রোল
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">অ্যাডমিন ইউজারনেম</label>
              <input
                type="text"
                className="input"
                required
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                placeholder="admin"
                autoComplete="username"
              />
            </div>

            <div className="form-group">
              <label className="form-label">পাসওয়ার্ড</label>
              <input
                type="password"
                className="input"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>

            {loginErr && (
              <div style={{ padding: '9px 12px', borderRadius: 8, background: 'var(--brand-crimson-soft)', color: 'var(--brand-crimson)', fontSize: '0.84rem', fontWeight: 700 }}>
                {loginErr}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg" disabled={loggingIn}>
              <ShieldCheck size={18} /> {loggingIn ? 'যাচাই হচ্ছে...' : 'লগইন করুন'}
            </button>
          </form>

          <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border-subtle)', textAlign: 'center' }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onExitAdmin}>
              ← মূল ওয়েবসাইটে ফিরে যান
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pubClean = (adForm.publisherId || '').trim();
  const adsValid = isValidPublisherId(pubClean);
  const adsTxtSnippet = `google.com, ${pubClean ? pubClean.replace(/^ca-/, '') : 'pub-0000000000000000'}, DIRECT, f08c47fec0942fa0`;
  const headSnippet = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${pubClean || 'ca-pub-XXXXXXXXXXXXXXXX'}" crossorigin="anonymous"></script>`;

  return (
    <div className="admin-shell">
      {/* Admin Left Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <div className="brand-icon" style={{ width: 36, height: 36 }}>
            <ShieldCheck size={19} />
          </div>
          <div>
            <strong style={{ fontSize: '1rem', display: 'block', lineHeight: 1.2 }}>অ্যাডমিন প্যানেল</strong>
            <span style={{ fontSize: '0.73rem', color: '#94a3b8' }}>লগইন: {adminUser}</span>
          </div>
        </div>

        <nav className="admin-nav">
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                className={`admin-nav-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={17} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <button type="button" className="admin-nav-btn" onClick={onExitAdmin}>
            <ExternalLink size={16} />
            <span>মূল সাইট দেখুন</span>
          </button>
          <button
            type="button"
            className="admin-nav-btn"
            style={{ color: '#fca5a5' }}
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>লগআউট</span>
          </button>
        </div>
      </aside>

      {/* Admin Main Workspace */}
      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
              {ADMIN_TABS.find((t) => t.id === activeTab)?.label}
            </h1>
            <span className="form-hint">Neon PostgreSQL · লাইভ কন্ট্রোল প্যানেল</span>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={loadDashboardData}
              disabled={loadingData}
            >
              <RefreshCw size={14} /> রিফ্রেশ
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onExitAdmin}>
              <ExternalLink size={14} /> পাবলিক সাইট
            </button>
          </div>
        </header>

        <div className="admin-content">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="admin-stats-grid">
                <div className="admin-stat-card">
                  <span className="form-hint">মোট নিউজ টেমপ্লেট</span>
                  <strong>{NEWS_TEMPLATES.length}টি</strong>
                  <span className="badge badge-green">১২টি ক্যাটাগরি</span>
                </div>
                <div className="admin-stat-card">
                  <span className="form-hint">ভিডিও ও ফটো ফ্রেম</span>
                  <strong>{VIDEO_TEMPLATES.length + PHOTO_FRAMES.length + TEXT_FRAMES.length + customFrames.length}টি</strong>
                  <span className="badge badge-amber">কাস্টম ফ্রেম: {counts.custom_frames || 0}</span>
                </div>
                <div className="admin-stat-card">
                  <span className="form-hint">ক্লাউড সেভড কার্ড</span>
                  <strong>{counts.saved_creations || 0}টি</strong>
                  <span className="form-hint">ফ্রেম ডাউনলোড: {counts.total_frame_downloads || 0}</span>
                </div>
                <div className="admin-stat-card">
                  <span className="form-hint">Google AdSense স্ট্যাটাস</span>
                  <strong style={{ fontSize: '1.15rem', color: adsValid ? 'var(--brand-primary)' : 'var(--brand-amber)' }}>
                    {adsValid ? 'লাইভ চালু' : 'প্রিভিউ মোড'}
                  </strong>
                  <span className="form-hint">{adsValid ? pubClean : 'Publisher ID যুক্ত করুন'}</span>
                </div>
              </div>

              <div className="admin-panel-card">
                <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 12 }}>দ্রুত কাজ শুরু করুন</h2>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-primary" onClick={() => setActiveTab('adsense')}>
                    <Megaphone size={16} /> Google AdSense আইডি বসান
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setActiveTab('site')}>
                    <Settings size={16} /> সাইটের নাম, হটলাইন ও টিকার বদলান
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setActiveTab('frames')}>
                    <Upload size={16} /> নতুন PNG ফটো ফ্রেম আপলোড করুন
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: GOOGLE ADSENSE */}
          {activeTab === 'adsense' && (
            <form className="admin-panel-card" onSubmit={handleSaveAdSense} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Google AdSense কনফিগারেশন</h2>
                  <p className="form-hint">এখানে সেভ করলে মূল সাইটের ৬টি অ্যাড স্লটে অটোমেটিক আপনার লাইভ বিজ্ঞাপন দেখাবে</p>
                </div>
                <span className={`badge ${adsValid ? 'badge-green' : 'badge-amber'}`}>
                  {adsValid ? 'লাইভ মোড সক্রিয়' : 'প্রিভিউ মোড'}
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">Publisher ID (ca-pub-...)</label>
                <input
                  type="text"
                  className="input"
                  placeholder="ca-pub-1234567890123456"
                  value={adForm.publisherId}
                  onChange={(e) => setAdForm({ ...adForm, publisherId: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={adForm.enabled}
                    onChange={(e) => setAdForm({ ...adForm, enabled: e.target.checked })}
                  />
                  পুরো সাইটে বিজ্ঞাপন চালু রাখুন
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={adForm.showAnchorAd}
                    onChange={(e) => setAdForm({ ...adForm, showAnchorAd: e.target.checked })}
                  />
                  Sticky Bottom Anchor অ্যাড দেখান
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={adForm.showPreviewPlaceholders}
                    onChange={(e) => setAdForm({ ...adForm, showPreviewPlaceholders: e.target.checked })}
                  />
                  Publisher ID না থাকলে প্লেসহোল্ডার বক্স দেখান
                </label>
              </div>

              <div className="control-section-title">অ্যাড ইউনিট Slot ID (৬টি প্লেসমেন্ট)</div>
              <div className="form-row-2">
                {[
                  ['topLeaderboard', 'Top Leaderboard (728×90)'],
                  ['midLeaderboard', 'Mid-Content Banner (970×90)'],
                  ['inFeed', 'Gallery In-Feed Native Ad'],
                  ['editorSidebar', 'Editor Sidebar Rectangle (300×250)'],
                  ['preDownload', 'Pre-Download Banner'],
                  ['bottomAnchor', 'Sticky Bottom Anchor'],
                ].map(([key, label]) => (
                  <div className="form-group" key={key}>
                    <label className="form-label">{label}</label>
                    <input
                      className="input"
                      value={adForm.slots[key] || ''}
                      onChange={(e) =>
                        setAdForm({ ...adForm, slots: { ...adForm.slots, [key]: e.target.value } })
                      }
                    />
                  </div>
                ))}
              </div>

              <div className="form-group">
                <label className="form-label">
                  <span>public/ads.txt কোড</span>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleCopy(adsTxtSnippet, 'ads')}>
                    {copiedKey === 'ads' ? <Check size={14} /> : <Copy size={14} />} কপি
                  </button>
                </label>
                <div className="code-block">{adsTxtSnippet}</div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  <span>index.html &lt;head&gt; স্ক্রিপ্ট</span>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleCopy(headSnippet, 'head')}>
                    {copiedKey === 'head' ? <Check size={14} /> : <Copy size={14} />} কপি
                  </button>
                </label>
                <div className="code-block">{headSnippet}</div>
              </div>

              <div>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'সেভ হচ্ছে...' : 'AdSense সেটিংস ডাটাবেজে সেভ করুন'}
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: SITE SETTINGS & ANNOUNCEMENTS */}
          {activeTab === 'site' && (
            <form className="admin-panel-card" onSubmit={handleSaveSiteInfo} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>সাইটের তথ্য, যোগাযোগ ও ব্রেকিং টিকার</h2>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">সাইটের নাম</label>
                  <input
                    className="input"
                    value={siteForm.siteName}
                    onChange={(e) => setSiteForm({ ...siteForm, siteName: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">ট্যাগলাইন</label>
                  <input
                    className="input"
                    value={siteForm.tagline}
                    onChange={(e) => setSiteForm({ ...siteForm, tagline: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">হিরো ব্যাজ লেখা (Hero Eyebrow)</label>
                <input
                  className="input"
                  value={siteForm.heroEyebrow}
                  onChange={(e) => setSiteForm({ ...siteForm, heroEyebrow: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">হিরো মূল শিরোনাম (Hero Title)</label>
                <input
                  className="input"
                  value={siteForm.heroTitle}
                  onChange={(e) => setSiteForm({ ...siteForm, heroTitle: e.target.value })}
                />
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label className="form-label">হটলাইন নম্বর</label>
                  <input
                    className="input"
                    value={siteForm.hotline}
                    onChange={(e) => setSiteForm({ ...siteForm, hotline: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">সাপোর্ট ইমেইল</label>
                  <input
                    className="input"
                    value={siteForm.email}
                    onChange={(e) => setSiteForm({ ...siteForm, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">অফিসের ঠিকানা</label>
                  <input
                    className="input"
                    value={siteForm.address}
                    onChange={(e) => setSiteForm({ ...siteForm, address: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">ফুটার পরিচিতি</label>
                <textarea
                  className="textarea"
                  value={siteForm.footerBio}
                  onChange={(e) => setSiteForm({ ...siteForm, footerBio: e.target.value })}
                />
              </div>

              <div className="control-section-title" style={{ justifyContent: 'space-between' }}>
                <span>ওপরের চলমান আপডেট টিকার (Announcements)</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    setSiteForm({
                      ...siteForm,
                      announcements: [...(siteForm.announcements || []), 'নতুন ঘোষণা লিখুন...'],
                    })
                  }
                >
                  <Plus size={14} /> নতুন লাইন
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(siteForm.announcements || []).map((line, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="input"
                      value={line}
                      onChange={(e) => {
                        const next = [...siteForm.announcements];
                        next[i] = e.target.value;
                        setSiteForm({ ...siteForm, announcements: next });
                      }}
                    />
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ color: '#dc2626' }}
                      onClick={() =>
                        setSiteForm({
                          ...siteForm,
                          announcements: siteForm.announcements.filter((_, idx) => idx !== i),
                        })
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'সেভ হচ্ছে...' : 'সাইট সেটিংস সেভ করুন'}
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: PHOTO FRAMES MANAGER */}
          {activeTab === 'frames' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <form className="admin-panel-card" onSubmit={handlePublishFrame} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>নতুন PNG ফটো ফ্রেম যুক্ত করুন</h2>
                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label">ফ্রেমের শিরোনাম *</label>
                    <input
                      className="input"
                      required
                      placeholder="যেমন: ঈদ মোবারক ২০২৭ স্পেশাল ফ্রেম"
                      value={newFrame.title}
                      onChange={(e) => setNewFrame({ ...newFrame, title: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">ক্যাটাগরি</label>
                    <select
                      className="select"
                      value={newFrame.category}
                      onChange={(e) => setNewFrame({ ...newFrame, category: e.target.value })}
                    >
                      <option value="election">নির্বাচন ২০২৭</option>
                      <option value="festival">ঈদ ও উৎসব</option>
                      <option value="campaign">সামাজিক ও ক্যাম্পেইন</option>
                      <option value="religious">মাহফিল ও ধর্মীয়</option>
                    </select>
                  </div>
                </div>
                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label">বিবরণ</label>
                    <input
                      className="input"
                      placeholder="সংক্ষিপ্ত বর্ণনা"
                      value={newFrame.subtitle}
                      onChange={(e) => setNewFrame({ ...newFrame, subtitle: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">ক্রিয়েটর / ডিজাইনার</label>
                    <input
                      className="input"
                      value={newFrame.creatorName}
                      onChange={(e) => setNewFrame({ ...newFrame, creatorName: e.target.value })}
                    />
                  </div>
                </div>
                <label className="upload-dropzone">
                  <Upload size={20} color="var(--brand-primary)" />
                  <strong style={{ fontSize: '0.88rem' }}>
                    {newFrame.framePng ? 'PNG ফ্রেম নির্বাচিত হয়েছে ✓' : 'ট্রান্সপারেন্ট PNG ফ্রেম আপলোড করুন (সর্বোচ্চ ২ MB)'}
                  </strong>
                  <input type="file" accept="image/png" hidden onChange={handleAddFrameFile} />
                </label>
                <div>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'আপলোড হচ্ছে...' : 'ফ্রেম পাবলিশ করুন'}
                  </button>
                </div>
              </form>

              <div className="admin-panel-card">
                <h2 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: 14 }}>
                  ডাটাবেজে যুক্ত করা ফ্রেমসমূহ ({customFrames.length}টি)
                </h2>
                {customFrames.length === 0 ? (
                  <p className="form-hint">এখনো কোনো কাস্টম PNG ফ্রেম আপলোড করা হয়নি। ওপরের ফর্ম থেকে নতুন ফ্রেম যুক্ত করুন।</p>
                ) : (
                  <div className="cards-grid-4">
                    {customFrames.map((f) => (
                      <div key={f.id} className="media-card">
                        <div className="media-card-thumb">
                          <img src={f.framePng} alt={f.title} />
                        </div>
                        <div className="media-card-body">
                          <h3 className="media-card-title">{f.title}</h3>
                          <p className="form-hint">{f.creatorName} · {f.views} ভিউ</p>
                          <div className="media-card-footer">
                            <span className="badge badge-green">{f.category}</span>
                            <button
                              type="button"
                              className="icon-btn"
                              style={{ color: '#dc2626', width: 30, height: 30 }}
                              onClick={() => handleDeleteFrame(f.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: POLL & SAVED CREATIONS */}
          {activeTab === 'moderation' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <form className="admin-panel-card" onSubmit={handleSavePoll} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>লাইভ জরিপ (Poll) কন্ট্রোল</h2>
                {pollOptions.map((opt, idx) => (
                  <div key={opt.id} className="form-row-2" style={{ alignItems: 'end' }}>
                    <div className="form-group">
                      <label className="form-label">অপশন {idx + 1} লেখা</label>
                      <input
                        className="input"
                        value={opt.label}
                        onChange={(e) => {
                          const next = [...pollOptions];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setPollOptions(next);
                        }}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">ভোট সংখ্যা</label>
                      <input
                        type="number"
                        className="input"
                        value={opt.votes}
                        onChange={(e) => {
                          const next = [...pollOptions];
                          next[idx] = { ...next[idx], votes: parseInt(e.target.value, 10) || 0 };
                          setPollOptions(next);
                        }}
                      />
                    </div>
                  </div>
                ))}
                <div>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    জরিপ আপডেট করুন
                  </button>
                </div>
              </form>

              <div className="admin-panel-card">
                <h2 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: 14 }}>
                  ইউজারদের ক্লাউড সেভ করা কার্ড ({recentCreations.length}টি)
                </h2>
                {recentCreations.length === 0 ? (
                  <p className="form-hint">এখনো কোনো ইউজার ক্লাউডে কার্ড সেভ করেনি।</p>
                ) : (
                  <div className="cards-grid-4">
                    {recentCreations.map((c) => (
                      <div key={c.id} className="media-card">
                        {c.thumbnail && (
                          <div className="media-card-thumb">
                            <img src={c.thumbnail} alt={c.title} />
                          </div>
                        )}
                        <div className="media-card-body">
                          <span className="badge badge-green" style={{ alignSelf: 'flex-start' }}>{c.type}</span>
                          <h3 className="media-card-title" style={{ fontSize: '0.84rem' }}>{c.title}</h3>
                          <div className="media-card-footer">
                            <span className="form-hint">{c.templateId}</span>
                            <button
                              type="button"
                              className="icon-btn"
                              style={{ color: '#dc2626', width: 30, height: 30 }}
                              onClick={() => handleDeleteCreation(c.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: SECURITY */}
          {activeTab === 'security' && (
            <form className="admin-panel-card" onSubmit={handleChangePassword} style={{ maxWidth: 520, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>অ্যাডমিন ইউজারনেম ও পাসওয়ার্ড পরিবর্তন</h2>
              <div className="form-group">
                <label className="form-label">অ্যাডমিন ইউজারনেম</label>
                <input
                  className="input"
                  required
                  value={secForm.newUsername}
                  onChange={(e) => setSecForm({ ...secForm, newUsername: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">বর্তমান পাসওয়ার্ড *</label>
                <input
                  type="password"
                  className="input"
                  required
                  value={secForm.currentPassword}
                  onChange={(e) => setSecForm({ ...secForm, currentPassword: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">নতুন পাসওয়ার্ড * (কমপক্ষে ৬ অক্ষর)</label>
                <input
                  type="password"
                  className="input"
                  required
                  minLength={6}
                  value={secForm.newPassword}
                  onChange={(e) => setSecForm({ ...secForm, newPassword: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">নতুন পাসওয়ার্ড নিশ্চিত করুন *</label>
                <input
                  type="password"
                  className="input"
                  required
                  minLength={6}
                  value={secForm.confirmPassword}
                  onChange={(e) => setSecForm({ ...secForm, confirmPassword: e.target.value })}
                />
              </div>
              <div>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'আপডেট হচ্ছে...' : 'পাসওয়ার্ড পরিবর্তন করুন'}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
