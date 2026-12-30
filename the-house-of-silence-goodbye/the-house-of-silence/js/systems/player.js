// The player: mouse look, keyboard movement, sprinting, walkable areas and floor height.
const keys = {};
let yaw = 0, pitch = 0;
let started = false, locked = false, dragging = false;
let reading = false; // the attic book is open
let stamina = 5, tired = false, stepTimer = 0, bob = 0;

// ---- input
function lockPointer() {
    try {
        renderer.domElement.requestPointerLock();
    }
    catch (e) {
    }
}
addEventListener("keydown", (e) => {
    if (reading) {
        if (["KeyE", "Space", "Enter"].includes(e.code) && !e.repeat) turnPage();
        return;
    }
    if (e.code === "KeyB") {
        toggleBag();
        return;
    }
    if (bagOpen) return;
    keys[e.code] = true;
    if (e.code === "KeyH") guideOn = !guideOn;
    if (e.code === "KeyG") guideSide = !guideSide;
    if (e.code === "KeyE") {
        interact();
    }
    if (e.code === "KeyF") {
        setFlashlight(!flOn);
        tick(300);
    }
});
addEventListener("keyup", (e) => (keys[e.code] = false));
// let go of every key when the window loses focus, so the player does not keep walking
addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
addEventListener("mousemove", (e) => {
    if (!started || !(locked || dragging)) {
        return;
    }
    yaw -= e.movementX * 0.0022 * settings.sens;
    pitch = Math.max(-1.4, Math.min(1.4, pitch - e.movementY * 0.0022 * settings.sens));
});
addEventListener("mouseup", () => (dragging = false));
renderer.domElement.addEventListener("mousedown", () => {
    if (started && !locked) {
        dragging = true;
    }
});
renderer.domElement.addEventListener("click", () => {
    if (started && !locked) {
        lockPointer();
    }
});
document.addEventListener("pointerlockchange", () => {
    locked = document.pointerLockElement === renderer.domElement;
});


// ---- where the player may walk: [x1, x2, z1, z2, floor, optional condition]
// Which floor the player is on: 0 upstairs, 1 ground floor, 2 basement.
function floorOf(y) {
    const rel = y - EYE;
    return rel > 2.5 ? 3 : rel > -1.5 ? 0 : rel > -4.5 ? 1 : 2;
}
const upstairs = () => cam.position.y > -0.5;
const downstairs = () => cam.position.y < -0.5;
const WALK_AREAS = [
    [-W / 2 + 0.35, W / 2 - 0.35, -D / 2 + 0.35, D / 2 - 0.35, 0], // Lily's bedroom
    [1.65, 2.45, -3.5, -2.5, 0, () => bedroomDoor.open], // bedroom doorway
    [1.8, 2.2, -25.9, -24.5, null, () => ladderDown], // the foot of the ladder, in the middle of the hallway
    [-6.0, 8.0, -27.0, -2.0, 3, () => ladderDown], // the attic, over the whole upper floor
    [0.85, 3.15, -26.6, -3.4, 0], // upstairs hallway
    [3.1, 3.9, -6.45, -5.55, 0, () => studyDoor.open], // study doorway
    [3.85, 7.15, -9.15, -3.85, 0, () => studyDoor.open], // study
    [3.1, 7.2, -14.25, -12.75, null, () => chase.s === 5 || TEST_MODE], // stairs down (barricaded until the chase is over)
    [7.1, 10.65, -15.65, -10.35, 1], // foyer
    [8.8, 9.7, -10.5, -9.5, 1], // foyer to dining room
    [7.85, 13.65, -9.65, -5.35, 1], // dining room
    [8.8, 9.7, -5.5, -4.5, 1], // dining room to kitchen
    [7.85, 10.65, -4.65, -0.35, 1], // kitchen
    [7.1, 7.95, -2.82, -1.9, 1, () => closetDoor.open], // closet doorway
    [5.55, 7.15, -3.15, -1.35, 1, () => closetDoor.open], // utility closet
    [10.4, 11.3, -3.0, -2.0, 1], // kitchen to pantry
    [11.0, 12.85, -3.65, -1.35, 1], // pantry
    [12.8, 17.0, -2.95, -2.05, null, () => cellarDoor.open], // cellar stairs
    [16.8, 20.25, -4.15, -0.85, 2], // storage room
    [20.2, 21.0, -2.9, -2.1, 2], // storage to boiler room
    [20.95, 24.25, -4.15, -0.85, 2], // boiler room
    [22.15, 23.05, -4.9, -4.1, 2], // boiler room to corridor
    [22.35, 22.85, -11.65, -4.45, 2], // dark corridor
    [21.5, 22.5, -8.3, -7.7, 2], // corridor to old cellar
    [18.35, 21.65, -9.65, -6.35, 2], // old cellar
    [28.85, 29.25, -8.9, -8.0, 2, () => sealedOpen], // sealed door
    [24.4, 33.7, -16.15, -8.8, 2, () => sealedOpen], // demon chamber
    [3.85, 7.15, -12.05, -6.75, 1], // living room
    [7.0, 7.9, -11.65, -10.75, 1], // foyer to living room
    [0, 0.9, -11.45, -10.55, 0, () => masterDoor.open], // master bedroom doorway
    [-3.65, 0.15, -13.15, -8.85, 0, () => masterDoor.open], // master bedroom
    [0, 0.9, -6.45, -5.55, 0, () => storageDoor.open], // storage room doorway
    [-3.65, 0.15, -8.15, -3.85, 0], // storage room
    [3.1, 3.9, -11.45, -10.55, 0, () => bathDoor.open], // bathroom doorway
    [3.85, 7.15, -12.05, -9.85, 0], // bathroom
    [3.0, 4.0, -9.85, -8.95, 1], // living room to library
    [-3.65, 3.15, -12.05, -6.75, 1], // library
    [0.6, 2.0, -6.9, -5.95, 1], // library to ballroom
    [-7.65, 3.15, -6.05, 1.25, 1], // ballroom
    [8.7, 9.62, -0.5, 0.5, 1, () => linenDoor.open], // laundry room doorway
    [7.85, 10.65, 0.35, 3.65, 1], // laundry room
    [0, 0.9, -20.0, -19.0, 0, () => nurseryDoor.open], // nursery doorway
    [-3.65, 0.15, -22.15, -16.85, 0], // nursery
    [3.1, 3.9, -20.9, -19.85, 0, () => guestDoor.open], // guest room doorway
    [3.85, 7.15, -23.0, -18.8, 0, () => guestDoor.open], // guest room
    [-0.3, 0.9, -24.7, -23.3, 0, () => nailDoor.open], // nailed room doorway
    [-3.0, 0.2, -26.1, -23.2, 0, () => nailDoor.open], // nailed room
];

// A spot is walkable if it lies inside an area for the player's floor (floor null = stairs, any floor) whose door is open.
function canWalk(x, z) {
    if (netherActive) return netherCanWalk(x, z);
    const floor = floorOf(cam.position.y);
    return WALK_AREAS.some(([x1, x2, z1, z2, level, when]) => x >= x1 && x <= x2 && z >= z1 && z <= z2 && (level === null || level === floor) && (!when || when()));
}

function blocked(x, z) {
    const floor = floorOf(cam.position.y);
    return obstacles.some((o) => o.floor === floor && x > o.x1 && x < o.x2 && z > o.z1 && z < o.z2);
}

// Move by (dx, dz), sliding along walls and furniture.
function move(dx, dz) {
    const p = cam.position;
    const ok = (x, z) => canWalk(x, z) && !blocked(x, z);
    if (ok(p.x + dx, p.z)) {
        p.x += dx;
    }
    if (ok(p.x, p.z + dz)) {
        p.z += dz;
    }
}

function levelY(x, z) {
    // The Netherworld is flat ground. Without this, its large x position counts as the basement.
    if (netherActive) return netherLevelY(x, z);
    if (cam.position.y < -0.5 && x > -8 && x < 3.5 && z > -6.4 && z < 1.6) {
        return -3;
    }
    if (cam.position.y < -0.5 && x > -4 && x < 7.5 && z < -6.4 && z > -12.4) {
        return -3;
    }
    if (ladderDown && x > 1.8 && x < 2.2 && z < -24.5 && z > -25.9) {
        return ladderHeight(); // the foot of the ladder, climbing it
    }
    if (ladderDown && x > -6 && x < 8 && z <= -2 && z > -27 && cam.position.y > EYE + 1.5) {
        return 3; // the attic floor, once you are up in it
    }
    if (x > 16.64) {
        return -6;
    }
    if (x > 13.4 && z > -3.1 && z < -1.9) {
        return -3 - Math.min(1, (x - 13.4) / 3.24) * 3;
    }
    if (z < -12.5 && z > -14.5 && x > 3.9 && x < 7.5) {
        return -Math.min(1, (x - 3.9) / 3.24) * 3;
    }
    if (cam.position.y < -0.5 && (x > 7.2 || (z > -3.6 && z < -0.9 && x > 5.1))) {
        return -3;
    }
    return 0;
}

function playerUpdate(dt, t) {
    cam.rotation.set(pitch + (Math.random() - 0.5) * quake * 0.05, yaw + (Math.random() - 0.5) * quake * 0.05, (Math.random() - 0.5) * quake * 0.06);
    let sprinting = false;
    if (started && !hidden && !dead) {
        const forward = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
        const strafe = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
        if (forward || strafe) {
            sprinting = (keys.ShiftLeft || keys.ShiftRight) && !tired && stamina > 0;
            const step = ((sprinting ? 3.6 : 2.1) * PLAYER_SCALE * dt) / Math.hypot(forward, strafe);
            move((-Math.sin(yaw) * forward + Math.cos(yaw) * strafe) * step, (-Math.cos(yaw) * forward - Math.sin(yaw) * strafe) * step);
            stepTimer += dt;
            if (stepTimer > 0.55) {
                stepTimer = 0;
                tick(80 + Math.random() * 20);
                floorCreak();
            }
            bob = Math.sin(t * 9) * 0.015;
        }
    }
    // stamina drains while sprinting and recovers otherwise
    if (sprinting) {
        stamina -= dt;
        if (stamina <= 0) {
            stamina = 0;
            tired = true;
        }
    } else {
        stamina = Math.min(5, stamina + dt * 0.7);
        if (tired && stamina > 1.5) {
            tired = false;
        }
    }
    $("stam").firstChild.style.width = (stamina / 5) * 100 + "%";
    // follow the floor height (stairs) smoothly
    // (the opening sets the height itself: following the floor there would sink you into the basement)
    if (!hidden && opening.s !== 1) {
        cam.position.y += (EYE + levelY(cam.position.x, cam.position.z) + bob - cam.position.y) * Math.min(1, dt * 12);
    }
    bob = 0;
}


