// Match progression is separate from the fixed-step combat simulation.
function createModes({ R, read, save, slots, stage, start, back }) {
  const $ = (id) => document.getElementById(id),
    all = R.fighters;
  const choices = all.map((f, i) => [i, f.name]);
  let run = null,
    tape = [],
    head = 0;
  const goals = [
    "Combo de 3 acertos",
    "Bloqueie 3 golpes",
    "Faça 3 dashes e 2 saltos",
    "Complete a sequência básica",
  ];
  function options() {
    const mode = $("mode").value,
      box = $("extras");
    box.replaceChildren();
    function field(id, text, values, initial) {
      const label = document.createElement("label"),
        el = document.createElement("select");
      el.id = id;
      label.textContent = text;
      label.append(el);
      box.append(label);
      values.forEach(([v, n]) => el.add(new Option(n, v)));
      el.value = initial;
      return el;
    }
    const series = ["cpu", "local", "watch", "team"].includes(mode);
    $("roundField").hidden = !series;
    $("timeField").hidden = mode === "training" || mode === "challenge";
    if (mode === "team") {
      const size = field(
        "teamSize",
        "Equipe",
        [
          [2, "2 × 2"],
          [3, "3 × 3"],
        ],
        2,
      );
      field(
        "share",
        "Energia",
        [
          [0, "Individual"],
          [1, "Compartilhada"],
        ],
        0,
      );
      for (let s = 0; s < 2; s++)
        for (let n = 1; n < 3; n++)
          field(
            "reserve" + s + n,
            (s ? "CPU" : "P1") + " · " + (n + 1),
            choices,
            2 + s * 2 + n - 1,
          );
      size.onchange = () => {
        for (let s = 0; s < 2; s++)
          $("reserve" + s + 2).parentNode.hidden = size.value === "2";
      };
      size.onchange();
    }
    if (mode === "survival") {
      field(
        "heal",
        "Cura por vitória",
        [
          [0, "0%"],
          [100, "10%"],
          [200, "20%"],
          [300, "30%"],
        ],
        100,
      );
      box.append("Recorde · " + record());
    }
    if (mode === "arcade") {
      box.append("5 lutas  /  Escolha o chefe à direita");
      const old = read("route15", null);
      if (
        old &&
        old.mode === "arcade" &&
        old.hp === 1000 &&
        Array.isArray(old.wins) &&
        old.wins.length === 2 &&
        old.wins.every((w) => w === 0) &&
        old.path?.length === 5 &&
        Array.isArray(old.path) &&
        old.path.every((i) => Number.isInteger(i) && all[i]) &&
        Number.isInteger(old.at) &&
        old.at >= 0 &&
        old.at < 5 &&
        Number.isFinite(old.score) &&
        all[old.player] &&
        (!old.form || all[old.player].alternate === old.form)
      ) {
        const b = document.createElement("button");
        b.textContent = "Continuar · luta " + (old.at + 1);
        b.onclick = () => {
          if (old.player !== slots()[0] || $("form0").value !== old.form) {
            $("p1slot").click();
            $("filter").value = "";
            $("series").value = "";
            if ($("favs").ariaPressed === "true") $("favs").click();
            $("filter").oninput();
            document.querySelectorAll(".fighter")[old.player].click();
            $("form0").value = old.form;
            $("form0").onchange();
          }
          run = old;
          start(true);
        };
        box.append(b);
      }
    }
    if (mode === "challenge")
      field(
        "goal",
        "Objetivo",
        goals.map((s, i) => [i, s]),
        0,
      );
    box.hidden = !box.childNodes.length;
  }
  const record = () => Math.max(0, Number(read("record15", 0)) || 0);
  function random(exclude) {
    const pool = choices.map(([i]) => i).filter((i) => !exclude.includes(i));
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function begin(mode, continuing) {
    $("outcome").hidden = true;
    if (!continuing || !run) {
      const [player, boss] = slots();
      run = {
        mode,
        player,
        form: $("form0").value,
        at: 0,
        path: [],
        wins: [0, 0],
        score: 0,
        hp: 1000,
      };
      if (mode === "arcade") {
        while (run.path.length < 4)
          run.path.push(random([player, boss, ...run.path]));
        run.path.push(boss);
        run.bossForm = $("form1").value;
      }
    }
    run.blocks = run.dashes = run.jumps = 0;
    run.goal = Number($("goal")?.value);
    if (mode === "training") {
      tape = [];
      head = 0;
      $("dummy").value = "idle";
    }
    const fs = slots().map((i, s) => R.forms[$("form" + s).value] || all[i]);
    if (mode === "arcade")
      fs[1] = (run.at === 4 && R.forms[run.bossForm]) || all[run.path[run.at]];
    if (mode === "survival" && run.at) fs[1] = all[run.opponent];
    return fs.map((f, s) => [
      f,
      ...(mode === "team"
        ? Array.from(
            { length: +$("teamSize").value - 1 },
            (_, n) => all[+$("reserve" + s + (n + 1)).value],
          )
        : []),
    ]);
  }
  function progress() {
    const m = run.mode;
    if (m === "arcade")
      return "Arcade · " + (run.at + 1) + "/5 · " + run.score + " pts";
    if (m === "survival") return "Sobrevivência · " + run.at;
    if (m === "challenge")
      return (
        goals[run.goal] +
        [
          "",
          " · " + run.blocks + "/3",
          " · " + run.dashes + " / " + run.jumps,
          "",
        ][run.goal]
      );
    return $("mode").selectedOptions[0].text;
  }
  function finish(over, players, clock) {
    const m = run.mode;
    const series = ["local", "cpu", "watch", "team"].includes(m);
    let next = false,
      summary = over === 3 ? "Empate" : players[over - 1].f.name + " venceu";
    if (series) {
      if (over !== 3) run.wins[over - 1]++;
      next = Math.max(...run.wins) <= +$("rounds").value / 2;
      summary = (next ? "Round" : "Final") + "  " + run.wins.join(" × ");
    }
    if (m === "arcade" || m === "survival") {
      if (over === 1) {
        run.at++;
        run.score += Math.ceil(
          players[0].hp + 1000 + 10 * (isFinite(clock) ? clock : 0),
        );
        run.hp =
          m === "survival"
            ? Math.min(1000, players[0].hp + +$("heal").value)
            : 1000;
        run.opponent = random([run.player, run.opponent ?? slots()[1]]);
        next = m === "survival" || run.at < 5;
      } else if (over === 3) next = true;
      summary =
        m === "arcade"
          ? (run.at === 5 ? "Arcade completo" : run.at + "/5 vitórias") +
            " · " +
            run.score +
            " pts"
          : run.at + " vitórias · Recorde " + Math.max(record(), run.at);
      if (m === "arcade") save("route15", next ? run : null);
      else save("record15", Math.max(record(), run.at));
    }
    if (m === "challenge") {
      summary = over === 1 ? "Desafio concluído" : "Tente de novo";
      if (over === 1) save("goal15:" + players[0].f.id + ":" + run.goal, true);
    }
    const stats = read("stats15", {});
    save("stats15", {
      matches: (Number(stats.matches) || 0) + 1,
      left: (Number(stats.left) || 0) + Number(over === 1),
      right: (Number(stats.right) || 0) + Number(over === 2),
    });
    $("summary").textContent = summary;
    $("outcome").hidden = false;
    $("forward").textContent = next
      ? series
        ? "Próximo round"
        : "Próxima luta"
      : "Revanche";
    $("forward").onclick = () => {
      if (next && !series && over !== 3) stage();
      start(next);
    };
  }
  function training(c, q, p, decide) {
    switch ($("dummy").value) {
      case "cpu":
        return decide();
      case "guard":
        return { guard: true };
      case "auto":
        return { guard: !!p.attackKey || !!p.shots.length };
      case "record":
        if (tape.length < 600) tape.push({ ...c });
        else $("dummy").value = "loop";
        break;
      case "loop":
        if (tape.length) {
          const cmd = tape[head++ % tape.length];
          return { ...cmd, move: -cmd.move, dash: -cmd.dash };
        }
    }
    return {};
  }
  $("dummy").onchange = () => {
    head = 0;
    if ($("dummy").value === "record") tape = [];
  };
  $("changePick").onclick = back;
  $("leave").onclick = () => {
    back();
    $("home").click();
  };
  return {
    options,
    begin,
    finish,
    progress,
    training,
    get run() {
      return run;
    },
    goal(p) {
      return [
        p.hits >= 3,
        run.blocks >= 3,
        run.dashes >= 3 && run.jumps >= 2,
        p.hit && p.combo > 0 && !p.link,
      ][run.goal];
    },
    level() {
      return Math.min(
        4,
        +$("level").value +
          (["arcade", "survival"].includes(run.mode)
            ? Math.floor(run.at / 2)
            : 0),
      );
    },
  };
}
