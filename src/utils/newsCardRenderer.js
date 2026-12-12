import {
  drawBrandBadge,
  drawCanvasQR,
  drawCoverImage,
  drawGraphicMotif,
  drawRichWrappedText,
  getBanglaTodayString,
  roundRectPath,
} from './canvasHelpers';

export const ASPECT_DIMENSIONS = {
  '1:1': { w: 1080, h: 1080 },
  '4:5': { w: 1080, h: 1350 },
  '16:9': { w: 1280, h: 720 },
  '9:16': { w: 1080, h: 1920 },
};

export function renderNewsCard(ctx, {
  template,
  state,
  brand,
  photos = [],
  logoImg = null,
  width = 1080,
  height = 1080,
}) {
  const w = width;
  const h = height;
  const s = Math.min(w, h) / 1080; // responsive scale factor
  const mainPhoto = photos[0] || null;
  const fontFam = `"${state.fontFamily || 'Hind Siliguri'}", "Noto Sans Bengali", sans-serif`;
  const fontScale = state.fontScale || 1;
  const dateStr = getBanglaTodayString();
  const badgeLabel = state.category || template.badgeText || 'সর্বশেষ';
  const website = brand?.website || 'www.photocardbd.com';
  const cta = state.bottomCta ?? 'বিস্তারিত কমেন্টে';
  const headline = state.headline || 'আপনার সংবাদের শিরোনাম এখানে লিখুন';
  const subtitle = state.subtitle || '';

  // Base background gradient
  ctx.save();
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, template.bg || '#0f172a');
  bgGrad.addColorStop(1, template.bg2 || template.bg || '#1e293b');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  const isLight = template.textColor === '#0f172a' || template.textColor === '#111827' || template.textColor === '#1c1917' || template.textColor === '#1f2937';

  // Helper for footer bar
  const drawFooterStrip = (darkStrip = true, yPos = h - 68 * s) => {
    ctx.save();
    ctx.fillStyle = darkStrip ? 'rgba(0,0,0,0.42)' : 'rgba(15,23,42,0.06)';
    ctx.fillRect(0, yPos, w, h - yPos);
    ctx.fillStyle = template.accent;
    ctx.fillRect(0, yPos, w, 4 * s);

    ctx.font = `600 ${Math.round(24 * s)}px ${fontFam}`;
    ctx.fillStyle = darkStrip ? '#e2e8f0' : '#334155';
    ctx.textBaseline = 'middle';
    const midY = yPos + (h - yPos) / 2;
    ctx.fillText(website, 42 * s, midY);

    if (cta) {
      const ctaW = ctx.measureText(cta).width;
      ctx.fillStyle = darkStrip ? template.highlight : template.accent;
      ctx.fillText(cta, w - 42 * s - ctaW, midY);
    }
    ctx.restore();
  };

  const drawPill = (label, px, py, bgColor, fgColor = '#ffffff') => {
    ctx.save();
    ctx.font = `700 ${Math.round(24 * s)}px ${fontFam}`;
    const tw = ctx.measureText(label).width;
    const pw = tw + 34 * s;
    const ph = 44 * s;
    roundRectPath(ctx, px, py, pw, ph, 8 * s);
    ctx.fillStyle = bgColor;
    ctx.fill();
    ctx.fillStyle = fgColor;
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px + 17 * s, py + ph / 2 + 1);
    ctx.restore();
    return pw;
  };

  switch (template.layout) {
    // 1. FULL FADE (Cinematic / Editorial full photo with dark bottom gradient)
    case 'full-fade': {
      if (mainPhoto) drawCoverImage(ctx, mainPhoto, 0, 0, w, h);
      const grad = ctx.createLinearGradient(0, h * 0.25, 0, h);
      grad.addColorStop(0, 'rgba(0,0,0,0.08)');
      grad.addColorStop(0.5, 'rgba(10,15,28,0.68)');
      grad.addColorStop(1, template.bg || '#0f172a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      drawBrandBadge(ctx, brand, logoImg, 44 * s, 40 * s, 56 * s, true, 'left');
      if (state.showDate) {
        ctx.font = `600 ${Math.round(22 * s)}px ${fontFam}`;
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        const dw = ctx.measureText(dateStr).width;
        ctx.fillText(dateStr, w - 44 * s - dw, 74 * s);
      }

      drawPill(badgeLabel, 44 * s, h * 0.56, template.accent);
      drawRichWrappedText(ctx, headline, {
        x: 44 * s,
        y: h * 0.625,
        maxWidth: w - 88 * s,
        lineHeight: 68 * s * fontScale,
        font: `800 ${Math.round(52 * s * fontScale)}px ${fontFam}`,
        color: '#ffffff',
        highlightColor: template.highlight,
        maxLines: 3,
        shadow: true,
      });
      drawFooterStrip(true);
      break;
    }

    // 2. TOP HEADLINE (Viral Bangladesh Newspaper Style: Headline at top, Photo below)
    case 'top-headline': {
      drawBrandBadge(ctx, brand, logoImg, 44 * s, 34 * s, 54 * s, !isLight, 'left');
      if (state.showDate) {
        ctx.font = `600 ${Math.round(22 * s)}px ${fontFam}`;
        ctx.fillStyle = isLight ? '#475569' : '#cbd5e1';
        const dw = ctx.measureText(dateStr).width;
        ctx.fillText(dateStr, w - 44 * s - dw, 66 * s);
      }

      drawPill(badgeLabel, 44 * s, 108 * s, template.accent);
      const headH = drawRichWrappedText(ctx, headline, {
        x: 44 * s,
        y: 168 * s,
        maxWidth: w - 88 * s,
        lineHeight: 64 * s * fontScale,
        font: `800 ${Math.round(48 * s * fontScale)}px ${fontFam}`,
        color: template.textColor || '#0f172a',
        highlightColor: template.highlight,
        maxLines: 3,
      });

      const imgTop = Math.max(365 * s, 185 * s + headH);
      const imgH = h - imgTop - 86 * s;
      ctx.save();
      roundRectPath(ctx, 36 * s, imgTop, w - 72 * s, imgH, 16 * s);
      ctx.clip();
      if (mainPhoto) drawCoverImage(ctx, mainPhoto, 36 * s, imgTop, w - 72 * s, imgH);
      else {
        ctx.fillStyle = '#334155';
        ctx.fillRect(36 * s, imgTop, w - 72 * s, imgH);
      }
      ctx.restore();
      drawFooterStrip(!isLight);
      break;
    }

    // 3. NEWSPAPER CLASSIC & EDITORIAL
    case 'newspaper-classic':
    case 'newspaper-editorial': {
      const isEd = template.layout === 'newspaper-editorial';
      // Top masthead bar
      ctx.fillStyle = template.accent;
      ctx.fillRect(0, 0, w, 12 * s);
      drawBrandBadge(ctx, brand, logoImg, w / 2, 34 * s, 56 * s, !isLight, 'center');
      if (state.showDate) {
        ctx.font = `600 ${Math.round(21 * s)}px ${fontFam}`;
        ctx.fillStyle = isLight ? '#64748b' : '#cbd5e1';
        ctx.textAlign = 'center';
        ctx.fillText(`${dateStr}  •  ${badgeLabel}`, w / 2, 114 * s);
        ctx.textAlign = 'left';
      }

      // Editorial horizontal rules
      ctx.fillStyle = isLight ? '#cbd5e1' : 'rgba(255,255,255,0.2)';
      ctx.fillRect(42 * s, 130 * s, w - 84 * s, 2 * s);
      if (isEd) ctx.fillRect(42 * s, 136 * s, w - 84 * s, 1 * s);

      const imgY = 152 * s;
      const imgH = h * 0.48;
      ctx.save();
      roundRectPath(ctx, 42 * s, imgY, w - 84 * s, imgH, isEd ? 6 * s : 14 * s);
      ctx.clip();
      if (mainPhoto) drawCoverImage(ctx, mainPhoto, 42 * s, imgY, w - 84 * s, imgH);
      ctx.restore();

      const headFont = isEd ? `"Tiro Bangla", ${fontFam}` : fontFam;
      drawRichWrappedText(ctx, headline, {
        x: w / 2,
        y: imgY + imgH + 34 * s,
        maxWidth: w - 96 * s,
        lineHeight: 66 * s * fontScale,
        font: `800 ${Math.round(48 * s * fontScale)}px ${headFont}`,
        color: template.textColor || '#0f172a',
        highlightColor: template.highlight,
        align: 'center',
        maxLines: 3,
      });

      drawFooterStrip(!isLight);
      break;
    }

    // 4. TV BREAKING / TV LOWER THIRD
    case 'tv-breaking':
    case 'tv-lower-third':
    case 'center-breaking':
    case 'breaking-flash': {
      const photoH = template.layout === 'center-breaking' ? h * 0.56 : h * 0.66;
      if (mainPhoto) drawCoverImage(ctx, mainPhoto, 0, 0, w, photoH);

      const fade = ctx.createLinearGradient(0, photoH - 120 * s, 0, photoH);
      fade.addColorStop(0, 'rgba(0,0,0,0)');
      fade.addColorStop(1, template.bg);
      ctx.fillStyle = fade;
      ctx.fillRect(0, photoH - 120 * s, w, 122 * s);

      // Top TV bugs
      drawPill(`● ${template.badgeText || badgeLabel}`, 36 * s, 32 * s, template.accent);
      drawBrandBadge(ctx, brand, logoImg, w - 36 * s, 28 * s, 54 * s, true, 'right');

      // Breaking accent stripe
      ctx.fillStyle = template.highlight;
      ctx.fillRect(0, photoH, w, 8 * s);

      drawRichWrappedText(ctx, headline, {
        x: w / 2,
        y: photoH + 38 * s,
        maxWidth: w - 88 * s,
        lineHeight: 66 * s * fontScale,
        font: `800 ${Math.round(49 * s * fontScale)}px ${fontFam}`,
        color: '#ffffff',
        highlightColor: template.highlight,
        align: 'center',
        maxLines: 3,
        shadow: true,
      });

      drawFooterStrip(true);
      break;
    }

    // 5. CONDOLENCE (শোক সংবাদ — automatic B&W photo + respectful frame)
    case 'condolence':
    case 'condolence-classic':
    case 'condolence-light': {
      const lightMode = template.layout === 'condolence-light';
      ctx.strokeStyle = template.accent;
      ctx.lineWidth = 5 * s;
      ctx.strokeRect(28 * s, 28 * s, w - 56 * s, h - 56 * s);

      ctx.font = `700 ${Math.round(30 * s)}px ${fontFam}`;
      ctx.fillStyle = template.accent;
      ctx.textAlign = 'center';
      ctx.fillText(state.caption || template.badgeText || 'ইন্না লিল্লাহি ওয়া ইন্না ইলাইহি রাজিউন', w / 2, 92 * s);
      ctx.textAlign = 'left';

      // Circular or arched B&W portrait
      const r = 175 * s;
      const cx = w / 2;
      const cy = 310 * s;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r + 10 * s, 0, Math.PI * 2);
      ctx.strokeStyle = template.accent;
      ctx.lineWidth = 6 * s;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      if (mainPhoto) drawCoverImage(ctx, mainPhoto, cx - r, cy - r, r * 2, r * 2, true);
      ctx.restore();

      // Black mourning ribbon badge
      ctx.font = `800 ${Math.round(38 * s)}px ${fontFam}`;
      ctx.fillStyle = lightMode ? '#111827' : '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(state.deceasedName || 'মরহুমের নাম', cx, cy + r + 58 * s);

      ctx.font = `600 ${Math.round(25 * s)}px ${fontFam}`;
      ctx.fillStyle = template.accent;
      ctx.fillText(state.deceasedYears || '১৯৫০ — ২০২৬', cx, cy + r + 98 * s);
      ctx.textAlign = 'left';

      drawRichWrappedText(ctx, headline, {
        x: cx,
        y: cy + r + 132 * s,
        maxWidth: w - 120 * s,
        lineHeight: 58 * s * fontScale,
        font: `700 ${Math.round(40 * s * fontScale)}px ${fontFam}`,
        color: lightMode ? '#1f2937' : '#f1f5f9',
        highlightColor: template.highlight,
        align: 'center',
        maxLines: 3,
      });

      drawBrandBadge(ctx, brand, logoImg, cx, h - 134 * s, 46 * s, !lightMode, 'center');
      drawFooterStrip(!lightMode);
      break;
    }

    // 6. QUOTE CARDS (উক্তি — Ring / Portrait / Bold / Paper)
    case 'quote-ring':
    case 'quote-portrait':
    case 'quote-bold':
    case 'quote-paper': {
      const paper = template.layout === 'quote-paper';
      drawBrandBadge(ctx, brand, logoImg, 44 * s, 38 * s, 50 * s, !paper, 'left');
      drawPill(badgeLabel, w - 210 * s, 42 * s, template.accent);

      // Giant decorative quotation mark
      ctx.font = `800 ${Math.round(180 * s)}px Georgia, serif`;
      ctx.fillStyle = template.accent;
      ctx.globalAlpha = 0.25;
      ctx.fillText('“', 44 * s, 260 * s);
      ctx.globalAlpha = 1;

      const ringR = 138 * s;
      const rx = template.layout === 'quote-ring' ? w / 2 : w - 205 * s;
      const ry = template.layout === 'quote-ring' ? 275 * s : h - 290 * s;

      if (template.layout === 'quote-ring') {
        ctx.save();
        ctx.beginPath();
        ctx.arc(rx, ry, ringR + 10 * s, 0, Math.PI * 2);
        ctx.strokeStyle = template.accent;
        ctx.lineWidth = 8 * s;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(rx, ry, ringR, 0, Math.PI * 2);
        ctx.clip();
        if (mainPhoto) drawCoverImage(ctx, mainPhoto, rx - ringR, ry - ringR, ringR * 2, ringR * 2);
        ctx.restore();

        drawRichWrappedText(ctx, `“${headline}”`, {
          x: w / 2,
          y: ry + ringR + 44 * s,
          maxWidth: w - 120 * s,
          lineHeight: 62 * s * fontScale,
          font: `800 ${Math.round(44 * s * fontScale)}px ${fontFam}`,
          color: paper ? '#0f172a' : '#ffffff',
          highlightColor: template.highlight,
          align: 'center',
          maxLines: 4,
        });

        ctx.textAlign = 'center';
        ctx.font = `800 ${Math.round(30 * s)}px ${fontFam}`;
        ctx.fillStyle = template.accent;
        ctx.fillText(`— ${state.speakerName || 'বক্তার নাম'}`, w / 2, h - 148 * s);
        ctx.font = `500 ${Math.round(23 * s)}px ${fontFam}`;
        ctx.fillStyle = paper ? '#475569' : '#cbd5e1';
        ctx.fillText(state.speakerTitle || 'পদবি ও পরিচয়', w / 2, h - 110 * s);
        ctx.textAlign = 'left';
      } else {
        drawRichWrappedText(ctx, `“${headline}”`, {
          x: 56 * s,
          y: 180 * s,
          maxWidth: w - 112 * s,
          lineHeight: 66 * s * fontScale,
          font: `800 ${Math.round(48 * s * fontScale)}px ${fontFam}`,
          color: paper ? '#0f172a' : '#ffffff',
          highlightColor: template.highlight,
          maxLines: 4,
        });

        // Bottom speaker portrait + info
        ctx.save();
        roundRectPath(ctx, rx - ringR, ry - ringR, ringR * 2, ringR * 2, 24 * s);
        ctx.clip();
        if (mainPhoto) drawCoverImage(ctx, mainPhoto, rx - ringR, ry - ringR, ringR * 2, ringR * 2);
        ctx.restore();

        ctx.fillStyle = template.accent;
        ctx.fillRect(56 * s, h - 320 * s, 90 * s, 7 * s);
        ctx.font = `800 ${Math.round(34 * s)}px ${fontFam}`;
        ctx.fillStyle = paper ? '#0f172a' : '#ffffff';
        ctx.fillText(state.speakerName || 'বক্তার নাম', 56 * s, h - 260 * s);
        ctx.font = `500 ${Math.round(24 * s)}px ${fontFam}`;
        ctx.fillStyle = paper ? '#475569' : '#cbd5e1';
        ctx.fillText(state.speakerTitle || 'পদবি ও পরিচয়', 56 * s, h - 216 * s);
      }

      drawFooterStrip(!paper);
      break;
    }

    // 7. SPORTS SCORE & ELECTION RESULT
    case 'sports-score': {
      if (mainPhoto) drawCoverImage(ctx, mainPhoto, 0, 0, w, h * 0.6);
      const grad = ctx.createLinearGradient(0, h * 0.35, 0, h * 0.65);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, template.bg);
      ctx.fillStyle = grad;
      ctx.fillRect(0, h * 0.35, w, h * 0.32);

      drawBrandBadge(ctx, brand, logoImg, 40 * s, 32 * s, 52 * s, true, 'left');
      drawPill(badgeLabel, w - 230 * s, 36 * s, template.accent);

      // Scoreboard Ribbon
      roundRectPath(ctx, 48 * s, h * 0.54, w - 96 * s, 88 * s, 16 * s);
      ctx.fillStyle = template.accent;
      ctx.fill();
      ctx.font = `800 ${Math.round(34 * s)}px ${fontFam}`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.scoreText || 'বাংলাদেশ ২৪৫/৬  •  প্রতিপক্ষ ২৪১/৯', w / 2, h * 0.54 + 44 * s);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';

      drawRichWrappedText(ctx, headline, {
        x: w / 2,
        y: h * 0.67,
        maxWidth: w - 96 * s,
        lineHeight: 62 * s * fontScale,
        font: `800 ${Math.round(46 * s * fontScale)}px ${fontFam}`,
        color: '#ffffff',
        highlightColor: template.highlight,
        align: 'center',
        maxLines: 3,
      });

      drawFooterStrip(true);
      break;
    }

    // 8. POLL CARDS (হ্যাঁ/না ও রিঅ্যাকশন পোল)
    case 'poll-yesno':
    case 'poll-reaction': {
      drawBrandBadge(ctx, brand, logoImg, 42 * s, 36 * s, 52 * s, true, 'left');
      drawPill(badgeLabel, w - 220 * s, 40 * s, template.accent);

      const imgH = h * 0.38;
      ctx.save();
      roundRectPath(ctx, 42 * s, 114 * s, w - 84 * s, imgH, 18 * s);
      ctx.clip();
      if (photos.length >= 2) {
        drawCoverImage(ctx, photos[0], 42 * s, 114 * s, (w - 92 * s) / 2, imgH);
        drawCoverImage(ctx, photos[1], w / 2 + 4 * s, 114 * s, (w - 92 * s) / 2, imgH);
      } else if (mainPhoto) {
        drawCoverImage(ctx, mainPhoto, 42 * s, 114 * s, w - 84 * s, imgH);
      }
      ctx.restore();

      drawRichWrappedText(ctx, headline, {
        x: w / 2,
        y: 114 * s + imgH + 34 * s,
        maxWidth: w - 96 * s,
        lineHeight: 60 * s * fontScale,
        font: `800 ${Math.round(44 * s * fontScale)}px ${fontFam}`,
        color: '#ffffff',
        highlightColor: template.highlight,
        align: 'center',
        maxLines: 2,
      });

      const boxY = h - 224 * s;
      if (template.layout === 'poll-yesno') {
        const half = (w - 116 * s) / 2;
        roundRectPath(ctx, 46 * s, boxY, half, 94 * s, 16 * s);
        ctx.fillStyle = '#059669';
        ctx.fill();
        roundRectPath(ctx, 70 * s + half, boxY, half, 94 * s, 16 * s);
        ctx.fillStyle = '#dc2626';
        ctx.fill();

        ctx.font = `800 ${Math.round(34 * s)}px ${fontFam}`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText('👍 হ্যাঁ (লাইক)', 46 * s + half / 2, boxY + 58 * s);
        ctx.fillText('😮 না (ওয়াও)', 70 * s + half * 1.5, boxY + 58 * s);
        ctx.textAlign = 'left';
      } else {
        const reacts = [
          { icon: '👍', label: 'পক্ষে', color: '#2563eb' },
          { icon: '❤️', label: 'সমর্থন', color: '#dc2626' },
          { icon: '😮', label: 'মতামত নেই', color: '#d97706' },
        ];
        const bw = (w - 124 * s) / 3;
        reacts.forEach((rc, i) => {
          const bx = 42 * s + i * (bw + 20 * s);
          roundRectPath(ctx, bx, boxY, bw, 96 * s, 16 * s);
          ctx.fillStyle = rc.color;
          ctx.fill();
          ctx.textAlign = 'center';
          ctx.font = `700 ${Math.round(30 * s)}px ${fontFam}`;
          ctx.fillStyle = '#ffffff';
          ctx.fillText(`${rc.icon} ${rc.label}`, bx + bw / 2, boxY + 60 * s);
        });
        ctx.textAlign = 'left';
      }

      drawFooterStrip(true);
      break;
    }

    // 9. TEXT-ONLY CARDS (ছবি ছাড়া কার্ড — Graphic / Topic / Paper)
    case 'text-only-bold':
    case 'text-only-topic':
    case 'text-only-paper': {
      const paperMode = template.layout === 'text-only-paper';
      if (!paperMode) {
        drawGraphicMotif(ctx, template.motif || 'rings', w, h, template.accent);
      }

      // Outer border accent
      ctx.strokeStyle = paperMode ? template.accent : 'rgba(255,255,255,0.16)';
      ctx.lineWidth = paperMode ? 8 * s : 3 * s;
      ctx.strokeRect(28 * s, 28 * s, w - 56 * s, h - 112 * s);

      drawBrandBadge(ctx, brand, logoImg, 54 * s, 54 * s, 56 * s, !paperMode, 'left');
      if (state.showDate) {
        ctx.font = `600 ${Math.round(23 * s)}px ${fontFam}`;
        ctx.fillStyle = paperMode ? '#475569' : 'rgba(255,255,255,0.8)';
        const dw = ctx.measureText(dateStr).width;
        ctx.fillText(dateStr, w - 54 * s - dw, 90 * s);
      }

      // Centered Topic Pill
      ctx.font = `700 ${Math.round(28 * s)}px ${fontFam}`;
      const bw = ctx.measureText(badgeLabel).width + 52 * s;
      roundRectPath(ctx, w / 2 - bw / 2, h * 0.24, bw, 56 * s, 28 * s);
      ctx.fillStyle = template.accent;
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeLabel, w / 2, h * 0.24 + 28 * s);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';

      // Big Headline
      drawRichWrappedText(ctx, headline, {
        x: w / 2,
        y: h * 0.35,
        maxWidth: w - 130 * s,
        lineHeight: 82 * s * fontScale,
        font: `800 ${Math.round(62 * s * fontScale)}px ${fontFam}`,
        color: paperMode ? '#0f172a' : '#ffffff',
        highlightColor: template.highlight,
        align: 'center',
        maxLines: 4,
        shadow: !paperMode,
      });

      if (subtitle) {
        drawRichWrappedText(ctx, subtitle, {
          x: w / 2,
          y: h * 0.72,
          maxWidth: w - 160 * s,
          lineHeight: 44 * s,
          font: `500 ${Math.round(28 * s)}px ${fontFam}`,
          color: paperMode ? '#475569' : 'rgba(255,255,255,0.82)',
          highlightColor: template.highlight,
          align: 'center',
          maxLines: 2,
        });
      }

      drawFooterStrip(!paperMode);
      break;
    }

    // 10. BLOOD NEEDED & MISSING PERSON (বিশেষ ঘোষণা)
    case 'blood-needed':
    case 'missing-person': {
      const isBlood = template.layout === 'blood-needed';
      ctx.fillStyle = isBlood ? '#ffffff' : template.accent;
      ctx.fillRect(0, 0, w, 128 * s);

      ctx.font = `800 ${Math.round(46 * s)}px ${fontFam}`;
      ctx.fillStyle = isBlood ? '#b91c1c' : '#111827';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(template.badgeText || (isBlood ? 'জরুরি রক্তের প্রয়োজন' : 'নিখোঁজ সংবাদ'), w / 2, 66 * s);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';

      if (isBlood) {
        // Giant Blood Drop Badge
        ctx.beginPath();
        ctx.arc(w / 2, 340 * s, 145 * s, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.font = `800 ${Math.round(126 * s)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = '#dc2626';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(state.bloodGroup || 'O+', w / 2, 348 * s);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';

        drawRichWrappedText(ctx, headline, {
          x: w / 2,
          y: 530 * s,
          maxWidth: w - 120 * s,
          lineHeight: 62 * s * fontScale,
          font: `800 ${Math.round(44 * s * fontScale)}px ${fontFam}`,
          color: '#ffffff',
          highlightColor: '#fde047',
          align: 'center',
          maxLines: 3,
        });

        roundRectPath(ctx, 80 * s, h - 245 * s, w - 160 * s, 118 * s, 18 * s);
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.font = `700 ${Math.round(28 * s)}px ${fontFam}`;
        ctx.fillStyle = '#fde047';
        ctx.fillText(`হাসপাতাল: ${state.hospitalName || 'ঢাকা মেডিকেল কলেজ'}`, w / 2, h - 196 * s);
        ctx.font = `800 ${Math.round(34 * s)}px ${fontFam}`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`যোগাযোগ: ${state.contactPhone || '01700-000000'}`, w / 2, h - 150 * s);
        ctx.textAlign = 'left';
      } else {
        // Missing person portrait + details
        const imgS = 360 * s;
        ctx.save();
        roundRectPath(ctx, w / 2 - imgS / 2, 165 * s, imgS, imgS, 20 * s);
        ctx.clip();
        if (mainPhoto) drawCoverImage(ctx, mainPhoto, w / 2 - imgS / 2, 165 * s, imgS, imgS);
        ctx.restore();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 6 * s;
        roundRectPath(ctx, w / 2 - imgS / 2, 165 * s, imgS, imgS, 20 * s);
        ctx.stroke();

        drawRichWrappedText(ctx, headline, {
          x: w / 2,
          y: 560 * s,
          maxWidth: w - 110 * s,
          lineHeight: 60 * s * fontScale,
          font: `800 ${Math.round(42 * s * fontScale)}px ${fontFam}`,
          color: '#ffffff',
          highlightColor: '#fde047',
          align: 'center',
          maxLines: 3,
        });

        ctx.textAlign = 'center';
        ctx.font = `800 ${Math.round(34 * s)}px ${fontFam}`;
        ctx.fillStyle = '#fde047';
        ctx.fillText(`সন্ধান পেলে যোগাযোগ: ${state.contactPhone || '01700-000000'}`, w / 2, h - 120 * s);
        ctx.textAlign = 'left';
      }
      drawFooterStrip(true);
      break;
    }

    // 11. COMPARISON / FACE-OFF / COLLAGE / TALKSHOW
    case 'comparison':
    case 'collage-grid':
    case 'talkshow': {
      drawBrandBadge(ctx, brand, logoImg, 40 * s, 32 * s, 50 * s, !isLight, 'left');
      drawPill(badgeLabel, w - 230 * s, 36 * s, template.accent);

      const gridY = 112 * s;
      const gridH = h * 0.48;
      const gap = 14 * s;
      const p0 = photos[0] || null;
      const p1 = photos[1] || p0;
      const p2 = photos[2] || p0;
      const p3 = photos[3] || p1;

      if (template.layout === 'comparison') {
        const halfW = (w - 84 * s - gap) / 2;
        ctx.save();
        roundRectPath(ctx, 42 * s, gridY, halfW, gridH, 14 * s);
        ctx.clip();
        if (p0) drawCoverImage(ctx, p0, 42 * s, gridY, halfW, gridH);
        ctx.restore();

        ctx.save();
        roundRectPath(ctx, 42 * s + halfW + gap, gridY, halfW, gridH, 14 * s);
        ctx.clip();
        if (p1) drawCoverImage(ctx, p1, 42 * s + halfW + gap, gridY, halfW, gridH);
        ctx.restore();

        // VS circle
        ctx.beginPath();
        ctx.arc(w / 2, gridY + gridH / 2, 42 * s, 0, Math.PI * 2);
        ctx.fillStyle = template.accent;
        ctx.fill();
        ctx.font = `800 ${Math.round(30 * s)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('VS', w / 2, gridY + gridH / 2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      } else {
        // 3 or 4 photo collage / talkshow guest grid
        const halfW = (w - 84 * s - gap) / 2;
        const halfH = (gridH - gap) / 2;
        [
          [p0, 42 * s, gridY, halfW, gridH],
          [p1, 42 * s + halfW + gap, gridY, halfW, halfH],
          [p2 || p3, 42 * s + halfW + gap, gridY + halfH + gap, halfW, halfH],
        ].forEach(([img, x, y, cw, ch]) => {
          ctx.save();
          roundRectPath(ctx, x, y, cw, ch, 12 * s);
          ctx.clip();
          if (img) drawCoverImage(ctx, img, x, y, cw, ch);
          ctx.restore();
        });
      }

      drawRichWrappedText(ctx, headline, {
        x: w / 2,
        y: gridY + gridH + 34 * s,
        maxWidth: w - 92 * s,
        lineHeight: 62 * s * fontScale,
        font: `800 ${Math.round(46 * s * fontScale)}px ${fontFam}`,
        color: template.textColor || '#ffffff',
        highlightColor: template.highlight,
        align: 'center',
        maxLines: 3,
      });

      drawFooterStrip(!isLight);
      break;
    }

    // 12. NUMBERS / MILESTONE CARD
    case 'numbers-card': {
      drawGraphicMotif(ctx, 'graph', w, h, template.accent);
      drawBrandBadge(ctx, brand, logoImg, 44 * s, 40 * s, 52 * s, true, 'left');
      drawPill(badgeLabel, w - 230 * s, 44 * s, template.accent);

      ctx.textAlign = 'center';
      ctx.font = `800 ${Math.round(138 * s)}px ${fontFam}`;
      ctx.fillStyle = template.highlight;
      ctx.fillText(state.specialNumber || '১,০০,০০০+', w / 2, h * 0.41);

      ctx.font = `700 ${Math.round(38 * s)}px ${fontFam}`;
      ctx.fillStyle = template.accent;
      ctx.fillText(state.specialUnit || 'পাঠক ও ফলোয়ার', w / 2, h * 0.49);
      ctx.textAlign = 'left';

      drawRichWrappedText(ctx, headline, {
        x: w / 2,
        y: h * 0.57,
        maxWidth: w - 120 * s,
        lineHeight: 64 * s * fontScale,
        font: `800 ${Math.round(46 * s * fontScale)}px ${fontFam}`,
        color: '#ffffff',
        highlightColor: template.highlight,
        align: 'center',
        maxLines: 3,
      });
      drawFooterStrip(true);
      break;
    }

    // 13. CELEBRATION (জন্মদিন / অভিনন্দন)
    case 'celebration': {
      drawGraphicMotif(ctx, 'sun', w, h, template.accent);
      ctx.strokeStyle = template.accent;
      ctx.lineWidth = 8 * s;
      roundRectPath(ctx, 26 * s, 26 * s, w - 52 * s, h - 108 * s, 24 * s);
      ctx.stroke();

      drawPill(badgeLabel, w / 2 - 120 * s, 54 * s, template.accent, '#111827');

      const r = 175 * s;
      const cx = w / 2;
      const cy = 320 * s;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r + 12 * s, 0, Math.PI * 2);
      ctx.strokeStyle = template.accent;
      ctx.lineWidth = 8 * s;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      if (mainPhoto) drawCoverImage(ctx, mainPhoto, cx - r, cy - r, r * 2, r * 2);
      ctx.restore();

      drawRichWrappedText(ctx, headline, {
        x: cx,
        y: cy + r + 52 * s,
        maxWidth: w - 120 * s,
        lineHeight: 64 * s * fontScale,
        font: `800 ${Math.round(48 * s * fontScale)}px ${fontFam}`,
        color: '#ffffff',
        highlightColor: template.highlight,
        align: 'center',
        maxLines: 3,
      });

      drawBrandBadge(ctx, brand, logoImg, cx, h - 142 * s, 46 * s, true, 'center');
      drawFooterStrip(true);
      break;
    }

    // 14. TORN PAPER / FLOATING / INSET / SPLIT / SLANT / GLOW / LOGO-DIVIDER / TOPIC
    default: {
      const hasInset = ['inset-frame', 'glow-frame', 'portal-floating'].includes(template.layout);
      const pad = hasInset ? 44 * s : 0;
      const imgTop = hasInset ? 108 * s : 0;
      const imgH = hasInset ? h * 0.49 : h * 0.56;

      if (hasInset) {
        drawBrandBadge(ctx, brand, logoImg, 44 * s, 32 * s, 52 * s, !isLight, 'left');
        if (state.showDate) {
          ctx.font = `600 ${Math.round(22 * s)}px ${fontFam}`;
          ctx.fillStyle = isLight ? '#475569' : '#cbd5e1';
          const dw = ctx.measureText(dateStr).width;
          ctx.fillText(dateStr, w - 44 * s - dw, 64 * s);
        }
      }

      ctx.save();
      roundRectPath(ctx, pad, imgTop, w - pad * 2, imgH, hasInset ? 18 * s : 0);
      ctx.clip();
      if (mainPhoto) drawCoverImage(ctx, mainPhoto, pad, imgTop, w - pad * 2, imgH);
      ctx.restore();

      if (template.layout === 'glow-frame') {
        ctx.save();
        ctx.strokeStyle = template.accent;
        ctx.lineWidth = 6 * s;
        ctx.shadowColor = template.accent;
        ctx.shadowBlur = 24 * s;
        roundRectPath(ctx, pad, imgTop, w - pad * 2, imgH, 18 * s);
        ctx.stroke();
        ctx.restore();
      }

      if (template.layout === 'torn-paper') {
        ctx.fillStyle = template.bg;
        ctx.beginPath();
        ctx.moveTo(0, imgTop + imgH - 22 * s);
        for (let px = 0; px <= w; px += 36 * s) {
          ctx.lineTo(px + 18 * s, imgTop + imgH - 42 * s);
          ctx.lineTo(px + 36 * s, imgTop + imgH - 16 * s);
        }
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
      }

      if (template.layout === 'slant-banner') {
        ctx.fillStyle = template.accent;
        ctx.beginPath();
        ctx.moveTo(0, imgTop + imgH - 48 * s);
        ctx.lineTo(w, imgTop + imgH + 14 * s);
        ctx.lineTo(w, imgTop + imgH + 34 * s);
        ctx.lineTo(0, imgTop + imgH - 28 * s);
        ctx.closePath();
        ctx.fill();
      }

      if (!hasInset) {
        drawBrandBadge(ctx, brand, logoImg, 38 * s, 32 * s, 52 * s, true, 'left');
        drawPill(badgeLabel, w - 210 * s, 36 * s, template.accent);
      } else if (template.layout === 'logo-divider') {
        drawBrandBadge(ctx, brand, logoImg, w / 2, imgTop + imgH - 26 * s, 52 * s, !isLight, 'center');
      } else {
        drawPill(badgeLabel, 44 * s, imgTop + imgH - 22 * s, template.accent);
      }

      drawRichWrappedText(ctx, headline, {
        x: w / 2,
        y: imgTop + imgH + 46 * s,
        maxWidth: w - 92 * s,
        lineHeight: 66 * s * fontScale,
        font: `800 ${Math.round(48 * s * fontScale)}px ${fontFam}`,
        color: template.textColor || '#ffffff',
        highlightColor: template.highlight,
        align: 'center',
        maxLines: 3,
      });

      drawFooterStrip(!isLight);
      break;
    }
  }

  // Optional QR Code in bottom-right above footer
  if (state.qrUrl && state.qrUrl.trim()) {
    drawCanvasQR(ctx, state.qrUrl.trim(), w - 140 * s, h - 200 * s, 102 * s);
  }

  // Optional Watermark
  if (state.showWatermark) {
    ctx.save();
    ctx.font = `700 ${Math.round(20 * s)}px ${fontFam}`;
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillText('photocardbd.com', w - 180 * s, 26 * s);
    ctx.restore();
  }

  ctx.restore();
}
