const Picker = (() => {
  const $ = (id) => document.getElementById(id),
    roster = window.ROSTER;
  const labels = {
    watch: ["CPU 1", "CPU 2"],
    local: ["P1", "P2"],
    training: ["P1", "ALVO"],
    arcade: ["P1", "CHEFE"],
    team: ["P1", "CPU"],
  };
  const sides = () => labels[$("mode").value] || ["P1", "CPU"];
  let favs = [],
    grid = matchMedia("(max-width:700px), (max-height:520px)").matches;
  try {
    const data = JSON.parse(localStorage.getItem("jm:picker15"));
    if (Array.isArray(data?.favs))
      favs = data.favs.filter((id) => roster.fighters.some((f) => f.id === id));
    if (typeof data?.grid === "boolean") grid = data.grid;
  } catch {}
  const save = () => {
    try {
      localStorage.setItem("jm:picker15", JSON.stringify({ favs, grid }));
    } catch {}
  };
  const only = () => $("favs").ariaPressed === "true";
  let cursor = 0,
    items = [],
    spin = 0,
    focusIndex = 0;
  const modes = [...document.querySelectorAll("#modes button,.subnav button")];
  function highlight(i) {
    focusIndex = (i + modes.length) % modes.length;
    modes.forEach((e, n) => e.classList.toggle("hot", n === focusIndex));
  }
  modes.forEach((el, i) => {
    el.addEventListener("pointerenter", () => highlight(i));
    el.addEventListener("focus", () => highlight(i));
  });
  function draw(buttons, slots, slot) {
    items = buttons.filter((b) => !b.hidden);
    if (!items.includes(buttons[cursor])) cursor = buttons.indexOf(items[0]);
    const count = items.length,
      active = sides()[slot];
    $("ring").classList.toggle("grid", grid);
    $("grid").textContent = grid ? "Roda" : "Grade";
    $("hint").textContent = active + "  /  " + count + " lutadores";
    $("empty").hidden = !!count;
    $("empty").textContent = only()
      ? "Marque favoritos com ☆"
      : "Nenhum lutador encontrado";
    for (const id of ["random", "prev", "next"]) $(id).disabled = !count;
    for (let i = 0; i < 2; i++) {
      $("side" + (i + 1)).textContent = sides()[i];
      const f = roster.fighters[slots[i]];
      const fav = favs.includes(f.id);
      $("fav" + i).textContent = fav ? "★" : "☆";
      $("fav" + i).ariaPressed = String(fav);
      $("style" + (i + 1)).textContent =
        Tactics.styles[
          Tactics.profile(roster.forms[$("form" + i).value] || f).style
        ];
    }
    const outer = count > 24 ? Math.ceil(count * 0.6) : count;
    items.forEach((el, n) => {
      const inner = n >= outer,
        size = inner ? count - outer : outer;
      const angle = 2 * Math.PI * ((inner ? n - outer : n) / size + spin / 24);
      const radius = inner ? 30 : 44;
      el.style.setProperty("--x", 50 + radius * Math.sin(angle) + "%");
      el.style.setProperty("--y", 50 - radius * Math.cos(angle) + "%");
      el.style.setProperty(
        "--diam",
        Math.min(15, (inner ? 166 : 249) / size) + "%",
      );
      el.classList.toggle("cursor", el === buttons[cursor]);
      el.classList.toggle(
        "star",
        favs.includes(roster.fighters[buttons.indexOf(el)].id),
      );
      el.dataset.mark = slots
        .map((s, i) =>
          buttons[s] === el ? sides()[i].replace("CPU ", "C") : "",
        )
        .filter(Boolean)
        .join("/");
    });
  }
  function init(buttons, getSlots, getSlot, refresh, extras, open) {
    function move(step) {
      if (!items.length) return;
      const i = items.indexOf(buttons[cursor]);
      cursor = buttons.indexOf(
        items[(i + (step % items.length) + items.length) % items.length],
      );
      spin -= Math.sign(step);
      draw(buttons, getSlots(), getSlot());
      $("hint").textContent =
        sides()[getSlot()] + " / " + roster.fighters[cursor].name;
    }
    $("grid").onclick = () => {
      grid = !grid;
      save();
      refresh();
    };
    $("prev").onclick = () => move(-1);
    $("next").onclick = () => move(1);
    $("favs").onclick = () => {
      $("favs").ariaPressed = String(!only());
      refresh();
    };
    for (let i = 0; i < 2; i++)
      $("fav" + i).onclick = () => {
        const id = roster.fighters[getSlots()[i]].id;
        if (favs.includes(id)) favs = favs.filter((s) => s !== id);
        else favs.push(id);
        save();
        refresh();
      };
    buttons.forEach((el, i) =>
      el.addEventListener(
        "click",
        () => {
          cursor = i;
          spin--;
        },
        true,
      ),
    );
    const ring = $("ring");
    let origin = null,
      swipe = false;
    ring.addEventListener("pointerdown", (e) => {
      origin = e.clientX;
      swipe = false;
    });
    ring.addEventListener("pointermove", (e) => {
      if (
        origin == null ||
        !e.buttons ||
        grid ||
        Math.abs(e.clientX - origin) < 32
      )
        return;
      swipe = true;
      move(Math.sign(origin - e.clientX));
      origin = e.clientX;
    });
    ring.addEventListener(
      "click",
      (e) => {
        if (swipe && e.detail) {
          e.stopPropagation();
          swipe = false;
        }
      },
      true,
    );
    ring.addEventListener(
      "wheel",
      (e) => {
        if (!grid) {
          e.preventDefault();
          move(Math.sign(e.deltaY));
        }
      },
      { passive: false },
    );
    $("gallery").onclick = () => $("openLab").click();
    $("config").onclick = $("rules").onclick = () => {
      $("moveKeys").hidden = true;
      $("settings").showModal();
    };
    $("openAudio").onclick = () => $("mix").click();
    for (const [id, value] of Object.entries({
      enter: "cpu",
      vs: "local",
      train: "training",
      watch: "watch",
      arcade: "arcade",
      survival: "survival",
      team: "team",
      challenge: "challenge",
    })) {
      $(id).onclick = () => {
        $("mode").value = value;
        open();
        extras();
        refresh();
        document.activeElement.blur();
      };
    }
    $("mode").onchange = () => {
      extras();
      refresh();
    };
    function nav(key) {
      if (
        document.querySelector("dialog[open]") ||
        !$("battle").hidden ||
        !$("matchIntro").hidden
      )
        return false;
      const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 8, ArrowUp: -8 }[
        key
      ];
      if (!$("titleScreen").hidden) {
        if (d) highlight(focusIndex + Math.sign(d));
        else if (key === "Enter") modes[focusIndex].click();
        else return false;
      } else if (d) move(d);
      else if (key === "Enter" || key === " ") buttons[cursor]?.click();
      else if (key === "Escape") $("home").click();
      else if (key === "F2") $("start").click();
      else if (key === "TabSide") $(getSlot() ? "p1slot" : "p2slot").click();
      else return false;
      return true;
    }
    window.addEventListener("keydown", (e) => {
      if (
        e.target.matches("input,select,textarea") ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey
      )
        return;
      if (
        e.target.matches("button:focus-visible") &&
        ["Enter", " "].includes(e.key)
      )
        return;
      if (nav(e.key)) {
        e.preventDefault();
        document.activeElement.blur();
      }
    });
    return nav;
  }
  return { draw, init, sides, allowed: (id) => !only() || favs.includes(id) };
})();
