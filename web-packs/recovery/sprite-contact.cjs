(function () {
  "use strict";
  // Conservative markerless fallback. It checks actual source pixels, not
  // an enlarged rectangular sprite boundary. Original hit markers take precedence.
  function intersectionCrop(rect, actor, target) {
    const [sx, sy, w, h, ox, oy] = rect;
    const { x, y, scale, dir, foot } = actor;
    if (
      ![sx, sy, w, h, ox, oy, x, y, scale, dir, foot, ...target].every(
        Number.isFinite,
      ) ||
      scale <= 0 ||
      Math.abs(dir) !== 1 ||
      w <= 0 ||
      h <= 0
    )
      return null;
    const x1 = (target[0] - x) / (scale * dir) - ox,
      x2 = (target[2] - x) / (scale * dir) - ox;
    const y1 = (target[1] - y) / scale - oy + foot,
      y2 = (target[3] - y) / scale - oy + foot;
    const l = Math.max(0, Math.min(x1, x2)),
      r = Math.min(w, Math.max(x1, x2)),
      t = Math.max(0, y1),
      b = Math.min(h, y2);
    if (r <= l || b <= t) return null;
    // Each source pixel is a unit square. Positive subpixel coverage counts; touching edges do not.
    const left = Math.max(0, Math.floor(l)),
      right = Math.min(w, Math.ceil(r));
    const top = Math.max(0, Math.floor(t)),
      bottom = Math.min(h, Math.ceil(b));
    if (right <= left || bottom <= top) return null;
    return [sx + left, sy + top, right - left, bottom - top];
  }
  function hasOpaquePixel(rgba, minimumAlpha = 64) {
    for (let i = 3; i < rgba.length; i += 4)
      if (rgba[i] >= minimumAlpha) return true;
    return false;
  }
  // Cache alpha planes per sprite. Weak keys let discarded atlases and masks
  // leave memory together. Limit the total retained per live image.
  const masks = new WeakMap();
  let canvas, ctx;
  function visibleContact(image, rect, actor, target) {
    const crop = intersectionCrop(rect, actor, target);
    if (!crop || !image) return false;
    const [sx, sy, w, h] = rect;
    if (
      sx < 0 ||
      sy < 0 ||
      sx + w > image.naturalWidth ||
      sy + h > image.naturalHeight
    )
      return false;
    try {
      let cache = masks.get(image);
      if (!cache) masks.set(image, (cache = { bytes: 0, frames: new Map() }));
      let mask = cache.frames.get(rect);
      if (!mask) {
        if (!canvas) {
          canvas = document.createElement("canvas");
          ctx = canvas.getContext("2d", { willReadFrequently: true });
        }
        if (!ctx) return false;
        canvas.width = w;
        canvas.height = h;
        ctx.drawImage(image, sx, sy, w, h, 0, 0, w, h);
        const rgba = ctx.getImageData(0, 0, w, h).data;
        mask = new Uint8Array(w * h);
        for (let i = 0; i < mask.length; i++) mask[i] = rgba[i * 4 + 3];
        if (cache.bytes + mask.length > 2097152) {
          cache.frames.clear();
          cache.bytes = 0;
        }
        cache.frames.set(rect, mask);
        cache.bytes += mask.length;
      }
      const [cx, cy, cw, ch] = crop;
      for (let y = cy - sy; y < cy - sy + ch; y++)
        for (let x = cx - sx; x < cx - sx + cw; x++)
          if (mask[y * w + x] >= 64) return true;
    } catch {
      return false;
    }
    return false;
  }
  const api = { intersectionCrop, hasOpaquePixel, visibleContact };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window !== "undefined") window.SpriteContact = api;
})();
