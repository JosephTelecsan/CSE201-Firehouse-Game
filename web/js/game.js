(() => {
  const REQUIRED = ["turnout suit", "crowbar", "ladder", "keys"];
  const DIFFICULTIES = {
    easy: { label: "Easy", shift: 180, scene: 50, victims: 2 },
    normal: { label: "Normal", shift: 150, scene: 40, victims: 3 },
    hard: { label: "Hard", shift: 120, scene: 35, victims: 4 },
  };
  const SCORE_KEY = "firehouseHighScores";

  const el = {
    brand: document.getElementById("brand"),
    status: document.getElementById("status-bar"),
    passage: document.getElementById("passage"),
    map: document.getElementById("map"),
    mapTitle: document.getElementById("map-title"),
    actions: document.getElementById("actions"),
    log: document.getElementById("event-log"),
  };

  const state = {
    screen: "menu",
    difficulty: null,
    shiftLeft: 0,
    sceneLeft: 0,
    inventory: [],
    map: null,
    current: null,
    phase: null, // gear | mission | end
    callIndex: 0,
    message: "",
    showingHelp: false,
    visited: new Set(),
  };

  function loadScores() {
    try {
      return JSON.parse(localStorage.getItem(SCORE_KEY)) || { easy: -1, normal: -1, hard: -1 };
    } catch {
      return { easy: -1, normal: -1, hard: -1 };
    }
  }

  function saveScore(key, score) {
    const scores = loadScores();
    if (score > scores[key]) {
      scores[key] = score;
      localStorage.setItem(SCORE_KEY, JSON.stringify(scores));
      return true;
    }
    return false;
  }

  function spend() {
    state.shiftLeft = Math.max(0, state.shiftLeft - 1);
    if (state.phase === "mission") {
      state.sceneLeft = Math.max(0, state.sceneLeft - 1);
    }
  }

  function expired() {
    return state.shiftLeft <= 0 || (state.phase === "mission" && state.sceneLeft <= 0);
  }

  function currentRoom() {
    return state.map.rooms[state.current];
  }

  function remainingPeople() {
    return Object.values(state.map.rooms).reduce((n, r) => n + r.people, 0);
  }

  function burningCount() {
    return Object.values(state.map.rooms).filter((r) => r.onFire).length;
  }

  function hasAllGear() {
    return REQUIRED.every((g) => state.inventory.includes(g));
  }

  function log(line) {
    state.message = line;
  }

  function btn(label, onClick, kind = "choice") {
    const a = document.createElement("button");
    a.type = "button";
    a.className = `link-btn link-${kind}`;
    a.textContent = label;
    a.addEventListener("click", onClick);
    return a;
  }

  function setActions(buttons) {
    el.actions.replaceChildren(...buttons);
  }

  function renderStatus() {
    if (state.screen === "menu" || state.screen === "difficulty" || state.screen === "scores") {
      el.status.textContent = "Shift desk";
      return;
    }
    const bits = [];
    if (state.difficulty) bits.push(state.difficulty.label);
    bits.push(`Shift ${state.shiftLeft} min`);
    if (state.phase === "mission") bits.push(`Scene ${state.sceneLeft} min`);
    if (state.phase === "gear") bits.push(`Gear ${state.inventory.length}/4`);
    if (state.phase === "mission") bits.push(`Victims ${remainingPeople()}`);
    if (state.phase === "end") bits.push(`Fires ${burningCount()}`);
    el.status.textContent = bits.join(" · ");
  }

  function layoutPositions(map) {
    const deltas = {
      north: { x: 0, y: -1 },
      south: { x: 0, y: 1 },
      east: { x: 1, y: 0 },
      west: { x: -1, y: 0 },
    };
    const pos = {};
    const taken = new Set();
    const key = (x, y) => `${x},${y}`;
    pos[map.start] = { x: 0, y: 0 };
    taken.add(key(0, 0));
    const q = [map.start];
    while (q.length) {
      const id = q.shift();
      const room = map.rooms[id];
      for (const [dir, next] of Object.entries(room.exits)) {
        if (pos[next]) continue;
        let { x, y } = pos[id];
        x += deltas[dir].x;
        y += deltas[dir].y;
        let guard = 0;
        while (taken.has(key(x, y)) && guard < 20) {
          x += deltas[dir].x;
          y += deltas[dir].y;
          guard += 1;
        }
        pos[next] = { x, y };
        taken.add(key(x, y));
        q.push(next);
      }
    }
    return pos;
  }

  function renderMap() {
    if (!state.map) {
      el.mapTitle.textContent = "Map";
      el.map.innerHTML = '<p class="map-empty">No active scene</p>';
      return;
    }
    el.mapTitle.textContent = state.map.name;
    const pos = layoutPositions(state.map);
    const coords = Object.values(pos);
    const minX = Math.min(...coords.map((p) => p.x));
    const maxX = Math.max(...coords.map((p) => p.x));
    const minY = Math.min(...coords.map((p) => p.y));
    const maxY = Math.max(...coords.map((p) => p.y));
    const grid = document.createElement("div");
    grid.className = "map-grid";
    grid.style.gridTemplateColumns = `repeat(${maxX - minX + 1}, minmax(4.2rem, 1fr))`;

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cell = document.createElement("div");
        const id = Object.keys(pos).find((k) => pos[k].x === x && pos[k].y === y);
        if (!id) {
          cell.className = "map-cell empty";
          grid.appendChild(cell);
          continue;
        }
        const room = state.map.rooms[id];
        cell.className = "map-cell";
        if (id === state.current) cell.classList.add("here");
        else if (state.visited.has(id)) cell.classList.add("seen");
        if (room.onFire) cell.classList.add("fire");
        if (room.people > 0) cell.classList.add("victim");
        if (room.gear.length) cell.classList.add("loot");
        if (id === state.map.entrance) cell.classList.add("entrance");
        cell.title = room.name;
        cell.innerHTML = `<span>${room.name.split(" ")[0]}</span>`;
        grid.appendChild(cell);
      }
    }
    el.map.replaceChildren(grid);
  }

  function failShift(reason) {
    state.screen = "result";
    state.phase = null;
    state.map = null;
    el.passage.innerHTML = `
      <h2>Shift Failed</h2>
      <p>${reason}</p>
    `;
    setActions([btn("Return to menu", showMenu, "meta")]);
    renderStatus();
    renderMap();
  }

  function finishShift() {
    const used = state.difficulty.shift - state.shiftLeft;
    const score = Math.floor((100 * state.shiftLeft) / state.difficulty.shift);
    const key = Object.keys(DIFFICULTIES).find((k) => DIFFICULTIES[k] === state.difficulty);
    const isNew = saveScore(key, score);
    state.screen = "result";
    state.phase = null;
    state.map = null;
    el.passage.innerHTML = `
      <h2>Shift Finished</h2>
      <p>Difficulty: <strong>${state.difficulty.label}</strong></p>
      <p>Minutes used: ${used} / ${state.difficulty.shift}</p>
      <p class="score">Final score: ${score}%</p>
      ${isNew ? "<p class='banner'>New high score!</p>" : ""}
    `;
    setActions([btn("Return to menu", showMenu, "meta")]);
    renderStatus();
    renderMap();
  }

  function startMission() {
    state.phase = "mission";
    state.callIndex += 1;
    state.map = window.FirehouseMaps.randomCall(state.difficulty.victims);
    state.current = state.map.start;
    state.sceneLeft = state.difficulty.scene;
    state.visited = new Set([state.current]);
    state.showingHelp = false;
    log(`Dispatch call ${state.callIndex}/3: ${state.map.name}`);
    renderPlay();
  }

  function startEndStation() {
    state.phase = "end";
    state.map = window.FirehouseMaps.endStation();
    state.current = state.map.start;
    state.visited = new Set([state.current]);
    state.showingHelp = false;
    log("Radio: the firehouse is on fire! Douse every room, then leave from the bay.");
    renderPlay();
  }

  function afterAction() {
    if (expired()) {
      failShift(
        state.sceneLeft <= 0 && state.phase === "mission"
          ? "The fire overwhelmed the structure before you could finish."
          : "Shift failed. Time ran out."
      );
      return;
    }
    renderPlay();
  }

  function go(dir) {
    const next = currentRoom().exits[dir];
    if (!next) return;
    spend();
    state.current = next;
    state.visited.add(next);
    log(`You move ${dir}.`);
    afterAction();
  }

  function takeGear(item) {
    const room = currentRoom();
    const idx = room.gear.indexOf(item);
    if (idx < 0) return;
    spend();
    room.gear.splice(idx, 1);
    state.inventory.push(item);
    log(`Taken: ${item}.`);
    if (hasAllGear()) log("Gear complete. Embark when you are ready.");
    afterAction();
  }

  function rescue() {
    const room = currentRoom();
    if (room.people <= 0) return;
    spend();
    room.people -= 1;
    const rescued = state.difficulty.victims - remainingPeople();
    log(`You guided a person to safety! (${rescued}/${state.difficulty.victims})`);
    if (remainingPeople() === 0) log("All people accounted for! Return to the entrance and leave.");
    afterAction();
  }

  function douse() {
    const room = currentRoom();
    if (!room.onFire) {
      spend();
      log(`${room.name} is already doused.`);
      afterAction();
      return;
    }
    spend();
    room.onFire = false;
    const left = burningCount();
    log(left === 0
      ? "Every room is doused! Head back to the entrance and leave."
      : `You doused ${room.name}. ${left} room(s) still on fire.`);
    afterAction();
  }

  function embark() {
    spend();
    if (!hasAllGear()) {
      const missing = REQUIRED.filter((g) => !state.inventory.includes(g));
      log(`You still need: ${missing.join(", ")}.`);
      afterAction();
      return;
    }
    log("All gear secured. Ready for shift dispatch.");
    state.callIndex = 0;
    startMission();
  }

  function leaveMission() {
    spend();
    if (state.current !== state.map.entrance) {
      log("You must return to the entrance before exiting.");
      afterAction();
      return;
    }
    if (remainingPeople() > 0) {
      log(`There are still ${remainingPeople()} people trapped inside!`);
      afterAction();
      return;
    }
    log(`Mission complete! ${state.difficulty.victims} rescued.`);
    if (state.callIndex >= 3) startEndStation();
    else startMission();
  }

  function leaveEnd() {
    spend();
    if (state.current !== state.map.entrance) {
      log("Return to the entrance before leaving.");
      afterAction();
      return;
    }
    if (burningCount() > 0) {
      log(`You cannot leave yet. ${burningCount()} room(s) still on fire!`);
      afterAction();
      return;
    }
    finishShift();
  }

  function showHelp() {
    spend();
    if (expired()) {
      failShift("Shift failed. Time ran out.");
      return;
    }
    state.showingHelp = true;
    renderPlay();
  }

  function helpText() {
    if (state.phase === "gear") {
      return `
        <h2>Help — Fire Station</h2>
        <p>Search the station and collect all four gear items, then embark.</p>
        <ul>
          <li>Move through doors with the direction buttons</li>
          <li>Take gear when you see it in the room</li>
          <li>Inventory shows what you are carrying</li>
          <li>Embark only works with turnout suit, crowbar, ladder, and keys</li>
        </ul>
        <p>Each action costs 1 shift minute.</p>
      `;
    }
    if (state.phase === "mission") {
      return `
        <h2>Help — Rescue Call</h2>
        <p>Find every trapped person, then leave from the entrance.</p>
        <ul>
          <li>Rescue when the room alert appears</li>
          <li>Leave only works at the entrance with nobody left inside</li>
          <li>Both the shift clock and scene clock tick on each action</li>
        </ul>
      `;
    }
    return `
      <h2>Help — Burning Firehouse</h2>
      <p>Douse every room, return to the Apparatus Bay, then leave.</p>
      <ul>
        <li>Douse puts out the fire in your current room</li>
        <li>The map marks rooms still on fire</li>
      </ul>
    `;
  }

  function renderPlay() {
    state.screen = "play";
    renderStatus();
    renderMap();

    if (state.showingHelp) {
      el.passage.innerHTML = helpText();
      el.log.textContent = "";
      setActions([
        btn("Continue", () => {
          state.showingHelp = false;
          renderPlay();
        }, "meta"),
      ]);
      return;
    }

    const room = currentRoom();
    const lines = [
      `<p class="phase-tag">${state.phase === "gear" ? "Gear Up" : state.phase === "mission" ? `Call ${state.callIndex}/3` : "Station Fire"}</p>`,
      `<h2>${room.name}${room.onFire ? " · ON FIRE" : ""}</h2>`,
      `<p>${room.description}</p>`,
    ];
    if (room.gear.length) {
      lines.push(`<p class="alert">You see: ${room.gear.join(", ")}</p>`);
    }
    if (room.people === 1) {
      lines.push(`<p class="alert">ALERT: 1 trapped person here.</p>`);
    } else if (room.people > 1) {
      lines.push(`<p class="alert">ALERT: ${room.people} trapped people here.</p>`);
    }
    if (state.phase === "end" && !room.onFire) {
      lines.push(`<p class="ok">This room is doused.</p>`);
    }
    const doors = Object.keys(room.exits);
    lines.push(`<p class="doors">Doors: ${doors.join(", ") || "none"}</p>`);
    el.passage.innerHTML = lines.join("");
    el.log.textContent = state.message || "";

    const actions = [];
    for (const dir of ["north", "south", "east", "west"]) {
      if (room.exits[dir]) {
        actions.push(btn(`Go ${dir}`, () => go(dir), "move"));
      }
    }
    for (const item of room.gear) {
      actions.push(btn(`Take ${item}`, () => takeGear(item), "act"));
    }
    if (state.phase === "mission" && room.people > 0) {
      actions.push(btn("Rescue", rescue, "act"));
    }
    if (state.phase === "end") {
      actions.push(btn("Douse", douse, "act"));
    }
    if (state.phase === "gear") {
      actions.push(btn("Embark / Dispatch", embark, "act"));
      actions.push(btn(`Inventory (${state.inventory.length ? state.inventory.join(", ") : "empty"})`, () => {
        spend();
        log(`Inventory: ${state.inventory.length ? state.inventory.join(", ") : "empty"}`);
        afterAction();
      }, "meta"));
    }
    if (state.phase === "mission") {
      actions.push(btn("Leave building", leaveMission, "act"));
    }
    if (state.phase === "end") {
      actions.push(btn("Leave station", leaveEnd, "act"));
    }
    actions.push(btn("Help", showHelp, "meta"));
    actions.push(btn("Abort shift", () => {
      spend();
      failShift("You left the shift.");
    }, "danger"));
    setActions(actions);
  }

  function showScores() {
    state.screen = "scores";
    const scores = loadScores();
    el.passage.innerHTML = `
      <h2>High Scores</h2>
      <ul class="score-list">
        <li>Easy: ${scores.easy < 0 ? "—" : scores.easy + "%"}</li>
        <li>Normal: ${scores.normal < 0 ? "—" : scores.normal + "%"}</li>
        <li>Hard: ${scores.hard < 0 ? "—" : scores.hard + "%"}</li>
      </ul>
    `;
    el.log.textContent = "";
    setActions([btn("Back", showMenu, "meta")]);
    renderStatus();
    renderMap();
  }

  function showMenuHelp() {
    el.passage.innerHTML = `
      <h2>Help</h2>
      <p>Start a new shift, pick a difficulty, then play with the on-screen buttons.</p>
      <ul>
        <li>No typing required — every command is a clickable link</li>
        <li>The map shows where you are, doors, gear, victims, and fires</li>
        <li>Each action spends one minute of shift time</li>
      </ul>
    `;
    el.log.textContent = "";
    setActions([btn("Back", showMenu, "meta")]);
    renderStatus();
    renderMap();
  }

  function showDifficulty() {
    state.screen = "difficulty";
    el.passage.innerHTML = `
      <h2>Select Difficulty</h2>
      <p>Harder settings mean a shorter shift, a tighter scene clock, and more people to rescue.</p>
    `;
    el.log.textContent = "";
    setActions([
      btn("Easy — 180 min / 2 victims", () => beginShift("easy"), "choice"),
      btn("Normal — 150 min / 3 victims", () => beginShift("normal"), "choice"),
      btn("Hard — 120 min / 4 victims", () => beginShift("hard"), "choice"),
      btn("Back", showMenu, "meta"),
    ]);
    renderStatus();
    renderMap();
  }

  function beginShift(key) {
    state.difficulty = DIFFICULTIES[key];
    state.shiftLeft = state.difficulty.shift;
    state.inventory = [];
    state.phase = "gear";
    state.map = window.FirehouseMaps.fireStation();
    state.current = state.map.start;
    state.visited = new Set([state.current]);
    state.callIndex = 0;
    state.showingHelp = false;
    log("Shift started. Find your gear before you embark.");
    renderPlay();
  }

  function showMenu() {
    state.screen = "menu";
    state.phase = null;
    state.map = null;
    state.message = "";
    el.passage.innerHTML = `
      <p class="eyebrow">CSE 201 · Team 6</p>
      <h1>Firehouse</h1>
      <p class="lede">Gear up at the station, answer three neighborhood calls, then race home when the firehouse itself catches fire.</p>
    `;
    el.log.textContent = "";
    setActions([
      btn("New game", showDifficulty, "choice"),
      btn("High scores", showScores, "choice"),
      btn("Help", showMenuHelp, "meta"),
    ]);
    renderStatus();
    renderMap();
  }

  showMenu();
})();
