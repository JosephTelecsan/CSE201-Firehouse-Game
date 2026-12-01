/**
 * Wires the DOM to FirehouseGame and FirehouseMapView.
 * Load order: maps.js, map-view.js, game.js, then this file.
 */
(function () {
  const Game = window.FirehouseGame;
  const MapView = window.FirehouseMapView;

  /** Frequently used page elements. */
  const el = {
    log: document.getElementById("log"),
    status: document.getElementById("status"),
    map: document.getElementById("map"),
    cmd: document.getElementById("cmd"),
    actionBtns: document.getElementById("actionBtns"),
    menuBtns: document.getElementById("menuBtns"),
  };

  const state = Game.createState();
  /** How many log lines we have already painted into the DOM. */
  let logCount = 0;

  /** Builds a row of command buttons that start disabled. */
  function makeButtons(container, labels) {
    container.innerHTML = "";
    for (const label of labels) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = label;
      btn.dataset.cmd = label;
      btn.disabled = true;
      btn.addEventListener("click", () => run(label));
      container.appendChild(btn);
    }
  }

  makeButtons(el.actionBtns, Game.ACTIONS);
  makeButtons(el.menuBtns, Game.MENU);
  document.querySelectorAll(".pad button").forEach((btn) => {
    btn.disabled = true;
    btn.addEventListener("click", () => run(btn.dataset.cmd));
  });

  /** Appends any new log entries and scrolls to the bottom. */
  function flushLog() {
    while (logCount < state.log.length) {
      const entry = state.log[logCount++];
      const div = document.createElement("div");
      if (entry.cls) div.className = entry.cls;
      div.textContent = entry.text;
      el.log.appendChild(div);
    }
    el.log.scrollTop = el.log.scrollHeight;
  }

  /** Syncs status text, button enable state, and the SVG map. */
  function refresh() {
    flushLog();
    el.status.textContent = Game.statusTitle(state);
    const enabled = Game.enabledCommands(state);
    document.querySelectorAll("button[data-cmd]").forEach((btn) => {
      btn.disabled = !enabled.has(btn.dataset.cmd);
    });
    document.getElementById("restart").disabled = false;
    document.querySelector('#cmdForm button[type="submit"]').disabled = false;
    MapView.render(el.map, {
      current: state.map ? state.map.current : null,
      rooms: Game.uiRooms(state),
    });
  }

  /** Sends one command into the game and refreshes the UI. */
  function run(command) {
    const before = state.log.length;
    Game.handle(state, command);
    if (state.log.length < before) {
      // Log was cleared for a new scene, so rebuild the panel from scratch.
      el.log.innerHTML = "";
      logCount = 0;
    }
    refresh();
    el.cmd.focus();
  }

  document.getElementById("cmdForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const command = el.cmd.value.trim();
    if (!command) return;
    el.cmd.value = "";
    run(command);
  });

  document.getElementById("restart").addEventListener("click", () => {
    el.log.innerHTML = "";
    logCount = 0;
    Game.showMenu(state);
    refresh();
  });

  Game.showMenu(state);
  refresh();
})();
