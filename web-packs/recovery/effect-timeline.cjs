"use strict";
// Source: effect.swf SHA256 d33f00d3cce2320838d006d8a146a7bdc5dc3e16fd4a883e8384c409d43eb0d1.
// DefineSprite / ShowFrame / PlaceObject / RemoveObject; all at 30 source FPS.
const source = Object.freeze({
  XG_baoqi: { symbol: 1063, total: 15, visible: 15, atlas: 15, hold: 1 },
  XG_fire: { symbol: 934, total: 23, visible: 22, atlas: 11, hold: 2 },
  XG_ice: { symbol: 884, total: 11, visible: 10, atlas: 10, hold: 1 },
  XG_leidian: { symbol: 782, total: 12, visible: 10, atlas: 10, hold: 1 },
  XG_fykan: { symbol: 642, total: 15, visible: 14, atlas: 14, hold: 1 },
  XG_hitfloor: { symbol: 534, total: 15, visible: 13, atlas: 13, hold: 1 },
  XG_kan: { symbol: 523, total: 12, visible: 11, atlas: 11, hold: 1 },
  XG_kan2: { symbol: 510, total: 10, visible: 7, atlas: 7, hold: 1 },
  XG_luodi: { symbol: 65, total: 10, visible: 7, atlas: 7, hold: 1 },
  XG_jump: { symbol: 50, total: 10, visible: 8, atlas: 8, hold: 1 },
});
function timeline(name, rects) {
  const t = source[name];
  if (!t || rects.length !== t.atlas) return null;
  return {
    sourceFPS: 30,
    sourceSymbol: t.symbol,
    sourceFrameCount: t.total,
    visibleFrameCount: t.visible,
    holdFrames: t.hold,
  };
}
function frame(f, age) {
  const t = f.nativeTimeline;
  if (!t)
    return Math.min(
      f.rects.length - 1,
      Math.floor(Math.max(0, age) * (f.fps || 25)),
    );
  const tick = Math.floor(Math.max(0, age) * t.sourceFPS + 1e-9);
  return tick < t.visibleFrameCount ? Math.floor(tick / t.holdFrames) : -1;
}
function duration(f) {
  return f.nativeTimeline
    ? f.nativeTimeline.sourceFrameCount / f.nativeTimeline.sourceFPS
    : f.rects.length / (f.fps || 25);
}
const api = { source, timeline, frame, duration };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof window !== "undefined") window.EffectTimeline = api;
