import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Clock, Download, MapPin, Sun } from 'lucide-react';
import {
  BD_DISTRICTS_BY_DIVISION,
  BD_DIVISIONS_PRAYER,
  BD_HOLIDAYS_2027,
} from '../data/bdToolsData';
import { getBanglaTodayString, roundRectPath, drawBrandBadge } from '../utils/canvasHelpers';
import AdSlot from '../components/AdSlot';

export default function FreeToolsPage({ brand, adConfig, onOpenAdModal, onNotify }) {
  const [activeTab, setActiveTab] = useState('daily'); // daily | prayer | calendar | map
  const [selectedDiv, setSelectedDiv] = useState('ঢাকা');
  const [visitedDistricts, setVisitedDistricts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('photocardbd_visited_districts') || '["ঢাকা","কক্সবাজার","সিলেট"]');
    } catch {
      return ['ঢাকা', 'কক্সবাজার', 'সিলেট'];
    }
  });

  const dailyCanvasRef = useRef(null);
  const prayerInfo = BD_DIVISIONS_PRAYER.find((d) => d.name === selectedDiv) || BD_DIVISIONS_PRAYER[0];

  useEffect(() => {
    const canvas = dailyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = 1080, h = 1080;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#064e3b');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 8;
    roundRectPath(ctx, 32, 32, w - 64, h - 64, 28);
    ctx.stroke();

    drawBrandBadge(ctx, brand, null, w / 2, 72, 56, true, 'center');

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.font = '800 44px "Hind Siliguri", sans-serif';
    ctx.fillText(activeTab === 'prayer' ? `আজকের নামাজের সময়সূচি (${selectedDiv})` : 'আজকের তারিখ ও দিনপঞ্জি', w / 2, 200);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 34px "Hind Siliguri", sans-serif';
    ctx.fillText(getBanglaTodayString(), w / 2, 260);

    if (activeTab === 'prayer') {
      const rows = [
        ['ফজর', prayerInfo.fajr],
        ['সূর্যোদয়', prayerInfo.sunrise],
        ['যোহর', prayerInfo.dhuhr],
        ['আসর', prayerInfo.asr],
        ['মাগরিব', prayerInfo.maghrib],
        ['এশা', prayerInfo.isha],
      ];
      rows.forEach(([label, time], i) => {
        const ry = 325 + i * 96;
        roundRectPath(ctx, 130, ry, w - 260, 74, 16);
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fill();
        ctx.textAlign = 'left';
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '700 34px "Hind Siliguri", sans-serif';
        ctx.fillText(label, 180, ry + 48);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#fde047';
        ctx.font = '800 36px "Hind Siliguri", sans-serif';
        ctx.fillText(time, w - 180, ry + 48);
      });
    } else {
      roundRectPath(ctx, 120, 340, w - 240, 420, 26);
      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#a7f3d0';
      ctx.font = '700 36px "Hind Siliguri", sans-serif';
      ctx.fillText('শুভ সকাল · বাংলাদেশ', w / 2, 435);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 54px "Hind Siliguri", sans-serif';
      ctx.fillText('প্রতিটি নতুন দিন হোক', w / 2, 540);
      ctx.fillStyle = '#fde047';
      ctx.fillText('সফলতা ও শান্তির সূচনা', w / 2, 620);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 26px "Hind Siliguri", sans-serif';
      ctx.fillText(`ফজর: ${prayerInfo.fajr} · মাগরিব: ${prayerInfo.maghrib} (${selectedDiv})`, w / 2, 705);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 24px "Hind Siliguri", sans-serif';
    ctx.fillText(brand?.website || 'www.photocardbd.com', w / 2, h - 78);
    ctx.textAlign = 'left';
  }, [activeTab, selectedDiv, brand, prayerInfo]);

  const toggleDistrict = (d) => {
    setVisitedDistricts((prev) => {
      const next = prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d];
      localStorage.setItem('photocardbd_visited_districts', JSON.stringify(next));
      return next;
    });
  };

  const downloadCard = () => {
    if (!dailyCanvasRef.current) return;
    const a = document.createElement('a');
    a.href = dailyCanvasRef.current.toDataURL('image/png');
    a.download = `photocardbd-${activeTab}-card.png`;
    a.click();
    onNotify?.('রেডি কার্ড ডাউনলোড হয়েছে!');
  };

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">ফ্রি ইউটিলিটি ও রেডি কার্ড</div>
          <h1 className="section-title">ফ্রি টুলস — আজকের কার্ড, নামাজের সময়সূচি ও ৬৪ জেলার ম্যাপ</h1>
        </div>
      </div>

      <AdSlot variant="leaderboard" adConfig={adConfig} onOpenSettings={onOpenAdModal} />

      <div className="pill-tabs" style={{ marginBottom: 24 }}>
        {[
          ['daily', 'আজকের রেডি কার্ড', Sun],
          ['prayer', 'নামাজের সময়সূচি', Clock],
          ['calendar', '২০২৭ সরকারি ছুটি', Calendar],
          ['map', `৬৪ জেলার ঘোরার ম্যাপ (${visitedDistricts.length}/64)`, MapPin],
        ].map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            className={`pill-tab ${activeTab === id ? 'active' : ''}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {(activeTab === 'daily' || activeTab === 'prayer') && (
        <div className="studio-layout">
          <div className="studio-controls">
            <div className="control-section-title">বিভাগ নির্বাচন করুন</div>
            <div className="toggle-chip-row">
              {BD_DIVISIONS_PRAYER.map((div) => (
                <button
                  key={div.name}
                  type="button"
                  className={`toggle-chip ${selectedDiv === div.name ? 'active' : ''}`}
                  onClick={() => setSelectedDiv(div.name)}
                >
                  {div.name}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                ['ফজর', prayerInfo.fajr],
                ['সূর্যোদয়', prayerInfo.sunrise],
                ['যোহর', prayerInfo.dhuhr],
                ['আসর', prayerInfo.asr],
                ['মাগরিব', prayerInfo.maghrib],
                ['এশা', prayerInfo.isha],
              ].map(([k, v]) => (
                <div
                  key={k}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: 10,
                    background: 'var(--bg-subtle)',
                    fontWeight: 700,
                  }}
                >
                  <span>{k}</span>
                  <span style={{ color: 'var(--brand-primary)' }}>{v}</span>
                </div>
              ))}
            </div>

            <button type="button" className="btn btn-primary" onClick={downloadCard}>
              <Download size={16} /> এই রেডি কার্ড ডাউনলোড করুন (PNG)
            </button>
            <AdSlot variant="rectangle" adConfig={adConfig} onOpenSettings={onOpenAdModal} compact />
          </div>

          <div className="studio-stage">
            <div className="canvas-preview-frame">
              <canvas ref={dailyCanvasRef} width={1080} height={1080} />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'calendar' && (
        <div className="cards-grid-3">
          {BD_HOLIDAYS_2027.map((h, i) => (
            <div
              key={i}
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 14,
                padding: 18,
              }}
            >
              <span className="badge badge-green" style={{ marginBottom: 8 }}>{h.type}</span>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 800, marginBottom: 4 }}>{h.name}</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--brand-crimson)', fontWeight: 700 }}>{h.date}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'map' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 16, padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                আপনি বাংলাদেশের ৬৪ জেলার মধ্যে {visitedDistricts.length}টি জেলা ঘুরেছেন! ({Math.round((visitedDistricts.length / 64) * 100)}%)
              </h2>
              <p className="form-hint">যে জেলাগুলোতে গিয়েছেন সেগুলোতে ক্লিক করে মার্ক করুন — স্বয়ংক্রিয়ভাবে সেভ হবে।</p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setVisitedDistricts([]);
                localStorage.setItem('photocardbd_visited_districts', '[]');
              }}
            >
              সব মুছুন
            </button>
          </div>

          <div className="cards-grid-2">
            {Object.entries(BD_DISTRICTS_BY_DIVISION).map(([divName, districts]) => (
              <div
                key={divName}
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 16,
                  padding: 18,
                }}
              >
                <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: 10, color: 'var(--brand-primary)' }}>
                  {divName} বিভাগ ({districts.filter((d) => visitedDistricts.includes(d)).length}/{districts.length})
                </h3>
                <div className="toggle-chip-row">
                  {districts.map((dist) => (
                    <button
                      key={dist}
                      type="button"
                      className={`toggle-chip ${visitedDistricts.includes(dist) ? 'active' : ''}`}
                      onClick={() => toggleDistrict(dist)}
                    >
                      {visitedDistricts.includes(dist) ? '✓ ' : ''}{dist}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
