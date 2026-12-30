// Unexpected events: doors that open on their own, furniture that shifts when nobody is looking,
// footsteps, a scraping sound, a music box, and flickering lights. They never happen while
// something dangerous is close, and they wait a while between events, so they stay unsettling.
const hauntTimers = { cool: 20, door: 70, chair: 110, footsteps: 35, scrape: 80, musicBox: 150, flicker: 120, shadow: 90 };
const hauntMoves = { count: 0 };
const hauntDir = new THREE.Vector3();

// Doors that may open on their own. A door is only used once its story gate is open.
const HAUNT_DOORS = [
    { door: () => guestDoor, ready: () => guestScare.s === 0 || guestScare.s === 5 },
    { door: () => nailDoor, ready: () => true },
    { door: () => storageDoor, ready: () => hall.s >= 4 },
    { door: () => bathDoor, ready: () => hall.s >= 4 },
];

// True if the player is looking towards an object that is within 9 metres.
function lookingAt(o) {
    const p = o.getWorldPosition(new THREE.Vector3());
    const dx = p.x - cam.position.x, dz = p.z - cam.position.z;
    const d = Math.hypot(dx, dz);
    cam.getWorldDirection(hauntDir);
    return d < 9 && (hauntDir.x * dx + hauntDir.z * dz) / d > 0.4;
}

// Nothing dangerous is near, and the player is free to be scared.
function hauntSafe() {
    return started && !dead && !hidden && fin.s === 0 && !(chase.s >= 2 && chase.s <= 4) && escapeRun.s === 0;
}

// A shadow that slides across the east wall of Lily's room while nobody is looking at it.
const wallShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.9), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false }));
wallShadow.rotation.y = -Math.PI / 2;
wallShadow.position.set(W / 2 - 0.06, 1.2, 0.6);
scene.add(wallShadow);
let shadowT = -1;

function shadowUpdate(dt) {
    if (shadowT < 0) return;
    shadowT += dt;
    const k = Math.min(1, shadowT / 4);
    wallShadow.material.opacity = 0.45 * Math.sin(k * Math.PI);
    wallShadow.position.z = 0.6 - shadowT * 0.18;
    if (shadowT > 4 || lookingAt(wallShadow)) {
        shadowT = -1;
        wallShadow.material.opacity = 0;
    }
}

// The first time you look at the family photograph for a while, a figure appears in the window behind the girl.
let photoLookT = 0;
let photoChanged = false;
function photoUpdate(dt) {
    if (photoChanged || !hauntSafe()) {
        photoLookT = 0;
        return;
    }
    photoLookT = lookingAt(photo) ? photoLookT + dt : Math.max(0, photoLookT - dt);
    if (photoLookT > 4) {
        photoChanged = true;
        const canvas = familyPhotoTex.image;
        const g = canvas.getContext("2d");
        g.globalAlpha = 0.5;
        g.fillStyle = "#0d0808";
        g.beginPath();
        g.ellipse(186, 52, 9, 12, 0, 0, 7);
        g.fill();
        g.fillRect(177, 62, 18, 92);
        g.globalAlpha = 1;
        familyPhotoTex.needsUpdate = true;
        flick();
        say("The photograph has changed. A tall figure now stands in the window, behind the little girl.", 6000);
    }
}

function hauntUpdate(dt, t) {
    hauntTimers.cool -= dt;
    for (const k of Object.keys(hauntTimers)) if (k !== "cool") hauntTimers[k] -= dt;
    shadowUpdate(dt);
    photoUpdate(dt);
    if (!hauntSafe() || hauntTimers.cool > 0) return;

    if (hauntTimers.shadow <= 0 && shadowT < 0 && upstairs() && cam.position.x < 3) {
        hauntTimers.shadow = 90 + Math.random() * 60;
        if (!lookingAt(wallShadow)) {
            shadowT = 0;
            hauntTimers.cool = 12;
            return;
        }
    }

    if (hauntTimers.door <= 0) {
        hauntTimers.door = 70 + Math.random() * 60;
        const ready = HAUNT_DOORS.filter((h) => h.ready() && h.door().open === 0 && !lookingAt(h.door().g));
        if (ready.length) {
            const pick = ready[Math.floor(Math.random() * ready.length)].door();
            pick.open = 1;
            creak();
            hauntTimers.cool = 12;
            return;
        }
    }

    if (hauntTimers.chair <= 0 && hauntMoves.count < 4) {
        hauntTimers.chair = 110 + Math.random() * 60;
        if (!lookingAt(bookStack)) {
            // the books slide a little
            bookStack.position.x += 0.12;
            hauntMoves.count++;
            hauntTimers.cool = 12;
            return;
        }
    }

    if (hauntTimers.footsteps <= 0) {
        hauntTimers.footsteps = 35 + Math.random() * 25;
        for (let i = 0; i < 4; i++) setTimeout(() => tick(90 + Math.random() * 20), i * 520);
        hauntTimers.cool = 12;
        return;
    }

    if (hauntTimers.scrape <= 0) {
        hauntTimers.scrape = 80 + Math.random() * 60;
        scrape();
        hauntTimers.cool = 12;
        return;
    }

    if (hauntTimers.musicBox <= 0 && upstairs()) {
        hauntTimers.musicBox = 150 + Math.random() * 90;
        lullaby();
        hauntTimers.cool = 12;
        return;
    }

    if (hauntTimers.flicker <= 0) {
        hauntTimers.flicker = 110 + Math.random() * 70;
        flick();
        hauntTimers.cool = 12;
    }
}
