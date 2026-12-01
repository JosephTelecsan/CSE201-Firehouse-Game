package firehouse;

import java.util.Map;

/**
 * Main loop for the terminal Firehouse game.
 * We run the menu, then gear up, three neighborhood calls, and the burning station finale.
 */
public final class Game {
    private final TextEngine text;
    private final HighScores highScores = new HighScores();

    /**
     * @param text console we print to and read commands from
     */
    public Game(TextEngine text) {
        this.text = text;
    }

    /**
     * Keeps showing the main menu until the player quits.
     * Choosing new game starts a full shift.
     */
    public void run() {
        boolean running = true;
        while (running) {
            printIntro();
            String command = text.readCommand("> ");
            if (command.isEmpty()) {
                continue;
            }
            switch (command) {
                case "1":
                case "new":
                case "new game":
                case "start":
                    startShift();
                    break;
                case "2":
                case "scores":
                case "high scores":
                    printHighScores();
                    break;
                case "3":
                case "exit":
                case "quit":
                    running = false;
                    break;
                case "help":
                    printMenuHelp();
                    break;
                default:
                    text.println("Unknown command. Type help for options.");
                    break;
            }
        }
        text.println("Shift desk closed.");
    }

    /** Prints the best saved percent for each difficulty. */
    private void printHighScores() {
        text.println("HIGH SCORES");
        for (Difficulty difficulty : Difficulty.values()) {
            text.println(difficulty.label() + ": " + highScores.get(difficulty));
        }
    }

    /** Title screen and the three menu choices. */
    private void printIntro() {
        text.println("FIRE HOUSE");
        text.println("");
        text.println("You start at the firehouse. Gear up, take neighborhood calls, and finish the shift before time runs out.");
        text.println("");
        text.println("1) New game");
        text.println("2) High scores");
        text.println("3) Exit");
    }

    /** Help text while we are still on the main menu. */
    private void printMenuHelp() {
        text.println("Commands: new game, scores, help, exit");
        text.println("Difficulty: not selected");
        text.println("Time remaining: shift has not started");
    }

    /**
     * Runs one full shift after difficulty is chosen.
     * Order is firehouse gear up, three missions, then the end station fire.
     */
    private void startShift() {
        Difficulty difficulty = chooseDifficulty();
        if (difficulty == null) {
            return;
        }
        ShiftTimer timer = new ShiftTimer(difficulty.shiftMinutes());
        text.println("Shift started. Difficulty: " + difficulty.label()
                + ". Time remaining: " + timer.remainingMinutes() + " min.");
        text.println("Find your gear in the firehouse before you embark.");
        text.println("Type help for commands.");
        boolean embarked = runFirehouse(difficulty, timer);
        if (!embarked || timer.isExpired()) {
            return;
        }

        for (int call = 1; call <= 3; call++) {
            if (!runMission(difficulty, timer)) {
                return;
            }
            if (timer.isExpired()) {
                return;
            }
        }

        if (!runEndFireStation(difficulty, timer) || timer.isExpired()) {
            return;
        }

        int used = difficulty.shiftMinutes() - timer.remainingMinutes();
        int score = 100 * timer.remainingMinutes() / difficulty.shiftMinutes();
        text.println("");
        text.println("SHIFT FINISHED!");
        text.println("Difficulty: " + difficulty.label());
        text.println("Minutes used: " + used + " / " + difficulty.shiftMinutes());
        text.println("Final score: " + score + "%");
        if (highScores.record(difficulty, score)) {
            text.println("New " + difficulty.label() + " high score!");
        }
    }
    
    /**
     * One neighborhood rescue call.
     * The player must find every victim and leave from the entrance before either clock runs out.
     *
     * @return {@code true} when the call is cleared
     */
    private boolean runMission(Difficulty difficulty, ShiftTimer timer) {
    	Mission mission = new Mission(difficulty);
    	ShiftTimer scenarioTimer = new ShiftTimer(difficulty.scenarioLimitMinutes());
    	
        text.println("");
    	text.println("!!!DISPATCH CALL!!!");
    	text.println("Structure: " + mission.layoutName());
    	text.println("Reports indicate " + mission.totalPeople() + " people trapped inside.");
    	text.println("Scene time limit: " + scenarioTimer.remainingMinutes() + " minutes.");
    	text.println("Type rescue when you find someone, and return to the entrance once clear.");
    	text.println("");
    	
    	String entranceId = mission.current().id();
    	lookHouse(mission);
    	
        while (!timer.isExpired() && !scenarioTimer.isExpired()) {
            String exit = mission.directionToExit();
            if (exit == null) {
                text.println("Exit: You are at the entrance.");
            } else {
                text.println("Exit: " + exit);
            }

            String command = text.readCommand("> ");
            if (command.isEmpty()) {
                continue;
            }

            text.println("");
            text.println("*******************************************");
            timer.spendCommand();
            scenarioTimer.spendCommand();

            if (timer.isExpired() || scenarioTimer.isExpired()) {
                text.println("Mission failed. The fire overwhelmed the structure before you could finish.");
                return false;
            }

            if (command.equals("help")) {
                printMissionHelp(mission, timer, scenarioTimer);
                continue;
            }
            if (command.equals("quit") || command.equals("exit")) {
                text.println("You aborted the rescue.");
                return false;
            }
            if (command.equals("look") || command.equals("l")) {
                lookHouse(mission);
                continue;
            }
            if (command.startsWith("go ") || command.startsWith("move ")) {
                moveHouse(mission, command.substring(command.indexOf(' ') + 1).trim());
                continue;
            }
            if (normalizeDirection(command) != null) {
                moveHouse(mission, command);
                continue;
            }
            if (command.equals("rescue")) {
                rescuePeople(mission);
                if (mission.remainingPeople() == 0) {
                    text.println("All people accounted for! Head back to the entrance and type leave to finish.");
                }
                continue;
            }
            if (command.equals("leave")) {
                if (!mission.current().id().equals(entranceId)) {
                    text.println("You must return to the entrance before exiting the building.");
                } else if (mission.remainingPeople() > 0) {
                    text.println("There are still " + mission.remainingPeople() + " people trapped inside!");
                } else {
                    text.println("Mission complete! All " + mission.totalPeople()
                            + " people rescued with " + timer.remainingMinutes() + " shift min remaining.");
                    return true;
                }
                continue;
            }

            text.println("Unknown command. Type help for options.");
        }
        text.println("Mission failed. The fire overwhelmed the structure before you could finish.");
        return false;
    }

    /** Describes the current mission room, victims here, and doors. */
    private void lookHouse(Mission mission) {
        Room room = mission.current();
        text.println(room.name());
        text.println(room.description());

        int peopleHere = mission.peopleInCurrentRoom();
        if (peopleHere == 1) {
            text.println("ALERT: You spot 1 trapped person here! Type 'rescue' to save them.");
        } else if (peopleHere > 1) {
            text.println("ALERT: You spot " + peopleHere + " trapped people here! Type 'rescue' to save one.");
        }

        StringBuilder exits = new StringBuilder("Doors: ");
        boolean firstExit = true;
        for (String direction : room.exits().keySet()) {
            if (!firstExit) {
                exits.append(", ");
            }
            exits.append(direction);
            firstExit = false;
        }
        text.println(exits.toString());
    }

    /** Walks one step inside the mission building when the door exists. */
    private void moveHouse(Mission mission, String rawDirection) {
        String direction = normalizeDirection(rawDirection);
        if (direction == null || !mission.go(direction)) {
            text.println("You cannot go that way.");
            return;
        }
        lookHouse(mission);
    }

    /** Saves one person from the current room if anyone is here. */
    private void rescuePeople(Mission mission) {
        if (mission.rescuePeopleInCurrentRoom()) {
            int rescued = mission.totalPeople() - mission.remainingPeople();
            text.println("You guided a person to safety! (" + rescued + "/" + mission.totalPeople() + " rescued)");
        } else {
            text.println("There is no one here to rescue.");
        }
    }

    /** Help text during a neighborhood call. */
    private void printMissionHelp(Mission mission, ShiftTimer shiftTimer, ShiftTimer scenarioTimer) {
        text.println("Commands: look, go <direction>, rescue, leave, help, quit");
        text.println("Directions: north, south, east, west");
        text.println("Victims remaining inside: " + mission.remainingPeople() + " / " + mission.totalPeople());
        text.println("Scene time remaining: " + scenarioTimer.remainingMinutes() + " min");
        text.println("Shift time remaining: " + shiftTimer.remainingMinutes() + " min");
    }
    
    /**
     * Opening phase: search the station and pick up every required gear piece.
     *
     * @return {@code true} when the player embarks with a full kit
     */
    private boolean runFirehouse(Difficulty difficulty, ShiftTimer timer) {
        FireStation station = new FireStation();
        Inventory inventory = new Inventory();
        look(station.current());

        while (!timer.isExpired()) {
            String command = text.readCommand("> ");
            if (command.isEmpty()) {
                continue;
            }
            text.println("");
            text.println("~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~");
            timer.spendCommand();
            if (timer.isExpired()) {
                text.println("Shift failed. Time ran out.");
                return false;
            }

            if (command.equals("help")) {
                printFirehouseHelp(difficulty, timer, inventory);
                continue;
            }
            if (command.equals("quit") || command.equals("exit")) {
                text.println("You left the shift.");
                return false;
            }
            if (command.equals("look") || command.equals("l")) {
                look(station.current());
                continue;
            }
            if (command.equals("inventory") || command.equals("inv") || command.equals("i")) {
                text.println("Inventory: " + inventory.summary());
                continue;
            }
            if (command.startsWith("go ") || command.startsWith("move ")) {
                move(station, command.substring(command.indexOf(' ') + 1).trim());
                continue;
            }
            if (normalizeDirection(command) != null) {
                move(station, command);
                continue;
            }
            if (command.startsWith("take ") || command.startsWith("get ") || command.startsWith("grab ")) {
                String itemName = command.substring(command.indexOf(' ') + 1).trim();
                takeGear(station, inventory, itemName);
                continue;
            }
            if (command.equals("embark") || command.equals("leave") || command.equals("truck")
                    || command.equals("dispatch")) {
                if (!inventory.hasAllRequired()) {
                    text.println("You still need: " + inventory.missingSummary() + ".");
                } else {
                    text.println("All gear secured. Ready for shift dispatch.");
                    return true;
                }
                continue;
            }

            text.println("Unknown command. Type help for options.");
        }
        return false;
    }
    
    /** Describes a firehouse room, gear on the floor, and doors. */
    private void look(Room room) {
        text.println(room.name());
        text.println(room.description());
        if (room.gearHere().isEmpty()) {
            text.println("You see no gear here.");
        } else {
            StringBuilder gearLine = new StringBuilder("You see: ");
            boolean first = true;
            for (Gear gear : room.gearHere()) {
                if (!first) {
                    gearLine.append(", ");
                }
                gearLine.append(gear.label());
                first = false;
            }
            text.println(gearLine.toString());
        }
        StringBuilder exits = new StringBuilder("Doors: ");
        boolean firstExit = true;
        for (Map.Entry<String, String> exit : room.exits().entrySet()) {
            if (!firstExit) {
                exits.append(", ");
            }
            exits.append(exit.getKey());
            firstExit = false;
        }
        text.println(exits.toString());
    }

    /** Moves a named gear piece from the current station room into inventory. */
    private void takeGear(FireStation station, Inventory inventory, String itemName) {
        Gear gear = Gear.fromCommand(itemName);
        if (gear == null) {
            text.println("That is not essential gear.");
            return;
        }
        if (inventory.has(gear)) {
            text.println("You already have the " + gear.label() + ".");
            return;
        }
        if (station.take(gear) == null) {
            text.println("There is no " + gear.label() + " here.");
            return;
        }
        inventory.add(gear);
        text.println("Taken: " + gear.label() + ".");
        if (inventory.hasAllRequired()) {
            text.println("Gear complete. Type embark when you are ready to leave.");
        }
    }

    /** Walks one step inside the starting firehouse. */
    private void move(FireStation station, String rawDirection) {
        String direction = normalizeDirection(rawDirection);
        if (direction == null || !station.go(direction)) {
            text.println("You cannot go that way.");
            return;
        }
        look(station.current());
    }

    /**
     * Turns short or long direction words into a canonical compass string.
     *
     * @return {@code north}/{@code south}/{@code east}/{@code west}, or {@code null}
     */
    private static String normalizeDirection(String command) {
        switch (command) {
            case "n":
            case "north":
                return "north";
            case "s":
            case "south":
                return "south";
            case "e":
            case "east":
                return "east";
            case "w":
            case "west":
                return "west";
            default:
                return null;
        }
    }

    /**
     * Asks for easy, normal, or hard before the shift clock starts.
     *
     * @return the chosen difficulty, or {@code null} if the player backs out
     */
    private Difficulty chooseDifficulty() {
        text.println("Select difficulty: easy, normal, hard");
        while (true) {
            String command = text.readCommand("> ");
            if (command.isEmpty()) {
                continue;
            }
            if (command.equals("back") || command.equals("quit") || command.equals("exit")) {
                return null;
            }
            if (command.equals("help")) {
                text.println("Commands: easy, normal, hard, back");
                text.println("Difficulty: not selected");
                text.println("Time remaining: shift has not started");
                continue;
            }
            Difficulty difficulty = Difficulty.fromCommand(command);
            if (difficulty == null) {
                text.println("Choose easy, normal, or hard.");
                continue;
            }
            return difficulty;
        }
    }

    /** Help text during the gear up phase. */
    private void printFirehouseHelp(Difficulty difficulty, ShiftTimer timer, Inventory inventory) {
        text.println("Commands: look, go <direction>, take <gear>, inventory, embark, help, quit");
        text.println("Directions: north, south, east, west");
        text.println("Gear needed: turnout suit, crowbar, ladder, keys");
        text.println("Inventory: " + inventory.summary());
        text.println("Still need: " + inventory.missingSummary());
        text.println("Difficulty: " + difficulty.label());
        text.println("Time remaining: " + timer.remainingMinutes() + " min");
    }

    /**
     * Final phase: the station itself is on fire.
     * Douse every room, then leave from the bay entrance.
     *
     * @return {@code true} when the station is clear and the player exits
     */
    private boolean runEndFireStation(Difficulty difficulty, ShiftTimer timer) {
        EndFireStation station = new EndFireStation();
        String entranceId = station.current().id();

        text.println("");
        text.println("!!!RADIO CALL!!!");
        text.println("The firehouse is on fire! Return to the station and make sure every room is out.");
        text.println("Difficulty: " + difficulty.label()
                + ". Shift time remaining: " + timer.remainingMinutes() + " min.");
        text.println("Type douse in each burning room, then leave from the entrance.");
        text.println("");
        lookEndStation(station);

        while (!timer.isExpired()) {
            String command = text.readCommand("> ");
            if (command.isEmpty()) {
                continue;
            }
            text.println("");
            text.println("*******************************************");
            timer.spendCommand();
            if (timer.isExpired()) {
                text.println("Shift failed. Time ran out.");
                return false;
            }

            if (command.equals("help")) {
                text.println("Commands: look, go <direction>, douse, leave, help, quit");
                text.println("Rooms still on fire: " + station.burningRoomCount());
                text.println("Difficulty: " + difficulty.label());
                text.println("Time remaining: " + timer.remainingMinutes() + " min");
                continue;
            }
            if (command.equals("quit") || command.equals("exit")) {
                text.println("You left the shift.");
                return false;
            }
            if (command.equals("look") || command.equals("l")) {
                lookEndStation(station);
                continue;
            }
            if (command.startsWith("go ") || command.startsWith("move ")) {
                moveEndStation(station, command.substring(command.indexOf(' ') + 1).trim());
                continue;
            }
            if (normalizeDirection(command) != null) {
                moveEndStation(station, command);
                continue;
            }
            if (command.equals("douse")) {
                if (station.douseCurrentRoom()) {
                    int remaining = station.burningRoomCount();
                    text.println("You doused the flames in " + station.current().name() + ".");
                    if (remaining == 0) {
                        text.println("Every room is doused! Head back to the entrance and type leave.");
                    } else {
                        text.println(remaining + " room(s) still on fire.");
                    }
                } else {
                    text.println(station.current().name() + " is already doused.");
                }
                continue;
            }
            if (command.equals("leave")) {
                if (!station.current().id().equals(entranceId)) {
                    text.println("Return to the entrance before leaving.");
                } else if (!station.allRoomsDoused()) {
                    text.println("You cannot leave yet, there are still "
                            + station.burningRoomCount() + " room(s) on fire!");
                } else {
                    text.println("All rooms doused and you made it out with "
                            + timer.remainingMinutes() + " shift min remaining!");
                    return true;
                }
                continue;
            }

            text.println("Unknown command. Type help for options.");
        }
        text.println("Shift failed. Time ran out.");
        return false;
    }

    /** Describes the current end station room and whether it is still burning. */
    private void lookEndStation(EndFireStation station) {
        Room room = station.current();
        text.println(room.name() + (room.isOnFire() ? " [ON FIRE]" : " [DOUSED]"));
        text.println(room.description());

        StringBuilder exits = new StringBuilder("Exits: ");
        boolean firstExit = true;
        for (String direction : room.exits().keySet()) {
            if (!firstExit) {
                exits.append(", ");
            }
            exits.append(direction);
            firstExit = false;
        }
        text.println(exits.toString());
    }

    /** Walks one step inside the burning station. */
    private void moveEndStation(EndFireStation station, String rawDirection) {
        String direction = normalizeDirection(rawDirection);
        if (direction == null || !station.go(direction)) {
            text.println("You cannot go that way.");
            return;
        }
        lookEndStation(station);
    }
}
