package firehouse;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Burning station layout for the final call of the shift.
 * Every room starts on fire. The player has to douse them all and leave from the bay.
 */
public final class EndFireStation {
    private final Map<String, Room> rooms = new LinkedHashMap<>();
    private Room current;

    /**
     * Builds the expanded station floorplan with every room burning.
     * Hallways run through the locker so the map stays continuous.
     */
    public EndFireStation() {
        Room bay = add(new Room("bay", "Apparatus Bay",
                "The truck bay. Hoses hang on the wall, smoldering. Sirens wail."));
        Room locker = add(new Room("locker", "Locker Room",
                "Rows of lockers and a bench. The smoke is thick, the air is hot and heavy."));
        Room office = add(new Room("office", "Duty Office",
                "A cluttered desk, a radio, and a key rack are smoldering by the door."));
        Room supply = add(new Room("supply", "Supply Closet",
                "Smoke billows from shelves of tools, nozzles, and spare fittings."));
        Room kitchen = add(new Room("kitchen", "Kitchen",
                "A small kitchen off the bay. The tables are covered in ash."));
        Room bathroom = add(new Room("bathroom", "Bathroom",
                "A small bathroom with a sink and toilet. The mirror is cracked and the tiles are stained."));
        Room hallwayeast = add(new Room("hallwayeast", "East Hallway",
                "A long hallway with doors on either side. The smoke is thick, the air is hot and heavy."));
        Room hallwaywest = add(new Room("hallwaywest", "West Hallway",
                "A long hallway with doors on either side. The smoke is thick, the air is hot and heavy."));
        Room meeting = add(new Room("meeting", "Meeting Room",
                "A large room with a long table and chairs. Smoke fills the room, making it hard to see."));
        Room reception = add(new Room("reception", "Reception",
                "A small reception area with a desk and chairs. The light is flickering, and the smoke is thick."));
        Room showers = add(new Room("showers", "Showers",
                "A row of showers with a bench. The floor is wet and slippery."));
        Room laundry = add(new Room("laundry", "Laundry Room",
                "A small room with a washer and dryer. The smell of smoke is strong."));
        Room living = add(new Room("living", "Living Quarters",
                "A small living area with a couch and TV. The TV is playing static."));
        Room sleeping = add(new Room("sleeping", "Sleeping Quarters",
                "A small sleeping area with bunk beds. The smoke is thick, the air is hot and heavy."));

        bay.determineOnFire(true);
        locker.determineOnFire(true);
        office.determineOnFire(true);
        supply.determineOnFire(true);
        kitchen.determineOnFire(true);
        bathroom.determineOnFire(true);
        hallwayeast.determineOnFire(true);
        hallwaywest.determineOnFire(true);
        meeting.determineOnFire(true);
        reception.determineOnFire(true);
        showers.determineOnFire(true);
        laundry.determineOnFire(true);
        living.determineOnFire(true);
        sleeping.determineOnFire(true);

        // Bay cross, then a continuous hallway row through the locker
        linkBothWays(bay, "north", locker);
        linkBothWays(bay, "east", office);
        linkBothWays(bay, "west", supply);
        linkBothWays(bay, "south", kitchen);
        linkBothWays(supply, "north", hallwaywest);
        linkBothWays(hallwaywest, "east", locker);
        linkBothWays(locker, "east", hallwayeast);
        linkBothWays(hallwaywest, "north", bathroom);
        linkBothWays(bathroom, "west", showers);
        linkBothWays(hallwaywest, "west", laundry);
        linkBothWays(hallwayeast, "east", meeting);
        linkBothWays(meeting, "east", reception);
        linkBothWays(hallwayeast, "north", living);
        linkBothWays(living, "east", sleeping);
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
     * The end station does not place gear, so this usually returns {@code null}.
     *
     * @param gear item the player asked for
     * @return the gear when it was here, otherwise {@code null}
     */
    public Gear take(Gear gear) {
        return current.take(gear);
    }

    /** Registers a room and returns it for wiring. */
    private Room add(Room room) {
        rooms.put(room.id(), room);
        return room;
    }

    /**
     * Links two rooms both ways.
     *
     * @param a               room we are leaving
     * @param directionFromA  direction from {@code a} toward {@code b}
     * @param b               room we reach
     */
    private static void linkBothWays(Room a, String directionFromA, Room b) {
        a.link(directionFromA, b.id());
        b.link(oppositeDirection(directionFromA), a.id());
    }

    /** @return the opposite compass word */
    private static String oppositeDirection(String direction) {
        switch (direction) {
            case "north": return "south";
            case "south": return "north";
            case "east":  return "west";
            case "west":  return "east";
            default: throw new IllegalArgumentException("Unknown direction: " + direction);
        }
    }

    /**
     * Puts out the fire in the current room.
     *
     * @return {@code true} if there was a fire to douse
     */
    public boolean douseCurrentRoom() {
        return current.douse();
    }

    /** @return how many rooms are still burning */
    public int burningRoomCount() {
        int count = 0;
        for (Room room : rooms.values()) {
            if (room.isOnFire()) {
                count++;
            }
        }
        return count;
    }

    /** @return {@code true} when every room is clear */
    public boolean allRoomsDoused() {
        return burningRoomCount() == 0;
    }
}
