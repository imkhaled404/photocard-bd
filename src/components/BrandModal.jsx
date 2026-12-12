import React, { useState } from 'react';
import { X, Upload, Building2, Trash2 } from 'lucide-react';

const PRESET_COLORS = ['#007a52', '#dc2626', '#1e3a8a', '#0f172a', '#b45309', '#0f766e', '#7c2d12'];

export default function BrandModal({ brand, onSave, onClose, onNotify }) {
  const [form, setForm] = useState(brand);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, logoDataUrl: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
    onNotify?.('প্রতিষ্ঠানের লোগো ও তথ্য সেভ করা হয়েছে — সব কার্ড ও ভিডিওতে অটোমেটিক বসবে!');
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" role="dialog" aria-modal="true" aria-label="প্রতিষ্ঠান সেটআপ" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-icon" style={{ width: 34, height: 34 }}>
              <Building2 size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>প্রতিষ্ঠান / পত্রিকা সেটআপ</h2>
              <p className="form-hint">একবার সেট করুন — সব নিউজ কার্ড ও ভিডিও নিউজে নিজে থেকে বসবে</p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">পত্রিকা / চ্যানেল / প্রতিষ্ঠানের নাম</label>
            <input
              type="text"
              className="input"
              placeholder="যেমন: দৈনিক বাংলা বার্তা / সমকাল নিউজ"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">পত্রিকার লোগো আপলোড (PNG ট্রান্সপারেন্ট হলে সবচেয়ে ভালো)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={15} /> লোগো বাছুন
                <input type="file" accept="image/*" hidden onChange={handleLogoUpload} />
              </label>
              {form.logoDataUrl && (
                <>
                  <img
                    src={form.logoDataUrl}
                    alt="Logo Preview"
                    style={{ height: 42, maxWidth: 140, objectFit: 'contain', background: '#f1f5f9', padding: 4, borderRadius: 6 }}
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    title="লোগো মুছুন"
                    onClick={() => setForm({ ...form, logoDataUrl: '' })}
                  >
                    <Trash2 size={15} />
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label">ওয়েবসাইট</label>
              <input
                type="text"
                className="input"
                placeholder="www.yournewsbd.com"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">ফেসবুক পেজ</label>
              <input
                type="text"
                className="input"
                placeholder="fb.com/yournewsbd"
                value={form.facebook}
                onChange={(e) => setForm({ ...form, facebook: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">ব্র্যান্ড প্রাইমারি রঙ</label>
            <div className="color-swatch-row">
              {PRESET_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  className={`color-swatch ${form.primaryColor === hex ? 'active' : ''}`}
                  style={{ background: hex }}
                  onClick={() => setForm({ ...form, primaryColor: hex })}
                  aria-label={hex}
                />
              ))}
              <input
                type="color"
                value={form.primaryColor}
                onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                style={{ width: 32, height: 32, border: 'none', background: 'none', cursor: 'pointer' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              বাতিল
            </button>
            <button type="submit" className="btn btn-primary">
              সেভ করুন
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
