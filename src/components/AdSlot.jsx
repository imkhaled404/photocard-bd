import React, { useEffect, useRef } from 'react';
import { Megaphone, Settings } from 'lucide-react';
import { ensureAdsenseScript, isValidPublisherId } from '../config/adsense';

const FORMAT_META = {
  leaderboard: {
    className: 'ad-slot-leaderboard',
    sizeText: '728 × 90 · Responsive Display Ad',
    adFormat: 'horizontal',
    slotKey: 'topLeaderboard',
  },
  midLeaderboard: {
    className: 'ad-slot-leaderboard',
    sizeText: '970 × 90 · In-Article Display Ad',
    adFormat: 'auto',
    slotKey: 'midLeaderboard',
  },
  infeed: {
    className: 'ad-slot-infeed',
    sizeText: 'In-Feed Native Ad · Fluid',
    adFormat: 'fluid',
    slotKey: 'inFeed',
  },
  rectangle: {
    className: 'ad-slot-rectangle',
    sizeText: '300 × 250 · Medium Rectangle',
    adFormat: 'rectangle',
    slotKey: 'editorSidebar',
  },
  preDownload: {
    className: 'ad-slot-leaderboard',
    sizeText: '336 × 280 / Responsive · Pre-Download Slot',
    adFormat: 'auto',
    slotKey: 'preDownload',
  },
};

export default function AdSlot({
  variant = 'leaderboard',
  adConfig,
  onOpenSettings,
  label = 'বিজ্ঞাপন · Google AdSense',
  compact = false,
}) {
  const insRef = useRef(null);
  const meta = FORMAT_META[variant] || FORMAT_META.leaderboard;
  const isLive = adConfig?.enabled && isValidPublisherId(adConfig?.publisherId);
  const slotId = adConfig?.slots?.[meta.slotKey] || '1000000001';

  useEffect(() => {
    if (!isLive) return;
    ensureAdsenseScript(adConfig.publisherId);
    try {
      if (insRef.current && !insRef.current.dataset.pushed) {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        insRef.current.dataset.pushed = 'true';
      }
    } catch {
      // AdSense script still loading or blocked in dev
    }
  }, [isLive, adConfig?.publisherId, slotId]);

  if (!adConfig?.enabled) return null;
  if (!isLive && !adConfig?.showPreviewPlaceholders) return null;

  return (
    <div className={compact ? '' : 'ad-wrapper'}>
      <div className={`ad-slot-box ${meta.className}`} role="complementary" aria-label="Advertisement">
        <span className="ad-slot-label">{label}</span>

        {isLive ? (
          <ins
            ref={insRef}
            className="adsbygoogle"
            style={{ display: 'block', width: '100%', minHeight: variant === 'rectangle' ? 250 : 90 }}
            data-ad-client={adConfig.publisherId.trim()}
            data-ad-slot={slotId}
            data-ad-format={meta.adFormat}
            data-full-width-responsive="true"
          />
        ) : (
          <div className="ad-demo-content">
            <div className="ad-demo-brand">
              <Megaphone size={15} />
              <span>Google AdSense প্লেসমেন্ট রেডি</span>
            </div>
            <div className="ad-demo-meta">
              {meta.sizeText} · Slot ID: <code>{slotId}</code>
            </div>
            {onOpenSettings && (
              <button type="button" className="ad-config-link" onClick={onOpenSettings}>
                <Settings size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                আপনার AdSense Publisher ID (ca-pub-...) যুক্ত করুন
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
