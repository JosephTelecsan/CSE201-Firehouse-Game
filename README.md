# Firehouse

Joseph Telecsan, Caleb Litman, Carter Shiplett

Gear up at the station, take three neighborhood calls, then put the firehouse
itself out before time runs out.

## Open / edit in the Twine app

Twine does **not** open the `twine/` folder of `.twee` files like VS Code.
You **import** an HTML story archive into Twine’s library.

1. Open the **Twine** desktop app (library screen — list of stories).
2. Click **Import** / **Import From File**.
3. Choose this file in the project folder:

   **`Firehouse.html`**

4. You should see a story named **Firehouse**. Open it.
5. Zoom out if needed (passages are Start, Difficulty, Play, etc.).

Also install the **SugarCube 2** story format in Twine if it asks
(Twine → Formats / story formats). This project uses SugarCube, not Harlowe.

### Play without Twine

Open `web/index.html` in a browser (or `npx --yes serve web`).

### After you edit in Twine

Use **Build → Publish to File** to export a new HTML, **or** keep editing
the source in `twine/` and rebuild with Tweego:

```
tweego -f sugarcube-2 -o web/index.html twine
tweego -f sugarcube-2 -a -o Firehouse.html twine
```

## Source layout

| Path | What it is |
|------|------------|
| `Firehouse.html` | **Import this into Twine** |
| `twine/story.twee` | Passage source (for Tweego / VS Code) |
| `twine/*.js` | Story JavaScript |
| `twine/game.css` | Story stylesheet |
| `web/index.html` | Compiled game for players |
| `src/firehouse/` | Original Java terminal game |

## Terminal Java version

```
javac -d out src/firehouse/*.java
java -cp out firehouse.Main
```
