// The objective shown under the item list: the first task in this list that is not done yet.
// Each task is [is it done?, text, where to go, title]. The place is {x, z, floor} (floor 0 = upstairs, 1 = ground floor,
// 2 = basement), a list of places, or a function returning them; the guide arrow follows the route there.
const MEMORY_ITEMS = [
    ["Elena’s locket", "Elena’s locket (master bedroom)", { x: -2.8, z: -9.5, floor: 0 }],
    ["Lily’s drawing", "Lily’s drawing (Lily’s room)", { x: -1.2, z: 2.3, floor: 0 }],
    ["Family photograph", "the family photograph (above Lily’s bed)", { x: -1.5, z: 0.4, floor: 0 }],
];
const missingMemoryItems = () => MEMORY_ITEMS.filter(([name]) => !hasItem(name));

const OBJECTIVES = [
    [() => hasKey || bedroomDoor.open, "Find the brass key: search the toy chest in Lily’s room (press E on it). You can also just open the door.", { x: 0.5, z: 1.9, floor: 0 }, "Found the brass key"],
    [() => bedroomDoor.open, "Open the bedroom door (press E on it).", { x: 2, z: -2.3, floor: 0 }, "Unlocked the bedroom door"],
    [() => hall.s >= 4, "Go through the bedroom door into the upstairs hallway.", { x: 2, z: -8, floor: 0 }, "Entered the dark hallway"],
    [() => hasDiary, "Go to the study off the hallway’s east side. Take Elena’s diary from the desk (press E on it).", { x: 5.5, z: -6.5, floor: 0 }, "Found Elena’s diary"],
    [() => chase.s === 5, "Go to the far end of the hallway, then follow Elena to the guest room.", () => (guestScare.s < 2 ? { x: 2.0, z: -22.0, floor: 0 } : { x: 2.6, z: -20.7, floor: 0 }), "Followed Elena"],
    [() => hasItem("Cellar key"), "Go to the dining room downstairs. Take the cellar key from under a plate on the table (press E on it).", { x: 9.9, z: -6.9, floor: 1 }, "Found the cellar key"],
    [() => hasItem("Axe"), "Take the axe from the utility closet off the kitchen (press E on the closet door, then on the axe).", { x: 5.9, z: -2.3, floor: 1 }, "Found the axe"],
    [() => boardHits >= 3, "Chop the planks over the cellar door in the pantry: press E on them with the axe, three times.", { x: 12.5, z: -2.5, floor: 1 }, "Broke the boards"],
    [() => cellarDoor.open, "Unlock the cellar door in the pantry with the cellar key (press E on it).", { x: 12.5, z: -2.5, floor: 1 }, "Unlocked the cellar door"],
    [() => hasItem("Generator handle"), "Go down to the basement. Take the generator handle from the storage room (press E on it).", { x: 17.4, z: -2.0, floor: 2 }, "Found the generator handle"],
    [() => powerOn, "Crank the generator in the boiler room: press E on it three times.", { x: 21.3, z: -2.2, floor: 2 }, "Restored the power"],
    [
        () => OFFERINGS.every((n) => hasItem(n) || ritual.placed.includes(n)),
        () => "Gather the altar’s offerings: a teddy bear, the family photograph, the music box and a handwritten letter. The teddy bear and the letter also open the sealed door.",
        () => OFFERINGS.filter((n) => !hasItem(n) && !ritual.placed.includes(n)).map((n) => OFFERING_PLACES[n]),
        "Gathered the offerings",
    ],
    [() => sealedOpen, "Open the sealed door at the end of the tunnel in the deep cellar. Fit the four stone pieces hidden in the basement, or use power with the teddy bear and the handwritten letter.", { x: 22.6, z: -11.3, floor: 2 }, "Opened the sealed door"],
    [
        () => fin.s === 9,
        () => "Place the offerings on the four pedestals. " + ritual.placed.length + " of 4 placed.",
        PEDESTAL_POS.map(([x, z]) => ({ x, z, floor: 2 })),
        "Placed the offerings",
    ],
];

// Optional side objectives: shown on a second line, only when nothing dangerous is happening.
const SIDE_OBJECTIVES = [
    // [is it done?, text, where to go, is it available yet?, title]
    [() => linenEvt.s >= 1, "Look inside the laundry room: the door in the kitchen’s south wall. Step in, but keep the sheeted shape in sight.", { x: 9.25, z: 2, floor: 1 }, () => chase.s === 5, "Looked inside the laundry room"],
    [() => bathEvt.s >= 2, "Check the bathroom: the second door on the right in the hallway. The mirror is fogging over.", { x: 5.5, z: -10.9, floor: 0 }, () => hall.s >= 4, "Saw the bathroom mirror"],
    [() => hasItem("Music box") || nurseryDoor.open, "A lullaby behind the nursery door keeps breaking off. The music box in the storage room (first door on the left) may be the missing tune.", { x: -3.0, z: -4.6, floor: 0 }, () => hall.s >= 4, "Found the music box"],
    [() => nurseryDoor.open, "Take the music box to the nursery door in the long part of the hallway (left side) and use it.", { x: 0.3, z: -19.5, floor: 0 }, () => hall.s >= 4, "Opened the nursery"],
    [() => nurseryEvt.s >= 2, "Explore the nursery. Go close to the crib.", { x: -1.6, z: -20.2, floor: 0 }, () => hall.s >= 4, "Explored the nursery"],
    [() => libEvt.s >= 2, "Visit the library on the ground floor: the arch in the living room’s west wall.", { x: 1.2, z: -9.4, floor: 1 }, () => chase.s === 5, "Visited the library"],
    [() => ballEvt.s >= 2, "Find the kitchen: the arch in the library’s south wall, where the dining table is laid. Something is playing the piano.", { x: -2.25, z: -2.4, floor: 1 }, () => chase.s === 5, "Found the ballroom"],
    [() => hasItem("Lily’s school report") && hasItem("Lily’s little shoes") && hasItem("Box of photographs"), "Climb into the attic: press E on the hatch in the hallway ceiling, then find Lily’s three keepsakes hidden up there.", { x: 2.0, z: -24.2, floor: 0 }, () => hall.s >= 4, "Found Lily’s keepsakes"],
];

function sideObjectiveAllowed() {
    return !dead && !hidden && (chase.s === 0 || chase.s === 5) && fin.s === 0;
}

function currentSideObjective() {
    return sideObjectiveAllowed() ? SIDE_OBJECTIVES.find(([done, , , available]) => !done() && (!available || available())) : undefined;
}

// The bad ending's last task: run for the front door.
const ESCAPE_OBJECTIVE = [() => false, "RUN! The house is shaking itself apart. Get out through the front door!", { x: 10.3, z: -13, floor: 1 }];

// The good ending's last task: walk out of the front door.
const GOOD_EXIT_OBJECTIVE = [() => false, "It is over. Walk out through the front door, into the morning.", { x: 10.3, z: -13, floor: 1 }];

// The first task that is not done yet.
function currentObjective() {
    if (fin.s === 4) return ESCAPE_OBJECTIVE;
    if (fin.s === 6) return FINAL_OBJECTIVE;
    if (fin.s === 7 && !netherActive) return [() => false, "ENTER THE NETHERWORLD. FIND LILY’S SOUL.", { x: 29.05, z: -11.5, floor: 2 }];
    if (netherActive) return [() => false, () => netherObjectiveText(), { x: 1000, z: -97, floor: 0 }];
    if (fin.s === 5) return GOOD_EXIT_OBJECTIVE;
    return OBJECTIVES.find(([done]) => !done());
}

const resolveText = (t) => (typeof t === "function" ? t() : t);
let objectiveTimer = 0;
let objIdle = 0; // seconds on the same step
let objHinted = false;
let objectivesDone = 0; // how many main tasks have been completed

// The five missions. Each main task belongs to one mission (the index is the task's position in OBJECTIVES).
const MISSIONS = [
    "Explore Lily’s Bedroom",
    "Discover Lily’s Past",
    "Investigate the House",
    "Uncover the Secret",
    "Escape the House",
];
const MISSION_OF = [0, 0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4];
const missionName = (i) => "MISSION " + (i + 1) + " of " + MISSIONS.length + " · " + MISSIONS[i];
let shownObjective = "";
const sideAnnounced = new Set();

function completeObjective(title) {
    journal.push(title);
    showBanner("Objective complete", title);
    chime();
}

function objectiveUpdate(dt) {
    objectiveTimer -= dt;
    if (objectiveTimer > 0) return;
    objectiveTimer = 0.4;
    // announce tasks that have just been completed
    const first = OBJECTIVES.findIndex(([done]) => !done());
    const finished = first === -1 ? OBJECTIVES.length : first;
    for (; objectivesDone < finished; objectivesDone++) {
        completeObjective(OBJECTIVES[objectivesDone][3]);
        const mission = MISSION_OF[objectivesDone];
        if (mission !== MISSION_OF[objectivesDone + 1]) {
            const title = "Mission " + (mission + 1) + " complete";
            journal.push(title + ": " + MISSIONS[mission]);
            showBanner(title, MISSIONS[mission]);
        }
    }
    SIDE_OBJECTIVES.forEach(([done, , , , title], i) => {
        if (done() && !sideAnnounced.has(i)) {
            sideAnnounced.add(i);
            journal.push(title + " (optional)");
            showBanner("Optional objective complete", title);
            chime();
        }
    });
    // the objective card
    const next = currentObjective();
    const text = next ? resolveText(next[1]) : "";
    objIdle += 0.4;
    if (text && !objHinted && objIdle > 90) {
        objHinted = true;
        toast("Hint: " + text);
    }
    if (text !== shownObjective) {
        shownObjective = text;
        objIdle = 0;
        objHinted = false;
        $("objtext").textContent = text;
        const card = $("objective");
        card.classList.add("new");
        setTimeout(() => card.classList.remove("new"), 2200);
    }
    const current = finished >= OBJECTIVES.length ? MISSIONS.length - 1 : MISSION_OF[finished];
    $("missiontitle").textContent = fin.s === 4 || fin.s === 5 ? missionName(4) : missionName(current);
    $("objstep").textContent = finished >= OBJECTIVES.length ? "done" : finished + 1 + " / " + OBJECTIVES.length;
    $("objbar").firstChild.style.width = (finished / OBJECTIVES.length) * 100 + "%";
    if (bagOpen) renderBag();
    const side = currentSideObjective();
    const sideShown = side ? (guideSide ? "Following the optional objective (G to go back): " : "Optional (G to follow): ") + side[1] : "";
    const sideEl = $("sidequest");
    if (sideEl.textContent !== sideShown) sideEl.textContent = sideShown;
}
