/**
 * SVG map renderer in fire-escape style.
 * Rooms already sit on a continuous grid (see maps.js). Every exit is a
 * straight neighbor link. No elbows or teleport curves.
 *
 * Call window.FirehouseMapView.render(svgElement, { current, rooms }).
 */
(function () {
  /** Redraws when the map panel changes size so the layout keeps filling the box. */
  function ensureResizeHook(mapEl) {
    if (mapEl._firehouseResize) return;
    mapEl._firehouseResize = new ResizeObserver(() => {
      if (mapEl._firehouseUi) render(mapEl, mapEl._firehouseUi);
    });
    mapEl._firehouseResize.observe(mapEl);
  }

  /**
   * Clears and redraws the SVG to fit the element box.
   * @param {SVGElement} mapEl target svg
   * @param {{ current: string|null, rooms: Array }} ui room list from FirehouseGame.uiRooms
   */
  function render(mapEl, ui) {
    mapEl._firehouseUi = ui;
    ensureResizeHook(mapEl);
    mapEl.innerHTML = "";

    const rooms = ui.rooms || [];
    const boxW = Math.max(mapEl.clientWidth || 400, 120);
    const boxH = Math.max(mapEl.clientHeight || 300, 120);
    mapEl.setAttribute("viewBox", `0 0 ${boxW} ${boxH}`);
    mapEl.setAttribute("preserveAspectRatio", "xMidYMid meet");

    if (!rooms.length) {
      const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("x", String(boxW / 2));
      t.setAttribute("y", String(boxH / 2));
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("fill", "#b86a52");
      t.setAttribute("font-size", "14");
      t.textContent = "No active scene map";
      mapEl.appendChild(t);
      return;
    }

    const byId = Object.fromEntries(rooms.map((r) => [r.id, r]));
    const pos = {};
    for (const r of rooms) {
      if (r.x == null || r.y == null) continue;
      pos[r.id] = { x: r.x, y: r.y };
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const p of Object.values(pos)) {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    }
    // Small empty margin so edge labels are not clipped.
    minX -= 0.75;
    minY -= 0.75;
    maxX += 0.75;
    maxY += 0.75;

    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);
    const padX = boxW * 0.04;
    const padY = boxH * 0.04;
    const labelRoom = 22;
    // Pick the largest cell size that still fits the panel.
    const cell = Math.min(
      (boxW - padX * 2) / spanX,
      (boxH - padY * 2 - labelRoom) / spanY
    );
    const contentW = spanX * cell;
    const contentH = spanY * cell;
    const originX = (boxW - contentW) / 2;
    const originY = (boxH - contentH - labelRoom * 0.35) / 2;

    const nodeR = Math.max(10, Math.min(20, cell * 0.22));
    const fontSize = Math.max(9, Math.min(13, cell * 0.15));
    const strokeW = Math.max(2.5, Math.min(5, cell * 0.05));

    const xy = (id) => ({
      x: originX + (pos[id].x - minX) * cell,
      y: originY + (pos[id].y - minY) * cell,
    });

    function areLinked(aId, bId) {
      const a = byId[aId];
      const b = byId[bId];
      const aToB = a && Object.values(a.exits || {}).includes(bId);
      const bToA = b && Object.values(b.exits || {}).includes(aId);
      return !!(aToB || bToA);
    }

    // Draw each real exit once as a straight line.
    const drawn = new Set();
    for (const room of rooms) {
      for (const next of Object.values(room.exits || {})) {
        const key = room.id < next ? `${room.id}::${next}` : `${next}::${room.id}`;
        if (drawn.has(key) || !pos[room.id] || !pos[next] || !areLinked(room.id, next)) continue;
        drawn.add(key);
        const a = xy(room.id);
        const b = xy(next);
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", a.x);
        line.setAttribute("y1", a.y);
        line.setAttribute("x2", b.x);
        line.setAttribute("y2", b.y);
        line.setAttribute("stroke", "#7a2a18");
        line.setAttribute("stroke-width", String(strokeW));
        line.setAttribute("stroke-linecap", "round");
        mapEl.appendChild(line);
      }
    }

    for (const room of rooms) {
      if (!pos[room.id]) continue;
      const p = xy(room.id);
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      const here = room.id === ui.current;
      circle.setAttribute("cx", p.x);
      circle.setAttribute("cy", p.y);
      circle.setAttribute("r", String(here ? nodeR * 1.25 : nodeR));
      circle.setAttribute("fill", here ? "#ff3b00" : room.onFire ? "#8a1808" : "#3a120c");
      circle.setAttribute("stroke", here ? "#ffb347" : room.onFire ? "#ff5a1f" : "#6a2418");
      circle.setAttribute("stroke-width", here ? "3" : "2");
      g.appendChild(circle);

      const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
      label.setAttribute("x", p.x);
      label.setAttribute("y", p.y + nodeR + fontSize + 2);
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("fill", "#ffd2b8");
      label.setAttribute("font-size", String(fontSize));
      const maxChars = Math.max(8, Math.floor(cell / (fontSize * 0.55)));
      label.textContent =
        room.name.length > maxChars ? room.name.slice(0, maxChars - 1) + "..." : room.name;
      g.appendChild(label);

      if (room.people > 0) {
        const mark = document.createElementNS("http://www.w3.org/2000/svg", "text");
        mark.setAttribute("x", p.x);
        mark.setAttribute("y", p.y + fontSize * 0.35);
        mark.setAttribute("text-anchor", "middle");
        mark.setAttribute("fill", "#fff");
        mark.setAttribute("font-size", String(fontSize + 1));
        mark.textContent = "!";
        g.appendChild(mark);
      }
      mapEl.appendChild(g);
    }
  }

  window.FirehouseMapView = { render };
})();
