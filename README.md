# Firehouse

Joseph Telecsan, Caleb Litman, Carter Shiplett

Gear up at the station, take three neighborhood calls, then put the firehouse
itself out before time runs out.

## Play the Twine game (browser)

This is a real Twine story (SugarCube format).

1. Open `web/index.html` in a browser  
   or run: `npx --yes serve web`
2. Click the passage links for every command (move, take, rescue, douse, help, leave)

### Edit in Twine

- Source passages live in `twine/story.twee`
- Map data / game logic: `twine/01-maps.js`, `twine/02-engine.js`
- Styles: `twine/game.css`
- Import into Twine 2: use `web/Firehouse-twine2-archive.html` (**Import From File**)

### Rebuild the HTML after editing

Requires [Tweego](https://www.motoslave.net/tweego/) with SugarCube 2:

```
tweego -f sugarcube-2 -o web/index.html twine
```

## Terminal Java version

```
javac -d out src/firehouse/*.java
java -cp out firehouse.Main
```
