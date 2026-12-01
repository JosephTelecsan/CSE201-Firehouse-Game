import firehouse.Difficulty;
import firehouse.EndFireStation;
import firehouse.Mission;
import firehouse.Room;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Random;
import java.util.Set;

/** Verifies call maps, end-station connectivity, and the terminal menu. */
public final class SmokeTest {
    public static void main(String[] args) {
        for (int layout = 0; layout < 6; layout++) {
            checkMissionLayout(layout);
        }
        checkEndStation();
        checkTerminalMenu();
        System.out.println("SMOKE_TEST_OK");
    }

    private static void checkMissionLayout(int layoutIndex) {
        Mission probe = new Mission(Difficulty.EASY, new LayoutRandom(layoutIndex, 0));
        String entrance = probe.current().id();
        Map<String, Map<String, String>> graph = exploreGraph(probe);
        if (graph.size() != probe.roomCount()) {
            throw new IllegalStateException(probe.layoutName()
                    + " unreachable rooms: saw " + graph.size() + " of " + probe.roomCount());
        }

        for (int seed = 0; seed < 25; seed++) {
            Mission mission = new Mission(Difficulty.HARD, new LayoutRandom(layoutIndex, seed));
            Map<String, Map<String, String>> g = exploreGraph(mission);
            if (g.size() != mission.roomCount()) {
                throw new IllegalStateException(mission.layoutName() + " seed " + seed + " incomplete map");
            }
            while (mission.remainingPeople() > 0) {
                String occupied = null;
                String here = mission.current().id();
                for (String id : g.keySet()) {
                    walk(mission, g, id);
                    if (mission.peopleInCurrentRoom() > 0) {
                        occupied = id;
                        break;
                    }
                }
                if (occupied == null) {
                    throw new IllegalStateException(mission.layoutName() + " seed " + seed + " missing victims");
                }
                walk(mission, g, occupied);
                if (!mission.rescuePeopleInCurrentRoom()) {
                    throw new IllegalStateException("rescue failed in " + occupied);
                }
                walk(mission, g, here.equals(occupied) ? entrance : here);
            }
            walk(mission, g, entrance);
            if (!mission.current().id().equals(entrance)) {
                throw new IllegalStateException(mission.layoutName() + " failed returning to entrance");
            }
        }
        System.out.println("layout-ok " + probe.layoutName() + " rooms=" + probe.roomCount());
    }

    private static void checkEndStation() {
        EndFireStation station = new EndFireStation();
        String entrance = station.current().id();
        Map<String, Map<String, String>> graph = exploreStation(station);
        if (graph.size() < 14) {
            throw new IllegalStateException("End station expected 14 rooms, saw " + graph.size());
        }
        for (String id : new ArrayList<>(graph.keySet())) {
            walkStation(station, graph, id);
            if (station.current().isOnFire() && !station.douseCurrentRoom()) {
                throw new IllegalStateException("Could not douse " + id);
            }
        }
        if (!station.allRoomsDoused()) {
            throw new IllegalStateException("Still burning: " + station.burningRoomCount());
        }
        walkStation(station, graph, entrance);
        if (!station.current().id().equals(entrance)) {
            throw new IllegalStateException("Could not return to bay");
        }
        System.out.println("end-station-ok rooms=" + graph.size());
    }

    private static void checkTerminalMenu() {
        String input = String.join("\n", "help", "scores", "new game", "back", "exit") + "\n";
        ByteArrayInputStream in = new ByteArrayInputStream(input.getBytes(StandardCharsets.UTF_8));
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        PrintStream oldOut = System.out;
        java.io.InputStream oldIn = System.in;
        try {
            System.setIn(in);
            System.setOut(new PrintStream(out, true, StandardCharsets.UTF_8));
            firehouse.Main.main(new String[0]);
        } finally {
            System.setIn(oldIn);
            System.setOut(oldOut);
        }
        String text = out.toString(StandardCharsets.UTF_8);
        if (!text.contains("FIRE HOUSE") || !text.contains("HIGH SCORES") || !text.contains("Shift desk closed")) {
            throw new IllegalStateException("Menu smoke output unexpected:\n" + text);
        }
        System.out.println("menu-ok");
    }

    private static Map<String, Map<String, String>> exploreGraph(Mission mission) {
        Map<String, Map<String, String>> graph = new HashMap<>();
        String start = mission.current().id();
        dfsMission(mission, graph, start);
        walk(mission, graph, start);
        return graph;
    }

    private static void dfsMission(Mission mission, Map<String, Map<String, String>> graph, String fromId) {
        if (graph.containsKey(fromId)) {
            return;
        }
        Map<String, String> exits = new HashMap<>(mission.current().exits());
        graph.put(fromId, exits);
        for (Map.Entry<String, String> exit : exits.entrySet()) {
            if (graph.containsKey(exit.getValue())) {
                continue;
            }
            if (!mission.go(exit.getKey())) {
                throw new IllegalStateException("bad exit " + exit.getKey() + " from " + fromId);
            }
            dfsMission(mission, graph, exit.getValue());
            if (!mission.go(opposite(exit.getKey()))) {
                throw new IllegalStateException("cannot return from " + exit.getValue());
            }
        }
    }

    private static Map<String, Map<String, String>> exploreStation(EndFireStation station) {
        Map<String, Map<String, String>> graph = new HashMap<>();
        String start = station.current().id();
        dfsStation(station, graph, start);
        walkStation(station, graph, start);
        return graph;
    }

    private static void dfsStation(EndFireStation station, Map<String, Map<String, String>> graph, String fromId) {
        if (graph.containsKey(fromId)) {
            return;
        }
        Map<String, String> exits = new HashMap<>(station.current().exits());
        graph.put(fromId, exits);
        for (Map.Entry<String, String> exit : exits.entrySet()) {
            if (graph.containsKey(exit.getValue())) {
                continue;
            }
            if (!station.go(exit.getKey())) {
                throw new IllegalStateException("bad station exit " + exit.getKey());
            }
            dfsStation(station, graph, exit.getValue());
            if (!station.go(opposite(exit.getKey()))) {
                throw new IllegalStateException("cannot return station from " + exit.getValue());
            }
        }
    }

    private static void walk(Mission mission, Map<String, Map<String, String>> graph, String target) {
        List<String> dirs = path(graph, mission.current().id(), target);
        for (String dir : dirs) {
            if (!mission.go(dir)) {
                throw new IllegalStateException("mission walk failed on " + dir);
            }
        }
    }

    private static void walkStation(EndFireStation station, Map<String, Map<String, String>> graph, String target) {
        List<String> dirs = path(graph, station.current().id(), target);
        for (String dir : dirs) {
            if (!station.go(dir)) {
                throw new IllegalStateException("station walk failed on " + dir);
            }
        }
    }

    private static List<String> path(Map<String, Map<String, String>> graph, String start, String target) {
        if (start.equals(target)) {
            return List.of();
        }
        Map<String, String> parent = new HashMap<>();
        Map<String, String> parentDir = new HashMap<>();
        Queue<String> q = new ArrayDeque<>();
        Set<String> seen = new HashSet<>();
        q.add(start);
        seen.add(start);
        while (!q.isEmpty()) {
            String id = q.remove();
            Map<String, String> exits = graph.get(id);
            if (exits == null) {
                continue;
            }
            for (Map.Entry<String, String> e : exits.entrySet()) {
                if (seen.add(e.getValue())) {
                    parent.put(e.getValue(), id);
                    parentDir.put(e.getValue(), e.getKey());
                    q.add(e.getValue());
                }
            }
        }
        if (!seen.contains(target)) {
            throw new IllegalStateException("No path " + start + " -> " + target);
        }
        List<String> dirs = new ArrayList<>();
        for (String at = target; !at.equals(start); at = parent.get(at)) {
            dirs.add(0, parentDir.get(at));
        }
        return dirs;
    }

    private static String opposite(String direction) {
        switch (direction) {
            case "north": return "south";
            case "south": return "north";
            case "east": return "west";
            case "west": return "east";
            default: throw new IllegalArgumentException(direction);
        }
    }

    private static final class LayoutRandom extends Random {
        private final int layoutIndex;
        private final Random placement;
        private boolean layoutConsumed;

        LayoutRandom(int layoutIndex, int placementSeed) {
            this.layoutIndex = layoutIndex;
            this.placement = new Random(placementSeed);
        }

        @Override
        public int nextInt(int bound) {
            if (!layoutConsumed && bound == 6) {
                layoutConsumed = true;
                return layoutIndex;
            }
            return placement.nextInt(bound);
        }
    }
}
