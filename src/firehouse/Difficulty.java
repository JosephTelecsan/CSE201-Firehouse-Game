package firehouse;

/**
 * How hard a shift runs.
 * Each level sets shift length, per call time, and how many people we need to pull out.
 */
public enum Difficulty {
    /** Longer clock, fewer victims. */
    EASY("Easy", 180, 50, 2),
    /** Default balance for a normal playthrough. */
    NORMAL("Normal", 150, 40, 3),
    /** Tight timers and more victims. */
    HARD("Hard", 120, 35, 4);

    private final String label;
    private final int shiftMinutes;
    private final int scenarioLimitMinutes;
    private final int victimsToRescue;

    Difficulty(String label, int shiftMinutes, int scenarioLimitMinutes, int victimsToRescue) {
        this.label = label;
        this.shiftMinutes = shiftMinutes;
        this.scenarioLimitMinutes = scenarioLimitMinutes;
        this.victimsToRescue = victimsToRescue;
    }

    /** @return player facing name such as {@code Normal} */
    public String label() {
        return label;
    }

    /** @return total minutes allowed for the whole shift */
    public int shiftMinutes() {
        return shiftMinutes;
    }

    /** @return minutes allowed for one call or scene before we force a fail */
    public int scenarioLimitMinutes() {
        return scenarioLimitMinutes;
    }

    /** @return how many people we must rescue on each neighborhood call */
    public int victimsToRescue() {
        return victimsToRescue;
    }

    /**
     * Turns menu text into a difficulty.
     * Accepts the words {@code easy}, {@code normal}, and {@code hard}, or {@code 1}, {@code 2}, and {@code 3}.
     *
     * @param command trimmed lowercase player input
     * @return the matching difficulty, or {@code null} if we do not recognize it
     */
    public static Difficulty fromCommand(String command) {
        switch (command) {
            case "easy":
            case "1":
                return EASY;
            case "normal":
            case "2":
                return NORMAL;
            case "hard":
            case "3":
                return HARD;
            default:
                return null;
        }
    }
}
