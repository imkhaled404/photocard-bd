import { drawGraphicMotif, drawRichWrappedText, roundRectPath } from './canvasHelpers';

/**
 * Renders a high-resolution 1080x1080 Photo Frame or Text Frame onto Canvas
 */
export function renderPhotoFrame(ctx, {
  frame,
  userImg,
  customPngFrame = null,
  transform = { x: 0, y: 0, zoom: 1, rotate: 0, flipX: false, brightness: 100 },
  textData = { name: 'মোঃ তানভীর আহমেদ', designation: 'যুগ্ম সাধারণ সম্পাদক, ঢাকা', note: 'সবাইকে জানাই আন্তরিক শুভেচ্ছা ও ভালোবাসা' },
  width = 1080,
  height = 1080,
}) {
  const w = width;
  const h = height;
  const s = w / 1080;

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  // If user uploaded their own transparent PNG frame, draw photo underneath + PNG on top!
  if (customPngFrame) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    if (userImg) {
      drawTransformedUserPhoto(ctx, userImg, 0, 0, w, h, transform);
    }
    ctx.drawImage(customPngFrame, 0, 0, w, h);
    ctx.restore();
    return;
  }

  // Rich layered gradient frame background
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, frame.bg || '#064e3b');
  grad.addColorStop(1, frame.bg2 || '#022c22');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  drawGraphicMotif(ctx, frame.category === 'religious' ? 'sun' : 'rings', w, h, frame.accent);

  // Decorative outer ornamental borders
  ctx.strokeStyle = frame.accent;
  ctx.lineWidth = 10 * s;
  roundRectPath(ctx, 24 * s, 24 * s, w - 48 * s, h - 48 * s, 28 * s);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2 * s;
  roundRectPath(ctx, 40 * s, 40 * s, w - 80 * s, h - 80 * s, 20 * s);
  ctx.stroke();

  // Top Ribbon / Banner
  const topPillW = Math.min(w - 140 * s, 720 * s);
  roundRectPath(ctx, w / 2 - topPillW / 2, 60 * s, topPillW, 74 * s, 37 * s);
  ctx.fillStyle = frame.accent;
  ctx.fill();
  ctx.font = `800 ${Math.round(36 * s)}px "Hind Siliguri", sans-serif`;
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(frame.topBanner || frame.title, w / 2, 98 * s);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // User Photo Cutout Region
  const cutoutY = frame.isTextFrame ? 170 * s : 185 * s;
  const cutoutSize = frame.isTextFrame ? 460 * s : 520 * s;
  const cx = w / 2;
  const cy = cutoutY + cutoutSize / 2;

  ctx.save();
  // Golden/Accent Ring Shadow
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 26 * s;
  ctx.strokeStyle = frame.accent;
  ctx.lineWidth = 14 * s;
  drawCutoutPath(ctx, frame.shape, cx, cy, cutoutSize / 2 + 8 * s, cutoutY, cutoutSize);
  ctx.stroke();
  ctx.restore();

  // Clip photo inside cutout
  ctx.save();
  drawCutoutPath(ctx, frame.shape, cx, cy, cutoutSize / 2, cutoutY, cutoutSize);
  ctx.clip();
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(cx - cutoutSize / 2, cutoutY, cutoutSize, cutoutSize);
  if (userImg) {
    drawTransformedUserPhoto(
      ctx,
      userImg,
      cx - cutoutSize / 2,
      cutoutY,
      cutoutSize,
      cutoutSize,
      transform
    );
  }
  ctx.restore();

  // Bottom Banner / Editable Text Frame Fields
  if (frame.isTextFrame) {
    const panelY = cutoutY + cutoutSize + 36 * s;
    roundRectPath(ctx, 76 * s, panelY, w - 152 * s, 260 * s, 22 * s);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.fill();
    ctx.strokeStyle = frame.accent;
    ctx.lineWidth = 3 * s;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = `800 ${Math.round(48 * s)}px "Hind Siliguri", sans-serif`;
    ctx.fillStyle = frame.accent;
    ctx.fillText(textData.name || 'আপনার নাম', w / 2, panelY + 74 * s);

    ctx.font = `700 ${Math.round(31 * s)}px "Hind Siliguri", sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(textData.designation || 'আপনার পদবি / প্রতিষ্ঠান', w / 2, panelY + 128 * s);
    ctx.textAlign = 'left';

    drawRichWrappedText(ctx, textData.note || frame.subtitle, {
      x: w / 2,
      y: panelY + 158 * s,
      maxWidth: w - 210 * s,
      lineHeight: 40 * s,
      font: `500 ${Math.round(26 * s)}px "Hind Siliguri", sans-serif`,
      color: '#e2e8f0',
      highlightColor: frame.accent,
      align: 'center',
      maxLines: 2,
    });
  } else {
    const botY = cutoutY + cutoutSize + 44 * s;
    drawRichWrappedText(ctx, frame.bottomBanner || frame.subtitle, {
      x: w / 2,
      y: botY,
      maxWidth: w - 150 * s,
      lineHeight: 58 * s,
      font: `800 ${Math.round(44 * s)}px "Hind Siliguri", sans-serif`,
      color: '#ffffff',
      highlightColor: frame.accent,
      align: 'center',
      maxLines: 2,
      shadow: true,
    });

    // Small decorative badge at very bottom
    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.round(24 * s)}px "Hind Siliguri", sans-serif`;
    ctx.fillStyle = frame.accent;
    ctx.fillText(`✦  ${frame.badge}  ✦`, w / 2, h - 72 * s);
    ctx.textAlign = 'left';
  }

  ctx.restore();
}

function drawCutoutPath(ctx, shape, cx, cy, r, topY, size) {
  if (shape === 'arch') {
    const x = cx - r;
    ctx.beginPath();
    ctx.arc(cx, topY + r, r, Math.PI, 0, false);
    ctx.lineTo(x + size, topY + size);
    ctx.lineTo(x, topY + size);
    ctx.closePath();
  } else if (shape === 'rounded') {
    roundRectPath(ctx, cx - r, topY, r * 2, size, 36);
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.closePath();
  }
}

function drawTransformedUserPhoto(ctx, img, x, y, w, h, transform) {
  ctx.save();
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.translate(cx + (transform.x || 0) * (w / 400), cy + (transform.y || 0) * (h / 400));
  ctx.rotate(((transform.rotate || 0) * Math.PI) / 180);
  const scaleX = (transform.flipX ? -1 : 1) * (transform.zoom || 1);
  const scaleY = transform.zoom || 1;
  ctx.scale(scaleX, scaleY);
  if (transform.brightness && transform.brightness !== 100) {
    ctx.filter = `brightness(${transform.brightness}%)`;
  }

  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let dw = w, dh = h;
  if (imgRatio > boxRatio) {
    dw = h * imgRatio;
  } else {
    dh = w / imgRatio;
  }
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}
