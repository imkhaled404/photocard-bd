import React, { useState } from 'react';
import { X, Check, Copy, Megaphone, ShieldCheck } from 'lucide-react';
import { isValidPublisherId } from '../config/adsense';

export default function AdSenseModal({ adConfig, onSave, onClose, onNotify }) {
  const [form, setForm] = useState(adConfig);
  const [copied, setCopied] = useState('');

  const pubClean = (form.publisherId || '').trim();
  const validPub = isValidPublisherId(pubClean);
  const adsTxtSnippet = `google.com, ${pubClean ? pubClean.replace(/^ca-/, '') : 'pub-0000000000000000'}, DIRECT, f08c47fec0942fa0`;
  const headSnippet = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${pubClean || 'ca-pub-XXXXXXXXXXXXXXXX'}" crossorigin="anonymous"></script>`;

  const handleCopy = (text, key) => {
    navigator.clipboard?.writeText(text);
    setCopied(key);
    onNotify?.('ক্লিপবোর্ডে কপি করা হয়েছে!');
    setTimeout(() => setCopied(''), 1800);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
    onNotify?.('Google AdSense সেটিংস সেভ করা হয়েছে!');
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" role="dialog" aria-modal="true" aria-label="Google AdSense ম্যানেজার" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-icon" style={{ width: 34, height: 34 }}>
              <Megaphone size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Google AdSense ম্যানেজার</h2>
              <p className="form-hint">photocardbd.com-এর মতো সব অ্যাড স্লট এক জায়গা থেকে নিয়ন্ত্রণ করুন</p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">
              <span>Google AdSense Publisher ID</span>
              {validPub ? (
                <span className="badge badge-green">
                  <ShieldCheck size={12} /> লাইভ মোড রেডি
                </span>
              ) : (
                <span className="badge badge-amber">প্রিভিউ মোড</span>
              )}
            </label>
            <input
              type="text"
              className="input"
              placeholder="ca-pub-1234567890123456"
              value={form.publisherId}
              onChange={(e) => setForm({ ...form, publisherId: e.target.value })}
            />
            <span className="form-hint">
              আপনার Google AdSense অ্যাকাউন্ট থেকে পাওয়া <code>ca-pub-...</code> আইডি দিন। আইডি দিলেই লাইভ অ্যাড চালু হবে।
            </span>
          </div>

          <div className="form-row-2">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={form.enabled}
                onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
              />
              সাইটে বিজ্ঞাপন চালু রাখুন
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={form.showAnchorAd}
                onChange={(e) => setForm({ ...form, showAnchorAd: e.target.checked })}
              />
              নিচের Sticky Anchor অ্যাড দেখান
            </label>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            <input
              type="checkbox"
              checked={form.showPreviewPlaceholders}
              onChange={(e) => setForm({ ...form, showPreviewPlaceholders: e.target.checked })}
            />
            Publisher ID না দিলে অ্যাড প্লেসমেন্ট প্রিভিউ বক্স দেখান
          </label>

          <div className="control-section-title">অ্যাড ইউনিট Slot ID (AdSense Dashboard থেকে)</div>
          <div className="form-row-2">
            {[
              ['topLeaderboard', 'Top Leaderboard (728×90)'],
              ['midLeaderboard', 'Mid Content Banner'],
              ['inFeed', 'Gallery In-Feed Native Ad'],
              ['editorSidebar', 'Editor 300×250 Box'],
              ['preDownload', 'Pre-Download Banner'],
              ['bottomAnchor', 'Sticky Bottom Anchor'],
            ].map(([key, title]) => (
              <div className="form-group" key={key}>
                <label className="form-label" style={{ fontSize: '0.78rem' }}>{title}</label>
                <input
                  type="text"
                  className="input"
                  value={form.slots[key] || ''}
                  onChange={(e) =>
                    setForm({ ...form, slots: { ...form.slots, [key]: e.target.value } })
                  }
                />
              </div>
            ))}
          </div>

          <div className="form-group">
            <label className="form-label">
              <span>public/ads.txt কোড</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => handleCopy(adsTxtSnippet, 'adstxt')}
              >
                {copied === 'adstxt' ? <Check size={14} /> : <Copy size={14} />} কপি
              </button>
            </label>
            <div className="code-block">{adsTxtSnippet}</div>
          </div>

          <div className="form-group">
            <label className="form-label">
              <span>index.html &lt;head&gt; ভেরিফিকেশন স্ক্রিপ্ট</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => handleCopy(headSnippet, 'head')}
              >
                {copied === 'head' ? <Check size={14} /> : <Copy size={14} />} কপি
              </button>
            </label>
            <div className="code-block">{headSnippet}</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              বাতিল
            </button>
            <button type="submit" className="btn btn-primary">
              সেটিংস সেভ করুন
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
