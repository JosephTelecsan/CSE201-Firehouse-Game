package firehouse;

import java.util.LinkedHashMap;
import java.util.ArrayList;
import java.util.Map;
import java.util.List;
import java.util.Random;

/**
 * One neighborhood rescue call.
 * We pick one of six fixed floorplans, place victims, and track the way back to the door.
 */
public final class Mission {
	private final Map<String, Integer> peopleByRoom = new LinkedHashMap<>();
	private final Map<String, Room> rooms = new LinkedHashMap<>();
    private final Map<String, String> exitDirections = new LinkedHashMap<>();
	private final Difficulty difficulty;
	private final String layoutName;
	private Room current;
	private final int totalPeople;

    /**
     * Builds a random call using a fresh random source.
     *
     * @param difficulty sets how many people we place
     */
	public Mission(Difficulty difficulty) {
        this(difficulty, new Random());
    }

    /**
     * Builds a call with a supplied random source (handy for tests).
     *
     * @param difficulty sets how many people we place
     * @param random     picks the layout and victim rooms
     */
    public Mission(Difficulty difficulty, Random random) {
        this.difficulty = difficulty;
        this.totalPeople = difficulty.victimsToRescue();

        // Pick 1 of the 6 fixed call layouts at random
        int layoutIndex = random.nextInt(6);
        switch (layoutIndex) {
            case 0:
                this.layoutName = "6 Tanglewood Drive";
                buildTanglewood();
                break;
            case 1:
                this.layoutName = "13 Willow Street";
                buildWillow();
                break;
            case 2:
                this.layoutName = "42 Edgefield Road";
                buildEdgefield();
                break;
            case 3:
                this.layoutName = "10 Ridgeview Court";
                buildRidgeview();
                break;
            case 4:
                this.layoutName = "Nell's Diner";
                buildDiner();
                break;
            case 5:
            default:
                this.layoutName = "Grafton Drive";
                buildGrafton();
                break;
        }

        placePeopleRandomly(random);
        computeExitDirections();
    }


    /** 6 Tanglewood Drive floorplan. */
    private void buildTanglewood() {
        Room right_foyer = add(new Room("east_foyer", "Front Foyer (East)", "Thick dark smoke is pouring out of the open front door behind you."));
        Room left_foyer = add(new Room("west_foyer", "Front Foyer (West)", "As you get further from the door the smoke gets thicker."));
        Room living_room = add(new Room("living_room", "Living Room", "The smoke is thicker here, your vission narrows."));
        Room dining_room = add(new Room("dining_room", "Dining Room", "A collapsed table blocks part of the floor. The cieling creaks."));
        Room kitchen = add(new Room("kitchen", "Kitchen", "Grease fire remnants hiss on the stove. Cabinets hang open."));
        Room utility_room = add(new Room("utility_room", "Utility Room", "You can hear the car alarm blaring from the garage in front of you."));
        Room stairs = add(new Room("stairs", "Stairs", "(North to go down) You can't see the bottom of the staircase through the smoke." ));
        Room garage = add(new Room("garage", "Garage", "The car alarm is blaring, cans of spray paint and caulk burn in the corner."));
        Room hobby_room = add(new Room("hobby_room", "Hobby Room", "A computer monitor on the desk next to you is melting from the heat."));
        Room main_bathroom = add(new Room("main_bathroom", "Main Bathroom", "The toilet seat has begun to melt; hanging on the wall are burning towels."));
        Room nancys_room = add(new Room("nancys_room", "Nancy's Room", "Theres a doll in the corner of the room. Strangely, it seems ok."));
        Room master_bedroom = add(new Room("master_bedroom", "Master Bedroom", "The master bedroom of the house. The bed is on fire, dark smoke billowing from the flames."));
        Room ensuite = add(new Room("ensuite", "En Suite Bathroom", "Smoke from the bed is pouring into the bathroom, you can hardly see."));
        Room basement = add(new Room("basement", "Basement", "The breaker is at the bottom of the stairs, it sends sparks everywhere."));
        
        // Western wing: Nancy's room sits north of the bath so it does not collide with the master bedroom
        linkBothWays(right_foyer, "west", left_foyer);
        linkBothWays(left_foyer, "south", hobby_room);
        linkBothWays(left_foyer, "west", main_bathroom);
        linkBothWays(main_bathroom, "north", nancys_room);

        // Northern wing
        linkBothWays(right_foyer, "north", living_room);
        linkBothWays(living_room, "west", master_bedroom);
        linkBothWays(master_bedroom, "north", ensuite);
        
        //Floorplan for the eastern part of the map
        linkBothWays(living_room, "east", stairs);
        linkBothWays(stairs, "north", basement);
        linkBothWays(stairs, "east", dining_room);
        linkBothWays(dining_room, "south", kitchen);
        linkBothWays(stairs, "south", utility_room);
        linkBothWays(utility_room, "south", garage);
        
        current = right_foyer;
    }

    /** 13 Willow Street floorplan, including the basement square by the stairs. */
    private void buildWillow() {
        Room living_room = add(new Room("living_room", "Living Room", "Smoke pours of the open door behind you; infront of you is a burning couch."));
        Room gym = add(new Room("gym", "Gym", "The smoke is thick in the room, the treadmill is on fire."));
        Room kitchen = add(new Room("kitchen", "Kitchen", "Grease fire remnants hiss on the stove. Cabinets hang open."));
        Room studio = add(new Room("studio", "Studio", "The room is filled with smoke and the sound of crackling flames."));
        Room master_bedroom = add(new Room("master_bedroom", "Master Bedroom", "The master bedroom of the house. The bed is on fire, dark smoke billowing from the flames."));
        Room bathroom = add(new Room("bathroom", "Bathroom", "The toilet seat has begun to melt; hanging on the wall are burning towels."));
        Room hallway_south = add(new Room("hallway_south", "South Hallway", "A long, smoke-filled hallway connecting the rooms."));
        Room hallway_north = add(new Room("hallway_north", "North Hallway", "You travel further down the hallway, the smoke is thicker here."));
        Room basement_living_room = add(new Room("basement_living_room", "Basement Living Room", "The living room of the basement. There is less smoke down here."));
        Room basement_bar = add(new Room("basement_bar", "Basement Bar", "The bar area of the basement. Bottles of alcohol are spilt, feeding flames."));
        Room basement_utility = add(new Room("basement_utility", "Basement Utility Room", "The utility room of the basement. The water heater is on fire; sparks fly from the breaker"));
        Room stairs = add(new Room("stairs", "Stairs", "The stairs leading down to the basement. The smoke is thick, you can hardly see the bottom."));

        // First floor: gym off the living room so the stair/basement wing can sit west of the hall
        linkBothWays(living_room, "north", kitchen);
        linkBothWays(living_room, "west", gym);
        linkBothWays(kitchen, "north", hallway_south);
        linkBothWays(hallway_south, "east", bathroom);
        linkBothWays(hallway_south, "west", stairs);
        linkBothWays(hallway_south, "north", hallway_north);
        linkBothWays(hallway_north, "east", studio);
        linkBothWays(hallway_north, "west", master_bedroom);

        // Basement forms a square under/ beside the stairs (cardinal-consistent)
        linkBothWays(basement_living_room, "north", stairs);
        linkBothWays(stairs, "west", basement_utility);
        linkBothWays(basement_living_room, "west", basement_bar);
        linkBothWays(basement_bar, "north", basement_utility);

        current = living_room;
    }

    /** 42 Edgefield Road floorplan. */
    private void buildEdgefield() {
        Room hallway_south = add(new Room("hallway_south", "Southern Hallway", "Smoke pours of the open door behind you.The hallway is filled with smoke and heat."));
        Room hallway_mid = add(new Room("hallway_mid", "Central Hallway", "The further you move, the more smoke fills the air."));
        Room hallway_north = add(new Room("hallway_north", "Northern Hallway", "You move even further down the hallway, the window is covered in soot"));
        Room dining_room = add(new Room("dining_room", "Dining Room", "The long dining room table has collapsed, the ceiling creaks above you."));
        Room kitchen = add(new Room("kitchen", "Kitchen", "Grease fire remnants hiss on the stove. Cabinets hang open."));
        Room living_room = add(new Room("living_room", "Living Room", "The living room is filled with smoke and flames; the couch is on fire."));
        Room attic = add(new Room("attic", "Attic", "Stifling heat traps smoke under the pitched roof."));
        Room stairs_down = add(new Room("stairs_down", "Downstairs Stairs", "The stairs leading down to the basement. The smoke is thick, you can hardly see the bottom."));
        Room basement = add(new Room("basement", "Basement", "Cooler air lingers near the floor; smoke funnels up the steps."));
        Room garage = add(new Room("garage", "Garage", "The garage is filled with smoke and flames, the smell of gasoline burning fills your mask."));
        Room utility = add(new Room("utility", "Utility Room", "A small room containing the water heater and electrical panel. The air is thick with smoke."));
        Room bathroom = add(new Room("bathroom", "Bathroom", "The bathroom is filled with smoke and heat. The mirror is cracked and the tiles are stained."));
        Room back_room = add(new Room("back_room", "Back Room", "A back room of the basement, there is no smoke here, but the heat is intense."));

        //Floorplan for the southern half of the first floor
        linkBothWays(hallway_south, "north", hallway_mid);
        linkBothWays(hallway_south, "west", living_room);
        linkBothWays(hallway_mid, "north", hallway_north);
        linkBothWays(hallway_mid, "west", kitchen);

        // Floorplan for the northern half of the first floor
        linkBothWays(kitchen, "west", utility);
        linkBothWays(kitchen, "north", bathroom);
        linkBothWays(hallway_north, "east", dining_room);
        // Garage sits east of dining; south of dining is already the stair cell
        linkBothWays(dining_room, "east", garage);
        linkBothWays(hallway_north, "north", attic);

        // Floorplan for the basement
        linkBothWays(hallway_mid, "east", stairs_down);
        linkBothWays(stairs_down, "south", basement);
        // Back room sits east of the basement so it does not collide with the entrance hallway
        linkBothWays(basement, "east", back_room);
        
        current = hallway_south;
    }

    /** 10 Ridgeview Court floorplan. */
    private void buildRidgeview() {
        Room foyer = add(new Room("foyer", "Foyer", "A tight entryway. Alarm sirens wail overhead."));
        Room dining_room = add(new Room("dining_room", "Dining Room", "Smoke fills the air. The table is on fire, the ceiling creaks."));
        Room kitchen = add(new Room("kitchen", "Kitchen", "Grease fire remnants hiss on the stove. Cabinets hang open."));
        Room living_room = add(new Room("living_room", "Living Room", "The living room is filled with smoke and flames; the couch is on fire."));
        Room basement = add(new Room("basement", "Basement", "The basement is filled with smoke and heat. The walls are damp and the floor is slippery."));
        Room master_bedroom = add(new Room("master_bedroom", "Master Bedroom", "The master bedroom of the house. The bed is on fire, smoke billowing."));
        Room walkin = add(new Room("walkin", "Walk-In Closet", "Racks of clothes smolder in the cramped space."));
        Room back_room = add(new Room("back_room", "Back Room", "A small room at the back of the closet. The smoke is thick and the heat is intense."));
        Room garage = add(new Room("garage", "Garage", "The garage is filled with smoke and flames; the cars are on fire."));
        Room bathroom = add(new Room("bathroom", "Bathroom", "The bathroom is filled with smoke and heat. The mirror is cracked and the tiles are stained."));
        Room utility = add(new Room("utility", "Utility Closet", "The water heater hisses loudly in the dark."));
        Room hallway = add(new Room("hallway", "Hallway", "A long hallway filled with smoke and heat. The floor creaks under your boots."));

        // Floorplan for the east half of the first floor
        linkBothWays(foyer, "east", kitchen);
        linkBothWays(kitchen, "east" , master_bedroom);
        linkBothWays(master_bedroom, "south", walkin);
        linkBothWays(walkin, "south", back_room);
        linkBothWays(dining_room, "north", basement);

        // Floorplan for the west half of the first floor
        linkBothWays(foyer, "west", dining_room);
        linkBothWays(dining_room, "south", living_room);
        linkBothWays(dining_room, "west", hallway);
        linkBothWays(hallway , "north", bathroom);
        linkBothWays(hallway, "south", utility);
        linkBothWays(hallway , "west", garage);

        current = foyer;
    }

    /** Nell's Diner floorplan. */
    private void buildDiner() {
        Room foyer = add(new Room("foyer", "Foyer", "Thick dark smoke curls from within the kitchen."));
        Room dining_area = add(new Room("dining_area", "Dining Area", "The tiles beneath your boots are slick with grease. The red seats are burning."));
        Room kitchen = add(new Room("kitchen", "Kitchen", "The tiles hiss, fire roaring from the industrial oven. The air is thick with smoke and heat."));
        Room counter_area = add(new Room("counter_area", "Counter Area", "The counter is cluttered with half-eaten dishes and spilled drinks."));
        Room storage = add(new Room("storage", "Storage Room", "a small room filled with ingredients and supplies, the air is thick with smoke."));
        Room walk_in = add(new Room("walk_in", "Walk-in", "The light is off and the walk-in is warm."));
        Room janitors_closet = add(new Room("janitors_closet", "Janitor's Closet", "Shelves of cleaning supplies rattle in the heat. The smell of bleach is strong."));
        Room staff_hallway_east = add(new Room("staff_hallway_east", "Staff Hallway (East)", "The hallway is filled with smoke, the tiles are slick with grease."));
        Room staff_hallway_west = add(new Room("staff_hallway_west", "Staff Hallway (West)", "The hallway is filled with smoke, the tiles are slick with grease."));
        Room staff_hallway_middle = add(new Room("staff_hallway_middle", "Staff Hallway (Middle)", "The hallway is filled with smoke, the tiles are slick with grease."));
        Room break_room = add(new Room("break_room", "Break Room", "A small room with a table and chairs, the air is thick with smoke."));
        Room managers_office = add(new Room("managers_office", "Manager's Office", "The office is filled with smoke, the papers on the desk are smoldering."));
        Room staff_bathroom = add(new Room("staff_bathroom", "Staff Bathroom", "The bathroom is filled with smoke and heat. The mirror is cracked and the tiles are stained."));
        Room hallway_south = add(new Room("hallway_south", "South Hallway", "A long hallway filled with smoke and heat. The floor creaks under your boots."));
        Room hallway_north = add(new Room("hallway_north", "North Hallway", "A long hallway filled with smoke and heat. The floor creaks under your boots."));
        Room womens_bathroom = add(new Room("womens_bathroom", "Women's Bathroom", "The bathroom is filled with smoke and heat. The mirror is cracked and the tiles are stained."));
        Room mens_bathroom = add(new Room("mens_bathroom", "Men's Bathroom", "The bathroom is filled with smoke and heat. The mirror is cracked and the tiles are stained."));

        // Customer side
        linkBothWays(foyer, "north", dining_area);
        linkBothWays(dining_area, "east", counter_area);
        linkBothWays(counter_area, "north", kitchen);
        linkBothWays(kitchen, "north", storage);
        linkBothWays(storage, "east", walk_in);

        // Staff hallway runs west from the kitchen to the guest bathrooms
        linkBothWays(kitchen, "west", staff_hallway_east);
        linkBothWays(staff_hallway_east, "west", staff_hallway_middle);
        linkBothWays(staff_hallway_middle, "west", staff_hallway_west);
        linkBothWays(staff_hallway_west, "west", hallway_south);
        linkBothWays(hallway_south, "north", hallway_north);
        linkBothWays(hallway_south, "south", womens_bathroom);
        linkBothWays(hallway_north, "west", mens_bathroom);

        // Rooms off the staff hallway
        linkBothWays(dining_area, "north", staff_hallway_east);
        linkBothWays(staff_hallway_middle, "north", break_room);
        linkBothWays(staff_hallway_east, "north", managers_office);
        linkBothWays(staff_hallway_west, "north", staff_bathroom);
        linkBothWays(staff_hallway_west, "south", janitors_closet);

        current = foyer;
    }
    
    /** Grafton Drive floorplan with downstairs and upstairs wings. */
    private void buildGrafton() {
        Room foyer = add(new Room("foyer", "Front Foyer", "Thick dark smoke curls down the main staircase. Leaking out of the open front door behind you."));
        Room living = add(new Room("living", "Living Room", "A couch smolders near the fireplace. Visibility is low."));
        Room kitchen = add(new Room("kitchen", "Kitchen", "Grease fire remnants hiss on the stove. Cabinets hang open."));
        Room diningwest = add(new Room("diningwest", "Dining Room (West)", "A collapsed table blocks part of the floor. The cieling creaks."));
        Room diningeast = add(new Room("diningeast", "Dining Room (East)", "A collapsed table blocks part of the floor. The cieling creaks."));
        Room utility = add(new Room("utility", "Utility Room", "The breaker is hissing and spitting sparks. The water heater is on fire."));
        Room library = add(new Room("library", "Library", "Books are scattered across the floor. A window is cracked open."));
        Room downstairsbath = add(new Room("downstairsbath", "Downstairs Bathroom", "Water drips from the faucet. The mirror is cracked."));
        Room workroom = add(new Room("workroom", "Work Room", "Tools are scattered across the floor. The light fixture is hanging loose."));
        Room upstairs = add(new Room("upstairs", "Upstairs Hallway", "The floorboards creak under your boots. Smoke banks heavily near the ceiling."));
        Room upstairseast = add(new Room("upstairseast", "Upstairs Hallway (East)", "The floorboards creak under your boots. Smoke banks heavily near the ceiling."));
        Room upstairssouth = add(new Room("upstairssouth", "Upstairs Hallway (South)", "The floorboards creak under your boots. Smoke banks heavily near the ceiling."));
        Room attic = add(new Room("attic", "Attic", "The attic is filled with smoke and heat. The walls are damp and the floor is slippery."));
        Room masterbath = add(new Room("masterbath", "Master Bathroom", "The mirror is cracked and the tiles are stained. The shower is on fire."));
        Room masterbed = add(new Room("masterbed", "Master Bedroom", "The bed is on fire, smoke billowing from the flames."));
        Room bedroom1 = add(new Room("bedroom1", "Twin Bedroom", "A large bedroom with two beds. Clothes are scattered across the floor."));
        Room bedroom2 = add(new Room("bedroom2", "Child Bedroom", "A small bedroom with a single bed. Toys are scattered across the floor."));
        Room staircase = add(new Room("staircase", "Staircase", "The staircase leading down to the first floor. The smoke is thick, you can hardly see."));

        // Downstairs: stair climbs east from the dining room so the upper floor can continue east
        linkBothWays(foyer, "north", diningwest);
        linkBothWays(foyer, "west", living);
        linkBothWays(foyer, "south", workroom);
        linkBothWays(living, "north", kitchen);
        linkBothWays(kitchen, "north", utility);
        linkBothWays(kitchen, "east", diningwest);
        linkBothWays(diningwest, "east", diningeast);
        linkBothWays(diningeast, "north", library);
        linkBothWays(utility, "east", downstairsbath);
        linkBothWays(diningeast, "east", staircase);
        linkBothWays(staircase, "east", upstairssouth);

        // Upstairs continues east of the staircase
        linkBothWays(upstairs, "north", masterbath);
        linkBothWays(upstairs, "west", masterbed);
        linkBothWays(upstairs, "east", upstairseast);
        linkBothWays(upstairs, "south", upstairssouth);
        linkBothWays(upstairseast, "north", bedroom1);
        linkBothWays(upstairseast, "east", attic);
        linkBothWays(upstairssouth, "east", bedroom2);

        current = foyer;
    }

    /**
     * Drops victims into random rooms that are not the entrance.
     * A room can hold more than one person.
     */
    private void placePeopleRandomly(Random random) {
        List<Room> candidateRooms = new ArrayList<>();
        for (Room room : rooms.values()) {
            if (!room.id().equals(current.id())) {
                candidateRooms.add(room);
            }
        }

        for (int i = 0; i < totalPeople; i++) {
            Room chosenRoom = candidateRooms.get(random.nextInt(candidateRooms.size()));
            peopleByRoom.merge(chosenRoom.id(), 1, Integer::sum);
        }
    }

    /** @return the room the player is standing in */
    public Room current() {
        return current;
    }

    /** @return address style name for this call */
    public String layoutName() {
        return layoutName;
    }

    /** @return difficulty this mission was built for */
    public Difficulty difficulty() {
        return difficulty;
    }

    /** @return how many rooms are on this floorplan */
    public int roomCount() {
        return rooms.size();
    }

    /** @return how many people were trapped at the start of the call */
    public int totalPeople() {
        return totalPeople;
    }

    /** @return how many people are still in the current room */
    public int peopleInCurrentRoom() {
        return peopleByRoom.getOrDefault(current.id(), 0);
    }

    /**
     * Removes one victim from the current room.
     *
     * @return {@code true} if someone was here to rescue
     */
    public boolean rescuePeopleInCurrentRoom() {
        int count = peopleInCurrentRoom();
        if (count <= 0) {
            return false;
        }
        if (count == 1) {
            peopleByRoom.remove(current.id());
        } else {
            peopleByRoom.put(current.id(), count - 1);
        }
        return true;
    }

    /** @return how many people are still somewhere in the building */
    public int remainingPeople() {
        int remaining = 0;
        for (int count : peopleByRoom.values()) {
            remaining += count;
        }
        return remaining;
    }

    /**
     * One step toward the entrance from the current room.
     *
     * @return a compass word, or {@code null} when we are already at the door
     */
    public String directionToExit() {
        return exitDirections.get(current.id());
    }

    /**
     * Moves through an exit if that direction exists.
     *
     * @param direction compass word such as {@code north}
     * @return {@code true} when the move succeeded
     */
    public boolean go(String direction) {
        String nextId = current.exits().get(direction);
        if (nextId == null) {
            return false;
        }
        current = rooms.get(nextId);
        return true;
    }

    /** Registers a room on this mission and returns it for wiring. */
    private Room add(Room room) {
        rooms.put(room.id(), room);
        return room;
    }

    /**
     * Links two rooms both ways.
     *
     * @param a              room we are leaving
     * @param directionFromA direction from {@code a} toward {@code b}
     * @param b              room we reach
     */
    private void linkBothWays(Room a, String directionFromA, Room b) {
        a.link(directionFromA, b.id());
        b.link(oppositeDirection(directionFromA), a.id());
    }

    /** BFS from the entrance so every room knows one step back toward the door. */
    private void computeExitDirections() {
        exitDirections.clear();
        List<String> queue = new ArrayList<>();
        queue.add(current.id());
        while (!queue.isEmpty()) {
            String roomId = queue.remove(0);
            Room room = rooms.get(roomId);
            for (Map.Entry<String, String> exit : room.exits().entrySet()) {
                String nextId = exit.getValue();
                if (nextId.equals(current.id()) || exitDirections.containsKey(nextId)) {
                    continue;
                }
                exitDirections.put(nextId, oppositeDirection(exit.getKey()));
                queue.add(nextId);
            }
        }
    }

    /** @return the opposite compass word */
    private static String oppositeDirection(String direction) {
        switch (direction) {
            case "north": return "south";
            case "south": return "north";
            case "east":  return "west";
            case "west":  return "east";
            default: throw new IllegalArgumentException("Unknown direction: " + direction);
        }
    }
}