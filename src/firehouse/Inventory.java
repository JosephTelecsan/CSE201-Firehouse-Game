package firehouse;

import java.util.EnumSet;
import java.util.Set;

/**
 * What the player is carrying during the firehouse gear up.
 * We treat every {@link Gear} value as required before embark.
 */
public final class Inventory {
    private final Set<Gear> items = EnumSet.noneOf(Gear.class);

    /**
     * Adds gear to the pack.
     *
     * @param gear item just taken from a room
     * @return {@code true} if it was new to the inventory
     */
    public boolean add(Gear gear) {
        return items.add(gear);
    }

    /**
     * @param gear item to check
     * @return {@code true} if we already have it
     */
    public boolean has(Gear gear) {
        return items.contains(gear);
    }

    /** @return {@code true} when every required gear piece is on hand */
    public boolean hasAllRequired() {
        return items.containsAll(EnumSet.allOf(Gear.class));
    }

    /**
     * Builds a comma separated list of what we are carrying.
     *
     * @return {@code empty} when the pack has nothing yet
     */
    public String summary() {
        if (items.isEmpty()) {
            return "empty";
        }
        StringBuilder builder = new StringBuilder();
        for (Gear gear : Gear.values()) {
            if (items.contains(gear)) {
                if (builder.length() > 0) {
                    builder.append(", ");
                }
                builder.append(gear.label());
            }
        }
        return builder.toString();
    }

    /**
     * Lists gear we still need before we can embark.
     *
     * @return comma separated labels, or {@code none} if the kit is complete
     */
    public String missingSummary() {
        StringBuilder builder = new StringBuilder();
        for (Gear gear : Gear.values()) {
            if (!items.contains(gear)) {
                if (builder.length() > 0) {
                    builder.append(", ");
                }
                builder.append(gear.label());
            }
        }
        return builder.length() == 0 ? "none" : builder.toString();
    }
}
