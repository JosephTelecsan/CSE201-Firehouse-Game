/* Layout definitions ported from the Java game. Loaded as Twine/SugarCube story JavaScript. */
setup.Maps = (() => {
  const OPP = { north: "south", south: "north", east: "west", west: "east" };

  function room(id, name, description, extras = {}) {
    return { id, name, description, exits: {}, gear: [], people: 0, onFire: false, ...extras };
  }

  function link(rooms, a, dir, b) {
    rooms[a].exits[dir] = b;
    rooms[b].exits[OPP[dir]] = a;
  }

  function fireStation() {
    const rooms = {
      bay: room("bay", "Apparatus Bay", "The truck bay. Hoses hang on the wall. The engine waits with its doors shut.", { gear: ["ladder"] }),
      locker: room("locker", "Locker Room", "Rows of lockers and a bench. Turnout gear usually lives here.", { gear: ["turnout suit"] }),
      office: room("office", "Duty Office", "A cluttered desk, a radio, and a key rack by the door.", { gear: ["keys"] }),
      supply: room("supply", "Supply Closet", "Shelves of tools, nozzles, and spare fittings.", { gear: ["crowbar"] }),
      kitchen: room("kitchen", "Kitchen", "A small kitchen off the bay. Coffee is still warm on the counter."),
    };
    link(rooms, "bay", "north", "locker");
    link(rooms, "bay", "east", "office");
    link(rooms, "bay", "west", "supply");
    link(rooms, "bay", "south", "kitchen");
    return { name: "Fire Station", rooms, start: "bay", entrance: "bay" };
  }

  function endStation() {
    const ids = [
      ["bay", "Apparatus Bay", "The truck bay. Hoses hang on the wall, smoldering. Sirens wail."],
      ["locker", "Locker Room", "Rows of lockers and a bench. The smoke is thick, the air is hot and heavy."],
      ["office", "Duty Office", "A cluttered desk, a radio, and a key rack are smoldering by the door."],
      ["supply", "Supply Closet", "Smoke billows from shelves of tools, nozzles, and spare fittings."],
      ["kitchen", "Kitchen", "A small kitchen off the bay. The tables are covered in ash."],
      ["bathroom", "Bathroom", "A small bathroom with a sink and toilet. The mirror is cracked and the tiles are stained."],
      ["hallwayeast", "East Hallway", "A long hallway with doors on either side. The smoke is thick."],
      ["hallwaywest", "West Hallway", "A long hallway with doors on either side. The smoke is thick."],
      ["meeting", "Meeting Room", "A large room with a long table and chairs. Smoke fills the room."],
      ["reception", "Reception", "A small reception area with a desk and chairs. The light is flickering."],
      ["showers", "Showers", "A row of showers with a bench. The floor is wet and slippery."],
      ["laundry", "Laundry Room", "A small room with a washer and dryer. The smell of smoke is strong."],
      ["living", "Living Quarters", "A small living area with a couch and TV. The TV is playing static."],
      ["sleeping", "Sleeping Quarters", "A small sleeping area with bunk beds. The smoke is thick."],
    ];
    const rooms = {};
    for (const [id, name, description] of ids) {
      rooms[id] = room(id, name, description, { onFire: true });
    }
    link(rooms, "bay", "north", "locker");
    link(rooms, "bay", "east", "office");
    link(rooms, "bay", "west", "supply");
    link(rooms, "bay", "south", "kitchen");
    link(rooms, "supply", "north", "hallwaywest");
    link(rooms, "hallwaywest", "east", "hallwayeast");
    link(rooms, "hallwaywest", "north", "bathroom");
    link(rooms, "bathroom", "west", "showers");
    link(rooms, "hallwaywest", "west", "laundry");
    link(rooms, "hallwayeast", "east", "meeting");
    link(rooms, "meeting", "east", "reception");
    link(rooms, "hallwayeast", "north", "living");
    link(rooms, "living", "east", "sleeping");
    return { name: "Burning Firehouse", rooms, start: "bay", entrance: "bay" };
  }

  function tanglewood() {
    const rooms = {
      east_foyer: room("east_foyer", "Front Foyer (East)", "Thick dark smoke is pouring out of the open front door behind you."),
      west_foyer: room("west_foyer", "Front Foyer (West)", "As you get further from the door the smoke gets thicker."),
      living_room: room("living_room", "Living Room", "The smoke is thicker here, your vision narrows."),
      dining_room: room("dining_room", "Dining Room", "A collapsed table blocks part of the floor. The ceiling creaks."),
      kitchen: room("kitchen", "Kitchen", "Grease fire remnants hiss on the stove. Cabinets hang open."),
      utility_room: room("utility_room", "Utility Room", "You can hear the car alarm blaring from the garage in front of you."),
      stairs: room("stairs", "Stairs", "You can't see the bottom of the staircase through the smoke."),
      garage: room("garage", "Garage", "The car alarm is blaring, cans of spray paint burn in the corner."),
      hobby_room: room("hobby_room", "Hobby Room", "A computer monitor on the desk is melting from the heat."),
      main_bathroom: room("main_bathroom", "Main Bathroom", "The toilet seat has begun to melt; towels burn on the wall."),
      nancys_room: room("nancys_room", "Nancy's Room", "There's a doll in the corner. Strangely, it seems okay."),
      master_bedroom: room("master_bedroom", "Master Bedroom", "The bed is on fire, dark smoke billowing from the flames."),
      ensuite: room("ensuite", "En Suite Bathroom", "Smoke from the bed pours into the bathroom."),
      basement: room("basement", "Basement", "The breaker at the bottom of the stairs sends sparks everywhere."),
    };
    link(rooms, "east_foyer", "west", "west_foyer");
    link(rooms, "west_foyer", "south", "hobby_room");
    link(rooms, "west_foyer", "west", "main_bathroom");
    link(rooms, "west_foyer", "north", "nancys_room");
    link(rooms, "east_foyer", "north", "living_room");
    link(rooms, "living_room", "west", "master_bedroom");
    link(rooms, "master_bedroom", "north", "ensuite");
    link(rooms, "living_room", "east", "stairs");
    link(rooms, "stairs", "north", "basement");
    link(rooms, "stairs", "east", "dining_room");
    link(rooms, "dining_room", "south", "kitchen");
    link(rooms, "stairs", "south", "utility_room");
    link(rooms, "utility_room", "south", "garage");
    return { name: "6 Tanglewood Drive", rooms, start: "east_foyer", entrance: "east_foyer" };
  }

  function willow() {
    const rooms = {
      living_room: room("living_room", "Living Room", "Smoke pours out of the open door behind you; a couch burns ahead."),
      gym: room("gym", "Gym", "The smoke is thick. The treadmill is on fire."),
      kitchen: room("kitchen", "Kitchen", "Grease fire remnants hiss on the stove. Cabinets hang open."),
      studio: room("studio", "Studio", "The room is filled with smoke and crackling flames."),
      master_bedroom: room("master_bedroom", "Master Bedroom", "The bed is on fire, dark smoke billowing."),
      bathroom: room("bathroom", "Bathroom", "The toilet seat has begun to melt; towels burn on the wall."),
      hallway_south: room("hallway_south", "South Hallway", "A long, smoke-filled hallway."),
      hallway_north: room("hallway_north", "North Hallway", "Further down the hallway, the smoke thickens."),
      basement_living_room: room("basement_living_room", "Basement Living Room", "There is less smoke down here."),
      basement_bar: room("basement_bar", "Basement Bar", "Spilled bottles feed the flames."),
      basement_utility: room("basement_utility", "Basement Utility Room", "The water heater is on fire; sparks fly from the breaker."),
      stairs: room("stairs", "Stairs", "Stairs down to the basement. The smoke is thick."),
    };
    link(rooms, "living_room", "north", "kitchen");
    link(rooms, "kitchen", "west", "gym");
    link(rooms, "kitchen", "north", "hallway_south");
    link(rooms, "hallway_south", "east", "bathroom");
    link(rooms, "hallway_south", "west", "stairs");
    link(rooms, "hallway_south", "north", "hallway_north");
    link(rooms, "hallway_north", "east", "studio");
    link(rooms, "hallway_north", "west", "master_bedroom");
    link(rooms, "basement_living_room", "north", "stairs");
    link(rooms, "stairs", "west", "basement_utility");
    link(rooms, "basement_living_room", "east", "basement_bar");
    link(rooms, "basement_bar", "north", "basement_utility");
    return { name: "13 Willow Street", rooms, start: "living_room", entrance: "living_room" };
  }

  function edgefield() {
    const rooms = {
      hallway_south: room("hallway_south", "Southern Hallway", "Smoke pours from the open door behind you."),
      hallway_mid: room("hallway_mid", "Central Hallway", "The further you move, the more smoke fills the air."),
      hallway_north: room("hallway_north", "Northern Hallway", "The window is covered in soot."),
      dining_room: room("dining_room", "Dining Room", "The long table has collapsed. The ceiling creaks."),
      kitchen: room("kitchen", "Kitchen", "Grease fire remnants hiss on the stove."),
      living_room: room("living_room", "Living Room", "The couch is on fire."),
      attic: room("attic", "Attic", "Stifling heat traps smoke under the pitched roof."),
      stairs_down: room("stairs_down", "Downstairs Stairs", "Stairs to the basement vanish into smoke."),
      basement: room("basement", "Basement", "Cooler air lingers near the floor."),
      garage: room("garage", "Garage", "The smell of burning gasoline fills your mask."),
      utility: room("utility", "Utility Room", "Water heater and electrical panel in thick smoke."),
      bathroom: room("bathroom", "Bathroom", "The mirror is cracked and the tiles are stained."),
      back_room: room("back_room", "Back Room", "No smoke here, but the heat is intense."),
    };
    link(rooms, "hallway_south", "north", "hallway_mid");
    link(rooms, "hallway_south", "west", "living_room");
    link(rooms, "hallway_mid", "north", "hallway_north");
    link(rooms, "hallway_mid", "west", "kitchen");
    link(rooms, "kitchen", "west", "utility");
    link(rooms, "kitchen", "north", "bathroom");
    link(rooms, "hallway_north", "east", "dining_room");
    link(rooms, "dining_room", "south", "garage");
    link(rooms, "hallway_north", "north", "attic");
    link(rooms, "hallway_mid", "east", "stairs_down");
    link(rooms, "stairs_down", "south", "basement");
    link(rooms, "basement", "west", "back_room");
    return { name: "42 Edgefield Road", rooms, start: "hallway_south", entrance: "hallway_south" };
  }

  function ridgeview() {
    const rooms = {
      foyer: room("foyer", "Foyer", "A tight entryway. Alarm sirens wail overhead."),
      dining_room: room("dining_room", "Dining Room", "The table is on fire. The ceiling creaks."),
      kitchen: room("kitchen", "Kitchen", "Grease fire remnants hiss on the stove."),
      living_room: room("living_room", "Living Room", "The couch is on fire."),
      basement: room("basement", "Basement", "Damp walls. Slippery floor. Heavy smoke."),
      master_bedroom: room("master_bedroom", "Master Bedroom", "The bed is on fire, smoke billowing."),
      walkin: room("walkin", "Walk-In Closet", "Racks of clothes smolder in the cramped space."),
      back_room: room("back_room", "Back Room", "Thick smoke and intense heat."),
      garage: room("garage", "Garage", "Cars burn in the smoke."),
      bathroom: room("bathroom", "Bathroom", "Cracked mirror, stained tiles."),
      utility: room("utility", "Utility Closet", "The water heater hisses in the dark."),
      hallway: room("hallway", "Hallway", "A long hallway. The floor creaks under your boots."),
    };
    link(rooms, "foyer", "east", "kitchen");
    link(rooms, "kitchen", "east", "master_bedroom");
    link(rooms, "master_bedroom", "south", "walkin");
    link(rooms, "walkin", "south", "back_room");
    link(rooms, "dining_room", "north", "basement");
    link(rooms, "foyer", "west", "dining_room");
    link(rooms, "dining_room", "south", "living_room");
    link(rooms, "dining_room", "west", "hallway");
    link(rooms, "hallway", "north", "bathroom");
    link(rooms, "hallway", "south", "utility");
    link(rooms, "hallway", "west", "garage");
    return { name: "10 Ridgeview Court", rooms, start: "foyer", entrance: "foyer" };
  }

  function diner() {
    const rooms = {
      foyer: room("foyer", "Foyer", "Thick dark smoke curls from within the kitchen."),
      dining_area: room("dining_area", "Dining Area", "Greasy tiles. Red seats burning."),
      kitchen: room("kitchen", "Kitchen", "Fire roars from the industrial oven."),
      counter_area: room("counter_area", "Counter Area", "Half-eaten dishes and spilled drinks."),
      storage: room("storage", "Storage Room", "Ingredients and supplies in thick smoke."),
      walk_in: room("walk_in", "Walk-in", "The light is off and the walk-in is warm."),
      janitors_closet: room("janitors_closet", "Janitor's Closet", "Cleaning supplies rattle in the heat."),
      staff_hallway_east: room("staff_hallway_east", "Staff Hallway (East)", "Smoke and slick grease on the tiles."),
      staff_hallway_west: room("staff_hallway_west", "Staff Hallway (West)", "Smoke and slick grease on the tiles."),
      staff_hallway_middle: room("staff_hallway_middle", "Staff Hallway (Middle)", "Smoke and slick grease on the tiles."),
      break_room: room("break_room", "Break Room", "A small room with a table and chairs."),
      managers_office: room("managers_office", "Manager's Office", "Papers on the desk are smoldering."),
      staff_bathroom: room("staff_bathroom", "Staff Bathroom", "Cracked mirror, stained tiles."),
      hallway_south: room("hallway_south", "South Hallway", "A long hallway filled with smoke."),
      hallway_north: room("hallway_north", "North Hallway", "A long hallway filled with smoke."),
      womens_bathroom: room("womens_bathroom", "Women's Bathroom", "Cracked mirror, stained tiles."),
      mens_bathroom: room("mens_bathroom", "Men's Bathroom", "Cracked mirror, stained tiles."),
    };
    link(rooms, "foyer", "north", "dining_area");
    link(rooms, "dining_area", "east", "counter_area");
    link(rooms, "dining_area", "north", "hallway_south");
    link(rooms, "hallway_south", "north", "hallway_north");
    link(rooms, "hallway_south", "south", "womens_bathroom");
    link(rooms, "hallway_north", "east", "mens_bathroom");
    link(rooms, "hallway_south", "east", "staff_hallway_west");
    link(rooms, "counter_area", "north", "kitchen");
    link(rooms, "kitchen", "north", "storage");
    link(rooms, "storage", "east", "walk_in");
    link(rooms, "kitchen", "west", "staff_hallway_east");
    link(rooms, "staff_hallway_east", "west", "staff_hallway_middle");
    link(rooms, "staff_hallway_middle", "west", "staff_hallway_west");
    link(rooms, "staff_hallway_middle", "north", "break_room");
    link(rooms, "staff_hallway_east", "north", "managers_office");
    link(rooms, "staff_hallway_west", "north", "staff_bathroom");
    link(rooms, "staff_hallway_west", "south", "janitors_closet");
    return { name: "Nell's Diner", rooms, start: "foyer", entrance: "foyer" };
  }

  function grafton() {
    const rooms = {
      foyer: room("foyer", "Front Foyer", "Thick dark smoke curls down the main staircase."),
      living: room("living", "Living Room", "A couch smolders near the fireplace."),
      kitchen: room("kitchen", "Kitchen", "Grease fire remnants hiss on the stove."),
      diningwest: room("diningwest", "Dining Room (West)", "A collapsed table blocks part of the floor."),
      diningeast: room("diningeast", "Dining Room (East)", "A collapsed table blocks part of the floor."),
      utility: room("utility", "Utility Room", "The breaker hisses. The water heater is on fire."),
      library: room("library", "Library", "Books scattered. A window cracked open."),
      downstairsbath: room("downstairsbath", "Downstairs Bathroom", "Water drips. The mirror is cracked."),
      workroom: room("workroom", "Work Room", "Tools scattered. Light fixture hanging loose."),
      upstairs: room("upstairs", "Upstairs Hallway", "Floorboards creak. Smoke banks near the ceiling."),
      upstairseast: room("upstairseast", "Upstairs Hallway (East)", "Floorboards creak. Smoke banks near the ceiling."),
      upstairssouth: room("upstairssouth", "Upstairs Hallway (South)", "Floorboards creak. Smoke banks near the ceiling."),
      attic: room("attic", "Attic", "Smoke and heat under the pitched roof."),
      masterbath: room("masterbath", "Master Bathroom", "The shower is on fire."),
      masterbed: room("masterbed", "Master Bedroom", "The bed is on fire, smoke billowing."),
      bedroom1: room("bedroom1", "Twin Bedroom", "Two beds. Clothes across the floor."),
      bedroom2: room("bedroom2", "Child Bedroom", "A single bed. Toys across the floor."),
      staircase: room("staircase", "Staircase", "Stairs vanish into thick smoke."),
    };
    link(rooms, "foyer", "north", "diningwest");
    link(rooms, "foyer", "west", "living");
    link(rooms, "living", "north", "kitchen");
    link(rooms, "kitchen", "north", "utility");
    link(rooms, "kitchen", "east", "diningwest");
    link(rooms, "diningwest", "east", "diningeast");
    link(rooms, "diningeast", "north", "library");
    link(rooms, "diningeast", "east", "downstairsbath");
    link(rooms, "diningeast", "south", "workroom");
    link(rooms, "foyer", "east", "staircase");
    link(rooms, "staircase", "east", "upstairssouth");
    link(rooms, "upstairs", "north", "masterbath");
    link(rooms, "upstairs", "west", "masterbed");
    link(rooms, "upstairs", "east", "upstairseast");
    link(rooms, "upstairs", "south", "upstairssouth");
    link(rooms, "upstairseast", "north", "bedroom1");
    link(rooms, "upstairseast", "east", "attic");
    link(rooms, "upstairssouth", "east", "bedroom2");
    return { name: "Grafton Drive", rooms, start: "foyer", entrance: "foyer" };
  }

  const CALLS = [tanglewood, willow, edgefield, ridgeview, diner, grafton];

  function cloneMap(factory) {
    const raw = factory();
    const rooms = {};
    for (const [id, r] of Object.entries(raw.rooms)) {
      rooms[id] = {
        ...r,
        exits: { ...r.exits },
        gear: [...(r.gear || [])],
      };
    }
    return { name: raw.name, rooms, start: raw.start, entrance: raw.entrance };
  }

  function randomCall(victimCount) {
    const map = cloneMap(CALLS[Math.floor(Math.random() * CALLS.length)]);
    const candidates = Object.keys(map.rooms).filter((id) => id !== map.entrance);
    for (let i = 0; i < victimCount; i++) {
      const id = candidates[Math.floor(Math.random() * candidates.length)];
      map.rooms[id].people += 1;
    }
    return map;
  }

  return {
    fireStation: () => cloneMap(fireStation),
    endStation: () => cloneMap(endStation),
    randomCall,
    OPP,
  };
})();
