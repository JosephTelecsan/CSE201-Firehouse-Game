# Firehouse

Joseph Telecsan, Caleb Litman, Carter Shiplett

A **Java** text adventure: gear up at the station, answer three neighborhood
calls, then put the firehouse itself out before time runs out.

## Play in the terminal (Java)

From a clone of this repo:

```
javac -d out src/firehouse/*.java
java -cp out firehouse.Main
```

This is the main project — all game rules live in `src/firehouse/`.

## Play on the web / Vercel

`web/index.html` is a small browser demo of the same loop (map + buttons).
It runs entirely in the browser, so a Vercel deploy of this repo is playable
from the link with no Java server.

Locally: open `web/index.html` in a browser, or deploy the repo to Vercel.
