# Firehouse

Joseph Telecsan, Caleb Litman, Carter Shiplett

Gear up at the station, take three neighborhood calls, then put the firehouse
itself out before time runs out. Score is the percent of shift time left.

## Play in the browser (Twine-style)

Open the web build — map on screen, clickable command links, no typing:

1. Open `web/index.html` in a browser  
   or from this folder run: `npx --yes serve web`
2. Use the on-screen buttons for move / take / rescue / douse / help / leave

## Terminal version

```
javac -d out src/firehouse/*.java
java -cp out firehouse.Main
```
