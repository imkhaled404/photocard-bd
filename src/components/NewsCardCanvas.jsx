import React, { useEffect, useRef, useState } from 'react';
import { ASPECT_DIMENSIONS, renderNewsCard } from '../utils/newsCardRenderer';
import { loadImageCached } from '../utils/canvasHelpers';
import { SAMPLE_IMAGES } from '../assets/samples';

export default function NewsCardCanvas({
  template,
  state,
  brand,
  photoUrls = [],
  thumbScale = 1,
  lazy = false,
  canvasRef: externalRef = null,
}) {
  const internalRef = useRef(null);
  const ref = externalRef || internalRef;
  const [visible, setVisible] = useState(!lazy);

  useEffect(() => {
    if (!lazy || visible) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: '220px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [lazy, visible, ref]);

  useEffect(() => {
    if (!visible || !template) return;
    let cancelled = false;

    const dims = ASPECT_DIMENSIONS[state.aspectRatio || '1:1'] || ASPECT_DIMENSIONS['1:1'];
    const w = Math.round(dims.w * thumbScale);
    const h = Math.round(dims.h * thumbScale);

    const sources =
      photoUrls && photoUrls.length > 0
        ? photoUrls
        : template.noPhoto
        ? []
        : [template.sampleImg || SAMPLE_IMAGES.dhaka];

    Promise.all([
      Promise.all(sources.map((src) => loadImageCached(src))),
      brand?.logoDataUrl ? loadImageCached(brand.logoDataUrl) : Promise.resolve(null),
    ]).then(([loadedPhotos, logoImg]) => {
      if (cancelled) return;
      const canvas = ref.current;
      if (!canvas) return;
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      const ctx = canvas.getContext('2d');
      renderNewsCard(ctx, {
        template,
        state,
        brand,
        photos: loadedPhotos.filter(Boolean),
        logoImg,
        width: w,
        height: h,
      });
    });

    return () => {
      cancelled = true;
    };
  }, [visible, template, state, brand, photoUrls, thumbScale, ref]);

  const dims = ASPECT_DIMENSIONS[state?.aspectRatio || '1:1'] || ASPECT_DIMENSIONS['1:1'];

  return (
    <canvas
      ref={ref}
      width={Math.round(dims.w * thumbScale)}
      height={Math.round(dims.h * thumbScale)}
      style={{ width: '100%', height: 'auto', display: 'block' }}
    />
  );
}
