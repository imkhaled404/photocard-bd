import React, { useState } from 'react';
import { X, Upload, Sparkles } from 'lucide-react';
import { publishCreatorFrame } from '../utils/api';

export default function CreatorFrameModal({ onPublished, onClose, onNotify }) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState('campaign');
  const [creatorName, setCreatorName] = useState('');
  const [framePng, setFramePng] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onNotify?.('PNG ফাইলটি ২ মেগাবাইটের কম হতে হবে।');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setFramePng(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !framePng) {
      onNotify?.('ফ্রেমের নাম এবং ট্রান্সপারেন্ট PNG ফ্রেম দিন।');
      return;
    }
    setSubmitting(true);
    const res = await publishCreatorFrame({
      title: title.trim(),
      subtitle: subtitle.trim() || 'ক্রিয়েটর আপলোডকৃত ফটো ফ্রেম',
      category,
      framePng,
      creatorName: creatorName.trim() || 'ক্রিয়েটর',
    });
    setSubmitting(false);

    if (res?.ok && res.frame) {
      onPublished?.(res.frame);
      onNotify?.('আপনার ফটো ফ্রেমটি ডাটাবেজে পাবলিশ হয়েছে — এখন সবাই ব্যবহার করতে পারবে!');
      onClose();
    } else {
      onNotify?.(res?.error || 'ফ্রেম পাবলিশ করতে সমস্যা হয়েছে (ডাটাবেজ সংযোগ যাচাই করুন)।');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" role="dialog" aria-modal="true" aria-label="নিজের ফ্রেম পাবলিশ করুন" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-icon" style={{ width: 34, height: 34 }}>
              <Sparkles size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>নিজের ফ্রেম যুক্ত করুন (Creator Upload)</h2>
              <p className="form-hint">ট্রান্সপারেন্ট PNG ফ্রেম আপলোড করলে ডাটাবেজে সেভ হয়ে সবার জন্য উন্মুক্ত হবে</p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div className="form-group">
            <label className="form-label">ফ্রেমের শিরোনাম *</label>
            <input
              className="input"
              required
              placeholder="যেমন: ঈদ মোবারক ২০২৭ শুভেচ্ছা ফ্রেম"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">সংক্ষিপ্ত বিবরণ</label>
            <input
              className="input"
              placeholder="যেমন: সকলকে পবিত্র ঈদের শুভেচ্ছা"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label">ক্যাটাগরি</label>
              <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="election">নির্বাচন ২০২৭</option>
                <option value="festival">ঈদ ও উৎসব</option>
                <option value="campaign">সামাজিক ও ক্যাম্পেইন</option>
                <option value="religious">মাহফিল ও ধর্মীয়</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">ডিজাইনারের নাম</label>
              <input
                className="input"
                placeholder="আপনার নাম"
                value={creatorName}
                onChange={(e) => setCreatorName(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">ট্রান্সপারেন্ট PNG ফ্রেম আপলোড করুন * (সর্বোচ্চ ২ MB)</label>
            <label className="upload-dropzone">
              <Upload size={22} color="var(--brand-primary)" />
              <strong style={{ fontSize: '0.88rem' }}>
                {framePng ? 'PNG ফ্রেম নির্বাচিত হয়েছে ✓' : 'PNG ফাইল বাছুন (1080×1080 হলে সেরা)'}
              </strong>
              <input type="file" accept="image/png" hidden onChange={handleFile} />
            </label>
            {framePng && (
              <div style={{ marginTop: 8, textAlign: 'center', background: 'var(--bg-subtle)', padding: 10, borderRadius: 10 }}>
                <img src={framePng} alt="Frame preview" style={{ maxHeight: 160, margin: '0 auto', borderRadius: 8 }} />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              বাতিল
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'পাবলিশ হচ্ছে...' : 'ডাটাবেজে পাবলিশ করুন'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
