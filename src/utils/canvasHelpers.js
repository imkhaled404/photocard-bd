// Shared Canvas utilities for News Cards, Photo Frames, and Video News Studio

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const BN_MONTHS = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];
const BN_DAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];

export function toBanglaDigits(input) {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function getBanglaTodayString(date = new Date()) {
  const dayName = BN_DAYS[date.getDay()];
  const day = toBanglaDigits(date.getDate());
  const month = BN_MONTHS[date.getMonth()];
  const year = toBanglaDigits(date.getFullYear());
  return `${dayName}, ${day} ${month} ${year}`;
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function drawCoverImage(ctx, img, x, y, w, h, grayscale = false) {
  if (!img || !img.width || !img.height) return;
  ctx.save();
  if (grayscale) {
    ctx.filter = 'grayscale(100%) contrast(1.08)';
  }
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0, sy = 0, sw = img.width, sh = img.height;
  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
}

/**
 * Parses text containing *highlighted* words into word tokens
 * Example: "ঢাকায় *নতুন মেট্রোরেল* প্রকল্পের অনুমোদন"
 */
export function parseHighlightedTokens(text) {
  if (!text) return [];
  const segments = String(text).split(/(\*[^*]+\*)/g);
  const tokens = [];
  for (const seg of segments) {
    if (!seg) continue;
    const isHighlight = seg.startsWith('*') && seg.endsWith('*') && seg.length > 2;
    const clean = isHighlight ? seg.slice(1, -1) : seg;
    const words = clean.split(/(\s+)/);
    for (const w of words) {
      if (!w) continue;
      tokens.push({ text: w, highlight: isHighlight });
    }
  }
  return tokens;
}

/**
 * Draws multi-line wrapped Bangla/English text with *highlight* word color support.
 * Returns total height drawn.
 */
export function drawRichWrappedText(ctx, text, {
  x,
  y,
  maxWidth,
  lineHeight,
  font,
  color = '#ffffff',
  highlightColor = '#facc15',
  align = 'left',
  maxLines = 4,
  shadow = false,
}) {
  if (!text) return 0;
  ctx.save();
  ctx.font = font;
  ctx.textBaseline = 'top';
  if (shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 2;
  }

  const tokens = parseHighlightedTokens(text);
  const lines = [];
  let currentLine = [];
  let currentWidth = 0;

  for (const tok of tokens) {
    const isSpace = /^\s+$/.test(tok.text);
    const w = ctx.measureText(tok.text).width;
    if (currentLine.length > 0 && currentWidth + w > maxWidth && !isSpace) {
      lines.push(currentLine);
      currentLine = [tok];
      currentWidth = w;
    } else {
      if (currentLine.length === 0 && isSpace) continue;
      currentLine.push(tok);
      currentWidth += w;
    }
  }
  if (currentLine.length > 0) lines.push(currentLine);

  const clampedLines = lines.slice(0, maxLines);

  clampedLines.forEach((lineTokens, lineIdx) => {
    // Trim trailing space
    while (lineTokens.length > 0 && /^\s+$/.test(lineTokens[lineTokens.length - 1].text)) {
      lineTokens.pop();
    }
    const lineWidth = lineTokens.reduce((sum, t) => sum + ctx.measureText(t.text).width, 0);
    let drawX = x;
    if (align === 'center') drawX = x - lineWidth / 2;
    else if (align === 'right') drawX = x - lineWidth;

    const drawY = y + lineIdx * lineHeight;
    for (const t of lineTokens) {
      ctx.fillStyle = t.highlight ? highlightColor : color;
      ctx.fillText(t.text, drawX, drawY);
      drawX += ctx.measureText(t.text).width;
    }
  });

  ctx.restore();
  return clampedLines.length * lineHeight;
}

/**
 * Draws a crisp deterministic visual QR code matrix for article links on Canvas
 */
export function drawCanvasQR(ctx, value, x, y, size, fg = '#0f172a', bg = '#ffffff') {
  ctx.save();
  roundRectPath(ctx, x - 6, y - 6, size + 12, size + 12, 8);
  ctx.fillStyle = bg;
  ctx.fill();

  const modules = 21;
  const cell = size / modules;
  let hash = 2166136261;
  const str = value || 'https://photocardbd.com';
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const drawFinder = (gx, gy) => {
    ctx.fillStyle = fg;
    ctx.fillRect(x + gx * cell, y + gy * cell, 7 * cell, 7 * cell);
    ctx.fillStyle = bg;
    ctx.fillRect(x + (gx + 1) * cell, y + (gy + 1) * cell, 5 * cell, 5 * cell);
    ctx.fillStyle = fg;
    ctx.fillRect(x + (gx + 2) * cell, y + (gy + 2) * cell, 3 * cell, 3 * cell);
  };

  drawFinder(0, 0);
  drawFinder(modules - 7, 0);
  drawFinder(0, modules - 7);

  ctx.fillStyle = fg;
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      const inFinder =
        (r < 8 && c < 8) ||
        (r < 8 && c >= modules - 8) ||
        (r >= modules - 8 && c < 8);
      if (inFinder) continue;
      const seed = (hash ^ (r * 73856093) ^ (c * 19349663)) >>> 0;
      if (seed % 10 < 5) {
        ctx.fillRect(x + c * cell, y + r * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }
  }
  ctx.restore();
}

/**
 * Draws brand logo (image if uploaded, or stylized newspaper masthead badge)
 */
export function drawBrandBadge(ctx, brand, logoImg, x, y, maxH, isDarkBg = true, align = 'left') {
  ctx.save();
  const brandName = brand?.name || 'ফটো কার্ড বিডি';
  const primary = brand?.primaryColor || '#007a52';

  if (logoImg && logoImg.width > 0) {
    const scale = Math.min(maxH / logoImg.height, (maxH * 3.8) / logoImg.width);
    const dw = logoImg.width * scale;
    const dh = logoImg.height * scale;
    let dx = x;
    if (align === 'center') dx = x - dw / 2;
    else if (align === 'right') dx = x - dw;
    ctx.drawImage(logoImg, dx, y, dw, dh);
    ctx.restore();
    return dw;
  }

  ctx.font = `800 ${Math.round(maxH * 0.62)}px "Hind Siliguri", sans-serif`;
  const textW = ctx.measureText(brandName).width;
  const padX = Math.round(maxH * 0.42);
  const dotW = Math.round(maxH * 0.24);
  const totalW = textW + padX * 2 + dotW + 8;

  let dx = x;
  if (align === 'center') dx = x - totalW / 2;
  else if (align === 'right') dx = x - totalW;

  roundRectPath(ctx, dx, y, totalW, maxH, 8);
  ctx.fillStyle = isDarkBg ? 'rgba(255,255,255,0.95)' : primary;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(dx + padX + dotW / 2, y + maxH / 2, dotW / 2, 0, Math.PI * 2);
  ctx.fillStyle = isDarkBg ? '#dc2626' : '#facc15';
  ctx.fill();

  ctx.fillStyle = isDarkBg ? '#0f172a' : '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.fillText(brandName, dx + padX + dotW + 8, y + maxH / 2 + 1);
  ctx.restore();
  return totalW;
}

/**
 * Draws rich vector graphic motif for text-only & topic cards
 */
export function drawGraphicMotif(ctx, motif, w, h, accent = '#facc15') {
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
  ctx.lineWidth = 4;

  switch (motif) {
    case 'sun': {
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.34, w * 0.22, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + Math.cos(a) * w * 0.26, h * 0.34 + Math.sin(a) * w * 0.26);
        ctx.lineTo(w * 0.5 + Math.cos(a) * w * 0.38, h * 0.34 + Math.sin(a) * w * 0.38);
        ctx.stroke();
      }
      break;
    }
    case 'globe': {
      const cx = w * 0.78, cy = h * 0.3, r = w * 0.24;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 0.48, r, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - r, cy);
      ctx.lineTo(cx + r, cy);
      ctx.moveTo(cx - r * 0.85, cy - r * 0.45);
      ctx.lineTo(cx + r * 0.85, cy - r * 0.45);
      ctx.moveTo(cx - r * 0.85, cy + r * 0.45);
      ctx.lineTo(cx + r * 0.85, cy + r * 0.45);
      ctx.stroke();
      break;
    }
    case 'graph': {
      ctx.beginPath();
      ctx.moveTo(w * 0.1, h * 0.72);
      ctx.lineTo(w * 0.3, h * 0.56);
      ctx.lineTo(w * 0.48, h * 0.63);
      ctx.lineTo(w * 0.72, h * 0.34);
      ctx.lineTo(w * 0.9, h * 0.22);
      ctx.lineWidth = 8;
      ctx.stroke();
      for (let i = 0; i < 5; i++) {
        const bh = (i + 1) * h * 0.08;
        ctx.fillRect(w * (0.14 + i * 0.16), h * 0.78 - bh, w * 0.08, bh);
      }
      break;
    }
    case 'ecg': {
      ctx.beginPath();
      ctx.lineWidth = 7;
      ctx.moveTo(0, h * 0.52);
      ctx.lineTo(w * 0.28, h * 0.52);
      ctx.lineTo(w * 0.35, h * 0.36);
      ctx.lineTo(w * 0.42, h * 0.68);
      ctx.lineTo(w * 0.5, h * 0.2);
      ctx.lineTo(w * 0.58, h * 0.74);
      ctx.lineTo(w * 0.64, h * 0.52);
      ctx.lineTo(w, h * 0.52);
      ctx.stroke();
      break;
    }
    case 'scales': {
      const cx = w * 0.5, top = h * 0.18;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx, top);
      ctx.lineTo(cx, h * 0.52);
      ctx.moveTo(cx - w * 0.22, top + 30);
      ctx.lineTo(cx + w * 0.22, top + 30);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - w * 0.22, top + 115, 42, 0, Math.PI);
      ctx.arc(cx + w * 0.22, top + 115, 42, 0, Math.PI);
      ctx.stroke();
      break;
    }
    case 'pitch': {
      ctx.strokeRect(w * 0.1, h * 0.16, w * 0.8, h * 0.66);
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.49, w * 0.14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.16);
      ctx.lineTo(w * 0.5, h * 0.82);
      ctx.stroke();
      break;
    }
    case 'parliament': {
      ctx.fillRect(w * 0.2, h * 0.42, w * 0.6, h * 0.32);
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.54, w * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w * 0.32, h * 0.68);
      ctx.lineTo(w * 0.36, h * 0.48);
      ctx.lineTo(w * 0.4, h * 0.68);
      ctx.fill();
      break;
    }
    case 'cloud': {
      ctx.beginPath();
      ctx.arc(w * 0.66, h * 0.28, 68, 0, Math.PI * 2);
      ctx.arc(w * 0.76, h * 0.26, 86, 0, Math.PI * 2);
      ctx.arc(w * 0.86, h * 0.31, 60, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'spotlight': {
      ctx.beginPath();
      ctx.moveTo(w * 0.2, 0);
      ctx.lineTo(w * 0.65, h);
      ctx.lineTo(w * 0.05, h);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w * 0.82, 0);
      ctx.lineTo(w * 0.95, h);
      ctx.lineTo(w * 0.38, h);
      ctx.closePath();
      ctx.fill();
      break;
    }
    default: {
      // subtle diagonal editorial broadcast rings
      ctx.beginPath();
      ctx.arc(w * 0.88, h * 0.16, w * 0.32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w * 0.12, h * 0.86, w * 0.24, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

// Simple in-memory image cache for fast thumbnail rendering
const imageCache = new Map();

export function loadImageCached(src) {
  if (!src) return Promise.resolve(null);
  if (imageCache.has(src)) return imageCache.get(src);
  const p = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
  imageCache.set(src, p);
  return p;
}
