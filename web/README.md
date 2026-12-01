# Web demo layout

Browser-only demo of the Java Firehouse game (for Vercel / local open).

| File | Role |
|------|------|
| `index.html` | Page shell (log, map, buttons) |
| `css/styles.css` | Fiery theme / layout |
| `js/maps.js` | Room graphs + fire-escape grid (linked rooms share a side) |
| `js/map-view.js` | SVG map; straight lines only between real exits |
| `js/game.js` | Shift loop (menu → station → calls → end fire); fog of war for the map |
| `js/main.js` | Connects buttons / text box to `game.js` |

Map fog of war (web only): show rooms you have entered, plus rooms you can
see through a door from a visited room. Unvisited rooms appear as "?".

The graded / “real” game is still Java under `src/firehouse/`.
