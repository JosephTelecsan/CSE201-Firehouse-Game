package firehouse;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

/**
 * One place on a floorplan.
 * A room keeps its exits, any gear sitting here, and whether the room is on fire.
 */
public final class Room {
    private final String id;
    private final String name;
    private final String description;
    private final Map<String, String> exits = new LinkedHashMap<>();
    private final Set<Gear> gearHere = new LinkedHashSet<>();
    private boolean onFire = false;

    /**
     * Builds a room that starts cold (not on fire) with no exits or gear.
     *
     * @param id          stable key used in exit maps (for example {@code bay})
     * @param name        short label we show the player
     * @param description flavor text printed when they look around
     */
    public Room(String id, String name, String description) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.onFire = false;
    }

    /** @return the stable id used when wiring exits */
    public String id() {
        return id;
    }

    /** @return the display name for this room */
    public String name() {
        return name;
    }

    /** @return the look text for this room */
    public String description() {
        return description;
    }

    /**
     * Adds a one way exit from this room.
     * Callers that need a two way door should link both rooms.
     *
     * @param direction compass word such as {@code north}
     * @param roomId    id of the room you reach that way
     */
    public void link(String direction, String roomId) {
        exits.put(direction, roomId);
    }

    /**
     * Puts a piece of gear in this room so the player can take it later.
     *
     * @param gear the item to leave here
     */
    public void place(Gear gear) {
        gearHere.add(gear);
    }

    /**
     * Removes gear from the room if it is still here.
     *
     * @param gear the item the player is trying to take
     * @return the gear when it was present, otherwise {@code null}
     */
    public Gear take(Gear gear) {
        return gearHere.remove(gear) ? gear : null;
    }

    /** @return unmodifiable map of direction to destination room id */
    public Map<String, String> exits() {
        return Collections.unmodifiableMap(exits);
    }

    /** @return unmodifiable set of gear currently in the room */
    public Set<Gear> gearHere() {
        return Collections.unmodifiableSet(gearHere);
    }

    /**
     * Sets whether this room is burning.
     * We use this when building end of shift layouts that start on fire.
     *
     * @param onFire {@code true} if the room should burn
     * @return the value we just stored
     */
    public boolean determineOnFire(boolean onFire) {
        this.onFire = onFire;
        return onFire;
    }

    /** @return {@code true} when the room still needs to be doused */
    public boolean isOnFire() {
        return onFire;
    }

    /**
     * Puts out the fire in this room.
     *
     * @return {@code true} if we put a fire out, {@code false} if it was already clear
     */
    public boolean douse(){
        if (!onFire) {
            return false;
        }
        onFire = false;
        return true;
    }
}
