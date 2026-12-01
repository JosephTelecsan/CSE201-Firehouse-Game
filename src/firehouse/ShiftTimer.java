package firehouse;

/**
 * Minutes left on a clock.
 * We use one timer for the whole shift and sometimes a second one for a single scene.
 */
public final class ShiftTimer {
    private int remainingMinutes;

    /**
     * Starts a timer with the given number of minutes on the clock.
     *
     * @param shiftMinutes starting time; usually comes from {@link Difficulty}
     */
    public ShiftTimer(int shiftMinutes) {
        remainingMinutes = shiftMinutes;
    }

    /** @return minutes still left (never below zero after {@link #spendCommand()}) */
    public int remainingMinutes() {
        return remainingMinutes;
    }

    /** @return {@code true} when the clock has hit zero */
    public boolean isExpired() {
        return remainingMinutes <= 0;
    }

    /**
     * One submitted command spends one minute.
     * We clamp at zero so the clock never goes negative.
     */
    public void spendCommand() {
        remainingMinutes -= 1;
        if (remainingMinutes < 0) {
            remainingMinutes = 0;
        }
    }
}
