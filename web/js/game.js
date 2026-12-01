/**
 * Browser demo game loop. Same phases as firehouse.Game in Java.
 * Depends on FirehouseMaps. Exposed as window.FirehouseGame.
 */
(function () {
  const Maps = () => window.FirehouseMaps;
  const OPP = () => Maps().OPP;

  /** Difficulty table matching the Java Difficulty enum. */
  const DIFF = {
    easy: { key: "easy", label: "Easy", shift: 180, scene: 50, victims: 2 },
    normal: { key: "normal", label: "Normal", shift: 150, scene: 40, victims: 3 },
    hard: { key: "hard", label: "Hard", shift: 120, scene: 35, victims: 4 },
  };
  /** Required kit before embark, same list as Java Gear. */
  const GEAR = ["turnout suit", "crowbar", "ladder", "keys"];
  /** Action buttons we always show (greyed out when not usable). */
  const ACTIONS = [
    "look", "inventory",
    "take ladder", "take turnout suit", "take crowbar", "take keys",
    "embark", "rescue", "douse", "leave",
  ];
  /** Menu buttons we always show. */
  const MENU = ["new game", "scores", "easy", "normal", "hard", "help", "quit"];

  /** Fresh play state for a browser session. */
  function createState() {
    return {
      screen: "menu",
      diff: null,
      time: 0,
      sceneTime: 0,
      inventory: new Set(),
      map: null,
      people: {},
      layoutName: "",
      callsDone: 0,
      /** Room ids the player has stepped into on the current map. */
      visited: new Set(),
      scores: JSON.parse(localStorage.getItem("firehouseScores") || "{}"),
      log: [],
    };
  }

  /** Marks the current room as explored (and seeds visited when a scene starts). */
  function markVisited(state, roomId) {
    if (!state.visited) state.visited = new Set();
    state.visited.add(roomId);
  }

  /**
   * Clears exploration for a new map and marks the entrance as visited.
   * The map then shows visited rooms plus rooms you can see through their doors.
   */
  function beginExploration(state) {
    state.visited = new Set();
    if (state.map) markVisited(state, state.map.current);
  }

  /** Current room object on the active map. */
  function cur(state) {
    return state.map.rooms[state.map.current];
  }

  /** How many rooms are still on fire. */
  function burningCount(map) {
    return Object.values(map.rooms).filter((r) => r.onFire).length;
  }

  /** How many people are still somewhere on the call. */
  function victimsLeft(state) {
    return Object.values(state.people).reduce((a, b) => a + b, 0);
  }

  /** Drops victims into random non-entrance rooms. */
  function placeVictims(map, count) {
    const people = {};
    const ids = Object.keys(map.rooms).filter((id) => id !== map.entrance);
    for (let i = 0; i < count; i++) {
      const id = ids[Math.floor(Math.random() * ids.length)];
      people[id] = (people[id] || 0) + 1;
    }
    return people;
  }

  /** One step toward the entrance, or null when already there. */
  function exitHint(map) {
    if (map.current === map.entrance) return null;
    const prev = { [map.entrance]: null };
    const q = [map.entrance];
    while (q.length) {
      const id = q.shift();
      for (const next of Object.values(map.rooms[id].exits)) {
        if (prev[next] !== undefined) continue;
        prev[next] = id;
        q.push(next);
      }
    }
    const room = map.rooms[map.current];
    for (const [dir, next] of Object.entries(room.exits)) {
      if (next === prev[map.current]) return dir;
    }
    return null;
  }

  /** Commands that should light up for the current screen. */
  function enabledCommands(state) {
    const e = new Set();
    const s = state.screen;
    if (s === "menu" || s === "closed") {
      ["new game", "scores", "help", "quit"].forEach((c) => e.add(c));
    } else if (s === "scores") {
      ["new game", "help", "quit"].forEach((c) => e.add(c));
    } else if (s === "difficulty") {
      ["easy", "normal", "hard", "help", "quit"].forEach((c) => e.add(c));
    } else if (s === "station") {
      Object.keys(cur(state).exits).forEach((d) => e.add(d));
      ["look", "inventory", "help", "quit"].forEach((c) => e.add(c));
      cur(state).gear.forEach((g) => e.add("take " + g));
      if (GEAR.every((g) => state.inventory.has(g))) e.add("embark");
    } else if (s === "mission") {
      Object.keys(cur(state).exits).forEach((d) => e.add(d));
      ["look", "help", "quit", "leave"].forEach((c) => e.add(c));
      if ((state.people[state.map.current] || 0) > 0) e.add("rescue");
    } else if (s === "end") {
      Object.keys(cur(state).exits).forEach((d) => e.add(d));
      ["look", "help", "quit", "douse", "leave"].forEach((c) => e.add(c));
    }
    return e;
  }

  /** Short status line above the log. */
  function statusTitle(state) {
    if (state.screen === "difficulty") return "Select difficulty";
    if (state.screen === "scores") return "High scores";
    if (state.screen === "station") {
      return `${cur(state).name} | ${state.time} min | gear ${[...state.inventory].join(", ") || "empty"}`;
    }
    if (state.screen === "mission") {
      return `${state.layoutName}: ${cur(state).name} | victims ${victimsLeft(state)} | scene ${state.sceneTime} | shift ${state.time}`;
    }
    if (state.screen === "end") {
      return `${cur(state).name} | burning ${burningCount(state.map)} | ${state.time} min`;
    }
    if (state.screen === "closed") return "Shift desk closed";
    return "Firehouse";
  }

  /**
   * Room list for the SVG map.
   * Only visited rooms and rooms you can see from them (one door away).
   * Unvisited rooms you have only seen through a door stay unlabeled.
   */
  function uiRooms(state) {
    if (!state.map) return [];
    const visited = state.visited || new Set();
    const visible = new Set(visited);
    for (const id of visited) {
      const room = state.map.rooms[id];
      if (!room) continue;
      for (const next of Object.values(room.exits || {})) visible.add(next);
    }
    return [...visible].map((id) => {
      const r = state.map.rooms[id];
      const known = visited.has(id);
      return {
        id: r.id,
        name: known ? r.name : "?",
        onFire: known ? !!r.onFire : false,
        people: known ? state.people[r.id] || 0 : 0,
        exits: r.exits,
        x: r.x,
        y: r.y,
        visited: known,
      };
    });
  }

  /** Appends a line to the on-screen log. */
  function pushLog(state, text, cls) {
    state.log.push({ text, cls: cls || "" });
  }

  /** Look text while gearing up at the station. */
  function lookStation(state) {
    const r = cur(state);
    pushLog(state, r.name);
    pushLog(state, r.desc);
    pushLog(state, r.gear.length ? "You see: " + r.gear.join(", ") : "You see no gear here.");
    pushLog(state, "Doors: " + Object.keys(r.exits).join(", "));
  }

  /** Look text during a neighborhood call. */
  function lookMission(state) {
    const r = cur(state);
    pushLog(state, r.name);
    pushLog(state, r.desc);
    const n = state.people[r.id] || 0;
    if (n === 1) pushLog(state, "ALERT: You spot 1 trapped person here!", "alert");
    else if (n > 1) pushLog(state, `ALERT: You spot ${n} trapped people here!`, "alert");
    const hint = exitHint(state.map);
    pushLog(state, hint ? `Exit: ${hint}` : "Exit: You are at the entrance.");
    pushLog(state, "Doors: " + Object.keys(r.exits).join(", "));
  }

  /** Look text during the burning station finale. */
  function lookEnd(state) {
    const r = cur(state);
    pushLog(state, r.name + (r.onFire ? " [ON FIRE]" : " [DOUSED]"));
    pushLog(state, r.desc);
    pushLog(state, "Exits: " + Object.keys(r.exits).join(", "));
  }

  /**
   * Spends one minute on the shift clock (and scene clock when asked).
   * Returns false when time ran out.
   */
  function tick(state, useScene) {
    state.time -= 1;
    if (useScene) state.sceneTime -= 1;
    if (state.time <= 0 || (useScene && state.sceneTime <= 0)) {
      pushLog(state, "Time ran out. Shift failed.");
      state.screen = "closed";
      return false;
    }
    return true;
  }

  /** Resets into the main menu screen. */
  function showMenu(state) {
    state.screen = "menu";
    state.map = null;
    state.people = {};
    state.visited = new Set();
    state.log = [];
    pushLog(state, "FIRE HOUSE");
    pushLog(state, "");
    pushLog(state, "You start at the firehouse. Gear up, take neighborhood calls, and finish the shift before time runs out.");
    pushLog(state, "");
    pushLog(state, "1) New game");
    pushLog(state, "2) High scores");
    pushLog(state, "3) Exit");
  }

  /** Prints stored high scores into the log. */
  function showScores(state) {
    state.screen = "scores";
    state.map = null;
    state.visited = new Set();
    state.log = [];
    pushLog(state, "HIGH SCORES");
    for (const d of Object.values(DIFF)) {
      const s = state.scores[d.key];
      pushLog(state, `${d.label}: ${s == null ? "---" : s + "%"}`);
    }
  }

  /** Asks the player to pick easy, normal, or hard. */
  function showDifficulty(state) {
    state.screen = "difficulty";
    state.map = null;
    state.visited = new Set();
    state.log = [];
    pushLog(state, "Select difficulty: easy, normal, hard");
  }

  /** Starts the firehouse gear-up phase after difficulty is chosen. */
  function startShift(state, diff) {
    state.diff = diff;
    state.time = diff.shift;
    state.inventory = new Set();
    state.callsDone = 0;
    state.map = Maps().cloneMap(Maps().buildStation());
    state.people = {};
    state.screen = "station";
    beginExploration(state);
    state.log = [];
    pushLog(state, `Shift started. Difficulty: ${diff.label}. Time remaining: ${state.time} min.`);
    pushLog(state, "Find your gear in the firehouse before you embark.");
    lookStation(state);
  }

  /** Starts the next neighborhood call (up to three). */
  function startMission(state) {
    const layouts = Maps().layouts();
    const layout = layouts[Math.floor(Math.random() * layouts.length)]();
    state.map = Maps().cloneMap(layout.map);
    state.people = placeVictims(state.map, state.diff.victims);
    state.layoutName = layout.name;
    state.sceneTime = state.diff.scene;
    state.callsDone += 1;
    state.screen = "mission";
    beginExploration(state);
    state.log = [];
    pushLog(state, "!!!DISPATCH CALL!!!", "alert");
    pushLog(state, "Structure: " + state.layoutName);
    pushLog(state, `Reports indicate ${state.diff.victims} people trapped inside.`);
    pushLog(state, `Scene time limit: ${state.sceneTime} minutes.`);
    lookMission(state);
  }

  /** Starts the burning station finale. */
  function startEnd(state) {
    state.map = Maps().cloneMap(Maps().buildEndStation());
    state.people = {};
    state.screen = "end";
    beginExploration(state);
    state.log = [];
    pushLog(state, "!!!RADIO CALL!!!", "alert");
    pushLog(state, "The firehouse is on fire! Return to the station and make sure every room is out.");
    lookEnd(state);
  }

  /** Scores the shift from remaining time and returns to a closed desk. */
  function finishShift(state) {
    const score = Math.floor((100 * state.time) / state.diff.shift);
    const prev = state.scores[state.diff.key];
    const isNew = prev == null || score > prev;
    if (isNew) {
      state.scores[state.diff.key] = score;
      localStorage.setItem("firehouseScores", JSON.stringify(state.scores));
    }
    state.screen = "menu";
    state.map = null;
    state.log = [];
    pushLog(state, "SHIFT FINISHED!", "ok");
    pushLog(state, "Difficulty: " + state.diff.label);
    pushLog(state, `Minutes used: ${state.diff.shift - state.time} / ${state.diff.shift}`);
    pushLog(state, `Final score: ${score}%`);
    if (isNew) pushLog(state, `New ${state.diff.label} high score!`, "ok");
  }

  /** Handles one player command for the current screen. */
  function handle(state, raw) {
    const command = (raw || "").trim().toLowerCase();
    if (!command) return;
    pushLog(state, "> " + command, "cmd");

    if (command === "restart") {
      showMenu(state);
      return;
    }

    if (state.screen === "menu" || state.screen === "closed") {
      if (["1", "new", "new game", "start"].includes(command)) showDifficulty(state);
      else if (["2", "scores", "high scores"].includes(command)) showScores(state);
      else if (["3", "exit", "quit"].includes(command)) {
        pushLog(state, "Shift desk closed.");
        state.screen = "closed";
      } else if (command === "help") pushLog(state, "Commands: new game, scores, help, exit");
      else pushLog(state, "Unknown command. Type help for options.");
      return;
    }

    if (state.screen === "scores") {
      if (["new game", "1", "new"].includes(command)) showDifficulty(state);
      else if (["quit", "exit"].includes(command)) showMenu(state);
      else if (command === "help") pushLog(state, "Commands: new game, help, quit");
      else showMenu(state);
      return;
    }

    if (state.screen === "difficulty") {
      if (["back", "quit", "exit"].includes(command)) {
        showMenu(state);
        return;
      }
      if (command === "help") {
        pushLog(state, "Commands: easy, normal, hard, back");
        return;
      }
      const d = DIFF[command];
      if (!d) {
        pushLog(state, "Choose easy, normal, or hard.");
        return;
      }
      startShift(state, d);
      return;
    }

    if (state.screen === "station") {
      if (!tick(state, false)) return;
      if (command === "help") {
        pushLog(state, "Commands: look, go <direction>, take <gear>, inventory, embark, help, quit");
        pushLog(state, "Still need: " + GEAR.filter((g) => !state.inventory.has(g)).join(", "));
      } else if (["quit", "exit"].includes(command)) {
        pushLog(state, "You left the shift.");
        state.screen = "closed";
      } else if (["look", "l"].includes(command)) lookStation(state);
      else if (["inventory", "inv", "i"].includes(command)) {
        pushLog(state, "Inventory: " + ([...state.inventory].join(", ") || "empty"));
      } else if (OPP()[command] || command.startsWith("go ") || command.startsWith("move ")) {
        const dir = OPP()[command] ? command : command.split(/\s+/)[1];
        if (!cur(state).exits[dir]) pushLog(state, "You cannot go that way.");
        else {
          state.map.current = cur(state).exits[dir];
          markVisited(state, state.map.current);
          lookStation(state);
        }
      } else if (command.startsWith("take ") || command.startsWith("get ") || command.startsWith("grab ")) {
        const item = command.slice(command.indexOf(" ") + 1).trim();
        if (!GEAR.includes(item)) pushLog(state, "That is not essential gear.");
        else if (state.inventory.has(item)) pushLog(state, "You already have the " + item + ".");
        else if (!cur(state).gear.includes(item)) pushLog(state, "There is no " + item + " here.");
        else {
          state.inventory.add(item);
          cur(state).gear = cur(state).gear.filter((g) => g !== item);
          pushLog(state, "Taken: " + item + ".");
          if (GEAR.every((g) => state.inventory.has(g))) {
            pushLog(state, "Gear complete. Type embark when you are ready to leave.", "ok");
          }
        }
      } else if (["embark", "leave", "truck", "dispatch"].includes(command)) {
        if (!GEAR.every((g) => state.inventory.has(g))) {
          pushLog(state, "You still need: " + GEAR.filter((g) => !state.inventory.has(g)).join(", ") + ".");
        } else {
          pushLog(state, "All gear secured. Ready for shift dispatch.", "ok");
          startMission(state);
        }
      } else pushLog(state, "Unknown command. Type help for options.");
      return;
    }

    if (state.screen === "mission") {
      if (!tick(state, true)) return;
      if (command === "help") {
        pushLog(state, "Commands: look, go <direction>, rescue, leave, help, quit");
        pushLog(state, `Victims remaining: ${victimsLeft(state)} / ${state.diff.victims}`);
      } else if (["quit", "exit"].includes(command)) {
        pushLog(state, "You aborted the rescue.");
        state.screen = "closed";
      } else if (["look", "l"].includes(command)) lookMission(state);
      else if (OPP()[command] || command.startsWith("go ") || command.startsWith("move ")) {
        const dir = OPP()[command] ? command : command.split(/\s+/)[1];
        if (!cur(state).exits[dir]) pushLog(state, "You cannot go that way.");
        else {
          state.map.current = cur(state).exits[dir];
          markVisited(state, state.map.current);
          lookMission(state);
        }
      } else if (command === "rescue") {
        if (!(state.people[state.map.current] > 0)) pushLog(state, "There is no one here to rescue.");
        else {
          state.people[state.map.current] -= 1;
          if (state.people[state.map.current] <= 0) delete state.people[state.map.current];
          const rescued = state.diff.victims - victimsLeft(state);
          pushLog(state, `You guided a person to safety! (${rescued}/${state.diff.victims} rescued)`, "ok");
          if (victimsLeft(state) === 0) {
            pushLog(state, "All people accounted for! Head back to the entrance and type leave.", "ok");
          }
        }
      } else if (command === "leave") {
        if (state.map.current !== state.map.entrance) {
          pushLog(state, "You must return to the entrance before exiting the building.");
        } else if (victimsLeft(state) > 0) {
          pushLog(state, `There are still ${victimsLeft(state)} people trapped inside!`);
        } else {
          pushLog(state, `Mission complete! All ${state.diff.victims} people rescued with ${state.time} shift min remaining.`, "ok");
          if (state.callsDone >= 3) startEnd(state);
          else startMission(state);
        }
      } else pushLog(state, "Unknown command. Type help for options.");
      return;
    }

    if (state.screen === "end") {
      if (!tick(state, false)) return;
      if (command === "help") {
        pushLog(state, "Commands: look, go <direction>, douse, leave, help, quit");
        pushLog(state, "Rooms still on fire: " + burningCount(state.map));
      } else if (["quit", "exit"].includes(command)) {
        pushLog(state, "You left the shift.");
        state.screen = "closed";
      } else if (["look", "l"].includes(command)) lookEnd(state);
      else if (OPP()[command] || command.startsWith("go ") || command.startsWith("move ")) {
        const dir = OPP()[command] ? command : command.split(/\s+/)[1];
        if (!cur(state).exits[dir]) pushLog(state, "You cannot go that way.");
        else {
          state.map.current = cur(state).exits[dir];
          markVisited(state, state.map.current);
          lookEnd(state);
        }
      } else if (command === "douse") {
        if (!cur(state).onFire) pushLog(state, cur(state).name + " is already doused.");
        else {
          cur(state).onFire = false;
          const left = burningCount(state.map);
          pushLog(state, "You doused the flames in " + cur(state).name + ".");
          if (left === 0) pushLog(state, "Every room is doused! Head back to the entrance and type leave.", "ok");
          else pushLog(state, left + " room(s) still on fire.");
        }
      } else if (command === "leave") {
        if (state.map.current !== state.map.entrance) pushLog(state, "Return to the entrance before leaving.");
        else if (burningCount(state.map) > 0) {
          pushLog(state, `You cannot leave yet, there are still ${burningCount(state.map)} room(s) on fire!`);
        } else finishShift(state);
      } else pushLog(state, "Unknown command. Type help for options.");
    }
  }

  /** Public API used by main.js. */
  window.FirehouseGame = {
    DIFF,
    GEAR,
    ACTIONS,
    MENU,
    createState,
    showMenu,
    handle,
    enabledCommands,
    statusTitle,
    uiRooms,
  };
})();
