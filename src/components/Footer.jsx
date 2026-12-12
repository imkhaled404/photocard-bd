import React, { useEffect, useState } from 'react';
import { Phone, Mail, MapPin, BarChart3, X, CheckCircle2, Sparkles } from 'lucide-react';
import { fetchPoll, submitPollVote } from '../utils/api';

const FALLBACK_POLL = [
  { id: 'video', label: 'পত্রিকা স্টাইল ভিডিও নিউজ এডিটর', votes: 642 },
  { id: 'news', label: '১৮৪+ বাংলা নিউজ ফটোকার্ড মেকার', votes: 518 },
  { id: 'frame', label: 'নির্বাচন ও ঈদ ফটো/টেক্সট ফ্রেম', votes: 384 },
];

export default function Footer({ onNavigate, onOpenAdModal, adConfig, onDismissAnchor }) {
  const [pollOpen, setPollOpen] = useState(false);
  const [pollOptions, setPollOptions] = useState(FALLBACK_POLL);
  const [votedId, setVotedId] = useState(() => localStorage.getItem('photocardbd_poll_vote') || '');

  useEffect(() => {
    fetchPoll().then((res) => {
      if (res?.ok && Array.isArray(res.options) && res.options.length > 0) {
        setPollOptions(res.options);
      }
    });
  }, []);

  const handleVote = async (id) => {
    if (votedId === id) return;
    setVotedId(id);
    localStorage.setItem('photocardbd_poll_vote', id);
    const res = await submitPollVote(id);
    if (res?.ok && Array.isArray(res.options)) {
      setPollOptions(res.options);
    } else {
      setPollOptions((prev) =>
        prev.map((o) => (o.id === id ? { ...o, votes: o.votes + 1 } : o))
      );
    }
  };

  const totalVotes = pollOptions.reduce((s, o) => s + Number(o.votes || 0), 0);

  return (
    <>
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div className="brand-icon">
                  <Sparkles size={18} />
                </div>
                <strong style={{ color: '#fff', fontSize: '1.15rem' }}>ফটো কার্ড বিডি</strong>
              </div>
              <p style={{ fontSize: '0.9rem', lineHeight: 1.65, color: '#94a3b8', marginBottom: 14 }}>
                বাংলাদেশের সবচেয়ে জনপ্রিয় অনলাইন ফটো ফ্রেম, ১৮৪+ বাংলা নিউজ ফটোকার্ড ও পত্রিকা স্টাইল ভিডিও নিউজ মেকার। খুব সহজেই আপনার পছন্দের রাজনৈতিক, সামাজিক, উৎসব ও সংবাদমাধ্যমের কার্ড তৈরি করুন একদম ফ্রিতে।
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onOpenAdModal}
              >
                Google AdSense সেটআপ করুন
              </button>
            </div>

            <div>
              <h3 className="footer-heading">নিউজ ও ভিডিও স্টুডিও</h3>
              <ul className="footer-links">
                <li><button type="button" onClick={() => onNavigate('news-maker')}>নিউজ কার্ড মেকার</button></li>
                <li><button type="button" onClick={() => onNavigate('video-news')}>ভিডিও নিউজ এডিটর (রিল/ফেসবুক)</button></li>
                <li><button type="button" onClick={() => onNavigate('templates')}>১৮৪+ নিউজ কার্ড টেমপ্লেট</button></li>
                <li><button type="button" onClick={() => onNavigate('frames')}>জনপ্রিয় ফটো ফ্রেম</button></li>
                <li><button type="button" onClick={() => onNavigate('text-frames')}>টেক্সট ফ্রেম গ্যালারি</button></li>
              </ul>
            </div>

            <div>
              <h3 className="footer-heading">ফ্রি টুলস</h3>
              <ul className="footer-links">
                <li><button type="button" onClick={() => onNavigate('tools')}>আজকের রেডি কার্ড</button></li>
                <li><button type="button" onClick={() => onNavigate('tools')}>নামাজের সময়সূচি</button></li>
                <li><button type="button" onClick={() => onNavigate('tools')}>রমজানের সময়সূচি ও ক্যালেন্ডার ২০২৭</button></li>
                <li><button type="button" onClick={() => onNavigate('tools')}>৬৪ জেলার ঘোরার ম্যাপ</button></li>
              </ul>
            </div>

            <div>
              <h3 className="footer-heading">যোগাযোগ ও সাপোর্ট</h3>
              <ul className="footer-links">
                <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Phone size={15} color="#10b981" /> হটলাইন: 01580-578930
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Mail size={15} color="#10b981" /> support@photocardbd.com
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MapPin size={15} color="#10b981" /> গুলশান, ঢাকা, বাংলাদেশ - ১২১২
                </li>
              </ul>
            </div>
          </div>

          <div className="payment-strip">
            <span style={{ fontSize: '0.84rem', color: '#94a3b8', marginRight: 6 }}>
              আমরা গ্রহণ করি দেশি ও আন্তর্জাতিক পেমেন্ট:
            </span>
            {['bKash', 'নগদ (Nagad)', 'রকেট (Rocket)', 'Visa', 'Mastercard', 'American Express'].map((pm) => (
              <span key={pm} className="payment-pill">{pm}</span>
            ))}
          </div>

          <div className="footer-bottom">
            <span>© 2026 Photo Card BD Studio. All rights reserved.</span>
            <span>ডিজাইনার গাইডলাইন · ব্যবহার শর্তাবলী · গোপনীয়তা নীতি · AdSense Ready</span>
          </div>
        </div>
      </footer>

      {/* Floating Live Poll Widget (mirrors photocardbd.com bottom poll) */}
      <button
        type="button"
        className="poll-fab"
        onClick={() => setPollOpen((v) => !v)}
      >
        <BarChart3 size={17} />
        <span>মতামত দিন</span>
      </button>

      {pollOpen && (
        <div className="poll-popover">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <strong style={{ fontSize: '0.96rem' }}>📊 লাইভ জরিপ — আপনার প্রিয় টুল কোনটি?</strong>
            <button type="button" className="icon-btn" style={{ width: 28, height: 28 }} onClick={() => setPollOpen(false)}>
              <X size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {pollOptions.map((opt) => {
              const votes = Number(opt.votes || 0);
              const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleVote(opt.id)}
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    textAlign: 'left',
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: `1px solid ${votedId === opt.id ? 'var(--brand-primary)' : 'var(--border-strong)'}`,
                    background: 'var(--bg-subtle)',
                  }}
                >
                  {votedId && (
                    <span
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: `${pct}%`,
                        background: 'var(--brand-primary-soft)',
                        zIndex: 0,
                      }}
                    />
                  )}
                  <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: '0.86rem', fontWeight: 600 }}>
                    <span>{opt.label}</span>
                    {votedId && <span>{pct}%</span>}
                  </div>
                </button>
              );
            })}
          </div>
          {votedId && (
            <div style={{ marginTop: 10, fontSize: '0.8rem', color: 'var(--brand-primary)', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
              <CheckCircle2 size={15} /> ভোট সম্পন্ন! মোট ভোট: {totalVotes.toLocaleString()}
            </div>
          )}
        </div>
      )}

      {/* Sticky Bottom Google AdSense Anchor Bar */}
      {adConfig?.enabled && adConfig?.showAnchorAd && (
        <div className="ad-anchor-bar">
          <button type="button" className="ad-anchor-close" onClick={onDismissAnchor}>
            × বিজ্ঞাপন বন্ধ করুন
          </button>
          <span className="badge badge-dark" style={{ fontSize: '0.68rem' }}>AdSense Anchor</span>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
            {adConfig.publisherId
              ? `Live Anchor Slot (${adConfig.slots?.bottomAnchor})`
              : 'Sticky Bottom Google AdSense Slot (320×50 / 728×50) — অ্যাড সেটিংস থেকে Publisher ID দিন'}
          </span>
          {!adConfig.publisherId && (
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenAdModal}>
              সেটআপ
            </button>
          )}
        </div>
      )}
    </>
  );
}
