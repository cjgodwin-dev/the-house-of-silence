// ===== The final walk: after the altar, you walk back up to the front door while Lily guides you =====
// The rooms you crossed look different, and Lily speaks at checkpoints. Reaching the foyer starts the reunion at the door.
const FINAL_OBJECTIVE = [() => false, "Walk back up through the house to the front door. Lily will guide you.", { x: 10.3, z: -13, floor: 1 }];
const finalWalk = { active: false, said: {}, seenKnock: 0 };

// Lily's checkpoints, in the order you pass them.
const FINAL_CHECKPOINTS = [
    { id: "storage", text: "Lily: “Don’t look at the crates. They were never empty.”", inside: () => floorOf(cam.position.y) === 2 && cam.position.x > 16.8 },
    { id: "stairs", text: "Lily: “Keep climbing. The stairs only go up now.”", inside: () => cam.position.x > 13.4 && cam.position.x < 16.6 && cam.position.z > -3.1 && cam.position.z < -1.9 },
    { id: "pantry", text: "Lily: “Mommy is waiting at the front door.”", inside: () => floorOf(cam.position.y) === 1 && cam.position.x > 11 && cam.position.x < 13.2 && cam.position.z > -3.6 && cam.position.z < -1.4 },
    { id: "dining", text: "Lily: “Don’t stop at the table. Keep walking.”", inside: () => floorOf(cam.position.y) === 1 && cam.position.x > 7.9 && cam.position.x < 13.6 && cam.position.z > -9.6 && cam.position.z < -5.4 },
    { id: "foyer", text: "Lily: “Open the door, and walk out into the morning.”", inside: () => floorOf(cam.position.y) === 1 && cam.position.x > 8 && cam.position.z < -10.5 && cam.position.z > -15.8 },
];

// Called after the altar: the truth is told if you have found it, then the house changes and the walk begins.
function startFinalWalk() {
    const trueEnding = clues.length >= TRUE_CLUES && tapePlayed && nailDoor.open && soulRescued;
    if (trueEnding) {
        playTruth(beginFinalWalk);
    } else {
        beginFinalWalk();
    }
}

function beginFinalWalk() {
    finalWalk.active = true;
    demon.userData.fade = -1;
    dFlames.forEach((f) => (f.visible = true)); // the dining room candles relight
    fL1.color.setHex(0x9fb4d0); // cold light on the ground floor
    fL2.color.setHex(0x9fb4d0);
    startReunion(); // the reunion in the chamber comes first (see reunion.js)
    quakeTarget = 0;
}

// Knocks inside the walls while you are in the basement (also used before the altar).
function basementKnock() {
    [0, 0.4, 0.8].forEach((d) => setTimeout(() => pulse(120, 0.15), d * 1000));
}

function finalWalkUpdate(dt, t) {
    if (!finalWalk.active) return;
    if (fin.s === 6) {
        FINAL_CHECKPOINTS.forEach((c) => {
            if (!finalWalk.said[c.id] && c.inside()) {
                finalWalk.said[c.id] = true;
                say(c.text, 5500);
            }
        });
    }
}

// Basement atmosphere: knocking in the walls, and water dripping somewhere in the dark.
let knockT = 30;
let dripT = 4;
function basementAtmosphereUpdate(dt) {
    if (floorOf(cam.position.y) !== 2 || dead) return;
    knockT -= dt;
    dripT -= dt;
    if (knockT <= 0) {
        knockT = 30 + Math.random() * 25;
        basementKnock();
    }
    if (dripT <= 0) {
        dripT = 3 + Math.random() * 3;
        pulse(1800, 0.02);
    }
}
