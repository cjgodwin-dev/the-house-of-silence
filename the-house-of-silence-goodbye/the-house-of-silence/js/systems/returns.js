// Returning to a room changes it. The first time you come back to a room after leaving it, something
// there has moved. Each room changes once, and only when nothing dangerous is near.
const ROOM_REGIONS = {
    bedroom: { x1: -3.5, x2: 3.5, z1: -3, z2: 3, floor: 0 },
    study: { x1: 3.9, x2: 7.1, z1: -9.1, z2: -3.9, floor: 0 },
    bathroom: { x1: 3.9, x2: 7.1, z1: -12, z2: -9.9, floor: 0 },
    guestroom: { x1: 3.9, x2: 7.1, z1: -23, z2: -18.8, floor: 0 },
    nursery: { x1: -3.6, x2: 0, z1: -22.2, z2: -16.9, floor: 0 },
    dining: { x1: 7.9, x2: 13.6, z1: -9.6, z2: -5.4, floor: 1 },
    library: { x1: -3.6, x2: 3, z1: -12, z2: -7, floor: 1 },
    ballroom: { x1: -7.5, x2: 3, z1: -6, z2: 1, floor: 1 },
    laundry: { x1: 7.9, x2: 10.6, z1: 0.4, z2: 3.6, floor: 1 },
};

const returnState = { visited: {}, changed: {}, inside: null, timer: 0 };

// What changes when you come back.
const RETURN_EVENTS = {
    bedroom() {
        bookStack.position.x += 0.12;
        say("The stack of books has moved. No one else is here.", 5500);
    },
    study() {
        schair.rotation.y += 1.2;
        say("The chair has been pulled out from the desk. Someone has been sitting here.", 5500);
    },
    bathroom() {
        pulse(1500, 0.05);
        say("The tap is running, though you are sure you closed it.", 5500);
    },
    guestroom() {
        guestMirror.userData.text = "The cracked mirror. In the reflection, the bed is empty, and someone is sitting on the edge of it.";
        say("The mirror has fogged over, and there is a handprint on the glass.", 5500);
    },
    nursery() {
        mobile.rotation.y += 2.2;
        say("The mobile above the crib is turning, though there is no draught.", 5500);
    },
    dining() {
        dChairs.forEach((c) => (c.userData.turn = 1));
        say("Every chair has turned to face the head of the table, where you stood when you came in.", 5500);
    },
    library() {
        globeSpin = 3;
        say("The globe has begun to turn again.", 5500);
    },
    ballroom() {
        say("The kettle on the stove is warm again, though the stove is cold.", 5500);
    },
    laundry() {
        sheetFigure.position.z -= 0.6;
        say("The sheeted figure has moved closer to the wall.", 5500);
    },
};

function returnsUpdate(dt) {
    if (!started || dead || !hauntSafe()) return;
    const px = cam.position.x, pz = cam.position.z, floor = floorOf(cam.position.y);
    let here = null;
    for (const [name, r] of Object.entries(ROOM_REGIONS)) {
        if (r.floor === floor && px >= r.x1 && px <= r.x2 && pz >= r.z1 && pz <= r.z2) {
            here = name;
            break;
        }
    }
    if (here !== returnState.inside) {
        returnState.inside = here;
        if (here) {
            if (returnState.visited[here] && !returnState.changed[here]) {
                returnState.changed[here] = true;
                RETURN_EVENTS[here]();
                tension.level = Math.min(1, tension.level + 0.05);
            }
            returnState.visited[here] = true;
        }
    }
}
