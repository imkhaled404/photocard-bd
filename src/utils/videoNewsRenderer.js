import {
  drawBrandBadge,
  drawRichWrappedText,
  getBanglaTodayString,
  roundRectPath,
} from './canvasHelpers';

/**
 * Draws a live HTMLVideoElement (or fallback animated demo broadcast frame)
 * into the target box (x, y, w, h) with cover or contain+blur fitting.
 */
function drawVideoRegion(ctx, videoEl, demoImg, x, y, w, h, fit, elapsedSec) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const hasLiveVideo = videoEl && videoEl.readyState >= 2 && videoEl.videoWidth > 0;

  if (hasLiveVideo) {
    const vw = videoEl.videoWidth;
    const vh = videoEl.videoHeight;
    const vidRatio = vw / vh;
    const boxRatio = w / h;

    if (fit === 'contain-blur') {
      // Blurred cover backdrop
      ctx.save();
      ctx.filter = 'blur(18px) brightness(0.55)';
      let bw = w, bh = h, bx = x, by = y;
      if (vidRatio > boxRatio) {
        bw = h * vidRatio;
        bx = x - (bw - w) / 2;
      } else {
        bh = w / vidRatio;
        by = y - (bh - h) / 2;
      }
      ctx.drawImage(videoEl, bx, by, bw, bh);
      ctx.restore();

      // Sharp centered video
      let dw = w, dh = h, dx = x, dy = y;
      if (vidRatio > boxRatio) {
        dh = w / vidRatio;
        dy = y + (h - dh) / 2;
      } else {
        dw = h * vidRatio;
        dx = x + (w - dw) / 2;
      }
      ctx.drawImage(videoEl, dx, dy, dw, dh);
    } else {
      // Cover fill
      let sx = 0, sy = 0, sw = vw, sh = vh;
      if (vidRatio > boxRatio) {
        sw = vh * boxRatio;
        sx = (vw - sw) / 2;
      } else {
        sh = vw / boxRatio;
        sy = (vh - sh) / 2;
      }
      ctx.drawImage(videoEl, sx, sy, sw, sh, x, y, w, h);
    }
  } else {
    // Built-in Live Animated Demo News Footage (smooth Ken Burns motion + broadcast timecode)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x, y, w, h);

    if (demoImg && demoImg.width > 0) {
      const zoom = 1.06 + Math.sin(elapsedSec * 0.45) * 0.05;
      const panX = Math.cos(elapsedSec * 0.35) * 18;
      const panY = Math.sin(elapsedSec * 0.25) * 10;
      const imgRatio = demoImg.width / demoImg.height;
      const boxRatio = w / h;
      let dw = w * zoom;
      let dh = h * zoom;
      if (imgRatio > boxRatio) {
        dw = dh * imgRatio;
      } else {
        dh = dw / imgRatio;
      }
      const dx = x + (w - dw) / 2 + panX;
      const dy = y + (h - dh) / 2 + panY;
      ctx.drawImage(demoImg, dx, dy, dw, dh);
    }

    // Subtle newsroom broadcast scan shimmer
    const sweepX = ((elapsedSec * 90) % (w + 200)) - 100;
    const sweep = ctx.createLinearGradient(x + sweepX - 80, y, x + sweepX + 80, y);
    sweep.addColorStop(0, 'rgba(255,255,255,0)');
    sweep.addColorStop(0.5, 'rgba(255,255,255,0.06)');
    sweep.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sweep;
    ctx.fillRect(x, y, w, h);

    // Subtle "DEMO VIDEO" hint pill bottom-left of video box
    ctx.fillStyle = 'rgba(0,0,0,0.52)';
    roundRectPath(ctx, x + 12, y + h - 34, 154, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 12px "Hind Siliguri", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('▶ ডেমো ভিডিও চলছে', x + 22, y + h - 22);
  }

  ctx.restore();
}

function drawLogoOverlay(ctx, { brand, logoImg, boxX, boxY, boxW, boxH, position, scale, pillBg, isDarkBg, s }) {
  const baseH = Math.round(42 * s * (scale || 1));
  const pad = Math.round(18 * s);
  let lx = boxX + pad;
  let ly = boxY + pad;
  let align = 'left';

  if (position === 'top-right') {
    lx = boxX + boxW - pad;
    align = 'right';
  } else if (position === 'top-center') {
    lx = boxX + boxW / 2;
    align = 'center';
  } else if (position === 'bottom-right') {
    lx = boxX + boxW - pad;
    ly = boxY + boxH - baseH - pad;
    align = 'right';
  }

  ctx.save();
  if (logoImg && logoImg.width > 0 && pillBg) {
    const imgScale = Math.min(baseH / logoImg.height, (baseH * 3.6) / logoImg.width);
    const dw = logoImg.width * imgScale;
    const dh = logoImg.height * imgScale;
    let dx = lx;
    if (align === 'center') dx = lx - dw / 2;
    else if (align === 'right') dx = lx - dw;
    roundRectPath(ctx, dx - 10 * s, ly - 6 * s, dw + 20 * s, dh + 12 * s, 10 * s);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fill();
    ctx.drawImage(logoImg, dx, ly, dw, dh);
    ctx.restore();
    return;
  }

  drawBrandBadge(ctx, brand, logoImg, lx, ly, baseH, isDarkBg, align);
  ctx.restore();
}

function drawScrollingTicker(ctx, { text, y, w, h, accent, elapsedSec, speed, fontFam, s }) {
  ctx.save();
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, y, w, h);
  ctx.fillStyle = accent;
  ctx.fillRect(0, y, w, 3 * s);

  const labelW = Math.round(138 * s);
  ctx.fillStyle = accent;
  ctx.fillRect(0, y, labelW, h);

  ctx.font = `800 ${Math.round(20 * s)}px ${fontFam}`;
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText('ব্রেকিং নিউজ', labelW / 2, y + h / 2 + 1);
  ctx.textAlign = 'left';

  // Clipped scrolling region
  ctx.beginPath();
  ctx.rect(labelW + 6, y, w - labelW - 6, h);
  ctx.clip();

  const fullText = `${text || 'সর্বশেষ সংবাদ জানতে সাথেই থাকুন'}     ✦     `;
  ctx.font = `600 ${Math.round(20 * s)}px ${fontFam}`;
  const textW = Math.max(ctx.measureText(fullText).width, 240);
  const offset = (elapsedSec * (speed || 85)) % textW;

  ctx.fillStyle = '#f8fafc';
  let drawX = labelW + 16 - offset;
  while (drawX < w + textW) {
    ctx.fillText(fullText, drawX, y + h / 2 + 1);
    drawX += textW;
  }
  ctx.restore();
}

/**
 * Renders one composed frame of the Newspaper / TV Video News Card
 */
export function renderVideoNewsFrame(ctx, {
  template,
  state,
  brand,
  logoImg,
  videoEl,
  demoImg,
  width,
  height,
  elapsedSec = 0,
}) {
  const w = width;
  const h = height;
  const s = Math.min(w, h) / 720;
  const accent = state.customAccent || template.accent || '#dc2626';
  const fontFam = `"${state.fontFamily || 'Hind Siliguri'}", "Noto Sans Bengali", sans-serif`;
  const fontScale = state.fontScale || 1;
  const dateStr = getBanglaTodayString();
  const website = brand?.website || 'www.photocardbd.com';
  const tickerH = state.showTicker ? Math.round(44 * s) : 0;
  const usableH = h - tickerH;

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, template.bg);
  bgGrad.addColorStop(1, template.bg2 || template.bg);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  const drawLiveBadge = (bx, by) => {
    if (!state.categoryBadge) return;
    ctx.save();
    ctx.font = `800 ${Math.round(18 * s)}px ${fontFam}`;
    const label = state.categoryBadge;
    const tw = ctx.measureText(label).width;
    const dotSpace = state.showLiveDot ? 18 * s : 0;
    const pw = tw + 26 * s + dotSpace;
    const ph = 34 * s;
    roundRectPath(ctx, bx, by, pw, ph, 7 * s);
    ctx.fillStyle = accent;
    ctx.fill();

    if (state.showLiveDot) {
      const pulse = 0.45 + 0.55 * Math.abs(Math.sin(elapsedSec * 4));
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.arc(bx + 16 * s, by + ph / 2, 5 * s, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + 13 * s + dotSpace, by + ph / 2 + 1);
    ctx.restore();
  };

  switch (template.layout) {
    // 1. CLASSIC NEWSPAPER FRAME (Top Header with Logo + Middle Video + Bottom Headline)
    case 'classic-frame':
    case 'editorial-frame': {
      const headerH = Math.round(78 * s);
      const footerH = Math.round(40 * s);
      const bottomTextH = state.showBottomText ? Math.round(usableH * 0.27) : 0;
      const vidY = headerH;
      const vidH = usableH - headerH - bottomTextH - footerH;

      // Top accent line
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, w, 6 * s);

      // Header bar: logo & date
      drawLogoOverlay(ctx, {
        brand,
        logoImg,
        boxX: 0,
        boxY: 4 * s,
        boxW: w,
        boxH: headerH,
        position: state.logoPosition === 'bottom-right' ? 'top-left' : state.logoPosition,
        scale: state.logoScale,
        pillBg: state.logoPillBg && !template.isLight,
        isDarkBg: !template.isLight,
        s,
      });

      if (state.showDate && state.logoPosition !== 'top-right') {
        ctx.font = `600 ${Math.round(17 * s)}px ${fontFam}`;
        ctx.fillStyle = template.isLight ? '#475569' : '#cbd5e1';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(dateStr, w - 22 * s, headerH / 2 + 3 * s);
        ctx.textAlign = 'left';
      }

      // Video in center
      drawVideoRegion(ctx, videoEl, demoImg, 0, vidY, w, Math.max(120, vidH), state.videoFit, elapsedSec);

      // Category badge pinned on top-left of video
      drawLiveBadge(16 * s, vidY + 14 * s);
      if (state.logoPosition === 'bottom-right') {
        drawLogoOverlay(ctx, {
          brand,
          logoImg,
          boxX: 0,
          boxY: vidY,
          boxW: w,
          boxH: vidH,
          position: 'bottom-right',
          scale: state.logoScale,
          pillBg: state.logoPillBg,
          isDarkBg: true,
          s,
        });
      }

      // Bottom Headline Section
      if (state.showBottomText) {
        const textTop = vidY + vidH + 18 * s;
        const headFont = template.layout === 'editorial-frame' ? `"Tiro Bangla", ${fontFam}` : fontFam;
        drawRichWrappedText(ctx, state.bottomText, {
          x: w / 2,
          y: textTop,
          maxWidth: w - 56 * s,
          lineHeight: 44 * s * fontScale,
          font: `800 ${Math.round(33 * s * fontScale)}px ${headFont}`,
          color: template.textColor,
          highlightColor: template.highlight,
          align: 'center',
          maxLines: 3,
        });
      }

      // Thin website footer strip
      const footY = usableH - footerH;
      ctx.fillStyle = template.isLight ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.08)';
      ctx.fillRect(0, footY, w, footerH);
      ctx.font = `600 ${Math.round(16 * s)}px ${fontFam}`;
      ctx.fillStyle = template.isLight ? '#334155' : '#cbd5e1';
      ctx.textBaseline = 'middle';
      ctx.fillText(website, 22 * s, footY + footerH / 2);
      if (state.footerCta) {
        ctx.textAlign = 'right';
        ctx.fillStyle = accent;
        ctx.fillText(state.footerCta, w - 22 * s, footY + footerH / 2);
        ctx.textAlign = 'left';
      }
      break;
    }

    // 2. TOP HEADLINE VIRAL (Headline ABOVE Video + Logo + Video Below)
    case 'top-headline': {
      const topBlockH = Math.round(usableH * 0.34);
      const footH = Math.round(38 * s);
      const vidY = topBlockH;
      const vidH = usableH - topBlockH - footH;

      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, w, 7 * s);

      drawLogoOverlay(ctx, {
        brand,
        logoImg,
        boxX: 0,
        boxY: 8 * s,
        boxW: w,
        boxH: 74 * s,
        position: state.logoPosition === 'bottom-right' ? 'top-left' : state.logoPosition,
        scale: state.logoScale,
        pillBg: state.logoPillBg && !template.isLight,
        isDarkBg: !template.isLight,
        s,
      });

      if (state.showDate && state.logoPosition !== 'top-right') {
        ctx.font = `600 ${Math.round(16 * s)}px ${fontFam}`;
        ctx.fillStyle = '#64748b';
        ctx.textAlign = 'right';
        ctx.fillText(dateStr, w - 22 * s, 44 * s);
        ctx.textAlign = 'left';
      }

      drawRichWrappedText(ctx, state.topText || state.bottomText, {
        x: w / 2,
        y: 88 * s,
        maxWidth: w - 52 * s,
        lineHeight: 45 * s * fontScale,
        font: `800 ${Math.round(35 * s * fontScale)}px ${fontFam}`,
        color: template.textColor,
        highlightColor: template.highlight,
        align: 'center',
        maxLines: 3,
      });

      drawVideoRegion(ctx, videoEl, demoImg, 0, vidY, w, Math.max(120, vidH), state.videoFit, elapsedSec);
      drawLiveBadge(16 * s, vidY + 14 * s);

      const footY = usableH - footH;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, footY, w, footH);
      ctx.font = `600 ${Math.round(16 * s)}px ${fontFam}`;
      ctx.fillStyle = '#e2e8f0';
      ctx.textBaseline = 'middle';
      ctx.fillText(website, 22 * s, footY + footH / 2);
      if (state.footerCta) {
        ctx.textAlign = 'right';
        ctx.fillStyle = '#fde047';
        ctx.fillText(state.footerCta, w - 22 * s, footY + footH / 2);
        ctx.textAlign = 'left';
      }
      break;
    }

    // 3. DUAL TOP + BOTTOM TEXT FRAME (Text Above Video AND Below Video)
    case 'dual-frame': {
      const topH = state.showTopText ? Math.round(usableH * 0.24) : Math.round(74 * s);
      const botH = state.showBottomText ? Math.round(usableH * 0.22) : Math.round(40 * s);
      const vidY = topH;
      const vidH = usableH - topH - botH;

      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, w, 6 * s);

      drawLogoOverlay(ctx, {
        brand,
        logoImg,
        boxX: 0,
        boxY: 6 * s,
        boxW: w,
        boxH: 64 * s,
        position: state.logoPosition === 'bottom-right' ? 'top-left' : state.logoPosition,
        scale: state.logoScale * 0.9,
        pillBg: state.logoPillBg,
        isDarkBg: true,
        s,
      });

      if (state.showTopText) {
        drawRichWrappedText(ctx, state.topText, {
          x: w / 2,
          y: 74 * s,
          maxWidth: w - 48 * s,
          lineHeight: 40 * s * fontScale,
          font: `800 ${Math.round(31 * s * fontScale)}px ${fontFam}`,
          color: '#ffffff',
          highlightColor: template.highlight,
          align: 'center',
          maxLines: 2,
        });
      }

      drawVideoRegion(ctx, videoEl, demoImg, 0, vidY, w, Math.max(120, vidH), state.videoFit, elapsedSec);
      drawLiveBadge(14 * s, vidY + 12 * s);

      // Divider accents around video
      ctx.fillStyle = accent;
      ctx.fillRect(0, vidY, w, 4 * s);
      ctx.fillRect(0, vidY + vidH - 4 * s, w, 4 * s);

      if (state.showBottomText) {
        drawRichWrappedText(ctx, state.bottomText, {
          x: w / 2,
          y: vidY + vidH + 18 * s,
          maxWidth: w - 48 * s,
          lineHeight: 40 * s * fontScale,
          font: `700 ${Math.round(29 * s * fontScale)}px ${fontFam}`,
          color: '#f8fafc',
          highlightColor: template.highlight,
          align: 'center',
          maxLines: 3,
        });
      }

      ctx.font = `600 ${Math.round(15 * s)}px ${fontFam}`;
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.textAlign = 'center';
      ctx.fillText(`${website}   •   ${state.footerCta || dateStr}`, w / 2, usableH - 12 * s);
      ctx.textAlign = 'left';
      break;
    }

    // 4. TV BROADCAST / FULL OVERLAY / MINIMAL OVERLAY (Full Bleed Video with Logo + Overlays)
    default: {
      drawVideoRegion(ctx, videoEl, demoImg, 0, 0, w, usableH, state.videoFit, elapsedSec);

      // Subtle top gradient for legibility
      const topGrad = ctx.createLinearGradient(0, 0, 0, usableH * 0.28);
      topGrad.addColorStop(0, 'rgba(0,0,0,0.62)');
      topGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, w, usableH * 0.28);

      // Bottom gradient for lower-third legibility
      const botGrad = ctx.createLinearGradient(0, usableH * 0.56, 0, usableH);
      botGrad.addColorStop(0, 'rgba(0,0,0,0)');
      botGrad.addColorStop(1, 'rgba(5,10,20,0.88)');
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, usableH * 0.56, w, usableH * 0.44);

      // Newspaper / TV Logo overlaid right on the video
      drawLogoOverlay(ctx, {
        brand,
        logoImg,
        boxX: 0,
        boxY: 0,
        boxW: w,
        boxH: usableH,
        position: state.logoPosition,
        scale: state.logoScale,
        pillBg: state.logoPillBg,
        isDarkBg: true,
        s,
      });

      // LIVE / Category bug opposite to logo
      const badgeX = state.logoPosition === 'top-left' ? w - 180 * s : 20 * s;
      drawLiveBadge(badgeX, 20 * s);

      // Optional top headline pill overlay
      if (state.showTopText && template.layout !== 'minimal-overlay' && state.topText) {
        drawRichWrappedText(ctx, state.topText, {
          x: w / 2,
          y: 78 * s,
          maxWidth: w - 64 * s,
          lineHeight: 38 * s * fontScale,
          font: `800 ${Math.round(28 * s * fontScale)}px ${fontFam}`,
          color: '#ffffff',
          highlightColor: template.highlight,
          align: 'center',
          maxLines: 2,
          shadow: true,
        });
      }

      // Lower-Third TV Headline Box
      if (state.showBottomText && state.bottomText) {
        if (template.layout === 'tv-broadcast') {
          const barH = Math.round(108 * s);
          const barY = usableH - barH - 16 * s;
          ctx.fillStyle = 'rgba(12, 31, 61, 0.9)';
          roundRectPath(ctx, 20 * s, barY, w - 40 * s, barH, 12 * s);
          ctx.fill();
          ctx.fillStyle = accent;
          roundRectPath(ctx, 20 * s, barY, 10 * s, barH, 4 * s);
          ctx.fill();

          drawRichWrappedText(ctx, state.bottomText, {
            x: 44 * s,
            y: barY + 18 * s,
            maxWidth: w - 92 * s,
            lineHeight: 40 * s * fontScale,
            font: `800 ${Math.round(30 * s * fontScale)}px ${fontFam}`,
            color: '#ffffff',
            highlightColor: template.highlight,
            maxLines: 2,
          });
        } else {
          drawRichWrappedText(ctx, state.bottomText, {
            x: w / 2,
            y: usableH - 126 * s,
            maxWidth: w - 68 * s,
            lineHeight: 42 * s * fontScale,
            font: `800 ${Math.round(32 * s * fontScale)}px ${fontFam}`,
            color: '#ffffff',
            highlightColor: template.highlight,
            align: 'center',
            maxLines: 3,
            shadow: true,
          });
        }
      }
      break;
    }
  }

  // Bottom Animated Scrolling Breaking News Ticker
  if (state.showTicker) {
    drawScrollingTicker(ctx, {
      text: state.tickerText,
      y: usableH,
      w,
      h: tickerH,
      accent,
      elapsedSec,
      speed: state.tickerSpeed,
      fontFam,
      s,
    });
  }
}
