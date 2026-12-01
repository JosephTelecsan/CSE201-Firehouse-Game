package firehouse;

/**
 * Essential kit we have to gather before leaving the station.
 * Each value knows the words a player can type to pick it up.
 */
public enum Gear {
    /** Turnout coat and pants. Also accepts {@code suit}. */
    TURNOUT_SUIT("turnout suit", "suit"),
    /** Pry bar for forced entry. Also accepts {@code bar}. */
    CROWBAR("crowbar", "bar"),
    /** Extension ladder we load on the truck. */
    LADDER("ladder"),
    /** Station keys. Also accepts {@code key}. */
    KEYS("keys", "key");

    private final String label;
    private final String[] aliases;

    Gear(String label, String... aliases) {
        this.label = label;
        this.aliases = aliases;
    }

    /** @return the name we print in inventory and room text */
    public String label() {
        return label;
    }

    /**
     * Matches player input to a gear item.
     * Checks the display label, the enum name with spaces, and any aliases.
     *
     * @param command trimmed lowercase text after {@code take}
     * @return the gear when we recognize it, otherwise {@code null}
     */
    public static Gear fromCommand(String command) {
        for (Gear gear : values()) {
            if (command.equals(gear.label) || command.equals(gear.name().toLowerCase().replace('_', ' '))) {
                return gear;
            }
            for (String alias : gear.aliases) {
                if (command.equals(alias)) {
                    return gear;
                }
            }
        }
        return null;
    }
}
