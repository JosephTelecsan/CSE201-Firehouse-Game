package firehouse;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Station layout for the gear up at the start of a shift.
 * The bay is the entrance, and each required gear piece sits in its own room.
 */
public final class FireStation {
    private final Map<String, Room> rooms = new LinkedHashMap<>();
    private Room current;

    /**
     * Builds the five room station, wires the doors, and drops gear in place.
     * We start the player in the apparatus bay.
     */
    public FireStation() {
        Room bay = add(new Room("bay", "Apparatus Bay",
                "The truck bay. Hoses hang on the wall. The engine waits with its doors shut."));
        Room locker = add(new Room("locker", "Locker Room",
                "Rows of lockers and a bench. Turnout gear usually lives here."));
        Room office = add(new Room("office", "Duty Office",
                "A cluttered desk, a radio, and a key rack by the door."));
        Room supply = add(new Room("supply", "Supply Closet",
                "Shelves of tools, nozzles, and spare fittings."));
        Room kitchen = add(new Room("kitchen", "Kitchen",
                "A small kitchen off the bay. Coffee is still warm on the counter."));

        connect(bay, "north", locker);
        connect(bay, "east", office);
        connect(bay, "west", supply);
        connect(bay, "south", kitchen);
        connect(locker, "south", bay);
        connect(office, "west", bay);
        connect(supply, "east", bay);
        connect(kitchen, "north", bay);

        bay.place(Gear.LADDER);
        locker.place(Gear.TURNOUT_SUIT);
        office.place(Gear.KEYS);
        supply.place(Gear.CROWBAR);

        current = bay;
    }

    /** @return the room the player is standing in */
    public Room current() {
        return current;
    }

    /**
     * Moves through an exit if that direction exists from the current room.
     *
     * @param direction compass word such as {@code north}
     * @return {@code true} when the move succeeded
     */
    public boolean go(String direction) {
        String nextId = current.exits().get(direction);
        if (nextId == null) {
            return false;
        }
        current = rooms.get(nextId);
        return true;
    }

    /**
     * Tries to take gear from the current room.
     *
     * @param gear item the player asked for
     * @return the gear when it was here, otherwise {@code null}
     */
    public Gear take(Gear gear) {
        return current.take(gear);
    }

    /** Registers a room in the station map and returns it for chaining. */
    private Room add(Room room) {
        rooms.put(room.id(), room);
        return room;
    }

    /** One way link used while we build matching return doors by hand. */
    private static void connect(Room from, String direction, Room to) {
        from.link(direction, to.id());
    }
}
