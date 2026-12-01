package firehouse;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.PrintWriter;
import java.util.Scanner;

/**
 * Best finish percent for each difficulty.
 * Scores live in {@code FirehouseHighScores.txt} under the user home folder.
 */
public final class HighScores {
    private final int[] best = {-1, -1, -1};
    private final File file = new File(System.getProperty("user.home"), "FirehouseHighScores.txt");

    /**
     * Loads saved scores if the file is there.
     * Missing file just means we have no records yet.
     */
    public HighScores() {
        try (Scanner input = new Scanner(file)) {
            for (int i = 0; i < best.length && input.hasNextInt(); i++) {
                best[i] = input.nextInt();
            }
        } catch (FileNotFoundException e) {
        }
    }

    /**
     * Formats the stored best for a difficulty.
     *
     * @param difficulty which column to read
     * @return a percent string, or {@code ---} when nothing is saved yet
     */
    public String get(Difficulty difficulty) {
        int score = best[difficulty.ordinal()];
        return score < 0 ? "---" : score + "%";
    }

    /**
     * Keeps a score when it beats the current best for that difficulty, then writes the file.
     *
     * @param difficulty which column to update
     * @param score      finish percent from 0 to 100
     * @return {@code true} if this was a new high score
     */
    public boolean record(Difficulty difficulty, int score) {
        int index = difficulty.ordinal();
        if (score <= best[index]) {
            return false;
        }
        best[index] = score;
        try (PrintWriter output = new PrintWriter(file)) {
            for (int value : best) {
                output.println(value);
            }
        } catch (FileNotFoundException e) {
            System.out.println("Could not save high scores.");
        }
        return true;
    }
}
