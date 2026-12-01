import firehouse.Difficulty;
import firehouse.EndFireStation;
import firehouse.FireStation;
import firehouse.Gear;
import firehouse.HighScores;
import firehouse.Inventory;
import firehouse.Mission;
import firehouse.ShiftTimer;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Set;

/**
 * Simulates one full Easy shift the same way the terminal game does:
 * gear up, three calls, douse the station, then record a score.
 */
public final class CompleteShiftSim {
    public static void main(String[] args) {
        Difficulty difficulty = Difficulty.EASY;
        ShiftTimer timer = new ShiftTimer(difficulty.shiftMinutes());

        FireStation station = new FireStation();
        Inventory inventory = new Inventory();
        collectGear(station, inventory, timer);
        if (!inventory.hasAllRequired()) {
            throw new IllegalStateException("Gear incomplete: " + inventory.missingSummary());
        }
        System.out.println("gear-ok remaining=" + timer.remainingMinutes());

        for (int call = 1; call <= 3; call++) {
            clearMission(new Mission(difficulty), timer, difficulty);
            System.out.println("call-" + call + "-ok remaining=" + timer.remainingMinutes());
        }

        clearEndStation(new EndFireStation(), timer);
        System.out.println("end-station-ok remaining=" + timer.remainingMinutes());

        int score = 100 * timer.remainingMinutes() / difficulty.shiftMinutes();
        HighScores scores = new HighScores();
        scores.record(difficulty, score);
        System.out.println("score-ok " + score + "%");
        System.out.println("COMPLETE_SHIFT_OK");
    }

    private static void collectGear(FireStation station, Inventory inventory, ShiftTimer timer) {
        String[][] route = {
                {"take", "ladder"},
                {"go", "north"},
                {"take", "suit"},
                {"go", "south"},
                {"go", "east"},
                {"take", "keys"},
                {"go", "west"},
                {"go", "west"},
                {"take", "crowbar"},
                {"go", "east"},
        };
        for (String[] step : route) {
            spend(timer);
            if (step[0].equals("take")) {
                Gear gear = Gear.fromCommand(step[1]);
                station.take(gear);
                inventory.add(gear);
            } else {
                station.go(step[1]);
            }
        }
    }

    private static void clearMission(Mission mission, ShiftTimer timer, Difficulty difficulty) {
        ShiftTimer scene = new ShiftTimer(difficulty.scenarioLimitMinutes());
        String entrance = mission.current().id();
        Map<String, Map<String, String>> graph = exploreMission(mission);
        spend(timer);
        spend(scene);

        while (mission.remainingPeople() > 0) {
            String target = null;
            for (String id : graph.keySet()) {
                walkMission(mission, graph, id);
                spend(timer);
                spend(scene);
                if (mission.peopleInCurrentRoom() > 0) {
                    target = id;
                    break;
                }
            }
            if (target == null) {
                throw new IllegalStateException("No victims left to path to, but remaining="
                        + mission.remainingPeople());
            }
            while (mission.peopleInCurrentRoom() > 0) {
                mission.rescuePeopleInCurrentRoom();
                spend(timer);
                spend(scene);
            }
        }
        walkMission(mission, graph, entrance);
        spend(timer);
        spend(scene);
        if (timer.isExpired() || scene.isExpired()) {
            throw new IllegalStateException("Timers expired clearing mission " + mission.layoutName());
        }
    }

    private static void clearEndStation(EndFireStation station, ShiftTimer timer) {
        String entrance = station.current().id();
        Map<String, Map<String, String>> graph = exploreStation(station);
        for (String id : graph.keySet()) {
            walkStation(station, graph, id);
            spend(timer);
            if (station.current().isOnFire()) {
                station.douseCurrentRoom();
                spend(timer);
            }
        }
        walkStation(station, graph, entrance);
        spend(timer);
        if (!station.allRoomsDoused() || timer.isExpired()) {
            throw new IllegalStateException("End station clear failed");
        }
    }

    private static void spend(ShiftTimer timer) {
        timer.spendCommand();
        if (timer.isExpired()) {
            throw new IllegalStateException("Shift timer expired during simulation");
        }
    }

    private static Map<String, Map<String, String>> exploreMission(Mission mission) {
        Map<String, Map<String, String>> graph = new HashMap<>();
        dfsMission(mission, graph);
        return graph;
    }

    private static void dfsMission(Mission mission, Map<String, Map<String, String>> graph) {
        String id = mission.current().id();
        if (graph.containsKey(id)) {
            return;
        }
        Map<String, String> exits = new HashMap<>(mission.current().exits());
        graph.put(id, exits);
        for (Map.Entry<String, String> exit : exits.entrySet()) {
            if (graph.containsKey(exit.getValue())) {
                continue;
            }
            mission.go(exit.getKey());
            dfsMission(mission, graph);
            mission.go(opposite(exit.getKey()));
        }
    }

    private static Map<String, Map<String, String>> exploreStation(EndFireStation station) {
        Map<String, Map<String, String>> graph = new HashMap<>();
        dfsStation(station, graph);
        return graph;
    }

    private static void dfsStation(EndFireStation station, Map<String, Map<String, String>> graph) {
        String id = station.current().id();
        if (graph.containsKey(id)) {
            return;
        }
        Map<String, String> exits = new HashMap<>(station.current().exits());
        graph.put(id, exits);
        for (Map.Entry<String, String> exit : exits.entrySet()) {
            if (graph.containsKey(exit.getValue())) {
                continue;
            }
            station.go(exit.getKey());
            dfsStation(station, graph);
            station.go(opposite(exit.getKey()));
        }
    }

    private static void walkMission(Mission mission, Map<String, Map<String, String>> graph, String target) {
        for (String dir : path(graph, mission.current().id(), target)) {
            mission.go(dir);
        }
    }

    private static void walkStation(EndFireStation station, Map<String, Map<String, String>> graph, String target) {
        for (String dir : path(graph, station.current().id(), target)) {
            station.go(dir);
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
            for (Map.Entry<String, String> e : graph.get(id).entrySet()) {
                if (seen.add(e.getValue())) {
                    parent.put(e.getValue(), id);
                    parentDir.put(e.getValue(), e.getKey());
                    q.add(e.getValue());
                }
            }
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
}
