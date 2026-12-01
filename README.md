Firehouse [Joseph Telecsan, Caleb Litman, Carter Shiplett]

Text-based firehouse game. Gear up at the station, take three neighborhood calls,
then rush back when the firehouse itself catches fire. Remaining shift time becomes
your score; best scores are saved per difficulty.

Run:

```
javac -d out src/firehouse/*.java
java -cp out firehouse.Main
```

Shift loop:
1. Choose Easy / Normal / Hard
2. Collect turnout suit, crowbar, ladder, and keys
3. Clear three random calls (rescue everyone, leave from the entrance)
4. Douse every room in the burning firehouse and leave from the bay
5. Score = percent of shift time remaining
