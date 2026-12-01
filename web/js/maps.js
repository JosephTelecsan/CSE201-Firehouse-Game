/**
 * Floorplans for the browser demo.
 * Mirrors the Java Mission / FireStation graphs.
 *
 * Coordinates are a fire-escape grid: every linked pair of rooms shares a
 * side in the matching N/S/E/W direction. Lines on the SVG are always straight.
 * y decreases northward; x increases eastward.
 *
 * Exposed as window.FirehouseMaps.
 */
(function () {
  /** Opposite compass words for two-way doors. */
  const OPP = { north: "south", south: "north", east: "west", west: "east" };
  /** Grid step for each compass direction. */
  const DELTA = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] };

  /** Builds one room object with exits, gear, fire flag, and map coords. */
  function room(id, name, desc, extra) {
    return {
      id,
      name,
      desc,
      exits: {},
      gear: (extra && extra.gear) || [],
      onFire: !!(extra && extra.onFire),
      x: extra.x,
      y: extra.y,
    };
  }

  /** Wires a two-way door between rooms a and b. */
  function link(a, dir, b) {
    a.exits[dir] = b.id;
    b.exits[OPP[dir]] = a.id;
  }

  /** Packs rooms into a map object starting at startId. */
  function mapFrom(rooms, startId) {
    return {
      rooms: Object.fromEntries(rooms.map((r) => [r.id, r])),
      current: startId,
      entrance: startId,
    };
  }

  /** Deep-ish copy so each scene gets its own mutable gear and fire state. */
  function cloneMap(m) {
    const rooms = {};
    for (const [id, r] of Object.entries(m.rooms)) {
      rooms[id] = { ...r, exits: { ...r.exits }, gear: [...(r.gear || [])] };
    }
    return { rooms, current: m.current, entrance: m.entrance };
  }

  /** Dev check: every exit must land on the neighboring cell, no overlaps. */
  function assertContinuous(label, map) {
    const seen = {};
    for (const r of Object.values(map.rooms)) {
      const key = r.x + "," + r.y;
      if (seen[key]) console.warn(`[FirehouseMaps] ${label}: overlap ${seen[key]} & ${r.id} @ ${key}`);
      seen[key] = r.id;
      for (const [dir, nextId] of Object.entries(r.exits)) {
        const n = map.rooms[nextId];
        const [dx, dy] = DELTA[dir];
        if (!n || n.x !== r.x + dx || n.y !== r.y + dy) {
          console.warn(`[FirehouseMaps] ${label}: ${r.id} -${dir}-> ${nextId} not adjacent`);
        }
      }
    }
  }

  /** Starting firehouse used for gear up. */
  function buildStation() {
    const bay = room("bay", "Apparatus Bay", "The truck bay. Hoses hang on the wall. The engine waits with its doors shut.", { gear: ["ladder"], x: 0, y: 0 });
    const locker = room("locker", "Locker Room", "Rows of lockers and a bench. Turnout gear usually lives here.", { gear: ["turnout suit"], x: 0, y: -1 });
    const office = room("office", "Duty Office", "A cluttered desk, a radio, and a key rack by the door.", { gear: ["keys"], x: 1, y: 0 });
    const supply = room("supply", "Supply Closet", "Shelves of tools, nozzles, and spare fittings.", { gear: ["crowbar"], x: -1, y: 0 });
    const kitchen = room("kitchen", "Kitchen", "A small kitchen off the bay. Coffee is still warm on the counter.", { x: 0, y: 1 });
    link(bay, "north", locker);
    link(bay, "east", office);
    link(bay, "west", supply);
    link(bay, "south", kitchen);
    const map = mapFrom([bay, locker, office, supply, kitchen], "bay");
    assertContinuous("station", map);
    return map;
  }

  /** Burning station used for the finale. */
  function buildEndStation() {
    const bay = room("bay", "Apparatus Bay", "The truck bay. Hoses hang on the wall, smoldering. Sirens wail.", { onFire: true, x: 0, y: 0 });
    const locker = room("locker", "Locker Room", "Rows of lockers and a bench. The smoke is thick, the air is hot and heavy.", { onFire: true, x: 0, y: -1 });
    const office = room("office", "Duty Office", "A cluttered desk, a radio, and a key rack are smoldering by the door.", { onFire: true, x: 1, y: 0 });
    const supply = room("supply", "Supply Closet", "Smoke billows from shelves of tools, nozzles, and spare fittings.", { onFire: true, x: -1, y: 0 });
    const kitchen = room("kitchen", "Kitchen", "A small kitchen off the bay. The tables are covered in ash.", { onFire: true, x: 0, y: 1 });
    const hallwaywest = room("hallwaywest", "West Hallway", "A long hallway with doors on either side. The smoke is thick, the air is hot and heavy.", { onFire: true, x: -1, y: -1 });
    const hallwayeast = room("hallwayeast", "East Hallway", "A long hallway with doors on either side. The smoke is thick, the air is hot and heavy.", { onFire: true, x: 1, y: -1 });
    const bathroom = room("bathroom", "Bathroom", "A small bathroom with a sink and toilet. The mirror is cracked and the tiles are stained.", { onFire: true, x: -1, y: -2 });
    const showers = room("showers", "Showers", "A row of showers with a bench. The floor is wet and slippery.", { onFire: true, x: -2, y: -2 });
    const laundry = room("laundry", "Laundry Room", "A small room with a washer and dryer. The smell of smoke is strong.", { onFire: true, x: -2, y: -1 });
    const meeting = room("meeting", "Meeting Room", "A large room with a long table and chairs. Smoke fills the room, making it hard to see.", { onFire: true, x: 2, y: -1 });
    const reception = room("reception", "Reception", "A small reception area with a desk and chairs. The light is flickering, and the smoke is thick.", { onFire: true, x: 3, y: -1 });
    const living = room("living", "Living Quarters", "A small living area with a couch and TV. The TV is playing static.", { onFire: true, x: 1, y: -2 });
    const sleeping = room("sleeping", "Sleeping Quarters", "A small sleeping area with bunk beds. The smoke is thick, the air is hot and heavy.", { onFire: true, x: 2, y: -2 });

    link(bay, "north", locker);
    link(bay, "east", office);
    link(bay, "west", supply);
    link(bay, "south", kitchen);
    link(supply, "north", hallwaywest);
    link(hallwaywest, "east", locker);
    link(locker, "east", hallwayeast);
    link(hallwaywest, "north", bathroom);
    link(bathroom, "west", showers);
    link(hallwaywest, "west", laundry);
    link(hallwayeast, "east", meeting);
    link(meeting, "east", reception);
    link(hallwayeast, "north", living);
    link(living, "east", sleeping);

    const map = mapFrom(
      [bay, locker, office, supply, kitchen, bathroom, hallwayeast, hallwaywest, meeting, reception, showers, laundry, living, sleeping],
      "bay"
    );
    assertContinuous("endStation", map);
    return map;
  }

  /** 6 Tanglewood Drive call layout. */
  function buildTanglewood() {
    const east = room("east_foyer", "Front Foyer (East)", "Thick dark smoke is pouring out of the open front door behind you.", { x: 0, y: 0 });
    const west = room("west_foyer", "Front Foyer (West)", "As you get further from the door the smoke gets thicker.", { x: -1, y: 0 });
    const living = room("living_room", "Living Room", "The smoke is thicker here, your vision narrows.", { x: 0, y: -1 });
    const master = room("master_bedroom", "Master Bedroom", "The master bedroom of the house. The bed is on fire, dark smoke billowing from the flames.", { x: -1, y: -1 });
    const ensuite = room("ensuite", "En Suite Bathroom", "Smoke from the bed is pouring into the bathroom, you can hardly see.", { x: -1, y: -2 });
    const bath = room("main_bathroom", "Main Bathroom", "The toilet seat has begun to melt; hanging on the wall are burning towels.", { x: -2, y: 0 });
    const nancy = room("nancys_room", "Nancy's Room", "There's a doll in the corner of the room. Strangely, it seems ok.", { x: -2, y: -1 });
    const hobby = room("hobby_room", "Hobby Room", "A computer monitor on the desk next to you is melting from the heat.", { x: -1, y: 1 });
    const stairs = room("stairs", "Stairs", "(North to go down) You can't see the bottom of the staircase through the smoke.", { x: 1, y: -1 });
    const basement = room("basement", "Basement", "The breaker is at the bottom of the stairs, it sends sparks everywhere.", { x: 1, y: -2 });
    const dining = room("dining_room", "Dining Room", "A collapsed table blocks part of the floor. The ceiling creaks.", { x: 2, y: -1 });
    const kitchen = room("kitchen", "Kitchen", "Grease fire remnants hiss on the stove. Cabinets hang open.", { x: 2, y: 0 });
    const utility = room("utility_room", "Utility Room", "You can hear the car alarm blaring from the garage in front of you.", { x: 1, y: 0 });
    const garage = room("garage", "Garage", "The car alarm is blaring, cans of spray paint and caulk burn in the corner.", { x: 1, y: 1 });

    link(east, "west", west);
    link(west, "south", hobby);
    link(west, "west", bath);
    link(bath, "north", nancy);
    link(east, "north", living);
    link(living, "west", master);
    link(master, "north", ensuite);
    link(living, "east", stairs);
    link(stairs, "north", basement);
    link(stairs, "east", dining);
    link(dining, "south", kitchen);
    link(stairs, "south", utility);
    link(utility, "south", garage);

    const built = {
      name: "6 Tanglewood Drive",
      map: mapFrom([east, west, living, dining, kitchen, utility, stairs, garage, hobby, bath, nancy, master, ensuite, basement], "east_foyer"),
    };
    assertContinuous(built.name, built.map);
    return built;
  }

  /** 13 Willow Street call layout. */
  function buildWillow() {
    const living = room("living_room", "Living Room", "Smoke pours of the open door behind you; in front of you is a burning couch.", { x: 0, y: 0 });
    const gym = room("gym", "Gym", "The smoke is thick in the room, the treadmill is on fire.", { x: -1, y: 0 });
    const kitchen = room("kitchen", "Kitchen", "Grease fire remnants hiss on the stove. Cabinets hang open.", { x: 0, y: -1 });
    const south = room("hallway_south", "South Hallway", "A long, smoke-filled hallway connecting the rooms.", { x: 0, y: -2 });
    const bath = room("bathroom", "Bathroom", "The toilet seat has begun to melt; hanging on the wall are burning towels.", { x: 1, y: -2 });
    const stairs = room("stairs", "Stairs", "The stairs leading down to the basement. The smoke is thick, you can hardly see the bottom.", { x: -1, y: -2 });
    const north = room("hallway_north", "North Hallway", "You travel further down the hallway, the smoke is thicker here.", { x: 0, y: -3 });
    const studio = room("studio", "Studio", "The room is filled with smoke and the sound of crackling flames.", { x: 1, y: -3 });
    const master = room("master_bedroom", "Master Bedroom", "The master bedroom of the house. The bed is on fire, dark smoke billowing from the flames.", { x: -1, y: -3 });
    const util = room("basement_utility", "Basement Utility Room", "The water heater is on fire; sparks fly from the breaker.", { x: -2, y: -2 });
    const bar = room("basement_bar", "Basement Bar", "The bar area of the basement. Bottles of alcohol are spilt, feeding flames.", { x: -2, y: -1 });
    const bliving = room("basement_living_room", "Basement Living Room", "The living room of the basement. There is less smoke down here.", { x: -1, y: -1 });

    link(living, "north", kitchen);
    link(living, "west", gym);
    link(kitchen, "north", south);
    link(south, "east", bath);
    link(south, "west", stairs);
    link(south, "north", north);
    link(north, "east", studio);
    link(north, "west", master);
    link(bliving, "north", stairs);
    link(stairs, "west", util);
    link(bliving, "west", bar);
    link(bar, "north", util);

    const built = {
      name: "13 Willow Street",
      map: mapFrom([living, gym, kitchen, studio, master, bath, south, north, bliving, bar, util, stairs], "living_room"),
    };
    assertContinuous(built.name, built.map);
    return built;
  }

  /** 42 Edgefield Road call layout. */
  function buildEdgefield() {
    const south = room("hallway_south", "Southern Hallway", "Smoke pours of the open door behind you. The hallway is filled with smoke and heat.", { x: 0, y: 0 });
    const living = room("living_room", "Living Room", "The living room is filled with smoke and flames; the couch is on fire.", { x: -1, y: 0 });
    const mid = room("hallway_mid", "Central Hallway", "The further you move, the more smoke fills the air.", { x: 0, y: -1 });
    const kitchen = room("kitchen", "Kitchen", "Grease fire remnants hiss on the stove. Cabinets hang open.", { x: -1, y: -1 });
    const utility = room("utility", "Utility Room", "A small room containing the water heater and electrical panel. The air is thick with smoke.", { x: -2, y: -1 });
    const bath = room("bathroom", "Bathroom", "The bathroom is filled with smoke and heat. The mirror is cracked and the tiles are stained.", { x: -1, y: -2 });
    const north = room("hallway_north", "Northern Hallway", "You move even further down the hallway, the window is covered in soot.", { x: 0, y: -2 });
    const attic = room("attic", "Attic", "Stifling heat traps smoke under the pitched roof.", { x: 0, y: -3 });
    const dining = room("dining_room", "Dining Room", "The long dining room table has collapsed, the ceiling creaks above you.", { x: 1, y: -2 });
    const garage = room("garage", "Garage", "The garage is filled with smoke and flames, the smell of gasoline burning fills your mask.", { x: 2, y: -2 });
    const stairs = room("stairs_down", "Downstairs Stairs", "The stairs leading down to the basement. The smoke is thick, you can hardly see the bottom.", { x: 1, y: -1 });
    const basement = room("basement", "Basement", "Cooler air lingers near the floor; smoke funnels up the steps.", { x: 1, y: 0 });
    const back = room("back_room", "Back Room", "A back room of the basement, there is no smoke here, but the heat is intense.", { x: 2, y: 0 });

    link(south, "north", mid);
    link(south, "west", living);
    link(mid, "north", north);
    link(mid, "west", kitchen);
    link(kitchen, "west", utility);
    link(kitchen, "north", bath);
    link(north, "east", dining);
    link(dining, "east", garage);
    link(north, "north", attic);
    link(mid, "east", stairs);
    link(stairs, "south", basement);
    link(basement, "east", back);

    const built = {
      name: "42 Edgefield Road",
      map: mapFrom([south, mid, north, dining, kitchen, living, attic, stairs, basement, garage, utility, bath, back], "hallway_south"),
    };
    assertContinuous(built.name, built.map);
    return built;
  }

  /** 10 Ridgeview Court call layout. */
  function buildRidgeview() {
    const foyer = room("foyer", "Foyer", "A tight entryway. Alarm sirens wail overhead.", { x: 0, y: 0 });
    const kitchen = room("kitchen", "Kitchen", "Grease fire remnants hiss on the stove. Cabinets hang open.", { x: 1, y: 0 });
    const master = room("master_bedroom", "Master Bedroom", "The master bedroom of the house. The bed is on fire, smoke billowing.", { x: 2, y: 0 });
    const walkin = room("walkin", "Walk-In Closet", "Racks of clothes smolder in the cramped space.", { x: 2, y: 1 });
    const back = room("back_room", "Back Room", "A small room at the back of the closet. The smoke is thick and the heat is intense.", { x: 2, y: 2 });
    const dining = room("dining_room", "Dining Room", "Smoke fills the air. The table is on fire, the ceiling creaks.", { x: -1, y: 0 });
    const living = room("living_room", "Living Room", "The living room is filled with smoke and flames; the couch is on fire.", { x: -1, y: 1 });
    const basement = room("basement", "Basement", "The basement is filled with smoke and heat. The walls are damp and the floor is slippery.", { x: -1, y: -1 });
    const hallway = room("hallway", "Hallway", "A long hallway filled with smoke and heat. The floor creaks under your boots.", { x: -2, y: 0 });
    const bath = room("bathroom", "Bathroom", "The bathroom is filled with smoke and heat. The mirror is cracked and the tiles are stained.", { x: -2, y: -1 });
    const utility = room("utility", "Utility Closet", "The water heater hisses loudly in the dark.", { x: -2, y: 1 });
    const garage = room("garage", "Garage", "The garage is filled with smoke and flames; the cars are on fire.", { x: -3, y: 0 });

    link(foyer, "east", kitchen);
    link(kitchen, "east", master);
    link(master, "south", walkin);
    link(walkin, "south", back);
    link(dining, "north", basement);
    link(foyer, "west", dining);
    link(dining, "south", living);
    link(dining, "west", hallway);
    link(hallway, "north", bath);
    link(hallway, "south", utility);
    link(hallway, "west", garage);

    const built = {
      name: "10 Ridgeview Court",
      map: mapFrom([foyer, dining, kitchen, living, basement, master, walkin, back, garage, bath, utility, hallway], "foyer"),
    };
    assertContinuous(built.name, built.map);
    return built;
  }

  /** Nell's Diner call layout. */
  function buildDiner() {
    const foyer = room("foyer", "Foyer", "Thick dark smoke curls from within the kitchen.", { x: 2, y: 2 });
    const dining = room("dining_area", "Dining Area", "The tiles beneath your boots are slick with grease. The red seats are burning.", { x: 2, y: 1 });
    const counter = room("counter_area", "Counter Area", "The counter is cluttered with half-eaten dishes and spilled drinks.", { x: 3, y: 1 });
    const kitchen = room("kitchen", "Kitchen", "The tiles hiss, fire roaring from the industrial oven. The air is thick with smoke and heat.", { x: 3, y: 0 });
    const storage = room("storage", "Storage Room", "A small room filled with ingredients and supplies, the air is thick with smoke.", { x: 3, y: -1 });
    const walkin = room("walk_in", "Walk-in", "The light is off and the walk-in is warm.", { x: 4, y: -1 });
    const she = room("staff_hallway_east", "Staff Hallway (East)", "The hallway is filled with smoke, the tiles are slick with grease.", { x: 2, y: 0 });
    const shm = room("staff_hallway_middle", "Staff Hallway (Middle)", "The hallway is filled with smoke, the tiles are slick with grease.", { x: 1, y: 0 });
    const shw = room("staff_hallway_west", "Staff Hallway (West)", "The hallway is filled with smoke, the tiles are slick with grease.", { x: 0, y: 0 });
    const hs = room("hallway_south", "South Hallway", "A long hallway filled with smoke and heat. The floor creaks under your boots.", { x: -1, y: 0 });
    const hn = room("hallway_north", "North Hallway", "A long hallway filled with smoke and heat. The floor creaks under your boots.", { x: -1, y: -1 });
    const wb = room("womens_bathroom", "Women's Bathroom", "The bathroom is filled with smoke and heat. The mirror is cracked and the tiles are stained.", { x: -1, y: 1 });
    const mb = room("mens_bathroom", "Men's Bathroom", "The bathroom is filled with smoke and heat. The mirror is cracked and the tiles are stained.", { x: -2, y: -1 });
    const br = room("break_room", "Break Room", "A small room with a table and chairs, the air is thick with smoke.", { x: 1, y: -1 });
    const office = room("managers_office", "Manager's Office", "The office is filled with smoke, the papers on the desk are smoldering.", { x: 2, y: -1 });
    const sbath = room("staff_bathroom", "Staff Bathroom", "The bathroom is filled with smoke and heat. The mirror is cracked and the tiles are stained.", { x: 0, y: -1 });
    const janitor = room("janitors_closet", "Janitor's Closet", "Shelves of cleaning supplies rattle in the heat. The smell of bleach is strong.", { x: 0, y: 1 });

    link(foyer, "north", dining);
    link(dining, "east", counter);
    link(counter, "north", kitchen);
    link(kitchen, "north", storage);
    link(storage, "east", walkin);
    link(kitchen, "west", she);
    link(she, "west", shm);
    link(shm, "west", shw);
    link(shw, "west", hs);
    link(hs, "north", hn);
    link(hs, "south", wb);
    link(hn, "west", mb);
    link(dining, "north", she);
    link(shm, "north", br);
    link(she, "north", office);
    link(shw, "north", sbath);
    link(shw, "south", janitor);

    const built = {
      name: "Nell's Diner",
      map: mapFrom([foyer, dining, kitchen, counter, storage, walkin, janitor, she, shw, shm, br, office, sbath, hs, hn, wb, mb], "foyer"),
    };
    assertContinuous(built.name, built.map);
    return built;
  }

  /** Grafton Drive call layout. */
  function buildGrafton() {
    const foyer = room("foyer", "Front Foyer", "Thick dark smoke curls down the main staircase. Leaking out of the open front door behind you.", { x: 0, y: 0 });
    const living = room("living", "Living Room", "A couch smolders near the fireplace. Visibility is low.", { x: -1, y: 0 });
    const kitchen = room("kitchen", "Kitchen", "Grease fire remnants hiss on the stove. Cabinets hang open.", { x: -1, y: -1 });
    const utility = room("utility", "Utility Room", "The breaker is hissing and spitting sparks. The water heater is on fire.", { x: -1, y: -2 });
    const dwest = room("diningwest", "Dining Room (West)", "A collapsed table blocks part of the floor. The ceiling creaks.", { x: 0, y: -1 });
    const deast = room("diningeast", "Dining Room (East)", "A collapsed table blocks part of the floor. The ceiling creaks.", { x: 1, y: -1 });
    const library = room("library", "Library", "Books are scattered across the floor. A window is cracked open.", { x: 1, y: -2 });
    const dbath = room("downstairsbath", "Downstairs Bathroom", "Water drips from the faucet. The mirror is cracked.", { x: 0, y: -2 });
    const work = room("workroom", "Work Room", "Tools are scattered across the floor. The light fixture is hanging loose.", { x: 0, y: 1 });
    const stairs = room("staircase", "Staircase", "The staircase leading down to the first floor. The smoke is thick, you can hardly see.", { x: 2, y: -1 });
    const ups = room("upstairssouth", "Upstairs Hallway (South)", "The floorboards creak under your boots. Smoke banks heavily near the ceiling.", { x: 3, y: -1 });
    const up = room("upstairs", "Upstairs Hallway", "The floorboards creak under your boots. Smoke banks heavily near the ceiling.", { x: 3, y: -2 });
    const upe = room("upstairseast", "Upstairs Hallway (East)", "The floorboards creak under your boots. Smoke banks heavily near the ceiling.", { x: 4, y: -2 });
    const mbath = room("masterbath", "Master Bathroom", "The mirror is cracked and the tiles are stained. The shower is on fire.", { x: 3, y: -3 });
    const mbed = room("masterbed", "Master Bedroom", "The bed is on fire, smoke billowing from the flames.", { x: 2, y: -2 });
    const bed1 = room("bedroom1", "Twin Bedroom", "A large bedroom with two beds. Clothes are scattered across the floor.", { x: 4, y: -3 });
    const attic = room("attic", "Attic", "The attic is filled with smoke and heat. The walls are damp and the floor is slippery.", { x: 5, y: -2 });
    const bed2 = room("bedroom2", "Child Bedroom", "A small bedroom with a single bed. Toys are scattered across the floor.", { x: 4, y: -1 });

    link(foyer, "north", dwest);
    link(foyer, "west", living);
    link(foyer, "south", work);
    link(living, "north", kitchen);
    link(kitchen, "north", utility);
    link(kitchen, "east", dwest);
    link(dwest, "east", deast);
    link(deast, "north", library);
    link(utility, "east", dbath);
    link(deast, "east", stairs);
    link(stairs, "east", ups);
    link(up, "north", mbath);
    link(up, "west", mbed);
    link(up, "east", upe);
    link(up, "south", ups);
    link(upe, "north", bed1);
    link(upe, "east", attic);
    link(ups, "east", bed2);

    const built = {
      name: "Grafton Drive",
      map: mapFrom([foyer, living, kitchen, dwest, deast, utility, library, dbath, work, up, upe, ups, attic, mbath, mbed, bed1, bed2, stairs], "foyer"),
    };
    assertContinuous(built.name, built.map);
    return built;
  }

  /** Public API used by game.js. */
  window.FirehouseMaps = {
    OPP,
    cloneMap,
    buildStation,
    buildEndStation,
    /** Builders for the six neighborhood calls, in the same order as Java. */
    layouts() {
      return [buildTanglewood, buildWillow, buildEdgefield, buildRidgeview, buildDiner, buildGrafton];
    },
  };
})();
