// ===== Elena's scare in the last hallway =====
// 1. Elena stands at the window at the far end of the upstairs hallway, looking out.
// 2. Once you look at her, she walks into the room with the cracked mirror and cries, facing away.
// 3. When you reach the doorway she says "Oh, Lily... I'm sorry", turns around and sees you.
// 4. She runs at you and the door slams shut. When you open it again, she is gone.
// It happens once.
buildFloor = 0;

const guestScare = { s: 0, t: 0, cry: 0, leg: 0, seen: false };
const ELENA_END = { x: 2.0, z: HZ1 + 0.5 }; // right at the moonlit window
const ELENA_ROOM = { x: 5.6, z: -20.7 };
// through the doorway, not through the wall
const ELENA_PATH = [{ x: 2.0, z: -20.7 }, { x: 3.5, z: -20.7 }, ELENA_ROOM];

// the closet against the south wall of the room
const guestCloset = holder("guestcloset", "", [4.9, 0, -22.9], [1.0, 2.0, 0.6]);
box(1.0, 2.0, 0.5, mat(null, 0x4a3020, 0.8), 0, 1.0, 0, guestCloset);
box(0.9, 1.8, 0.03, mat(null, 0x3a2616, 0.8), 0, 1.0, 0.26, guestCloset);
obs(4.4, 5.4, -23.15, -22.65);

function elenaShow(on) {
    em.forEach((m) => (m.opacity = on ? 1 : 0));
}

function elenaGoTo(tx, tz, speed, dt) {
    const dx = tx - elena.position.x, dz = tz - elena.position.z, d = Math.hypot(dx, dz);
    if (d < 0.05) return true;
    const step = Math.min(d, speed * dt);
    elena.position.x += (dx / d) * step;
    elena.position.z += (dz / d) * step;
    elena.rotation.y = Math.atan2(dx, dz);
    return false;
}

// Shut the guest room door at once, and let it be opened again.
function slamGuestDoor() {
    guestDoor.open = 0;
    guestDoor.done = false;
    guestDoor.g.rotation.y = 0;
    if (!items.includes(guestDoor.g)) items.push(guestDoor.g);
    hallEvents.doorDone = true; // it must not swing open again by itself
    thud();
    flick();
    pulse(70, 0.5);
}

function scareUpdate(dt, t) {
    if (netherActive || chase.s === 9 || (chase.s >= 2 && chase.s <= 4)) return;
    const px = cam.position.x, pz = cam.position.z;
    const inLastHall = upstairs() && px > 0.9 && px < 3.1 && pz < -17 && pz > -26;
    const inRoom = upstairs() && px > 3.1 && px < 7.15 && pz < -18.8 && pz > -23;
    const atDoor = upstairs() && px > 1.8 && px <= 3.1 && Math.abs(pz + 20.7) < 1.2;

    if (guestScare.s === 0) {
        if (hall.s >= 4 && inLastHall && !dead) {
            guestScare.s = 1;
            guestScare.t = 0;
            elena.position.set(ELENA_END.x, 0, ELENA_END.z);
            elena.rotation.set(0, Math.PI, 0); // her back to you
            elenaShow(true);
            say("Elena stands at the window at the end of the hallway. She does not move.", 5000);
        }
        return;
    }

    guestScare.t += dt;

    if (guestScare.s === 1) {
        // she waits until you look at her, stays still a moment, then goes to the room
        if (!lookingAt(elena)) {
            if (!guestScare.seen) guestScare.t = 0;
        } else {
            guestScare.seen = true;
        }
        if (guestScare.seen && guestScare.t > 1.5) {
            guestScare.s = 2;
            guestScare.t = 0;
            guestScare.leg = 0;
            guestDoor.open = 1;
            creak();
        }
    } else if (guestScare.s === 2) {
        // she walks in and cries with her back to the door
        guestDoor.open = 1;
        guestScare.cry -= dt;
        if (guestScare.cry <= 0) {
            guestScare.cry = 1.6;
            whisper(2.2);
            pulse(40, 0.3);
            setTimeout(() => pulse(48, 0.22), 260);
        }
        const next = ELENA_PATH[guestScare.leg];
        if (next) {
            if (elenaGoTo(next.x, next.z, 1.2, dt)) guestScare.leg++;
            return;
        }
        elena.rotation.y = Math.PI / 2;
        if (atDoor || inRoom) {
            guestScare.s = 3;
            guestScare.t = 0;
            say("Elena: “Oh, Lily… I’m sorry.”", 2500);
        }
    } else if (guestScare.s === 3) {
        // a short silence, then she turns around, sees you and runs
        guestDoor.open = 1;
        if (guestScare.t < 2) return;
        const dx = px - elena.position.x, dz = pz - elena.position.z;
        if (guestScare.t < 2.6) {
            if (guestScare.cry !== -1) {
                guestScare.cry = -1;
                growl();
                say("She turns around. She sees you.", 2000);
            }
            const k = (guestScare.t - 2) / 0.6;
            const want = Math.atan2(dx, dz);
            const diff = Math.atan2(Math.sin(want - Math.PI / 2), Math.cos(want - Math.PI / 2));
            elena.rotation.y = Math.PI / 2 + diff * k;
            return;
        }
        quakeTarget = 0.9 + Math.sin(t * 34) * 0.25;
        const there = elenaGoTo(3.6, -20.7, 4.5, dt);
        if (there) {
            // if you had stepped inside, you are thrown back into the hallway
            if (cam.position.x > 2.8 && cam.position.z < -18.8 && cam.position.z > -23) cam.position.set(2.6, cam.position.y, -20.7);
            slamGuestDoor();
            elenaShow(false);
            quakeTarget = 0;
            guestScare.s = 4;
            chase.s = 5; // this opens the stairs and the rest of the house
            say("The door slams shut.", 3000);
        }
    }
}

handlers.guestchest = function () {
    say("A low chest of drawers. Its drawers are full of old christening clothes.", 4000);
};
PROMPTS.guestchest = "Look";

handlers.guestcloset = function () {
    say("A narrow closet with its door shut.", 3000);
};
PROMPTS.guestcloset = "Look";
