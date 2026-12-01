package firehouse;

/**
 * Entry point for the terminal version of Firehouse.
 * We build a Game with a TextEngine and start the shift from here.
 */
public final class Main {
    /**
     * Launches the game using standard input and output.
     *
     * @param args unused; the game does not take command line flags
     */
    public static void main(String[] args) {
        new Game(new TextEngine()).run();
    }
}
