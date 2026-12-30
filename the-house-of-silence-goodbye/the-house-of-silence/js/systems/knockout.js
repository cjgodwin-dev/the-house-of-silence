// ===== The opening: night outside, the front door opens, Elena strikes you down, she carries you to Lily's bed =====
// Runs when the game starts. Afterwards you stand up in Lily's room and the normal game begins.
const opening = { s: 0, t: 0, flags: {}, lastStep: -1 };
const DOOR_X = 11, DOOR_Z = -13; // the front door
const STAND_X = 13.6; // where you stop in front of it, outside
const OUT_EYE = -3 + EYE; // the grass and the house floor are at the same height

const doorGlow = new THREE.PointLight(0xffc080, 0, 9, 1.5);
doorGlow.position.set(9.5, -1.6, DOOR_Z);
scene.add(doorGlow);

function openingOnce(name, fn, when = true) {
    if (!when || opening.flags[name]) return;
    opening.flags[name] = true;
    fn();
}
const openingEase = (k) => {
    k = Math.max(0, Math.min(1, k));
    return k * k * (3 - 2 * k);
};

// the eyelids (defined in this file's helpers below)
const eyelids = ["top", "bottom"].map((edge) => {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;left:0;right:0;height:0;background:#000;pointer-events:none;z-index:4;" + edge + ":0;box-shadow:0 0 60px 30px #000";
    d.style.display = "none";
    document.body.appendChild(d);
    return d;
});
function setEyes(k) {
    eyelids.forEach((d) => {
        d.style.display = k > 0.01 ? "block" : "none";
        d.style.height = k * 51 + "%";
    });
}

// the candlestick Elena swings at your head
const club = new THREE.Group();
const clubMat = new THREE.MeshStandardMaterial({ color: 0xb08a3a, roughness: 0.35, emissive: 0x2a1c05 });
const clubRod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.6, 8), clubMat);
clubRod.position.y = 0.3;
const clubEnd = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.05, 0.1, 10), clubMat);
clubEnd.position.y = 0.62;
club.add(clubRod, clubEnd);
club.visible = false;
cam.add(club);

// called by the game start (beginPlay); the old trigger from Lily's key does nothing now
function startKnockout() {}

function startOpening() {
    if (opening.s !== 0) return;
    opening.s = 1;
    opening.t = 0;
    dead = true; // you can only watch
    hand.visible = false;
    reunionBars(true);
    em.forEach((m) => (m.opacity = 0));
    fdoor.visible = true;
    if (!items.includes(fdoor)) items.push(fdoor);
    // the grounds outside, with the night sky
    buildOutside(false);
    exterior.visible = true;
    const bounds = new THREE.Box3();
    buried = scene.children.filter((o) => o !== outside && o.visible && bounds.setFromObject(o).min.x > 16);
    cam.position.set(24, OUT_EYE, -13);
    opening.h = OUT_EYE;
    opening.roll = 0;
    yaw = Math.PI / 2; // facing the house
    pitch = 0;
    quakeTarget = 0;
    blackout.style.opacity = 1;
}

function knockoutUpdate(dt) {
    if (opening.s === 0) return;
    if (opening.s === 2) {
        // after you are back in control: a whisper from the wardrobe
        opening.t += dt;
        openingOnce("wardrobe", () => {
            whisper(2.4);
            say("From the wardrobe, a whisper: “Don’t look at the door.”", 4500);
        }, opening.t > 40);
        return;
    }
    opening.t += dt;
    const t = opening.t;
    let roll = opening.roll, h = opening.h;

    // 1. the fade in from black, then the slow walk up to the door
    if (t < 4) blackout.style.opacity = 1 - openingEase(t / 4);
    openingOnce("objective", () => say("OBJECTIVE: ENTER THE MANSION.", 4000), t > 1.5);
    openingOnce("thunder", () => rumble(2.5, 0.35), t > 3);
    openingOnce("wind", () => rumble(4, 0.12), t > 1);
    if (t > 1 && t < 11) {
        cam.position.x = 24 + (STAND_X - 24) * openingEase((t - 1) / 10);
        cam.position.y = OUT_EYE + Math.sin(t * 2.4) * 0.025; // a slow walking bob
        cam.position.z = DOOR_Z;
        yaw = Math.PI / 2;
        outsideLight.intensity = 0.9; // steady: a per-frame flicker only made the front door strobe
    }
    openingOnce("creak1", () => creak(), t > 6);
    openingOnce("whisper1", () => whisper(2.2), t > 8);

    // 2. the front door creaks open by itself; a music box plays inside
    if (t >= 11 && t < 17) {
        cam.position.x = STAND_X;
        cam.position.z = DOOR_Z;
        cam.position.y = OUT_EYE;
        yaw = Math.PI / 2;
        pitch = -0.05; // looking at the door
        openingOnce("door", () => {
            fdoor.visible = false;
            const i = items.indexOf(fdoor);
            if (i >= 0) items.splice(i, 1);
            creak();
            flick();
            say("The front door swings open by itself. Inside, the dark hall. Somewhere, a music box is playing.", 5000);
        });
        doorGlow.intensity = 2.2 * openingEase((t - 11) / 2);
        openingOnce("box1", () => chime(), t > 12.5);
        openingOnce("box2", () => chime(), t > 13.5);
    }

    // 3. you turn around, and Elena is right there
    if (t > 14 && t < 15.2) yaw = Math.PI / 2 - Math.PI * openingEase((t - 14) / 1.2);
    if (t >= 15.2) yaw = -Math.PI / 2;
    openingOnce("elena", () => {
        elena.position.set(STAND_X + 1.3, -3, DOOR_Z);
        elena.rotation.set(0, -Math.PI / 2, 0);
        em.forEach((m) => (m.opacity = 1));
        growl();
    }, t > 15.2);
    openingOnce("line", () => say("Elena: “You are NOT taking her.”", 2200), t > 15.5);

    // 4. she strikes
    club.visible = t > 16.2 && t < 17.6;
    if (club.visible) {
        const raise = openingEase((t - 16.2) / 0.6), hit = openingEase((t - 16.9) / 0.25);
        club.position.set(0.55 - hit * 0.6, -0.35 + raise * 0.2 - hit * 0.15, -0.7 + hit * 0.25);
        club.rotation.z = -0.3 - raise * 0.4 + hit * 2.1;
    }
    openingOnce("hit", () => {
        thud();
        pulse(45, 0.7);
        rumble(1, 0.6);
        flick();
        quakeTarget = 0.9;
    }, t > 16.9);
    if (t > 16.9) {
        quakeTarget = t < 17.5 ? 0.9 : 0;
        redFlash.style.opacity = Math.max(0, 0.7 - (t - 16.9) * 0.9); // brief distortion
        renderer.domElement.style.filter = "blur(" + Math.max(0, 5 - (t - 16.9) * 3) + "px)";
    }

    // 5. the camera falls, and the screen fades to black
    if (t > 17 && t < 18.8) {
        const f = openingEase((t - 17) / 1.8);
        h = OUT_EYE + (0.22 - EYE) * f;
        roll = 1.25 * f;
        renderer.domElement.style.filter = "blur(" + f * 7 + "px)";
    }
    if (t > 18.3) {
        blackout.style.opacity = openingEase((t - 18.3) / 2.6);
        setEyes(openingEase((t - 18.3) / 2.6));
    }

    // footsteps while Elena carries you
    if (t > 19.5 && t < 22.5) {
        const step = Math.floor((t - 19.5) / 0.55);
        if (step !== opening.lastStep) {
            opening.lastStep = step;
            creak();
        }
    }

    // 6. Lily's bedroom: the door opens, you are laid on the bed, the door closes, Elena leaves
    openingOnce("bdoor", () => {
        exterior.visible = false;
        outside.visible = false;
        bedroomDoor.open = 1;
        creak();
    }, t > 21.8);
    openingOnce("bed", () => {
        cam.position.set(-2.8, 0.62, 0.4);
        opening.h = 0.62;
        opening.roll = 1.25; // lying on the bed
        yaw = 0;
        pitch = 0;
        elena.position.set(-1.3, 0, 0.4);
        elena.rotation.set(0, Math.PI / 2, 0);
        em.forEach((m) => (m.opacity = 1));
        pulse(40, 0.4);
    }, t > 22.5);
    if (t > 22.5 && t < 24.5) {
        blackout.style.opacity = 1;
        renderer.domElement.style.filter = "blur(8px)";
    }
    if (t > 23.6 && t < 25.4) {
        const k = openingEase((t - 23.6) / 1.8);
        elena.position.x = -1.3 + (1.5 - -1.3) * k;
        elena.position.z = 0.4 + (-2.2 - 0.4) * k;
        elena.rotation.y = Math.atan2(1.5 - -1.3, -2.2 - 0.4) * 1; // she walks toward the door
    }
    if (t > 25.4) em.forEach((m) => (m.opacity = Math.max(0, 1 - openingEase((t - 25.4) / 1.0))));
    openingOnce("bclose", () => {
        bedroomDoor.open = 0;
        bedroomDoor.done = false;
        bedroomDoor.g.rotation.y = 0;
        if (!items.includes(bedroomDoor.g)) items.push(bedroomDoor.g);
    }, t > 24.5);

    // 7. you wake on the bed: fade in, blur, the eyes open
    if (t >= 24.5) {
        const w = t - 24.5;
        blackout.style.opacity = 1 - openingEase(w / 2.8);
        setEyes(1 - openingEase(w / 2.5));
        renderer.domElement.style.filter = "blur(" + Math.max(0, 7 * (1 - w / 3)) + "px)";
        // the first thoughts
        openingOnce("where", () => say("Where... am I?", 3000), w > 1.6);
        openingOnce("outside", () => say("I was outside. How did I get here?", 4000), w > 5);
        // you sit up, then stand
        if (w >= 4 && w < 6.3) {
            const k = openingEase((w - 4) / 2.3);
            h = 0.62 + (1.0 - 0.62) * k;
            roll = 1.25 * (1 - k);
        } else if (w >= 6.3 && w < 9) {
            const k = openingEase((w - 6.3) / 2.7);
            h = 1.0 + (EYE - 1.0) * k;
            cam.position.x = -2.8 + (-1.9 + 2.8) * k; // you step off the bed
        } else if (w >= 9) {
            h = EYE;
            cam.position.x = -1.9;
        }
        if (w < 4) {
            h = 0.62;
            roll = 1.25;
        }
        cam.position.y = h;
        cam.rotation.z += roll;
        if (w >= 9.5) finishOpening();
    }
    opening.h = h;
    opening.roll = roll;
    if (t < 24.5) {
        cam.position.y = h;
        cam.rotation.z += roll;
    }
}

// the game's normal controls come back
function finishOpening() {
    opening.s = 2;
    dead = false;
    // the front door closes behind the opening: put the door back and hide the scenery outside
    outside.visible = false;
    exterior.visible = false;
    buried.forEach((o) => (o.visible = true));
    buried = [];
    doorGlow.intensity = 0;
    fdoor.visible = true;
    if (!items.includes(fdoor)) items.push(fdoor);
    creak();
    thud();
    reunionBars(false);
    hand.visible = true;
    setEyes(0);
    renderer.domElement.style.filter = "";
    redFlash.style.opacity = 0;
    quakeTarget = 0;
    cam.position.y = EYE;
    cam.position.x = -1.9;
    cam.position.z = 0.4;
    yaw = 0;
    pitch = 0;
    say("OBJECTIVE: INVESTIGATE LILY’S BEDROOM.", 5000);
}

// the height of Elena's feet on the ground floor (the house floor)
function FRONT_Y() {
    return -3;
}
