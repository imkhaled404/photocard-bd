import React, { useEffect, useState } from 'react';
import { X, FolderHeart, Trash2, Download, Database } from 'lucide-react';
import { deleteCreationFromDb, fetchSavedCreations } from '../utils/api';

const TYPE_LABELS = {
  'news-card': 'নিউজ কার্ড',
  'video-news': 'ভিডিও নিউজ',
  'photo-frame': 'ফটো ফ্রেম',
};

export default function MyCreationsModal({ onClose, onNotify }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchSavedCreations().then((res) => {
      if (!active) return;
      if (res?.ok && Array.isArray(res.creations)) {
        setItems(res.creations);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (id) => {
    const res = await deleteCreationFromDb(id);
    if (res?.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      onNotify?.('ডাটাবেজ থেকে কার্ডটি মুছে ফেলা হয়েছে।');
    }
  };

  const handleDownloadThumb = (item) => {
    if (!item.thumbnail) return;
    const a = document.createElement('a');
    a.href = item.thumbnail;
    a.download = `saved-${item.id}.jpg`;
    a.click();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        style={{ maxWidth: 740 }}
        role="dialog"
        aria-modal="true"
        aria-label="আমার সেভ করা কার্ড"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-icon" style={{ width: 34, height: 34 }}>
              <FolderHeart size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>আমার কার্ড (Neon Cloud DB)</h2>
              <p className="form-hint">আপনার সেভ করা নিউজ কার্ড, ভিডিও প্রিসেট ও ফটো ফ্রেম এখানে সংরক্ষিত থাকে</p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-muted)' }}>
            <Database size={26} style={{ margin: '0 auto 8px', opacity: 0.6 }} />
            ডাটাবেজ থেকে আপনার কার্ড লোড হচ্ছে...
          </div>
        ) : items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-muted)' }}>
            এখনো কোনো কার্ড ক্লাউডে সেভ করা হয়নি। নিউজ কার্ড, ভিডিও নিউজ বা ফটো ফ্রেম এডিটরে গিয়ে <strong>“ক্লাউডে সেভ”</strong> বাটনে ক্লিক করুন!
          </div>
        ) : (
          <div className="cards-grid-3" style={{ gap: 12 }}>
            {items.map((item) => (
              <div key={item.id} className="media-card">
                {item.thumbnail && (
                  <div className="media-card-thumb">
                    <img src={item.thumbnail} alt={item.title} />
                  </div>
                )}
                <div className="media-card-body">
                  <span className="badge badge-green" style={{ alignSelf: 'flex-start' }}>
                    {TYPE_LABELS[item.type] || item.type}
                  </span>
                  <h3 className="media-card-title" style={{ fontSize: '0.86rem' }}>{item.title}</h3>
                  <div className="media-card-footer">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleDownloadThumb(item)}
                      disabled={!item.thumbnail}
                    >
                      <Download size={13} /> সেভ
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 30, height: 30, color: '#dc2626' }}
                      onClick={() => handleDelete(item.id)}
                      title="মুছুন"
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
  );
}
