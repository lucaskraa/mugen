function connectInputs({ down, up, nav, playing, otherHeld, pause, reset }) {
  const $ = (id) => document.getElementById(id);
  const actions = [
    "Esquerda",
    "Direita",
    "Cima",
    "Baixo",
    "Ataque",
    "Especial",
    "Super",
    "Pulo",
    "Defesa",
    "Dash",
    "Forma",
    "Trocar",
    "Apoio",
    "Carregar",
  ];
  const base = [
    ["a", "d", "w", "s", "j", "u", "i", "k", "l", "shift", "t", "e", "o", "r"],
    [
      "arrowleft",
      "arrowright",
      "arrowup",
      "arrowdown",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "0",
    ],
  ];
  const buttons = [14, 15, 12, 13, 2, 3, 1, 0, 4, 5, 6, 7, 8, 11];
  const defaults = () => ({
    keys: base.map((a) => a.slice()),
    pads: base.map(() => buttons.slice()),
  });
  let config = defaults(),
    capture = null;
  const saved = () => {
    try {
      localStorage.setItem("jm:keys15", JSON.stringify(config));
    } catch {}
  };
  try {
    const data = JSON.parse(localStorage.getItem("jm:keys15"));
    if (
      data?.keys?.length === 2 &&
      data.pads?.length === 2 &&
      data.keys.every(
        (a) =>
          Array.isArray(a) &&
          a.length === actions.length &&
          a.every((s) => typeof s === "string" && s.length),
      ) &&
      new Set(data.keys.flat()).size === 2 * actions.length &&
      data.pads.every(
        (a) =>
          Array.isArray(a) &&
          a.length === actions.length &&
          new Set(a).size === actions.length &&
          a.every(Number.isInteger),
      )
    )
      config = data;
  } catch {}
  const label = (s) =>
    ({
      arrowleft: "←",
      arrowright: "→",
      arrowup: "↑",
      arrowdown: "↓",
      " ": "Espaço",
    })[s] || s.toUpperCase();
  function draw() {
    for (const editable of [true, false]) {
      const table = $(editable ? "keyList" : "guideKeys");
      table.innerHTML = "<tr><th>Comando</th><th>P1</th><th>P2</th></tr>";
      actions.forEach((name, i) => {
        const tr = table.insertRow();
        tr.insertCell().textContent = name;
        base.forEach((_, side) => {
          const td = tr.insertCell(),
            el = editable ? document.createElement("button") : td;
          el.textContent =
            label(config.keys[side][i]) + " · B" + config.pads[side][i];
          if (editable) {
            td.append(el);
            el.onclick = () => {
              draw();
              capture = { i, side };
              table.rows[i + 1].cells[side + 1].firstChild.textContent = "…";
              $("bindingHint").textContent =
                "Pressione a tecla ou o botão. Esc cancela.";
            };
          }
        });
      });
    }
  }
  function assign(group, value) {
    const { i, side } = capture;
    config[group].forEach((a, s) => {
      const old = a.indexOf(value);
      if (old >= 0 && (s === side || group === "keys"))
        a[old] = config[group][side][i];
    });
    config[group][side][i] = value;
    capture = null;
    saved();
    draw();
    $("bindingHint").textContent =
      "Comando salvo. Conflitos trocam as atribuições.";
  }
  $("bind").onclick = () => $("bindings").showModal();
  $("bindings").onclose = () => (capture = null);
  $("clearBinds").onclick = () => {
    config = defaults();
    capture = null;
    saved();
    draw();
  };
  window.addEventListener(
    "keydown",
    (e) => {
      if (!capture) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.key === "Escape") {
        capture = null;
        draw();
        return;
      }
      if (!e.repeat && !["Meta", "Control", "Alt", "Tab"].includes(e.key))
        assign("keys", e.key.toLowerCase());
    },
    true,
  );
  draw();
  const held = new Map(),
    last = new Map();
  function clear() {
    held.clear();
  }
  function release(id) {
    const k = held.get(id);
    held.delete(id);
    if (k && !otherHeld(k) && ![...held.values()].includes(k)) up(k);
  }
  const menuKeys = {
    0: "Enter",
    1: "Escape",
    4: "TabSide",
    5: "TabSide",
    9: "F2",
    12: "ArrowUp",
    13: "ArrowDown",
    14: "ArrowLeft",
    15: "ArrowRight",
  };
  function poll() {
    requestAnimationFrame(poll);
    if (document.hidden || !navigator.getGamepads) return;
    const pads = Array.from(navigator.getGamepads())
      .filter(Boolean)
      .slice(0, 2);
    const current = new Set();
    pads.forEach((pad, side) => {
      const dead = +$("dead").value / 100;
      const pressed = pad.buttons.map((b) => b.pressed);
      [
        pad.axes[1] < -dead,
        pad.axes[1] > dead,
        pad.axes[0] < -dead,
        pad.axes[0] > dead,
      ].forEach((v, i) => (pressed[12 + i] ||= v));
      pressed.forEach((on, i) => {
        if (!on) return;
        const id = pad.index + "/" + i;
        current.add(id);
        if (last.has(id)) return;
        last.set(id, true);
        if (capture) {
          if (i !== 9) assign("pads", i);
          else $("bindingHint").textContent = "Start é reservado para pausa.";
          return;
        }
        if (document.querySelector("dialog[open]")) {
          if (i === 1)
            document
              .querySelectorAll("dialog[open]")
              [document.querySelectorAll("dialog[open]").length - 1].close();
          return;
        }
        if (!playing()) {
          nav(menuKeys[i]);
          return;
        }
        if (i === 9) {
          pause();
          return;
        }
        if (i === 0 && !$("outcome").hidden) {
          $("forward").click();
          return;
        }
        if (i === 1 && !$("outcome").hidden) {
          $("back").click();
          return;
        }
        const key = base[side][config.pads[side].indexOf(i)];
        if (key) {
          held.set(id, key);
          down(key);
        }
      });
    });
    for (const id of last.keys())
      if (!current.has(id)) {
        last.delete(id);
        release(id);
      }
  }
  window.addEventListener("gamepaddisconnected", () => {
    reset();
    last.clear();
  });
  requestAnimationFrame(poll);
  return {
    clear,
    held: (k) => [...held.values()].includes(k),
    resolve(key) {
      for (let i = 0; i < 2; i++) {
        const n = config.keys[i].indexOf(key);
        if (n >= 0) return base[i][n];
      }
      return key === " " ? "k" : null;
    },
  };
}
