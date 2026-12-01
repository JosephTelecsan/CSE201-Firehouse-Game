/* SugarCube game engine helpers for Firehouse. */
(function () {
  "use strict";

  Config.passages.nobr = true;

  function hideSugarCubeChrome() {
    if (typeof UIBar !== "undefined" && UIBar.destroy) {
      UIBar.destroy();
    }
  }
  $(document).on(":storyready", hideSugarCubeChrome);
  $(hideSugarCubeChrome);

  setup.REQUIRED = ["turnout suit", "crowbar", "ladder", "keys"];
  setup.DIFFICULTIES = {
    easy: { label: "Easy", shift: 180, scene: 50, victims: 2 },
    normal: { label: "Normal", shift: 150, scene: 40, victims: 3 },
    hard: { label: "Hard", shift: 120, scene: 35, victims: 4 },
  };
  setup.SCORE_KEY = "firehouseHighScores";

  setup.loadScores = function () {
    try {
      return JSON.parse(localStorage.getItem(setup.SCORE_KEY)) || { easy: -1, normal: -1, hard: -1 };
    } catch (ex) {
      return { easy: -1, normal: -1, hard: -1 };
    }
  };

  setup.saveScore = function (key, score) {
    var scores = setup.loadScores();
    if (score > scores[key]) {
      scores[key] = score;
      localStorage.setItem(setup.SCORE_KEY, JSON.stringify(scores));
      return true;
    }
    return false;
  };

  setup.room = function () {
    return State.variables.map.rooms[State.variables.current];
  };

  setup.remainingPeople = function () {
    var total = 0;
    var rooms = State.variables.map.rooms;
    Object.keys(rooms).forEach(function (id) {
      total += rooms[id].people;
    });
    return total;
  };

  setup.burningCount = function () {
    var total = 0;
    var rooms = State.variables.map.rooms;
    Object.keys(rooms).forEach(function (id) {
      if (rooms[id].onFire) total += 1;
    });
    return total;
  };

  setup.hasAllGear = function () {
    return setup.REQUIRED.every(function (item) {
      return State.variables.inventory.includes(item);
    });
  };

  setup.spend = function () {
    State.variables.shiftLeft = Math.max(0, State.variables.shiftLeft - 1);
    if (State.variables.phase === "mission") {
      State.variables.sceneLeft = Math.max(0, State.variables.sceneLeft - 1);
    }
  };

  setup.expired = function () {
    return (
      State.variables.shiftLeft <= 0 ||
      (State.variables.phase === "mission" && State.variables.sceneLeft <= 0)
    );
  };

  setup.beginShift = function (key) {
    var diff = setup.DIFFICULTIES[key];
    State.variables.difficultyKey = key;
    State.variables.difficulty = diff;
    State.variables.shiftLeft = diff.shift;
    State.variables.sceneLeft = 0;
    State.variables.inventory = [];
    State.variables.phase = "gear";
    State.variables.callIndex = 0;
    State.variables.map = setup.Maps.fireStation();
    State.variables.current = State.variables.map.start;
    State.variables.visited = [State.variables.current];
    State.variables.message = "Shift started. Find your gear before you embark.";
    State.variables.showingHelp = false;
    State.variables.resultTitle = "";
    State.variables.resultBody = "";
  };

  setup.markVisited = function () {
    if (!State.variables.visited.includes(State.variables.current)) {
      State.variables.visited.push(State.variables.current);
    }
  };

  setup.startMission = function () {
    State.variables.phase = "mission";
    State.variables.callIndex += 1;
    State.variables.map = setup.Maps.randomCall(State.variables.difficulty.victims);
    State.variables.current = State.variables.map.start;
    State.variables.sceneLeft = State.variables.difficulty.scene;
    State.variables.visited = [State.variables.current];
    State.variables.showingHelp = false;
    State.variables.message =
      "Dispatch call " + State.variables.callIndex + "/3: " + State.variables.map.name;
  };

  setup.startEndStation = function () {
    State.variables.phase = "end";
    State.variables.map = setup.Maps.endStation();
    State.variables.current = State.variables.map.start;
    State.variables.visited = [State.variables.current];
    State.variables.showingHelp = false;
    State.variables.message =
      "Radio: the firehouse is on fire! Douse every room, then leave from the bay.";
  };

  setup.failShift = function (reason) {
    State.variables.phase = null;
    State.variables.map = null;
    State.variables.resultTitle = "Shift Failed";
    State.variables.resultBody = reason;
  };

  setup.finishShift = function () {
    var diff = State.variables.difficulty;
    var used = diff.shift - State.variables.shiftLeft;
    var score = Math.floor((100 * State.variables.shiftLeft) / diff.shift);
    var isNew = setup.saveScore(State.variables.difficultyKey, score);
    State.variables.phase = null;
    State.variables.map = null;
    State.variables.resultTitle = "Shift Finished";
    State.variables.resultBody =
      "Difficulty: " +
      diff.label +
      "<br>Minutes used: " +
      used +
      " / " +
      diff.shift +
      '<br><span class="score">Final score: ' +
      score +
      "%</span>" +
      (isNew ? '<p class="banner">New high score!</p>' : "");
  };

  setup.afterActionPassage = function () {
    if (setup.expired()) {
      setup.failShift(
        State.variables.phase === "mission" && State.variables.sceneLeft <= 0
          ? "The fire overwhelmed the structure before you could finish."
          : "Shift failed. Time ran out."
      );
      return "Result";
    }
    return "Play";
  };

  setup.go = function (dir) {
    var next = setup.room().exits[dir];
    if (!next) return "Play";
    setup.spend();
    State.variables.current = next;
    setup.markVisited();
    State.variables.message = "You move " + dir + ".";
    return setup.afterActionPassage();
  };

  setup.takeGear = function (item) {
    var room = setup.room();
    var idx = room.gear.indexOf(item);
    if (idx < 0) return "Play";
    setup.spend();
    room.gear.splice(idx, 1);
    State.variables.inventory.push(item);
    State.variables.message = "Taken: " + item + ".";
    if (setup.hasAllGear()) {
      State.variables.message += " Gear complete. Embark when you are ready.";
    }
    return setup.afterActionPassage();
  };

  setup.rescue = function () {
    var room = setup.room();
    if (room.people <= 0) return "Play";
    setup.spend();
    room.people -= 1;
    var rescued = State.variables.difficulty.victims - setup.remainingPeople();
    State.variables.message =
      "You guided a person to safety! (" +
      rescued +
      "/" +
      State.variables.difficulty.victims +
      ")";
    if (setup.remainingPeople() === 0) {
      State.variables.message +=
        " All people accounted for! Return to the entrance and leave.";
    }
    return setup.afterActionPassage();
  };

  setup.douse = function () {
    var room = setup.room();
    setup.spend();
    if (!room.onFire) {
      State.variables.message = room.name + " is already doused.";
      return setup.afterActionPassage();
    }
    room.onFire = false;
    var left = setup.burningCount();
    State.variables.message =
      left === 0
        ? "Every room is doused! Head back to the entrance and leave."
        : "You doused " + room.name + ". " + left + " room(s) still on fire.";
    return setup.afterActionPassage();
  };

  setup.inventory = function () {
    setup.spend();
    State.variables.message =
      "Inventory: " +
      (State.variables.inventory.length
        ? State.variables.inventory.join(", ")
        : "empty");
    return setup.afterActionPassage();
  };

  setup.embark = function () {
    setup.spend();
    if (!setup.hasAllGear()) {
      var missing = setup.REQUIRED.filter(function (item) {
        return !State.variables.inventory.includes(item);
      });
      State.variables.message = "You still need: " + missing.join(", ") + ".";
      return setup.afterActionPassage();
    }
    State.variables.message = "All gear secured. Ready for shift dispatch.";
    State.variables.callIndex = 0;
    if (setup.expired()) {
      setup.failShift("Shift failed. Time ran out.");
      return "Result";
    }
    setup.startMission();
    return "Play";
  };

  setup.leaveMission = function () {
    setup.spend();
    if (State.variables.current !== State.variables.map.entrance) {
      State.variables.message = "You must return to the entrance before exiting.";
      return setup.afterActionPassage();
    }
    if (setup.remainingPeople() > 0) {
      State.variables.message =
        "There are still " + setup.remainingPeople() + " people trapped inside!";
      return setup.afterActionPassage();
    }
    State.variables.message =
      "Mission complete! " + State.variables.difficulty.victims + " rescued.";
    if (setup.expired()) {
      setup.failShift("Shift failed. Time ran out.");
      return "Result";
    }
    if (State.variables.callIndex >= 3) {
      setup.startEndStation();
    } else {
      setup.startMission();
    }
    return "Play";
  };

  setup.leaveEnd = function () {
    setup.spend();
    if (State.variables.current !== State.variables.map.entrance) {
      State.variables.message = "Return to the entrance before leaving.";
      return setup.afterActionPassage();
    }
    if (setup.burningCount() > 0) {
      State.variables.message =
        "You cannot leave yet. " + setup.burningCount() + " room(s) still on fire!";
      return setup.afterActionPassage();
    }
    if (setup.expired()) {
      setup.failShift("Shift failed. Time ran out.");
      return "Result";
    }
    setup.finishShift();
    return "Result";
  };

  setup.abortShift = function () {
    setup.spend();
    setup.failShift("You left the shift.");
    return "Result";
  };

  setup.showHelp = function () {
    setup.spend();
    if (setup.expired()) {
      setup.failShift("Shift failed. Time ran out.");
      return "Result";
    }
    State.variables.showingHelp = true;
    return "Play";
  };

  setup.layoutPositions = function (map) {
    var deltas = {
      north: { x: 0, y: -1 },
      south: { x: 0, y: 1 },
      east: { x: 1, y: 0 },
      west: { x: -1, y: 0 },
    };
    var pos = {};
    var taken = {};
    var key = function (x, y) {
      return x + "," + y;
    };
    pos[map.start] = { x: 0, y: 0 };
    taken[key(0, 0)] = true;
    var q = [map.start];
    while (q.length) {
      var id = q.shift();
      var room = map.rooms[id];
      Object.keys(room.exits).forEach(function (dir) {
        var next = room.exits[dir];
        if (pos[next]) return;
        var x = pos[id].x + deltas[dir].x;
        var y = pos[id].y + deltas[dir].y;
        var guard = 0;
        while (taken[key(x, y)] && guard < 20) {
          x += deltas[dir].x;
          y += deltas[dir].y;
          guard += 1;
        }
        pos[next] = { x: x, y: y };
        taken[key(x, y)] = true;
        q.push(next);
      });
    }
    return pos;
  };

  setup.renderMapHtml = function () {
    if (!State.variables.map) {
      return '<p class="map-empty">No active scene</p>';
    }
    var map = State.variables.map;
    var pos = setup.layoutPositions(map);
    var coords = Object.keys(pos).map(function (id) {
      return pos[id];
    });
    var minX = Math.min.apply(
      null,
      coords.map(function (p) {
        return p.x;
      })
    );
    var maxX = Math.max.apply(
      null,
      coords.map(function (p) {
        return p.x;
      })
    );
    var minY = Math.min.apply(
      null,
      coords.map(function (p) {
        return p.y;
      })
    );
    var maxY = Math.max.apply(
      null,
      coords.map(function (p) {
        return p.y;
      })
    );
    var html =
      '<div class="map-grid" style="grid-template-columns:repeat(' +
      (maxX - minX + 1) +
      ', minmax(4.2rem, 1fr))">';
    for (var y = minY; y <= maxY; y++) {
      for (var x = minX; x <= maxX; x++) {
        var id = null;
        Object.keys(pos).forEach(function (rid) {
          if (pos[rid].x === x && pos[rid].y === y) id = rid;
        });
        if (!id) {
          html += '<div class="map-cell empty"></div>';
          continue;
        }
        var room = map.rooms[id];
        var cls = "map-cell";
        if (id === State.variables.current) cls += " here";
        else if (State.variables.visited.includes(id)) cls += " seen";
        if (room.onFire) cls += " fire";
        if (room.people > 0) cls += " victim";
        if (room.gear.length) cls += " loot";
        if (id === map.entrance) cls += " entrance";
        html +=
          '<div class="' +
          cls +
          '" title="' +
          room.name.replace(/"/g, "&quot;") +
          '"><span>' +
          room.name.split(" ")[0] +
          "</span></div>";
      }
    }
    html += "</div>";
    return html;
  };

  setup.statusText = function () {
    if (!State.variables.difficulty) return "Shift desk";
    var bits = [State.variables.difficulty.label, "Shift " + State.variables.shiftLeft + " min"];
    if (State.variables.phase === "mission") {
      bits.push("Scene " + State.variables.sceneLeft + " min");
      bits.push("Victims " + setup.remainingPeople());
    }
    if (State.variables.phase === "gear") {
      bits.push("Gear " + State.variables.inventory.length + "/4");
    }
    if (State.variables.phase === "end") {
      bits.push("Fires " + setup.burningCount());
    }
    return bits.join(" · ");
  };
})();
