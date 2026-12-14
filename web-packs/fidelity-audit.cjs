"use strict";
const fs = require("node:fs"),
  path = require("node:path");
function audit(roster, conversion = {}) {
  if (!Array.isArray(roster.fighters) || !Array.isArray(roster.stages))
    throw Error("Invalid roster");
  const fighters = [
    ...roster.fighters,
    ...Object.values(roster.forms || {}),
  ].map((f) => {
    const issues = [],
      actions = {};
    const fps = f.sourceFPS;
    if (!Number.isFinite(fps) || fps <= 0) issues.push("invalid_source_fps");
    for (const [name, a] of Object.entries(f.actions || {})) {
      const seq = a.frames || [],
        unique = new Set(seq.map((x) => x[0])).size;
      const invalid = seq.some(
        ([i, d]) =>
          !Number.isInteger(i) ||
          i < 0 ||
          i >= (f.rects || []).length ||
          !Number.isFinite(d) ||
          d <= 0,
      );
      const duration = seq.reduce((sum, x) => sum + x[1], 0),
        ticks = duration * fps;
      const source = a.sourceFrameCount;
      const frameCount = Number.isFinite(ticks) ? Math.round(ticks) : null;
      const countKnown = Number.isInteger(source) && source > 0;
      const mismatched = countKnown && frameCount !== source;
      const offGrid =
        Number.isFinite(fps) &&
        seq.some(([, d]) => Math.abs(d * fps - Math.round(d * fps)) > 1e-4);
      const sounds = a.soundEvents || [],
        badSound = sounds.some(
          ([t, p]) =>
            !Number.isFinite(t) ||
            t < 0 ||
            t > duration + 1e-6 ||
            typeof p !== "string" ||
            !p,
        );
      if (invalid || !seq.length) issues.push(name + ":invalid_frames");
      if (mismatched) issues.push(name + ":source_count_mismatch");
      if (offGrid) issues.push(name + ":non_native_frame_duration");
      if (badSound) issues.push(name + ":invalid_sound_event");
      if (/attack|skill|super|dash/i.test(name) && unique < 2)
        issues.push(name + ":single_pose_review");
      actions[name] = {
        durationSeconds: duration,
        sourceFrames: countKnown ? source : null,
        convertedFrames: frameCount,
        uniqueRects: unique,
        sourceCountMatches: countKnown ? !mismatched : null,
        soundEvents: sounds.length,
        hitMarkerRows: (a.hitFrames || []).length,
      };
    }
    for (const name of [
      "idle",
      "walk",
      "attack",
      "skill",
      "super",
      "dash",
      "hurt",
      "win",
      "lose",
    ])
      if (!actions[name]) issues.push(name + ":missing_or_unclassified");
    const timelineGaps = {
      ...(conversion.fighterGaps?.[f.id] || {}),
      ...(f.review?.knownTimelineGaps || {}),
    };
    const audioGaps = f.review?.knownAudioGaps || {};
    if (Object.keys(timelineGaps).length) issues.push("known_timeline_gaps");
    if (Object.keys(audioGaps).length) issues.push("known_audio_gaps");
    if (f.review?.actionScriptReproduced !== true)
      issues.push("actionscript_not_verified");
    // Static checks cannot certify fidelity, even with no detected issues.
    const checks = Object.fromEntries(
      [
        "extraction",
        "animations",
        "duration",
        "movement",
        "dash",
        "basic",
        "special",
        "super",
        "projectiles",
        "transforms",
        "collision",
        "audio",
        "mobile",
      ].map((k) => [k, "pending"]),
    );
    if (Object.keys(timelineGaps).length) checks.animations = "incomplete";
    if (Object.keys(audioGaps).length) checks.audio = "incomplete";
    if (issues.some((i) => i.endsWith("source_count_mismatch")))
      checks.duration = "mismatch";
    return {
      id: f.id,
      checks,
      status: "partial",
      sourceFPS: fps,
      issues,
      timelineGaps,
      audioGaps,
      actions,
    };
  });
  return {
    scope: "static conversion audit; not visual or gameplay certification",
    integrated: fighters.length,
    validated: 0,
    fighters,
    stages: roster.stages.map((s) => ({
      id: s.id,
      status: s.animationStatus || "unverified",
      nestedFrames: s.sourceNestedFrames ?? null,
    })),
    originalBgmProvided: conversion.bgmProvided ?? null,
  };
}
module.exports = { audit };
if (require.main === module) {
  const root = process.argv[2];
  if (!root)
    throw Error("Usage: node fidelity-audit.cjs SITE_DIR [REPORT_JSON]");
  const roster = JSON.parse(
    fs.readFileSync(path.join(root, "roster.json"), "utf8"),
  );
  const file = path.join(root, "conversion-audit.json");
  const result = audit(
    roster,
    fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {},
  );
  const output = JSON.stringify(result, null, 2) + "\n";
  if (process.argv[3]) fs.writeFileSync(process.argv[3], output);
  else process.stdout.write(output);
}
