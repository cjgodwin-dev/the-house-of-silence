// Interaction: look at an object (the crosshair) and press E.
const ray = new THREE.Raycaster();
ray.far = 2.4;

// The interactable object under the crosshair, or null.
function target() {
    ray.setFromCamera({ x: 0, y: 0 }, cam);
    const hits = ray.intersectObjects(items, true);
    if (!hits.length) {
        return null;
    }
    let o = hits[0].object;
    while (o && !o.userData.id) {
        o = o.parent;
    }
    return o;
}

// Reading a clue about the police. Once all three are found, the front door can be opened.
function readEvidence(o) {
    evidenceFound.add(o.userData.id);
    addClue(o.userData.text);
    say(o.userData.text, 8000);
    if (evidenceFound.size === 3) setTimeout(() => say("A dispatch log, a neighbor’s note and a police report. None of it adds up. Who was knocking at the front door?", 7000), 8500);
}

// The upstairs doors stay locked until Elena has appeared in the hallway.
function upstairsDoor(getDoor, openText) {
    return () => {
        const door = getDoor();
        if (!door.open) {
            door.open = 1;
            creak();
            say(openText, 3000);
        }
    };
}

// What each interactable does. A handler that returns false falls back to the object's description text.
const handlers = {
    // ---- Lily's bedroom
    toy() {
        if (toyOpen) {
            return false;
        }
        addItem("bedroom key");
        tick(220);
        say("Under a pile of toys, a small brass key.");
        takeBedroomKey();
        setTimeout(releaseLily, 2500);
    },
    door() {
        if (!bedroomDoor.open) {
            bedroomDoor.open = 1;
            creak();
            say(hasKey ? "You turn the handle. The door opens." : "The door opens. Lily shakes her head, but she does not block you.", 4000);
        }
    },
    bednote(o) {
        if (!flOn) {
            say("Writing under the bed, in pencil. It is too dark to read.", 4000);
            tick(70);
            return;
        }
        addClue("Written under the bed in pencil: “He is in the walls. Don’t say his name out loud.”");
        say("Under the bed, in careful pencil: “He is in the walls. Don’t say his name out loud.”", 8000);
    },
    notebook(o) {
        takeItem(o, "Lily’s notebook", 200);
        lampLight.color.setHex(0xff3a24);
        flick();
        addClue("Lily’s notebook: “Mommy says the girl in the mirror is only me. She isn’t me. She has Mommy’s hands.”");
        say("Lily’s notebook. Many pages are full of drawings of a tall figure with long fingers.", 6000);
    },
    calendar() {
        addClue("The calendar in Lily’s room: the ninth of November is circled in red, again and again, until the paper is torn.");
        say("The calendar. The ninth of November is circled in red, again and again, until the paper is torn through.", 7000);
    },
    wallpanel() {
        const panel = items.find((o) => o.userData.id === "hiddenpanel");
        if (panel) {
            panel.visible = false;
            items.splice(items.indexOf(panel), 1);
            newspaper.visible = true;
            items.push(newspaper);
            creak();
            say("The wallpaper swings open onto a small dark niche. Something is tucked inside.", 5000);
        }
    },
    newspaper() {
        newspaper.visible = false;
        items.splice(items.indexOf(newspaper), 1);
        takeItem(newspaper, "Old newspaper", 200);
        addClue("A newspaper from the library niche: “HUSBAND FOUND DEAD IN HOUSE. Family doctor: it was his heart, nothing could be done. Elena will not speak to reporters.”");
        say("A newspaper, folded small. HUSBAND FOUND DEAD IN HOUSE. Elena will not speak to reporters.", 8000);
    },
    badge() {
        if (!flOn) {
            say("Something glints behind the crates. It is too dark to see what it is.", 4000);
            tick(70);
            return;
        }
        takeItem(policeBadge, "Officer’s badge", 200);
        addClue("A police badge, found behind the crates in the storage room. Engraved: “SGT. R. HALE.” The police report never mentions him.");
        say("A police badge, half buried in dust. Sgt. R. Hale. The police report never mentions him.", 7000);
    },
    wallmark() {
        if (!flOn) {
            say("Scratches along the skirting board. Too dark to read.", 4000);
            tick(70);
            return;
        }
        addClue("Scratched into the skirting board, many times over: “LILY, DON’T LET HER IN.”");
        say("Scratched into the skirting board, many times over: “LILY, DON’T LET HER IN.”", 8000);
    },
    strangedraw() {
        bedroomEvt.still = true;
        addClue("A drawing by the desk: a girl holding a tall black hand. Underneath, in crayon: “HE COUNTS US.”");
        say("A drawing: a girl holding a tall black hand. Underneath, in crayon: “HE COUNTS US.”", 7000);
    },
    books() {
        say("A stack of children’s books. Every one is about a girl who is told never to go downstairs.", 6000);
    },
    photo(o) {
        takeItem(o, "Family photograph", 200);
        say("You take the photograph. The little girl’s eyes follow you.", 5000);
    },
    pdraw(o) {
        takeItem(o, "Lily’s drawing", 200);
        say("Lily’s drawing: “Me and Mommy.” You take it carefully.", 5000);
    },
    ward: () => say("Something shifts inside. Then nothing.", 3000),
    // ---- upstairs
    sdoor() {
        if (!studyDoor.open) {
            studyDoor.open = 1;
            creak();
            say("The study door creaks open.", 3000);
        }
    },
    stdoor: upstairsDoor(() => storageDoor, "The storage room door creaks open. It smells of dust and old milk."),
    bdoor: upstairsDoor(() => bathDoor, "The bathroom door swings open. Something is dripping inside."),
    gdoor() {
        if (!guestDoor.open) {
            guestDoor.open = 1;
            creak();
            if (guestScare.s === 4) {
                guestScare.s = 5;
                say("The room is empty. Elena is gone.", 4000);
            } else {
                say("The guest room door creaks open.", 3000);
            }
        }
    },
    ndoor() {
        if (!nailDoor.open) {
            nailDoor.open = 1;
            addClue("The nailed room: a chair facing the wall, and a rocking horse with its eyes painted over. The seat is worn, as if someone sat here every night.");
            creak();
            say("The door swings open. Cold air and dust.", 3000);
        }
    },
    musicbox(o) {
        takeItem(o, "Music box", 300);
        say("You take the music box. It is cold, and it hums very quietly all by itself.", 5000);
    },
    nurdoor() {
        if (nurseryDoor.open) return;
        if (!hasItem("Music box")) {
            say("Locked from the inside. Someone is humming a lullaby, and the tune keeps breaking off at the same place. You have heard that tune before, in the storage room.", 8000);
            return tick(70);
        }
        lullaby();
        say("You wind the music box. The humming inside stops. A lock clicks open.", 5000);
        setTimeout(() => {
            nurseryDoor.open = 1;
            creak();
            say("The nursery door swings open.", 3000);
        }, 6500);
    },
    monitor() {
        say("The baby monitor crackles. A woman whispers, very close: “Hush, little one. She is still listening.”", 7000);
        tick(900);
    },
    globe() {
        globeSpin = 3;
        tick(500);
        say("The globe spins on its own for a long time. It never stops where you expect.", 3500);
    },
    report() {
        evidenceFound.add("report");
        addClue("Police report: Lily, age 6, last seen in the house. Her mother was found alone: “She’s still upstairs.”");
        say("Missing child report: Lily, age 6, last seen in this house. The mother, Elena, was found alone. All she would say: “She’s still upstairs.”", 9000);
    },
    diary(o) {
        if (hasDiary) {
            return false;
        }
        hasDiary = true;
        addClue("Elena’s diary: “He only comes when the house is quiet. I made a deal with him. The key is where we ate dinner.”");
        takeItem(o, "Elena’s diary", 200);
        say("“He only comes when the house is quiet. I made a deal with him. The key is where we ate dinner.”", 8000);
    },
    mdoor() {
        if (!(chase.s === 5 || TEST_MODE)) {
            say("Locked from the inside.");
            tick(70);
        } else if (!masterDoor.open) {
            masterDoor.open = 1;
            creak();
            say("The master bedroom door creaks open. Cold air spills out.", 3500);
        }
    },
    locket(o) {
        takeItem(o, "Elena’s locket", 240);
        say("Inside the locket: a tiny photo of a little girl. On the back, scratched in: “I gave her away to save her.”", 9000);
        setTimeout(() => say("A locket, a drawing, a photograph… they belong together.", 5000), 9500);
    },
    // ---- first floor
    fuse(o) {
        takeItem(o, "Fuse", 220);
        say("A glass fuse, still warm. This might fit a fuse box.", 5000);
    },
    fusebox() {
        if (ffPowered) {
            return say("The fuse box hums quietly.", 2500);
        }
        if (!hasItem("Fuse")) {
            say("The fuse box. One fuse is missing.", 3500);
            return tick(70);
        }
        ffPowered = true;
        ffk = 1;
        kL.intensity = 0.4;
        clL.intensity = 0.3;
        pL.intensity = 0.3;
        thud();
        flick();
        say("The lights come on across the first floor.", 4000);
        setTimeout(startClock, 6000);
    },
    fdoor() {
        if (secretS > 0 || goodRun.s >= 4) return;
        if (knockState >= 1 && !doorTried) {
            doorTried = true;
            sirenMode = 0;
            pulse(60, 0.3);
            say("You call out. The knocking stops. The lights outside go dark. No sirens. No voices. As if no one was ever there.", 9000);
        } else if (doorTried) {
            if (evidenceFound.size >= 3 && optionalDone() >= SECRET_OPTIONAL && hasItem("Officer’s badge")) return startSecretEnding();
            if (evidenceFound.size >= 3) {
                return say("The chain is rusted solid. The police reports fit together, but something in this house is still unfinished. Look at the things Lily left behind, and what the dark is hiding upstairs.", 9000);
            }
            say("The chain is rusted solid. If the police never came… who was knocking? Look for what the family left behind: a dispatch log, a neighbor’s note, a police report.", 8000);
        } else {
            return false;
        }
    },
    evpolice: readEvidence,
    evneighbor: readEvidence,
    lndoor() {
        if (linenDoor.open) return;
        linenDoor.open = 1;
        creak();
        say("The laundry room door opens. The air inside is damp and smells of lilies.", 3500);
    },
    tv() {
        if (tvMode === 0) {
            return say("The television is dead. Dust on the screen.", 3000);
        }
        if (tvMode === 3) {
            return;
        }
        tvMode = 3;
        tvT = 0;
        tick(200);
        say("A home video. Lily’s birthday. She blows out her candles… and behind her, in the doorway, something tall stands very still.", 9000);
    },
    bkey(o) {
        takeItem(o, "Cellar key", 150);
        dinEvtB();
        say("A heavy iron key, cold as a bone. Under it, scratched into the table: “THE CELLAR.”", 8000);
        setTimeout(() => say("The cellar door is behind the kitchen pantry. Find something to break the boards.", 7000), 8500);
    },
    cldoor() {
        if (closetDoor.open) {
            return;
        }
        closetDoor.open = 1;
        creak();
        say("The utility closet door sticks, then gives way.", 3000);
    },
    axe(o) {
        takeItem(o, "Axe", 120);
        say("A rusty axe. The blade is stained dark.", 5000);
    },
    boards() {
        if (hasItem("Axe")) {
            return hitBoards();
        }
        say("Heavy planks, nailed across a door. You can’t pull them off by hand.", 4000);
        tick(70);
    },
    cdoor() {
        if (!hasItem("Cellar key")) {
            say("A rusty lock. You need a key.", 3000);
            tick(70);
        } else if (!cellarDoor.open) {
            cellarDoor.open = 1;
            creak();
            say("The cellar door groans open. Cold air… and a faint humming from below.", 6000);
            setTimeout(() => say("(The basement is next.)", 5000), 6500);
        }
    },
    // ---- basement
    ghandle(o) {
        takeItem(o, "Generator handle", 150);
        say("A heavy iron crank handle. It must fit some machine down here.", 5000);
    },
    gen() {
        if (powerOn) {
            return say("The generator rumbles steadily.");
        }
        if (!hasItem("Generator handle")) {
            return say("An old generator. The crank handle is missing.", 4000);
        }
        genCranks++;
        pulse(70, 0.35);
        tick(100);
        if (genCranks < 3) {
            return say("You turn the crank. The engine coughs.", 2000);
        }
        powerOn = true;
        thud();
        flick();
        say("The generator roars to life. Lights flicker on across the basement.", 5000);
    },
    tape(o) {
        takeItem(o, "Cassette tape", 180);
        say("A cassette tape. The label reads: ELENA – LAST.", 5000);
    },
    recorder() {
        if (!powerOn) {
            return say("A tape recorder. Dead. It needs power.", 3500);
        }
        if (!hasItem("Cassette tape")) {
            return say("The recorder is ready, but the cassette bay is empty.", 3500);
        }
        if (tapePlayed) {
            say("The tape has finished.", 2500);
        } else {
            playTape();
        }
    },
    klark(o) {
        addClue(o.userData.text);
        say(o.userData.text, 9000);
    },
    holywater(o) {
        takeItem(o, "Holy water", 400);
        say("You take the holy water. Whatever hunts you will not like it.", 4500);
    },
    klarkbook() {
        useBook();
    },
    sealpiece(o) {
        o.visible = false;
        items.splice(items.indexOf(o), 1);
        doorPieces.found++;
        tick(220);
        say("A broken piece of a stone seal (" + doorPieces.found + " of 4). The priest broke the seal into four. It fits the sealed door.", 4500);
    },
    sealed() {
        if (sealedOpen) {
            return;
        }
        // first way: fit any pieces you are carrying into the door
        if (doorPieces.found > doorPieces.placed) {
            while (doorPieces.placed < doorPieces.found) {
                doorSlots[doorPieces.placed++].visible = true;
            }
            tick(120);
            pulse(60, 0.3);
            if (doorPieces.placed < doorSlots.length) {
                return say("The piece clicks into the door. " + doorPieces.placed + " of 4 are in place.", 4000);
            }
            sealedOpen = 1;
            creak();
            return say("The last piece locks in. The seal is whole, and the door grinds upward.", 4500);
        }
        // second way: power, the teddy bear and the letter
        if (powerOn && hasItem("Teddy bear") && hasItem("Handwritten letter")) {
            sealedOpen = 1;
            pulse(60, 0.4);
            creak();
            return say("The magnetic lock releases. The sealed door grinds down into the floor.", 4000);
        }
        say("A heavy door with four empty hollows (" + doorPieces.placed + " of 4 filled) and a lock shaped like a small hand. Find the four stone pieces, or give it power, a child’s teddy bear and a letter written to her.", 7000);
    },
    altar() {
        if (!sealedOpen) {
            return say("A stone altar. A chain of candles, and a ring of chalk. The chamber is sealed.", 4500);
        }
        if (ritual.done) {
            return say("The altar is quiet now.", 3000);
        }
        return say("Four pedestals stand around the ring. Place an offering on each one.", 5000);
    },
    pedestal(o) {
        placeOffering(o.userData.slot);
    },
    doll(o) {
        if (hasItem("Teddy bear")) {
            return say("The teddy bear is already in your bag. Its button eyes watch you.", 3000);
        }
        takeItem(o, "Teddy bear", 200);
        say("An old teddy bear with one button eye loose. Its fur is damp, and it smells of lilies.", 6000);
    },
    letter(o) {
        takeItem(o, "Handwritten letter", 200);
        addClue("A letter, its ink run: “Lily, forgive me. I gave them your name so it would leave you alone. Do not go into the circle.”");
        say("A handwritten letter. The ink has run: “Lily, forgive me. I gave them your name so it would leave you alone. Do not go into the circle.”", 9000);
    },};

// Press E.
function interact() {
    if (dead) {
        return;
    }
    if (hidden) {
        return exitHide();
    }
    const o = target();
    if (!o) {
        return;
    }
    const handler = handlers[o.userData.id];
    if (handler && handler(o) !== false) {
        return;
    }
    if (o.userData.text) {
        say(o.userData.text);
    }
}

const doorLabel = () => (hall.s >= 4 || TEST_MODE ? "Open" : "Try door");

// The word shown next to [E] for each object (a function can pick the word at run time).
const PROMPTS = {
    toy: "Open",
    door: "Open",
    bednote: "Read",
    notebook: "Take",
    calendar: "Look",
    strangedraw: "Look",
    wallmark: "Look",
    badge: "Take",
    wallpanel: "Open",
    newspaper: "Take",
    pedestal: "Place offering",
    doll: "Take",
    letter: "Take",
    books: "Look",
    sdoor: doorLabel,
    stdoor: doorLabel,
    bdoor: doorLabel,
    musicbox: "Take",
    nurdoor: () => (hasItem("Music box") ? "Use music box" : "Try door"),
    monitor: "Listen",
    lilydoor: "Look at",
    gdoor: "Open",
    ndoor: "Open",
    lndoor: "Open",
    evpolice: "Read",
    evneighbor: "Read",
    fdoor: () => (doorTried && evidenceFound.size >= 3 ? "Open" : "Inspect"),
    globe: "Spin",
    mdoor: () => (chase.s === 5 || TEST_MODE ? "Open" : "Try door"),
    cdoor: () => (hasItem("Cellar key") ? "Unlock" : "Inspect"),
    boards: () => (hasItem("Axe") ? "Chop" : "Inspect"),
    cldoor: "Open",
    klarkbook: "Read",
    holywater: "Take",
    sealpiece: "Take",
    sealed: () => (doorPieces.found > doorPieces.placed ? "Place pieces" : "Open"),
    ward: "Look",
    tv: "Watch",
    lphoto: "Look",
    report: "Read",
    recorder: "Play",
    gen: "Crank",
    fusebox: "Use",
    altar: "Place items",
    photo: "Take",
    pdraw: "Take",
    diary: "Take",
    locket: "Take",
    fuse: "Take",
    axe: "Take",
    bkey: "Take",
    ghandle: "Take",
    tape: "Take",
};

function updatePrompt() {
    const el = $("prompt");
    const o = started && !hidden ? target() : null;
    $("dot").classList.toggle("on", !!o);
    if (hidden) {
        el.textContent = "[E] Come out";
        return;
    }
    if (!o) {
        el.textContent = "";
        return;
    }
    const label = PROMPTS[o.userData.id];
    el.textContent = "[E] " + (typeof label === "function" ? label() : label || "Inspect");
}
