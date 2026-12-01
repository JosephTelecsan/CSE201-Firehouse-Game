package firehouse;

public enum Difficulty {
    EASY("Easy", 180, 50, 2),
    NORMAL("Normal", 150, 40, 3),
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

    public String label() {
        return label;
    }

    public int shiftMinutes() {
        return shiftMinutes;
    }

    public int scenarioLimitMinutes() {
        return scenarioLimitMinutes;
    }

    public int victimsToRescue() {
        return victimsToRescue;
    }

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
