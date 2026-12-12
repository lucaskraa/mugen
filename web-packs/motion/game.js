(() => {
  "use strict";
  const R = window.ROSTER,
    $ = (id) => document.getElementById(id),
    canvas = $("arena"),
    ctx = canvas.getContext("2d");
  const W = 800,
    H = 600,
    GROUND = 535;
  const keys = new Set(),
    pressed = new Set(),
    assets = new Map(),
    assetLoads = new Map(),
    lastTap = new Map(),
    doubleTap = new Set(),
    attackVariants = new Map();
  let impact = 0,
    freeze = false,
    advance = false;
  const history = [];
  let slots = [0, Math.min(1, R.fighters.length - 1)],
    slot = 0,
    players = [],
    bg = null,
    foreground = null,
    mode = "cpu",
    paused = false,
    playing = false,
    loading = false,
    round = 0,
    clock = 99,
    last = 0,
    over = 0,
    muted = false,
    stepTimer = 0,
    flash = 0,
    aiTimer = 0,
    aiIntent = {};
  const sounds = {
    confirm: "assets/sounds/snd_menu1.mp3",
    hit: "assets/sounds/hit2.mp3",
    heavy: "assets/sounds/hit_heavy.mp3",
    guard: "assets/sounds/def.mp3",
    jump: "assets/sounds/jump.mp3",
    land: "assets/sounds/luodi.mp3",
    step: "assets/sounds/step1.mp3",
    slash: "assets/sounds/kan2.mp3",
    super: "assets/sounds/cbs.mp3",
  };
  function img(path) {
    if (!assets.has(path)) {
      const i = new Image();
      i.src = window.assetUrl ? window.assetUrl(path) : path;
      assets.set(path, i);
    }
    return assets.get(path);
  }
  function load(path) {
    if (assetLoads.has(path)) return assetLoads.get(path);
    const i = img(path);
    const promise = new Promise((res, rej) => {
      let timer,
        done = false;
      const finish = (ok) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        i.removeEventListener("load", ready);
        i.removeEventListener("error", fail);
        if (ok) res(i);
        else {
          assets.delete(path);
          assetLoads.delete(path);
          rej(Error("Não foi possível carregar " + path));
        }
      };
      const ready = () => finish(i.naturalWidth > 0),
        fail = () => finish(false);
      i.addEventListener("load", ready);
      i.addEventListener("error", fail);
      timer = setTimeout(fail, 25000);
      if (i.complete) queueMicrotask(ready);
    });
    assetLoads.set(path, promise);
    return promise;
  }
  const audioCache = new Map(),
    activeAudio = new Set();
  let audioCtx = null,
    audioEpoch = 0,
    matchLoading = false;
  function unlockAudio() {
    try {
      if (!audioCtx) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (C) audioCtx = new C();
      }
      if (audioCtx?.state === "suspended") audioCtx.resume().catch(() => {});
    } catch {}
  }
  function stopAudio() {
    audioEpoch++;
    for (const a of activeAudio) {
      try {
        if (a.stop) a.stop();
        else {
          a.pause();
          a.currentTime = 0;
        }
      } catch {}
    }
    activeAudio.clear();
  }
  function decodeAudio(path) {
    if (!audioCtx || !path) return Promise.resolve(null);
    if (!audioCache.has(path)) {
      const url = window.assetUrl ? window.assetUrl(path) : path;
      audioCache.set(
        path,
        fetch(url)
          .then((r) => {
            if (!r.ok) throw Error("Audio " + r.status);
            return r.arrayBuffer();
          })
          .then((b) => audioCtx.decodeAudioData(b))
          .catch(() => {
            audioCache.delete(path);
            return null;
          }),
      );
    }
    return audioCache.get(path);
  }
  function playFile(path, volume = 0.5) {
    if (muted || !path) return;
    volume *= +$(path.includes("voices/") ? "voice" : "effects").value / 100;
    if (!volume) return;
    const epoch = audioEpoch;
    if (audioCtx && audioCtx.state === "running") {
      decodeAudio(path).then((buf) => {
        if (!buf || muted || epoch !== audioEpoch) return;
        const a = audioCtx.createBufferSource(),
          gain = audioCtx.createGain();
        a.buffer = buf;
        gain.gain.value = volume;
        a.connect(gain);
        gain.connect(audioCtx.destination);
        activeAudio.add(a);
        a.onended = () => {
          activeAudio.delete(a);
          a.disconnect();
          gain.disconnect();
        };
        a.start();
      });
      return;
    }
    const a = new Audio(window.assetUrl ? window.assetUrl(path) : path);
    a.volume = volume;
    activeAudio.add(a);
    a.onended = a.onerror = () => activeAudio.delete(a);
    a.play().catch(() => activeAudio.delete(a));
  }
  function play(name) {
    playFile(sounds[name]);
  }
  const UI = "assets/native-ui/";
  const hudNames = [
    "hp-back",
    "hp-red",
    "hp-gold",
    "hp-frame",
    "face-frame",
    "energy-back",
    "energy-blue",
    "energy-pink",
    "energy-frame",
    "hits",
    "fight",
    "winner",
    "infinite",
    "p1-pointer",
    "p2-pointer",
    ...Array.from({ length: 10 }, (_, i) => "timer-" + i),
  ];
  const hud = new Map();
  for (const name of hudNames) hud.set(name, img(UI + name + ".png"));
  function tex(name, x, y, w, h) {
    const im = hud.get(name);
    if (im?.complete && im.naturalWidth) ctx.drawImage(im, x, y, w, h);
  }
  const portraitButtons = [];
  const series = {
    Bleach: "byakuya ichigo aizen chad rukia",
    "Dragon Ball": "goku vegeta bardock",
    "Hunter × Hunter": "killua chrollo",
    "Demon Slayer": "akaza tanjiro",
    Naruto: "new_naruto sasuke gaara itachi deidara_edo kakashi",
    "One Piece": "ace chopper luffy boa buggy crocodile zoro",
  };
  for (const name of Object.keys(series))
    $("series").add(new Option(name, name));
  $("series").onchange = select;
  function select() {
    const list = $("roster");
    if (!portraitButtons.length) {
      R.fighters.forEach((f, i) => {
        const b = document.createElement("button");
        b.className = "fighter";
        b.title = f.name;
        const im = document.createElement("img");
        im.src = f.portrait;
        im.alt = f.name;
        im.loading = "lazy";
        const label = document.createElement("span");
        label.textContent =
          {
            ace: "Ace",
            boa: "Hancock",
            chad: "Chad",
            luffy: "Luffy",
            zoro: "Zoro",
          }[f.id] || f.name.split(" ")[0];
        b.setAttribute("aria-label", f.name);
        b.append(im, label);
        b.onclick = () => {
          slots[slot] = i;
          slot = 1 - slot;
          play("confirm");
          select();
        };
        list.append(b);
        portraitButtons.push(b);
      });
    }
    const q = $("filter").value.trim().toLocaleLowerCase();
    portraitButtons.forEach((b, i) => {
      const f = R.fighters[i];
      const anime = $("series").value;
      b.hidden =
        (anime && !series[anime].split(" ").includes(f.id)) ||
        (!!q &&
          !f.name.toLocaleLowerCase().includes(q) &&
          !f.id.includes(q) &&
          !b.textContent.toLowerCase().includes(q));
      b.classList.toggle("sel1", slots[0] === i);
      b.classList.toggle("sel2", slots[1] === i);
    });
    for (let n = 0; n < 2; n++) {
      const f = R.fighters[slots[n]],
        side = n === 0 ? "p1" : "p2";
      $(side + "Name").textContent = f.name.replace(/ \(.*\)/, "");
      $(side + "slot").setAttribute("aria-pressed", String(slot === n));
      $(side + "Portrait").src = f.portrait;
      $(side + "Banner").src = f.bigPortrait || f.portrait;
      $(side + "slot").classList.toggle("active", slot === n);
    }
    syncSelection();
    if (!$("menu").hidden) previewSlots();
  }
  function syncSelection() {
    const opponent =
      $("mode").value === "cpu"
        ? "CPU"
        : $("mode").value === "training"
          ? "ALVO"
          : "P2";
    $("side2").textContent = opponent;
    const count = portraitButtons.filter((b) => !b.hidden).length;
    $("hint").textContent =
      (slot ? opponent : "P1") +
      "  /  " +
      count +
      " de " +
      R.fighters.length +
      " lutadores";
    $("empty").hidden = !!count;
    $("random").disabled = !count;
  }
  $("filter").oninput = select;
  $("mode").onchange = syncSelection;
  $("random").onclick = () => {
    const pool = portraitButtons.filter((b) => !b.hidden);
    pool[Math.floor(Math.random() * pool.length)]?.click();
  };
  $("help").onclick = () => $("guide").showModal();
  $("closeGuide").onclick = () => $("guide").close();
  $("home").onclick = () => {
    slotVersion++;
    $("menu").hidden = $("topbar").hidden = true;
    $("titleScreen").hidden = false;
    playMusic(null);
  };
  window.addEventListener("keydown", (e) => {
    if (
      e.repeat ||
      loading ||
      playing ||
      document.querySelector("dialog[open]") ||
      $("lab").open ||
      e.target.matches("input,select,button")
    )
      return;
    if (e.key === "Enter") {
      e.preventDefault();
      ($("titleScreen").hidden ? $("start") : $("enter")).click();
    }
  });
  $("p1slot").onclick = () => {
    slot = 0;
    select();
  };
  $("p2slot").onclick = () => {
    slot = 1;
    select();
  };
  R.stages.forEach((s, i) => $("stage").add(new Option(s.name, i)));
  $("stage").onchange = () => {
    const stage = R.stages[+$("stage").value];
    $("stagePreview").src = stage.preview || stage.image;
    const status = $("stageQuality");
    if (status)
      status.textContent =
        stage.sourceNestedFrames > 2
          ? "Cenário original • animação do cenário pendente"
          : "Cenário original • composição estática";
  };
  $("stage").onchange();
  select();
  const scores = {
    neon: ["assets/music/selection.ogg", "assets/music/battle.ogg"],
    classic: [
      "assets/ready-audio/music/menu-loop.ogg",
      "assets/ready-audio/music/battle-loop.ogg",
    ],
  };
  try {
    if (localStorage.getItem("jump-score") === "classic")
      $("score").value = "classic";
  } catch {}
  const music = {
    menu: new Audio(scores[$("score").value][0]),
    battle: new Audio(scores[$("score").value][1]),
  };
  for (const a of Object.values(music)) {
    a.loop = true;
    a.volume = 0.3;
    a.preload = "none";
  }
  let currentMusic = null,
    bgmEnabled = true;
  try {
    bgmEnabled = localStorage.getItem("jump-music") !== "off";
    $("volume").value = localStorage.getItem("jump-volume") ?? 30;
  } catch {}
  function syncMusic() {
    for (const track of Object.values(music))
      track.volume = Number($("volume").value) / 100;
    document.querySelectorAll("[data-bgm]").forEach((b) => {
      b.textContent = bgmEnabled ? "♫ Música" : "♫ Desligada";
      b.setAttribute("aria-pressed", String(bgmEnabled));
      b.title = "Trilha alternativa";
    });
    try {
      localStorage.setItem("jump-music", bgmEnabled ? "on" : "off");
      localStorage.setItem("jump-volume", $("volume").value);
    } catch {}
  }
  syncMusic();
  $("mix").onclick = () => $("mixer").showModal();
  let playlist = [],
    index = 0;
  $("songs").onchange = async () => {
    const files = [...$("songs").files];
    if (!files.length) return;
    const test = new Audio();
    if (files.some((f) => !test.canPlayType(f.type))) {
      $("now").textContent = "Selecione arquivos de áudio compatíveis.";
      return;
    }
    playlist.forEach((url) => URL.revokeObjectURL(url));
    playlist = files.map((file) => URL.createObjectURL(file));
    scores.local = [playlist[0], playlist[1] || playlist[0]];
    if (!$("score").querySelector('[value="local"]'))
      $("score").add(new Option("Local", "local"));
    $("score").value = "local";
    $("score").onchange();
    $("now").textContent = files.length + " faixa(s) na sessão";
  };
  music.battle.onended = () => {
    if ($("score").value !== "local" || playlist.length < 3) return;
    index = 1 + (index % (playlist.length - 1));
    music.battle.src = playlist[index];
    if (currentMusic === "battle") playMusic("battle");
  };
  $("score").onchange = () => {
    const value = $("score").value;
    index = 1;
    music.battle.loop = value !== "local" || playlist.length < 3;
    [music.menu.src, music.battle.src] = scores[value];
    try {
      if (value !== "local") localStorage.setItem("jump-score", value);
    } catch {}
    playMusic(currentMusic);
  };
  $("volume").oninput = () => {
    const off = !bgmEnabled;
    bgmEnabled = Number($("volume").value) > 0;
    syncMusic();
    if (off || !bgmEnabled) playMusic(currentMusic);
  };
  function playMusic(kind) {
    for (const [name, a] of Object.entries(music))
      if (name !== kind || paused || !bgmEnabled || document.hidden) a.pause();
    currentMusic = kind;
    if (bgmEnabled && kind && !paused && !document.hidden)
      music[kind].play().catch((err) => {
        if (err.name !== "AbortError" && kind === currentMusic && bgmEnabled) {
          document.querySelectorAll("[data-bgm]").forEach((b) => {
            b.textContent = "▶ Música";
            b.setAttribute("aria-pressed", "false");
          });
        }
      });
  }
  document.addEventListener("visibilitychange", () => playMusic(currentMusic));
  $("enter").onclick = () => {
    unlockAudio();
    $("titleScreen").hidden = true;
    $("topbar").hidden = false;
    $("menu").hidden = false;
    play("confirm");
    previewSlots();
    playMusic("menu");
  };
  for (const [id, mode] of [
    ["vs", "local"],
    ["train", "training"],
  ]) {
    $(id).onclick = () => {
      $("mode").value = mode;
      syncSelection();
      $("enter").click();
    };
  }
  const keyboard = new Map();
  function down(k) {
    if (!playing || loading || paused || over) return;
    if (!keys.has(k)) {
      pressed.add(k);
      if (mode === "training" && !/^(arrow|[1-6])/.test(k)) {
        history.push(
          { a: "←", d: "→", w: "↑", s: "↓", shift: "DASH" }[k] ||
            k.toUpperCase(),
        );
        if (history.length > 8) history.shift();
      }
      if (["j", "u", "i", "1", "2", "3"].includes(k)) {
        const p1 = ["j", "u", "i"].includes(k);
        attackVariants.set(
          k,
          keys.has(p1 ? "w" : "arrowup")
            ? 1
            : keys.has(p1 ? "s" : "arrowdown")
              ? -1
              : 0,
        );
      }
      if (["a", "d", "arrowleft", "arrowright"].includes(k)) {
        const now = performance.now(),
          prev = lastTap.get(k);
        if (prev !== undefined && now - prev <= 270) {
          doubleTap.add(k);
          lastTap.delete(k);
        } else lastTap.set(k, now);
      }
    }
    keys.add(k);
  }
  function up(k) {
    keys.delete(k);
  }
  window.addEventListener("keydown", (e) => {
    if (e.repeat || $("settings").open || editing) return;
    if (
      e.target.matches("#practice select") &&
      ["ArrowUp", "ArrowDown", " "].includes(e.key)
    )
      return;
    if (playing && e.code === "Escape" && !loading && !over) {
      $("pause").click();
      return;
    }
    let k = /^(Digit|Numpad)[1-6]$/.test(e.code)
      ? e.code.slice(-1)
      : e.key.toLowerCase();
    if (k === " ") k = "k";
    if (
      playing &&
      !paused &&
      !loading &&
      [
        "a",
        "d",
        "w",
        "s",
        "j",
        "u",
        "i",
        "k",
        "l",
        "arrowleft",
        "arrowright",
        "arrowup",
        "arrowdown",
        "1",
        "2",
        "3",
        "4",
        "5",
        " ",
        "shift",
        "6",
      ].includes(k)
    ) {
      e.preventDefault();
      keyboard.set(e.code || k, k);
      down(k);
    }
  });
  window.addEventListener("keyup", (e) => {
    const code = e.code || e.key.toLowerCase(),
      k = keyboard.get(code);
    keyboard.delete(code);
    if (k && ![...keyboard.values(), ...touchKeys.values()].includes(k)) up(k);
  });
  const touchKeys = new Map();
  function touchSet(id, next) {
    if (next && (paused || loading || over || !playing || editing)) return;
    const old = touchKeys.get(id);
    if (old === next) return;
    if (old) {
      touchKeys.delete(id);
      if (![...touchKeys.values(), ...keyboard.values()].includes(old)) up(old);
    }
    if (next) {
      touchKeys.set(id, next);
      down(next);
    }
    document
      .querySelectorAll("[data-key]")
      .forEach((b) =>
        b.classList.toggle(
          "held",
          [...touchKeys.values()].includes(b.dataset.key),
        ),
      );
  }
  function clearTouch() {
    lastTap.clear();
    keyboard.clear();
    touchKeys.clear();
    pad.querySelector(".pad-center").style.translate = "0px 0px";
    keys.clear();
    pressed.clear();
    doubleTap.clear();
    attackVariants.clear();
    document
      .querySelectorAll(".held")
      .forEach((b) => b.classList.remove("held"));
  }
  const pad = document.querySelector(".dpad");
  let editing = false,
    resume = false,
    drag = null;
  const parts = [pad, ...document.querySelectorAll(".buttons [data-key]")];
  const fields = [
    "alpha",
    "size",
    "vibrate",
    "reduce",
    "stick",
    "voice",
    "effects",
    "level",
  ];
  const read = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem("jm:" + key)) ?? fallback;
    } catch {
      return fallback;
    }
  };
  function save(key, value) {
    try {
      localStorage.setItem("jm:" + key, JSON.stringify(value));
    } catch {}
  }
  function layoutKey() {
    return "controls:" + innerWidth + "x" + innerHeight;
  }
  function moveControl(el, x, y) {
    el.style.translate = x + "px " + y + "px";
  }
  function layout() {
    const offsets = read(layoutKey(), {});
    const scale = +$("size").value / 100;
    pad.classList.toggle("joystick", $("stick").value === "joy");
    for (const el of parts) {
      el.style.opacity = +$("alpha").value / 100;
      el.style.scale = scale;
      const [x, y = 0] = offsets[el.dataset.key || "pad"] || [0, 0];
      moveControl(el, x, y);
      const r = el.getBoundingClientRect();
      moveControl(
        el,
        x + Math.max(0, -r.left) + Math.min(0, innerWidth - r.right),
        y + Math.max(0, -r.top) + Math.min(0, innerHeight - r.bottom),
      );
    }
  }
  function validLayout() {
    const rects = parts.map((el) => el.getBoundingClientRect());
    return rects.every((r, i) =>
      rects
        .slice(i + 1)
        .every(
          (b) =>
            r.right <= b.left + 0.1 ||
            r.left >= b.right - 0.1 ||
            r.bottom <= b.top + 0.1 ||
            r.top >= b.bottom - 0.1,
        ),
    );
  }
  function fitDeck() {
    if ($("battle").hidden) return;
    layout();
    if (!validLayout()) {
      $("size").value = 100;
      layout();
      if (!validLayout()) {
        parts.forEach((el) => moveControl(el, 0, 0));
      }
    }
  }
  fields.forEach((id) => {
    const el = $(id),
      prop = el.type === "checkbox" ? "checked" : "value";
    el[prop] = read(id, el[prop]);
    el.oninput = () => {
      if (id === "size" && !$("battle").hidden) {
        layout();
        while (!validLayout() && +el.value > 85) {
          el.value = +el.value - 1;
          layout();
        }
      }
      save(id, el[prop]);
      fitDeck();
    };
  });
  $("adjust").onclick = () => {
    if (loading || over) return;
    resume = !paused;
    if (resume) $("pause").click();
    $("settings").showModal();
  };
  $("settings").onclose = () => {
    if (!editing && resume && paused) $("pause").click();
  };
  $("defaults").onclick = () => {
    save(layoutKey(), {});
    for (const id of fields.slice(0, 5)) {
      const el = $(id);
      if (el.type === "checkbox") el.checked = false;
      else el.value = id === "stick" ? "pad" : el.defaultValue;
      el.oninput();
    }
  };
  $("moveKeys").onclick = () => {
    editing = true;
    $("settings").close();
    $("battle").classList.add("editing");
    $("saveKeys").hidden = false;
  };
  function finishEdit() {
    editing = false;
    drag = null;
    $("battle").classList.remove("editing");
    $("saveKeys").hidden = true;
    if (resume && paused) $("pause").click();
  }
  const offset = (el) => el.style.translate.split(" ").map(parseFloat);
  $("saveKeys").onclick = () => {
    save(
      layoutKey(),
      Object.fromEntries(
        parts.map((el) => [el.dataset.key || "pad", offset(el)]),
      ),
    );
    finishEdit();
  };
  for (const el of parts) {
    el.addEventListener(
      "pointerdown",
      (e) => {
        if (!editing || drag) return;
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        const [x, y = 0] = offset(el);
        drag = {
          el,
          id: e.pointerId,
          x,
          y,
          dx: x - e.clientX,
          dy: y - e.clientY,
        };
      },
      true,
    );
    el.addEventListener("pointermove", (e) => {
      if (!drag || drag.id !== e.pointerId || el !== drag.el) return;
      moveControl(el, e.clientX + drag.dx, e.clientY + drag.dy);
      const r = el.getBoundingClientRect();
      if (
        r.left < 0 ||
        r.top < $("arena").getBoundingClientRect().top ||
        r.right > innerWidth ||
        r.bottom > innerHeight ||
        !validLayout()
      )
        moveControl(el, drag.x, drag.y);
    });
    el.addEventListener("lostpointercapture", (e) => {
      if (drag?.id === e.pointerId) drag = null;
    });
  }
  window.addEventListener("resize", () => {
    if (editing) finishEdit();
    clearTouch();
    fitDeck();
  });
  $("battle").oncontextmenu = (e) => e.preventDefault();
  function padInput(e, release = false) {
    if (editing || (paused && !release)) return;
    const r = pad.getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width - 0.5,
      y = (e.clientY - r.top) / r.height - 0.5;
    const len = Math.hypot(x, y);
    const active =
      !release && len > 0.1 && Math.max(Math.abs(x), Math.abs(y)) < 0.8;
    const h = active && Math.abs(x) > len * 0.39 ? (x > 0 ? "d" : "a") : null;
    const v = active && Math.abs(y) > len * 0.39 ? (y > 0 ? "s" : "w") : null;
    touchSet("h" + e.pointerId, h);
    touchSet("v" + e.pointerId, v);
    pad.querySelector(".pad-center").style.translate = active
      ? (x / len) * 65 + "% " + (y / len) * 65 + "%"
      : "0px 0px";
  }
  pad.onpointerdown = (e) => {
    e.preventDefault();
    if (editing) return;
    pad.setPointerCapture(e.pointerId);
    padInput(e);
  };
  pad.onpointermove = (e) => {
    if (pad.hasPointerCapture(e.pointerId)) padInput(e);
  };
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
    pad.addEventListener(event, (e) => padInput(e, true));
  document.querySelectorAll(".buttons [data-key]").forEach((b) => {
    b.onpointerdown = (e) => {
      e.preventDefault();
      if (editing || paused || loading || over) return;
      if ($("vibrate").checked) navigator.vibrate?.(12);
      b.setPointerCapture(e.pointerId);
      touchSet(e.pointerId, b.dataset.key);
    };
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
      b.addEventListener(event, (e) => touchSet(e.pointerId, null));
  });
  window.addEventListener("blur", clearTouch);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearTouch();
      if (playing && !paused && !over && !loading) $("pause").click();
    }
  });
  function fighter(f, x, dir, im) {
    return {
      f,
      x,
      y: GROUND,
      vy: 0,
      dir,
      im,
      hp: 1000,
      energy: 100,
      anim: "idle",
      t: 0,
      lock: 0,
      hit: false,
      guard: false,
      stun: 0,
      combo: 0,
      hits: 0,
      hitTimer: 0,
      damage: 0,
      block: 0,
      link: false,
      walkIn: 0,
      dashElapsed: 0,
      dashCooldown: 0,
      comboTime: 0,
      wins: 0,
      scale: 1.65,
      attackKey: null,
      soundCursor: 0,
      moveDir: 0,
      face: img(f.barPortrait || f.portrait),
      recentHit: 0,
      hitCount: 0,
      dashTime: 0,
      dashDir: 0,
      airDash: false,
      buffer: null,
      dashFinish: false,
      dashDuration: 0,
      stepClock: 0,
      hitWindows: new Set(),
    };
  }
  function duration(p, key) {
    return (p.f.actions[key]?.frames || []).reduce((s, x) => s + x[1], 0);
  }
  function change(p, a) {
    if (!p.f.actions[a]) a = "idle";
    if (p.anim !== a) {
      p.anim = a;
      p.t = 0;
      p.soundCursor = 0;
    }
  }
  let vfx = [];
  const fxImages = new Map();
  function addFx(name, x, y, dir) {
    const f = R.effects?.[name];
    if (!f) return;
    const im = fxImages.get(name);
    if (im) vfx.push({ f, im, x, y, dir, age: 0 });
  }
  function drawFx() {
    for (const v of vfx) {
      const ix = Math.min(v.f.rects.length - 1, Math.floor(v.age * 25)),
        [x, y, w, h, ox, oy] = v.f.rects[ix];
      ctx.save();
      ctx.translate(v.x, v.y);
      ctx.scale(v.dir, 1);
      ctx.drawImage(v.im, x, y, w, h, ox, oy, w, h);
      ctx.restore();
    }
  }
  const moves = {
    attack: [50, 87, 0.45],
    attack2: [60, 90, 0.43],
    attack3: [75, 100, 0.48],
    upAttack: [90, 135, 0.38],
    downAttack: [90, 130, 0.42],
    skill: [120, 205, 0.38],
    upSkill: [145, 245, 0.4],
    downSkill: [155, 235, 0.42],
    super: [260, 330, 0.4],
    upSuper: [280, 350, 0.4],
    downSuper: [300, 370, 0.45],
  };
  const incompleteMoves = {
    byakuya: { super: "upSuper" },
  };
  function commandNotice(p, message) {
    if (p === players[0]) {
      $("commandStatus").textContent = message;
      p.noticeUntil = performance.now() + 2500;
    }
  }
  // Recovery may be cancelled by input. Never retime the source frames.
  const normal = (key) => /^attack[2-6]?$/.test(key);
  const DASH_MOVE = 0.2;
  function attack(p, k, dir) {
    if (p.lock > 0 || p.stun > 0) return;
    const airborne = p.y < GROUND - 4;
    const chain = [
      "attack",
      "attack2",
      "attack3",
      "attack4",
      "attack5",
      "attack6",
    ].filter((x) => new Set(p.f.actions[x]?.frames.map(([i]) => i)).size > 1);
    let a =
      k === "j"
        ? dir === 1
          ? "upAttack"
          : dir === -1
            ? "downAttack"
            : p.comboTime > 0 && p.combo < chain.length
              ? chain[p.combo]
              : "attack"
        : k === "u"
          ? dir === 1
            ? "upSkill"
            : dir === -1
              ? "downSkill"
              : "skill"
          : dir === 1
            ? "upSuper"
            : dir === -1
              ? "downSuper"
              : "super";
    const air = k === "j" ? "airAttack" : k === "u" ? "airSkill" : "airSuper";
    if (airborne && p.f.actions[air]) a = air;
    if (!p.f.actions[a])
      a = k === "j" ? "attack" : k === "u" ? "skill" : "super";
    if (!p.f.actions[a]) {
      commandNotice(p, "Golpe indisponível");
      return;
    }
    const requested = a,
      alt = incompleteMoves[p.f.id]?.[a];
    if (alt && p.f.actions[alt]) a = alt;
    const frames = p.f.actions[a].frames;
    if (new Set(frames.map((f) => f[0])).size < 2) {
      commandNotice(p, "Animação ainda não convertida");
      return;
    }
    const cost = k === "i" ? 45 : k === "u" ? 12 : 0;
    if (p.energy + 1e-6 < cost) {
      commandNotice(p, "Energia insuficiente: " + cost);
      return;
    }
    if (alt && a !== requested)
      commandNotice(p, "Variante original temporária");
    else
      commandNotice(p, k === "i" ? "SUPER" : k === "u" ? "ESPECIAL" : "ATAQUE");
    p.energy -= cost;
    p.attackKey = a;
    p.hit = false;
    p.hitWindows.clear();
    p.hitCount = 0;
    p.recentHit = 0;
    p.guard = false;
    p.anim = a;
    p.t = 0;
    p.soundCursor = 0;
    p.lock = duration(p, a);
    p.combo = normal(a) ? chain.indexOf(a) + 1 : 0;
    p.link = normal(a) && p.combo < chain.length;
    p.comboTime = p.link ? p.lock + 0.18 : 0;
    p.walkIn = normal(a) ? (p.combo > 1 ? 10 : 5) : 0;
    p.firstHit = null;
    if (!p.f.actions[a].soundEvents?.length)
      play(k === "i" ? "super" : "slash");
  }
  function control(p, c, dt) {
    if (p.hp <= 0 || players.some((o) => o.hp <= 0) || p.stun > 0) {
      p.dashTime = 0;
      p.dashFinish = false;
      p.buffer = null;
      return;
    }
    if (p.block > 0) {
      if (c.attack) p.buffer = { attack: c.attack, variant: c.variant };
      return;
    }
    if (p.lock > 0) {
      const basic =
        normal(p.attackKey) || (p.attackKey === "airAttack" && p.y >= GROUND);
      if ((basic || p.lock <= 0.2) && (c.attack || c.jump || c.dash))
        p.buffer = c.attack
          ? { attack: c.attack, variant: c.variant }
          : c.jump
            ? { jump: true }
            : { dash: c.dash };
      const follow = p.buffer?.attack && p.link && !c.guard;
      const connected = p.firstHit != null && p.t >= p.firstHit + 0.05;
      const canChain =
        follow && p.t >= 0.15 && (connected || (!p.hit && p.t >= 0.3));
      const recover =
        basic &&
        (c.guard || c.move || p.buffer) &&
        p.t >= (p.link ? 0.36 : 0.48) &&
        (p.hit || p.lock <= 0.2);
      if (!canChain && !recover) return;
      p.lock = 0;
      p.attackKey = null;
      p.walkIn = 0;
      if (!canChain) {
        p.comboTime = 0;
        p.combo = 0;
      }
      change(p, "idle");
    }
    if (p.dashFinish) {
      p.dashFinish = false;
      change(p, p.y < GROUND - 0.1 ? (p.vy > 0 ? "fall" : "jumpLoop") : "idle");
    }
    if (p.dashTime > 0) {
      if (c.attack || c.jump)
        p.buffer = c.attack
          ? { attack: c.attack, variant: c.variant }
          : { jump: true };
      const before = Math.min(1, p.dashElapsed / DASH_MOVE);
      p.dashElapsed += dt;
      const after = Math.min(1, p.dashElapsed / DASH_MOVE);
      const ease = (x) => x * x * (3 - 2 * x);
      p.x += p.dashDir * 201 * (ease(after) - ease(before));
      p.dashTime = Math.max(0, p.dashTime - dt);
      if (after >= 1 - 1e-8 && (p.buffer || c.guard || c.move)) p.dashTime = 0;
      if (p.dashTime <= 1e-8) {
        p.dashTime = 0;
        p.dashFinish = true;
      }
      return;
    }
    if (
      p.anim === "guardHit" &&
      p.t < Math.min(0.17, duration(p, "guardHit"))
    ) {
      if (c.attack) p.buffer = { attack: c.attack, variant: c.variant };
      return;
    }
    if (p.buffer) {
      if (!c.attack && !c.jump && !c.dash && !c.guard)
        c = { ...c, ...p.buffer };
      p.buffer = null;
    }
    if (c.dash && !p.dashCooldown && (!p.airDash || p.y >= GROUND - 0.1)) {
      p.dashDir = c.dash;
      p.comboTime = 0;
      p.dashElapsed = 0;
      p.dashCooldown = 0.36;

      p.dashDuration = p.dashTime = duration(p, "dash");
      p.airDash = p.y < GROUND - 0.1 || p.vy < 0;
      p.guard = false;
      p.moveDir = c.dash;
      p.anim = "dash";
      p.t = 0;
      p.soundCursor = 0;
      if (c.attack) p.buffer = { attack: c.attack, variant: c.variant };
      return;
    }
    const grounded = p.y >= GROUND - 0.1;
    p.guard = !!c.guard && grounded && p.vy === 0;
    p.moveDir = c.move || 0;
    if (p.guard) {
      p.comboTime = 0;
      change(p, "guard");
      return;
    }
    // Resolve simultaneous jump + strike on the first airborne tick.
    if (c.attack && c.jump && grounded && !p.vy)
      p.buffer = { attack: c.attack, variant: c.variant };
    else if (c.attack) attack(p, c.attack, c.variant);
    if (p.lock > 0) return;
    if (c.jump && grounded && p.vy === 0) {
      p.vy = -570;
      p.anim = p.f.actions.jumpStart ? "jumpStart" : "jump";
      p.t = 0;
      p.soundCursor = 0;
      if (!p.f.actions[p.anim]?.soundEvents?.length) play("jump");
    }
    if (!grounded || p.vy < 0) {
      if (c.move) p.x += c.move * 185 * dt;
      const a =
        p.vy >= 0
          ? "fall"
          : p.anim === "jumpLoop" ||
              (p.anim === "jump" && p.t >= duration(p, "jump"))
            ? "jumpLoop"
            : "jump";
      if (p.anim !== "jumpStart" || p.t >= duration(p, "jumpStart"))
        change(p, a);
    } else if (p.anim === "land" && !c.move && p.t < duration(p, "land"))
      return;
    else if (c.move) {
      p.x += c.move * 205 * dt;
      change(p, "walk");
      p.stepClock += dt;
      if (p.stepClock > 0.28) {
        if (!p.f.actions.walk?.soundEvents?.length) play("step");
        p.stepClock %= 0.28;
      }
    } else {
      p.stepClock = 0;
      change(p, "idle");
    }
  }
  function human(n) {
    let a =
      n === 0
        ? ["a", "d", "w", "s", "j", "u", "i", "k", "l"]
        : [
            "arrowleft",
            "arrowright",
            "arrowup",
            "arrowdown",
            "1",
            "2",
            "3",
            "4",
            "5",
          ];
    const move = Number(keys.has(a[1])) - Number(keys.has(a[0]));
    const dash = doubleTap.has(a[1])
      ? 1
      : doubleTap.has(a[0])
        ? -1
        : pressed.has(n === 0 ? "shift" : "6")
          ? move || players[n]?.dir || 1
          : 0;
    const ak = [a[6], a[5], a[4]].find((k) => pressed.has(k));
    return {
      move,
      dash,
      variant: ak
        ? (attackVariants.get(ak) ?? 0)
        : keys.has(a[2])
          ? 1
          : keys.has(a[3])
            ? -1
            : 0,
      attack: ak === a[6] ? "i" : ak === a[5] ? "u" : ak === a[4] ? "j" : null,
      jump: pressed.has(a[7]),
      guard: keys.has(a[8]) || pressed.has(a[8]),
    };
  }
  function cpu(p, q, dt) {
    const level = +$("level").value;
    aiTimer -= dt;
    const dist = Math.abs(p.x - q.x),
      direction = Math.sign(q.x - p.x);
    if (aiTimer <= 0) {
      aiTimer =
        [0.34, 0.19, 0.14, 0.1][level] +
        Math.random() * [0.35, 0.23, 0.16, 0.11][level];
      const punish = q.lock > 0 && q.lock < 0.26 && dist < 85;
      const chain = p.link && p.hit && p.lock > 0;
      const danger = q.lock > 0.26 && dist < 145;
      const guard =
        !punish &&
        !chain &&
        danger &&
        Math.random() < [0.12, 0.3, 0.48, 0.64][level];
      aiIntent = {
        move: guard
          ? 0
          : dist > pushRadius(p) + pushRadius(q) + 0.5
            ? direction
            : 0,
        dash: dist > 285 && !p.lock && Math.random() < 0.38 ? direction : 0,
        variant: Math.random() < 0.24 ? (Math.random() < 0.5 ? 1 : -1) : 0,
        attack: guard
          ? null
          : (chain || punish) && level > 0
            ? "j"
            : dist < 270
              ? p.energy > 65 && Math.random() < 0.1
                ? "i"
                : dist < 200 && Math.random() < 0.34
                  ? "u"
                  : dist < 115
                    ? "j"
                    : null
              : null,
        guard,
        jump: !guard && !punish && !chain && Math.random() < 0.045,
      };
    }
    let c = aiIntent;
    aiIntent = { ...c, attack: null, jump: false, dash: 0 };
    return c;
  }
  function frameAudio(p) {
    const ev = p.f.actions[p.anim]?.soundEvents || [];
    while (p.soundCursor < ev.length && ev[p.soundCursor][0] <= p.t) {
      playFile(ev[p.soundCursor][1], 0.48);
      p.soundCursor++;
    }
  }
  function animationFrame(p) {
    const a = p.f.actions[p.anim] || p.f.actions.idle,
      seq = a.frames,
      total = duration(p, p.anim) || duration(p, "idle");
    let time =
      ["idle", "walk", "jumpLoop"].includes(p.anim) && !over
        ? p.t % Math.max(0.01, total)
        : Math.min(p.t, Math.max(0, total - 1e-6));
    let ix = seq[0][0];
    for (const [i, d] of seq) {
      ix = i;
      if (time < d) break;
      time -= d;
    }
    p.layers = p.f.layers?.[ix];
    p.frameImage =
      ix >= (p.f.bonusStart ?? Infinity)
        ? p.bonusIm
        : ix >= (p.f.motionStart ?? Infinity)
          ? p.motionIm
          : ix >= (p.f.recoveredStart ?? Infinity)
            ? p.recoveredIm
            : p.im;
    return p.f.rects[ix];
  }
  function hitGeometry(p, q) {
    const action = p.f.actions[p.attackKey],
      rows = action?.hitFrames || [];
    let boxes = [],
      window = -1,
      count = 0,
      active = false;
    for (const [time, b] of rows) {
      if (b.length && !active) {
        active = true;
        count++;
      } else if (!b.length) active = false;
      if (time <= p.t) {
        boxes = b;
        window = b.length ? count - 1 : -1;
      }
    }
    const target = hurtbox(q);
    const project = ([x, y, r, b]) => {
      const left = p.x + x * p.dir * p.scale,
        right = p.x + r * p.dir * p.scale;
      return [
        Math.min(left, right),
        p.y + (y - p.f.foot) * p.scale,
        Math.max(left, right),
        p.y + (b - p.f.foot) * p.scale,
      ];
    };
    const intersects = (b) =>
      b[0] < target[2] &&
      b[2] > target[0] &&
      b[1] < target[3] &&
      b[3] > target[1];
    let areas = boxes.map(project);
    if (!count && action && (q.x - p.x) * p.dir >= -8) {
      // Without SWF markers, use each rendered layer separately. Never hit
      // through the empty space between a detached effect and its owner.
      const [, , w, h, x, y] = animationFrame(p);
      const pieces = p.layers
        ? p.layers.map(([i, dx, dy]) => [dx, dy, ...p.f.sprites[i].slice(2, 4)])
        : [[x, y, w, h]];
      const a = p.attackKey,
        total = duration(p, a);
      const ratio =
        moves[a]?.[2] ??
        (/super/i.test(a) ? 0.4 : /skill/i.test(a) ? 0.38 : 0.43);
      const due = Math.min(
        Math.max(0, total - 1 / p.f.sourceFPS),
        normal(a) ? 0.1 : total * ratio,
      );
      const reach = Math.max(
        18,
        p.f.rects[p.f.actions.idle.frames[0][0]][2] * p.scale * 0.65,
      );
      for (const [dx, dy, sw, sh] of pieces) {
        if (sw <= 1 || sh <= 1 || dx + sw <= 0) continue;
        if (
          p.t < due &&
          (p.t < 1 / p.f.sourceFPS || (dx + sw) * p.scale <= reach + 12)
        )
          continue;
        areas.push(project([Math.max(0, dx), dy, dx + sw, dy + sh]));
      }
      window = 0;
    }
    return { areas, count, window, overlap: areas.some(intersects) };
  }
  // Short fighters should not be separated by an adult-sized body.
  // Cap the radius at the previous value to keep existing reach intact.
  function pushRadius(p) {
    return Math.min(22.5, p.f.height * p.scale * 0.25);
  }
  function separate(p, q) {
    const gap = pushRadius(p) + pushRadius(q);
    if (Math.abs(p.x - q.x) >= gap || Math.abs(p.y - q.y) >= 60) return;
    const half = gap / 2;
    const center = Math.max(
      30 + half,
      Math.min(W - 30 - half, (p.x + q.x) / 2),
    );
    const side = p.x <= q.x ? 1 : -1;
    p.x = center - side * half;
    q.x = center + side * half;
  }
  function hurtbox(q) {
    const idle = q.f.rects[q.f.actions.idle.frames[0][0]];
    const w = Math.max(8, Math.min(18, idle[2] * 0.46) * q.scale);
    return [q.x - w, q.y - Math.max(18, q.f.height * q.scale), q.x + w, q.y];
  }
  function drawBoxes() {
    function outline(b, color) {
      ctx.strokeStyle = color;
      ctx.fillStyle = color + "25";
      ctx.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]);
      ctx.strokeRect(b[0], b[1], b[2] - b[0], b[3] - b[1]);
    }
    ctx.save();
    ctx.lineWidth = 1.5;
    players.forEach((p, i) => {
      outline(hurtbox(p), "#45eaff");
      const radius = pushRadius(p);
      outline([p.x - radius, p.y - 60, p.x + radius, p.y], "#ffde61");
      if (p.attackKey)
        hitGeometry(p, players[1 - i]).areas.forEach((b) =>
          outline(b, "#ff395f"),
        );
    });
    ctx.restore();
  }
  function tick(p, q, dt) {
    p.t += dt;
    p.block = Math.max(0, p.block - dt);
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    p.hitTimer = Math.max(0, p.hitTimer - dt);
    if (!p.hitTimer) p.hits = 0;
    if (p.lock && p.walkIn > 0) {
      const step = Math.min(
        p.walkIn,
        dt * 108,
        Math.max(0, (q.x - p.x) * p.dir - pushRadius(p) - pushRadius(q)),
      );
      p.x += p.dir * step;
      p.walkIn -= step;
    }
    p.comboTime = Math.max(0, p.comboTime - dt);
    p.recentHit = Math.max(0, p.recentHit - dt);
    p.energy = mode === "training" ? 100 : Math.min(100, p.energy + 8 * dt);
    frameAudio(p);
    const cycle = duration(p, p.anim);
    if (
      (p.anim === "idle" || p.anim === "walk" || p.anim === "jumpLoop") &&
      cycle > 0 &&
      p.t >= cycle
    ) {
      p.t %= cycle;
      p.soundCursor = 0;
      frameAudio(p);
    }
    if (p.stun > 0) {
      p.stun = Math.max(0, p.stun - dt);
      if (!p.stun) {
        if (p.knocked && p.y < GROUND) p.stun = dt;
        else if (p.knocked) {
          const next =
            p.anim === "hurt"
              ? "knockdown"
              : p.anim === "knockdown"
                ? "rise"
                : "idle";
          change(p, next);
          p.knocked = next !== "idle";
          if (p.knocked) p.stun = duration(p, next);
        } else change(p, p.y < GROUND ? "fall" : "idle");
      }
    }
    if (p.lock > 0) {
      p.lock = Math.max(0, p.lock - dt);
      const a = p.attackKey,
        generic =
          a?.includes("Super") || a === "super"
            ? [260, 330, 0.4]
            : a?.includes("Skill") || a === "skill"
              ? [120, 205, 0.38]
              : [65, 105, 0.43];
      const m = moves[a] || generic,
        g = hitGeometry(p, q);
      const { window, overlap } = g;
      if (
        p.t <= duration(p, a) + 1e-6 &&
        a &&
        q.hp > 0 &&
        window >= 0 &&
        !p.hitWindows.has(window) &&
        overlap
      ) {
        p.hit = true;
        p.firstHit ??= p.t;
        if (!q.guard) {
          p.hits++;
          p.hitTimer = 0.68;
          q.hits = 0;
        }
        p.hitWindows.add(window);
        p.hitCount++;
        const base = Math.max(1, Math.round(m[0] / Math.max(1, g.count)));
        let dmg = q.guard ? Math.max(1, Math.round(base * 0.16)) : base;
        if (!q.guard) p.damage = (p.hits === 1 ? 0 : p.damage) + dmg;
        if (players.includes(p))
          impact = Math.max(impact, q.guard ? 1 : normal(a) ? 2 : 3);
        if (q.guard) q.block = 0.14;
        if (mode === "training" && players.includes(q)) q.hp = 1000;
        else q.hp = Math.max(0, q.hp - dmg);
        q.x = Math.max(
          30,
          Math.min(W - 30, q.x + p.dir * (q.guard ? 8 : p.link ? 4 : 15)),
        );
        p.energy = Math.min(100, p.energy + 4);
        if (!q.guard) {
          q.lock = 0;
          q.attackKey = null;
          q.dashTime = 0;
          q.dashFinish = false;
          q.buffer = null;
          q.combo = 0;
          q.comboTime = 0;
          q.knocked = !!(
            a.toLowerCase().includes("super") &&
            window === Math.max(0, g.count - 1) &&
            q.f.actions.knockdown &&
            q.f.actions.rise
          );
          q.stun = normal(a)
            ? p.link
              ? 0.34
              : 0.26
            : Math.max(0.23, duration(q, "hurt"));
          q.anim = q.f.actions.hurt ? "hurt" : "idle";
          q.t = 0;
          q.soundCursor = 0;
        } else if (q.f.actions.guardHit) {
          q.anim = "guardHit";
          q.t = 0;
          q.soundCursor = 0;
        }
        play(
          q.guard
            ? "guard"
            : a.toLowerCase().includes("super")
              ? "heavy"
              : "hit",
        );
        if (!q.guard && !q.f.actions.hurt?.soundEvents?.length)
          playFile(q.f.hurtSound, 0.35);
        addFx(
          q.guard
            ? "XG_fykan"
            : a.toLowerCase().includes("super")
              ? "XG_baoqi"
              : "XG_kan2",
          q.x,
          q.y - 40,
          p.dir,
        );
        flash = 0.06;
      }
      if (!p.lock) {
        p.attackKey = null;
        change(p, p.y < GROUND ? (p.vy > 0 ? "fall" : "jumpLoop") : "idle");
      }
    }
    if (p.y < GROUND || p.vy < 0) {
      p.vy += 1450 * dt;
      p.y += p.vy * dt;
      if (p.y >= GROUND) {
        p.y = GROUND;
        p.vy = 0;
        p.airDash = false;
        if (!p.lock && !p.stun && !p.dashTime)
          change(p, p.f.actions.land ? "land" : "idle");
        if (!p.f.actions.land?.soundEvents?.length) play("land");
      }
    }
    p.x = Math.max(30, Math.min(W - 30, p.x));
  }
  function drawFighter(p, ctx = canvas.getContext("2d")) {
    const box = animationFrame(p);
    if (box[2] === 1 && box[3] === 1 && p.anim !== "intro") {
      // Preserve the timing of blink frames. Show fading motion without
      // enlarging the invisible part of an attack's collision geometry.
      const prior = { ...p };
      while (prior.t > 0) {
        prior.t = Math.max(0, prior.t - 1 / p.f.sourceFPS);
        if (animationFrame(prior)[2] > 1) {
          ctx.save();
          ctx.globalAlpha *= 0.46;
          drawFighter(prior, ctx);
          ctx.restore();
          break;
        }
      }
      return;
    }
    const [x, y, w, h, ox, oy] = box;
    ctx.save();
    ctx.translate(p.x, p.y);
    const facing =
      p.dashTime > 0 || p.dashFinish
        ? p.dashDir
        : p.anim === "walk" && p.moveDir
          ? p.moveDir
          : p.dir;
    ctx.scale(facing * p.scale, p.scale);
    ctx.imageSmoothingEnabled = false;
    if (p.layers) {
      for (const [i, dx, dy] of p.layers) {
        const [sx, sy, sw, sh] = p.f.sprites[i];
        ctx.drawImage(p.frameImage, sx, sy, sw, sh, dx, dy - p.f.foot, sw, sh);
      }
    } else
      ctx.drawImage(p.frameImage || p.im, x, y, w, h, ox, oy - p.f.foot, w, h);
    ctx.restore();
  }
  function drawHUD() {
    for (let i = 0; i < players.length; i++) {
      const p = players[i],
        x = i ? 436 : 82,
        y = 22,
        w = 282,
        h = 22;
      tex("hp-back", x, y, w, h);
      tex("hp-red", x + 5, y + 4, w - 10, h - 8);
      const filled = ((w - 10) * Math.max(0, p.hp)) / 1000;
      if (filled > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(i ? x + w - 5 - filled : x + 5, y + 4, filled, h - 8);
        ctx.clip();
        tex("hp-gold", x + 5, y + 4, w - 10, h - 8);
        ctx.restore();
      }
      tex("hp-frame", x, y, w, h);
      tex("energy-back", i ? x + 62 : x, y + 25, 220, 12);
      const energy = (220 * p.energy) / 100;
      ctx.save();
      ctx.beginPath();
      ctx.rect(i ? x + 282 - energy : x, y + 25, energy, 12);
      ctx.clip();
      tex(i ? "energy-pink" : "energy-blue", i ? x + 62 : x, y + 25, 220, 12);
      ctx.restore();
      tex("energy-frame", i ? x + 62 : x, y + 25, 220, 12);
      const fx = i ? 720 : 0;
      tex("face-frame", fx, 5, 80, 53);
      if (p.face?.complete && p.face.naturalWidth) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(fx + 6, 10, 68, 40);
        ctx.clip();
        const a = p.face,
          r = Math.min(68 / a.naturalWidth, 40 / a.naturalHeight);
        ctx.drawImage(
          a,
          fx + 40 - (a.naturalWidth * r) / 2,
          10 + (40 - a.naturalHeight * r) / 2,
          a.naturalWidth * r,
          a.naturalHeight * r,
        );
        ctx.restore();
      }
      ctx.font = "bold italic 13px Arial";
      ctx.textAlign = i ? "right" : "left";
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 3;
      const tx = i ? 718 : 82;
      ctx.strokeText(p.f.name.slice(0, 35), tx, 17);
      ctx.fillText(p.f.name.slice(0, 35), tx, 17);
      ctx.fillStyle = "#ffdf65";
      ctx.fillText("●".repeat(p.wins), tx, 65);
      if (p.hits > 1) {
        ctx.font = "italic 900 30px Arial";
        ctx.lineWidth = 5;
        ctx.strokeText(p.hits + " HITS", tx, 110);
        ctx.fillText(p.hits + " HITS", tx, 110);
      }
    }
    if (mode === "training") tex("infinite", 379, 22, 42, 26);
    else {
      const txt = String(Math.ceil(clock)).padStart(2, "0");
      for (let i = 0; i < txt.length; i++)
        tex("timer-" + txt[i], 373 + i * 27, 18, 26, 32);
    }
  }
  let camZoom = 1,
    camCenter = 400;
  function draw(dt = 1 / 60) {
    ctx.clearRect(0, 0, W, H);
    const distance = Math.abs(players[0].x - players[1].x),
      want = Math.min(1.28, Math.max(1, 400 / (distance + 130)));
    camZoom += (want - camZoom) * (1 - Math.exp(-4 * dt));
    const half = W / (2 * camZoom),
      target = Math.max(
        half,
        Math.min(W - half, (players[0].x + players[1].x) / 2),
      );
    camCenter += (target - camCenter) * (1 - Math.exp(-7 * dt));
    const cx = Math.max(half, Math.min(W - half, camCenter));
    ctx.save();
    ctx.translate(W / 2 - cx * camZoom, H - H * camZoom);
    ctx.scale(camZoom, camZoom);
    if (bg) ctx.drawImage(bg, 0, 0, W, H);
    for (let p of players) {
      ctx.fillStyle = "#0005";
      ctx.beginPath();
      ctx.ellipse(p.x, GROUND + 2, 21, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    players.forEach((p) => drawFighter(p));
    drawFx();
    if (foreground) ctx.drawImage(foreground, 0, 0, W, H);
    if (mode === "training" && $("boxes").checked) drawBoxes();
    ctx.restore();
    drawHUD();
    if (mode === "training") {
      const p = players[0],
        a = p.f.actions[p.anim],
        fps = p.f.sourceFPS;
      const markers = a?.hitFrames?.filter(([, b]) => b.length);
      const startup = markers?.length ? Math.round(markers[0][0] * fps) : "—";
      const end = a?.hitFrames?.at(-1);
      const recovery =
        markers?.length && !end[1].length
          ? Math.round((duration(p, p.anim) - end[0]) * fps)
          : "—";
      ctx.save();
      ctx.fillStyle = "#051225d9";
      ctx.fillRect(14, 76, 420, 56);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 16px monospace";
      ctx.textAlign = "left";
      ctx.fillText(
        "DANO " + p.damage + "   " + p.hits + " HITS   " + history.join(" "),
        24,
        98,
        396,
      );
      ctx.fillStyle = "#57e8ff";
      ctx.fillText(
        p.anim +
          "  Q" +
          (1 + Math.floor(p.t * fps)) +
          "  Início " +
          startup +
          "  Recup. " +
          recovery,
        24,
        120,
        396,
      );
      ctx.restore();
    }
    if (flash > 0 && !$("reduce").checked) {
      ctx.fillStyle = "rgba(255,235,170,.07)";
      ctx.fillRect(0, 68, W, H - 68);
    }
    if (entrance && !paused) {
      ctx.save();
      ctx.fillStyle = "#060c20d9";
      ctx.fillRect(189, 93, 422, 39);
      ctx.textAlign = "center";
      ctx.font = "bold italic 19px Arial";
      ctx.fillStyle = "#ffda52";
      ctx.fillText("ENTRADA   /   Use um comando para lutar", W / 2, 119);
      ctx.restore();
    }
    if (paused || over) {
      ctx.fillStyle = "#07101baa";
      ctx.fillRect(0, H / 2 - 60, W, 120);
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.font = "bold italic 34px Arial";
      if (over && over !== 3) {
        tex("winner", W / 2 - 100, H / 2 - 60, 200, 85);
        ctx.fillText(players[over - 1].f.name, W / 2, H / 2 + 48);
      } else ctx.fillText(paused ? "PAUSA" : "EMPATE", W / 2, H / 2 + 10);
    }
  }
  let entrance = false;
  let generation = 0,
    accumulator = 0;
  const SIM_DT = 1 / 60;
  function simulate(dt) {
    let [p, q] = players;
    if (entrance) {
      const skip = pressed.size || keys.size;
      if (
        !skip &&
        players.some((o) => o.anim === "intro" && o.t < duration(o, "intro"))
      ) {
        for (const o of players) {
          if (o.anim === "intro" && o.t >= duration(o, "intro"))
            change(o, "idle");
          o.t += dt;
          frameAudio(o);
        }
        return;
      }
      if (skip) stopAudio();
      entrance = false;
      for (const o of players) change(o, "idle");
    }
    if (!p.lock && !p.dashTime && !p.dashFinish) p.dir = p.x <= q.x ? 1 : -1;
    if (!q.lock && !q.dashTime && !q.dashFinish) q.dir = q.x <= p.x ? 1 : -1;
    control(p, human(0), dt);
    if (mode === "local") control(q, human(1), dt);
    else if (mode === "cpu" || $("dummy").value === "cpu")
      control(q, cpu(q, p, dt), dt);
    else control(q, { guard: $("dummy").value === "guard" }, dt);
    tick(p, q, dt);
    tick(q, p, dt);
    separate(p, q);
    if (mode !== "training") clock = Math.max(0, clock - dt);
    flash = Math.max(0, flash - dt);
    for (const v of vfx) v.age += dt;
    vfx = vfx.filter((v) => v.age < v.f.rects.length / 25);
    if (((p.hp <= 0 || q.hp <= 0) && !p.lock && !q.lock) || clock <= 0) {
      over = p.hp === q.hp ? 3 : p.hp > q.hp ? 1 : 2;
      if (over !== 3) {
        players[over - 1].wins++;
        change(players[over - 1], "win");
        change(players[2 - over], "lose");
      }
      $("status").textContent = "Fim do round";
      if (inCup) scoreRound();
    }
  }
  function loop(now, gen) {
    if (!playing || gen !== generation) return;
    const elapsed = Math.max(0, Math.min(0.1, (now - last) / 1000 || 0));
    last = now;
    if (!paused && !loading && !over) {
      const training = mode === "training";
      if (training && freeze) {
        accumulator = advance ? SIM_DT : 0;
        advance = false;
      } else accumulator += elapsed * (training ? Number($("rate").value) : 1);
      let steps = 0;
      while (accumulator >= SIM_DT && steps < 6 && !over) {
        // Keep one-shot inputs alive during hitstop. A manual step always
        // advances the simulation by one 60 Hz tick.
        if (impact && !freeze) {
          impact--;
          accumulator -= SIM_DT;
          steps++;
          continue;
        }
        impact = 0;
        simulate(SIM_DT);
        pressed.clear();
        doubleTap.clear();
        accumulator -= SIM_DT;
        steps++;
      }
    } else {
      accumulator = 0;
      pressed.clear();
      doubleTap.clear();
      if (over && !paused && !loading)
        players.forEach((p) => {
          p.t += elapsed;
          frameAudio(p);
        });
    }
    if (players.length === 2) {
      draw(elapsed);
      const p = players[0],
        energy = $("touchEnergy"),
        skillBtn = document.querySelector('[data-key="u"]'),
        superBtn = document.querySelector('[data-key="i"]');
      energy.textContent = Math.floor(p.energy) + " / 100";
      energy.style.setProperty("--energy", p.energy + "%");
      skillBtn.classList.toggle("low-energy", p.energy < 12);
      superBtn.classList.toggle("low-energy", p.energy < 45);
      if (p.noticeUntil && performance.now() > p.noticeUntil) {
        $("commandStatus").textContent = "";
        p.noticeUntil = 0;
      }
    }
    requestAnimationFrame((t) => loop(t, gen));
  }
  async function start() {
    if (loading) return;
    clearTouch();
    $("commandStatus").textContent = "";
    unlockAudio();
    stopAudio();
    loading = true;
    $("back").disabled = $("pause").disabled = true;
    $("menu").inert = true;
    $("loadStatus").textContent = "Carregando lutadores e arena…";
    $("start").disabled = true;
    $("reset").disabled = true;
    $("start").textContent = "CARREGANDO";
    try {
      assets.clear();
      assetLoads.clear();
      fxImages.clear();
      vfx = [];
      let fs = slots.map((i) => R.fighters[i]);
      let loaded = await Promise.all([
        ...fs.map((f) => load(f.atlas)),
        load(R.stages[+$("stage").value].image),
        ...fs.map((f) =>
          f.recoveredAtlas ? load(f.recoveredAtlas) : Promise.resolve(null),
        ),
        ...fs.map((f) => (f.motionAtlas ? load(f.motionAtlas) : null)),
        ...fs.map((f) => (f.bonusAtlas ? load(f.bonusAtlas) : null)),
      ]);
      $("loadStatus").textContent = "Preparando efeitos…";
      for (const name of ["XG_kan2", "XG_fykan", "XG_baoqi"]) {
        const f = R.effects?.[name];
        if (f)
          try {
            fxImages.set(name, await load(f.atlas));
          } catch {}
      }
      if (audioCtx) {
        const common = new Set(Object.values(sounds));
        for (const f of fs) {
          for (const k of ["attack", "skill", "super", "dash", "hurt"])
            for (const [, path] of f.actions[k]?.soundEvents || [])
              common.add(path);
        }
        for (const path of common) decodeAudio(path);
      }
      camZoom = 1;
      camCenter = 400;
      accumulator = 0;
      aiTimer = 0;
      aiIntent = {};
      bg = loaded[2];
      foreground = null;
      const stage = R.stages[+$("stage").value];
      if (stage.front)
        try {
          foreground = await load(stage.front);
        } catch {}
      players = [
        fighter(fs[0], 230, 1, loaded[0]),
        fighter(fs[1], 570, -1, loaded[1]),
      ];
      players.forEach((p, i) => {
        p.recoveredIm = loaded[3 + i];
        p.motionIm = loaded[5 + i];
        p.bonusIm = loaded[7 + i];
      });
      mode = $("mode").value;
      if (inCup) players.forEach((p, i) => (p.wins = cup.score[i]));
      $("reset").textContent = inCup ? "Reiniciar" : "Revanche";
      $("practice").hidden = mode !== "training";
      freeze = advance = false;
      $("freeze").checked = false;
      $("step").disabled = true;
      history.length = impact = accumulator = aiTimer = 0;
      aiIntent = {};
      entrance = mode === "cpu" && !playing;
      if (entrance) players.forEach((p) => change(p, "intro"));
      clock = 99;
      over = 0;
      paused = false;
      $("pause").textContent = "Pausa";
      flash = 0;
      keys.clear();
      pressed.clear();
      lastTap.clear();
      doubleTap.clear();
      $("menu").hidden = true;
      $("topbar").hidden = true;
      $("battle").hidden = false;
      fitDeck();
      window.scrollTo(0, 0);
      $("status").textContent =
        mode === "training" ? "Treino" : mode === "cpu" ? "CPU" : "2 jogadores";
      $("loadStatus").textContent = "";
      playMusic("battle");
      last = performance.now();
      if (!playing) {
        playing = true;
        const gen = ++generation;
        requestAnimationFrame((t) => loop(t, gen));
      }
    } catch (e) {
      $("loadStatus").textContent = e.message + " — tente novamente.";
      $("status").textContent = e.message + " — tente novamente.";
      console.error(e);
    } finally {
      loading = false;
      $("back").disabled = $("pause").disabled = false;
      $("menu").inert = false;
      $("reset").disabled = false;
      $("start").disabled = false;
      $("start").textContent = "LUTAR";
    }
  }
  // Local single elimination. Save the series after each completed round.
  let cup = read("cup", null),
    inCup = false;
  function registration() {
    const list = $("entries");
    list.replaceChildren();
    for (let i = 0; i < +$("count").value; i++) {
      const row = document.createElement("label"),
        name = document.createElement("input"),
        fighter = document.createElement("select");
      name.placeholder = "Jogador " + (i + 1);
      name.maxLength = 18;
      fighter.setAttribute("aria-label", "Lutador " + (i + 1));
      R.fighters.forEach((f) => fighter.add(new Option(f.name, f.id)));
      fighter.selectedIndex = i % R.fighters.length;
      row.append(name, fighter);
      list.append(row);
    }
  }
  function bracket() {
    $("setup").hidden = !!cup;
    $("bracket").hidden = !cup;
    if (!cup) {
      registration();
      return;
    }
    const list = $("matchList");
    list.replaceChildren();
    const line = (text, active = false) => {
      const item = document.createElement("li");
      item.textContent = text;
      if (active) item.className = "current";
      list.append(item);
    };
    for (const match of cup.results) line(match);
    const n = cup.round.length;
    $("phase").textContent =
      n === 1
        ? "Campeão • " + cup.round[0].name
        : n === 2
          ? "Final"
          : n === 4
            ? "Semifinais"
            : "Fase de " + n;
    for (let i = cup.next.length * 2; i < n - 1; i += 2) {
      const active = i === cup.next.length * 2;
      line(
        cup.round[i].name +
          "  " +
          (active ? cup.score.join(" × ") : "vs") +
          "  " +
          cup.round[i + 1].name,
        active,
      );
    }
    $("playMatch").hidden = n === 1;
    $("playMatch").textContent = "Jogar • melhor de " + cup.best;
    $("cup").scrollTop = 0;
    list.querySelector(".current")?.scrollIntoView({ block: "nearest" });
  }
  $("count").onchange = registration;
  $("tournament").onclick = () => {
    $("cup").showModal();
    bracket();
  };
  $("newCup").onclick = () => {
    if (
      cup.round.length > 1 &&
      !confirm("Encerrar este torneio e apagar o progresso?")
    )
      return;
    cup = null;
    save("cup", cup);
    bracket();
  };
  function makeCup(random) {
    const round = [...$("entries").children].map((row) => ({
      name: row.firstChild.value.trim() || row.firstChild.placeholder,
      id: row.lastChild.value,
    }));
    if (random)
      for (let i = round.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [round[i], round[j]] = [round[j], round[i]];
      }
    cup = {
      round,
      next: [],
      results: [],
      score: [0, 0],
      best: +$("best").value,
    };
    save("cup", cup);
    bracket();
  }
  $("ordered").onclick = () => makeCup(false);
  $("shuffle").onclick = () => makeCup(true);
  function matchup() {
    const i = cup.next.length * 2;
    return cup.round.slice(i, i + 2);
  }
  function scoreRound() {
    if (over !== 3 && ++cup.score[over - 1] > cup.best / 2) {
      const pair = matchup();
      cup.results.push(
        pair[0].name + " " + cup.score.join(" × ") + " " + pair[1].name,
      );
      cup.next.push(pair[over - 1]);
      cup.score = [0, 0];
      if (cup.next.length * 2 === cup.round.length) {
        cup.round = cup.next;
        cup.next = [];
      }
    }
    save("cup", cup);
    $("reset").textContent = "Chaves";
  }
  $("playMatch").onclick = async () => {
    $("cup").close();
    $("vs").click();
    slots = matchup().map((person) =>
      R.fighters.findIndex((f) => f.id === person.id),
    );
    select();
    inCup = true;
    await start();
    if (!playing) inCup = false;
  };
  $("freeze").onchange = () => {
    freeze = $("freeze").checked;
    $("step").disabled = !freeze;
    advance = false;
    accumulator = 0;
    clearTouch();
  };
  $("step").onclick = () => {
    advance = true;
  };
  $("start").onclick = start;
  $("reset").onclick = () => {
    if (inCup && over) $("back").click();
    else start();
  };
  $("back").onclick = () => {
    clearTouch();
    stopAudio();
    playing = false;
    paused = false;
    generation++;
    keys.clear();
    pressed.clear();
    lastTap.clear();
    doubleTap.clear();
    $("battle").hidden = true;
    $("topbar").hidden = false;
    $("menu").hidden = false;
    players = [];
    bg = null;
    foreground = null;
    assets.clear();
    assetLoads.clear();
    fxImages.clear();
    vfx = [];
    previewSlots();
    playMusic("menu");
    if (inCup) {
      inCup = false;
      $("home").click();
      $("tournament").click();
    }
  };
  $("pause").onclick = () => {
    if (over || loading) return;
    clearTouch();
    paused = !paused;
    if (paused) stopAudio();
    playMusic(currentMusic);
    last = performance.now();
    $("pause").textContent = paused ? "Continuar" : "Pausa";
  };
  $("sound").onclick = () => {
    muted = !muted;
    if (muted) stopAudio();
    $("sound").textContent = muted ? "Efeitos desligados" : "Efeitos ligados";
  };
  function toggleBgm(e) {
    bgmEnabled = e.currentTarget.getAttribute("aria-pressed") !== "true";
    if (bgmEnabled && !Number($("volume").value)) $("volume").value = 30;
    syncMusic();
    playMusic(currentMusic);
  }
  document
    .querySelectorAll("[data-bgm]")
    .forEach((b) => (b.onclick = toggleBgm));
  // Independent previews let the browser release atlases when the selection changes.
  async function preview(f, full) {
    const images = await Promise.all(
      [
        f.atlas,
        ...(full ? [f.recoveredAtlas, f.motionAtlas, f.bonusAtlas] : []),
      ].map(async (path) => {
        if (!path) return null;
        const im = new Image();
        im.src = window.assetUrl ? window.assetUrl(path) : path;
        await im.decode();
        return im;
      }),
    );
    const p = fighter(f, 0, 1, images[0]);
    [p.recoveredIm, p.motionIm, p.bonusIm] = images.slice(1);
    return p;
  }
  function fitPose(p, surface, key) {
    p.anim = key;
    p.t = 0;
    const rects = p.f.actions[key].frames.map(([i]) => p.f.rects[i]);
    const left = Math.min(...rects.map((r) => r[4])),
      right = Math.max(...rects.map((r) => r[4] + r[2]));
    const top = Math.min(...rects.map((r) => r[5])),
      bottom = Math.max(...rects.map((r) => r[5] + r[3]));
    p.scale = Math.min(
      5,
      (surface.width * 0.91) / (right - left),
      (surface.height * 0.84) / (bottom - top),
    );
    p.x = (surface.width - p.dir * p.scale * (left + right)) / 2;
    p.y = surface.height * 0.92 - (bottom - p.f.foot) * p.scale;
  }
  function paintPreview(p, surface) {
    const context = surface.getContext("2d");
    context.clearRect(0, 0, surface.width, surface.height);
    drawFighter(p, context);
  }
  const portraitLayout = matchMedia("(max-width:760px), (max-height:550px)");
  let slotVersion = 0;
  function previewSlots() {
    const version = ++slotVersion;
    if (portraitLayout.matches || $("menu").hidden) return;
    slots.forEach(async (index, n) => {
      const surface = $(n ? "p2Idle" : "p1Idle");
      surface.hidden = true;
      try {
        const p = await preview(R.fighters[index], false);
        if (version !== slotVersion || $("menu").hidden) return;
        p.dir = n ? -1 : 1;
        fitPose(p, surface, "idle");
        surface.hidden = false;
        let previous = -100;
        function animate(now) {
          if (version !== slotVersion || $("menu").hidden) return;
          if (now - previous >= 32 && !$("lab").open) {
            previous = now;
            p.t = (now / 1000) % duration(p, "idle");
            paintPreview(p, surface);
          }
          if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
            requestAnimationFrame(animate);
        }
        animate(performance.now());
      } catch {
        /* Keep the portrait visible if the preview is unavailable. */
      }
    });
  }
  portraitLayout.addEventListener("change", previewSlots);
  const movesPT = {
    idle: "Em guarda",
    walk: "Caminhada",
    jump: "Salto",
    guard: "Defesa",
    hurt: "Dano",
    attack: "Ataque · J",
    upAttack: "Ataque ↑ + J",
    downAttack: "Ataque ↓ + J",
    skill: "Especial · U",
    upSkill: "Especial ↑ + U",
    downSkill: "Especial ↓ + U",
    super: "Super · I",
    upSuper: "Super ↑ + I",
    downSuper: "Super ↓ + I",
    win: "Vitória",
    lose: "Derrota",
    jumpStart: "Impulso",
    jumpLoop: "No ar",
    fall: "Descida",
    land: "Aterrissagem",
    dash: "Dash · Shift",
    airAttack: "Ataque aéreo",
    airSkill: "Especial aéreo",
    guardHit: "Bloqueio",
    knockdown: "Queda",
    rise: "Recuperação",
    intro: "Entrada",
    airSuper: "Super aéreo",
    transform: "Transformação",
  };
  const lab = $("lab"),
    who = $("who"),
    move = $("move"),
    surface = $("demo"),
    scrub = $("scrub");
  R.fighters.forEach((f, i) => who.add(new Option(f.name, i)));
  let model = null,
    request = 0,
    frameId,
    autoplay = true,
    position = 0,
    total = 0;
  function renderDemo() {
    if (!model) return;
    const index = Math.floor(position);
    scrub.value = index;
    model.t = (index + 0.5) / model.f.sourceFPS;
    $("readout").textContent =
      index + 1 + " / " + total + " · " + model.f.sourceFPS + " FPS";
    paintPreview(model, surface);
  }
  function runDemo(play) {
    autoplay = play;
    $("runDemo").textContent = play ? "Pausar" : "Reproduzir";
    cancelAnimationFrame(frameId);
    if (!play || !model) return;
    let last = performance.now();
    function update(now) {
      position =
        (position +
          (Math.min(100, now - last) *
            model.f.sourceFPS *
            Number($("speed").value)) /
            1000) %
        total;
      last = now;
      renderDemo();
      frameId = requestAnimationFrame(update);
    }
    frameId = requestAnimationFrame(update);
  }
  move.onchange = () => {
    if (!model) return;
    fitPose(model, surface, move.value);
    total = Math.max(
      1,
      Math.round(duration(model, move.value) * model.f.sourceFPS),
    );
    scrub.max = total - 1;
    position = 0;
    renderDemo();
    runDemo(true);
  };
  who.onchange = async () => {
    const ticket = ++request,
      f = R.fighters[+who.value];
    runDemo(false);
    model = null;
    surface.getContext("2d").clearRect(0, 0, surface.width, surface.height);
    $("readout").textContent = "Carregando…";
    const current = move.value;
    move.replaceChildren();
    for (const key of Object.keys(f.actions)) {
      if (f.id === "byakuya" && key === "super") continue;
      move.add(
        new Option(movesPT[key] || key.replace("attack", "Ataque "), key),
      );
    }
    move.value =
      current && [...move.options].some((o) => o.value === current)
        ? current
        : "attack";
    try {
      const p = await preview(f, true);
      if (ticket !== request) return;
      model = p;
      move.onchange();
    } catch {
      if (ticket === request)
        $("readout").textContent = "Erro ao carregar. Selecione novamente.";
    }
  };
  $("openLab").onclick = () => {
    who.value = slots[0];
    lab.showModal();
    who.onchange();
  };
  $("closeLab").onclick = () => lab.close();
  lab.onclose = () => {
    request++;
    runDemo(false);
    model = null;
  };
  $("nextMove").onclick = () => {
    move.selectedIndex = (move.selectedIndex + 1) % move.length;
    move.onchange();
  };
  $("runDemo").onclick = () => runDemo(!autoplay);
  function seek(index) {
    if (!model) return;
    runDemo(false);
    position = (index + total) % total;
    renderDemo();
  }
  scrub.oninput = () => seek(+scrub.value);
  $("prevFrame").onclick = () => seek(Math.floor(position) - 1);
  $("nextFrame").onclick = () => seek(Math.floor(position) + 1);

  window.__game = {
    get players() {
      return players;
    },
    get mode() {
      return mode;
    },
    get over() {
      return over;
    },
    start,
    attack,
  };
})();
