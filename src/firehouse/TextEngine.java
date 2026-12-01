package firehouse;

import java.io.InputStream;
import java.io.PrintStream;
import java.util.Scanner;

/**
 * Thin wrapper around the console.
 * Game code prints and reads through this so we are not tied straight to System.in everywhere.
 */
public final class TextEngine {
    private final Scanner in;
    private final PrintStream out;

    /** Uses the real terminal streams. */
    public TextEngine() {
        this(System.in, System.out);
    }

    /**
     * Lets tests or tools feed their own streams.
     *
     * @param in  where we read commands
     * @param out where we print story text
     */
    public TextEngine(InputStream in, PrintStream out) {
        this.in = new Scanner(in);
        this.out = out;
    }

    /**
     * Prints one line and advances to the next.
     *
     * @param line text to show the player
     */
    public void println(String line) {
        out.println(line);
    }

    /**
     * Shows a prompt and reads the next command in lowercase.
     * If input closes, we treat that the same as {@code quit}.
     *
     * @param prompt text written before the cursor (usually {@code > })
     * @return trimmed lowercase command text
     */
    public String readCommand(String prompt) {
        out.print(prompt);
        out.flush();
        // End of input closes the current prompt the same way as quit.
        if (!in.hasNextLine()) {
            return "quit";
        }
        return in.nextLine().trim().toLowerCase();
    }
}
