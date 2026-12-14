// AI operates on the same command interface as two local players.
// Distances are planning estimates. Damage still requires contact in the engine.
const Tactics = (() => {
  const styles = [
    "Automático",
    "Agressivo",
    "Defensivo",
    "Contra-ataque",
    "À distância",
    "Aéreo",
    "Pressão",
    "Técnico",
  ];
  const data = new WeakMap();
  function profile(f) {
    if (data.has(f)) return data.get(f);
    const reach = (key, fallback) => {
      const boxes =
        f.actions[key]?.hitFrames?.flatMap(([, rows]) => rows) || [];
      return boxes.length
        ? Math.max(
            42,
            Math.min(550, Math.max(...boxes.map((x) => x[2])) * 1.65 + 16),
          )
        : fallback;
    };
    const basic = reach("attack", 67);
    const ranged = !!f.actions.skill?.projectile;
    const skill = ranged ? 540 : reach("skill", 105);
    const chain = Object.keys(f.actions).filter((k) =>
      /^attack\d?$/.test(k),
    ).length;
    const style =
      ranged || skill > 260
        ? 4
        : chain >= 5
          ? 6
          : f.height > 65
            ? 2
            : basic > 115
              ? 3
              : f.actions.airSkill && f.height < 45
                ? 5
                : chain >= 4
                  ? 1
                  : 7;
    const result = { basic, skill, superReach: reach("super", 116), style };
    data.set(f, result);
    return result;
  }
  function decide(p, q, dt, difficulty, choice) {
    const brain = (p.brain ??= { wait: 0, held: {}, decisions: 0 });
    if ((brain.wait -= dt) > 0) return brain.held;
    const lv = Math.max(0, Math.min(4, difficulty));
    const chance = (n) => Math.random() < n;
    const delay = [0.39, 0.25, 0.17, 0.12, 0.08][lv];
    brain.wait = delay * (0.8 + Math.random() * 0.6);
    brain.decisions++;
    const { basic, skill, superReach, style } = profile(p.f);
    const type = choice || style;
    const dir = Math.sign(q.x - p.x) || p.dir;
    const d = Math.abs(q.x - p.x);
    const future =
      d + (q.lock || q.stun ? 0 : (q.moveDir || 0) * dir * delay * 135);
    const threat = q.shots.some(
      (s) => !s.burst && (p.x - s.x) * s.dir > 0 && Math.abs(s.x - p.x) < 200,
    );
    const punish =
      q.stun > 0 || q.transforming || (q.attackKey && q.lock < 0.2);
    const danger =
      threat ||
      (q.attackKey && !punish && d < Math.max(profile(q.f).basic, 145));
    const corner = dir > 0 ? p.x < 100 : p.x > 700;
    const chain = !!(p.link && p.firstHit != null && p.lock);
    const c = {};
    const available = (name) => p.f.actions[name]?.frames.length > 1;
    if (p.lock && !chain && p.lock > 0.16) {
      brain.held = {};
      return {};
    }
    if (chain && chance(0.3 + 0.16 * lv)) {
      c.attack =
        p.energy >= 45 && p.hits >= 2 && chance(0.5)
          ? "i"
          : p.energy >= 12 && p.hits >= 3
            ? "u"
            : "j";
    } else if (
      danger &&
      chance(0.16 + 0.14 * lv + ([2, 3].includes(type) ? 0.19 : 0))
    ) {
      if (threat && chance(0.26) && !corner) {
        c.jump = true;
        c.move = dir;
      } else c.guard = true;
    } else if (
      p.nextForm &&
      !danger &&
      (d > 240 || q.knocked) &&
      chance(p.hp < 600 ? 0.36 : 0.095)
    ) {
      c.transform = true;
    } else if (p.hp < 310 && !danger && d > 125 && chance(0.35)) {
      c.tag = true;
    } else if (!p.lock && !q.stun && d > 90 && d < 245 && chance(0.17)) {
      c.assist = true;
      c.move = dir;
    } else if (type === 4 && d < 100 && !corner && !punish && chance(0.31)) {
      c.dash = -dir;
    } else if (q.y < p.y - 52 && d < 105 && available("upAttack")) {
      c.variant = 1;
      c.attack = "j";
    } else if (
      d < superReach &&
      p.energy >= 45 &&
      available("super") &&
      chance(
        (punish ? 0.37 : 0.095) +
          (q.hp < 290 ? 0.16 : 0) +
          (type === 7 ? 0.13 : 0),
      )
    ) {
      c.attack = "i";
    } else if (
      d < skill &&
      p.energy >= 12 &&
      available("skill") &&
      chance((d > basic ? 0.48 : 0.16) + (type === 4 ? 0.28 : 0))
    ) {
      c.attack = "u";
    } else if (d <= basic && (punish || chance(type === 2 ? 0.61 : 0.88))) {
      c.attack = "j";
      if (!punish && chance(type === 7 ? 0.47 : 0.16)) {
        const up = chance(0.5);
        if (available(up ? "upAttack" : "downAttack")) c.variant = up ? 1 : -1;
      }
    } else if (type === 3 && d < 115 && !punish && chance(0.45)) {
      c.guard = true;
    } else {
      c.move = dir;
      if (future > 215 && !p.dashCooldown && chance(type === 6 ? 0.76 : 0.39))
        c.dash = dir;
      else if (d > 90 && d < 255 && chance(type === 5 ? 0.62 : 0.055))
        c.jump = true;
      if (p.y < 510 && d < 119 && available("airAttack")) c.attack = "j";
      if (d < 145 && type === 1) brain.wait *= 0.78;
    }
    brain.held = { move: c.move, guard: c.guard };
    return c;
  }
  return { styles, profile, decide };
})();
