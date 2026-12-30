// --- Elena in the chamber, the reveal, the demon, the endings
const fin = { s: 0, t: 0, step: 0 };
const FT = [[0, () => say("Elena: “…Lily? Is that you?”", 3500)],
    [3.2, () => {
            say("Elena: “No… no. You’re not her.”", 3500);
            elena.rotation.y = Math.atan2(cam.position.x - elena.position.x, cam.position.z - elena.position.z);
        }],
    [6.5, () => {
            flick();
            thud();
            growl();
            say("“…Little lamb. You brought them all to me.”", 4000);
        }],
    [9.5, () => {
            demon.position.copy(elena.position);
            em.forEach(m => m.opacity = 0);
            demon.userData.fade = 1;
            thud();
            growl();
            rumble(3.5, 0.4);
            quakeTarget = 0.8;
            setTimeout(() => (quakeTarget = 0), 3000);
            say("“She was never yours to take back.”", 4500);
        }],
    [11.5, () => {
            fin.s = 3;
        }]];

function demonCaught() {
    if (dead) {
        return;
    }
    dead = true;
    $("dead").textContent = "IT FOUND YOU";
    $("dead").style.opacity = 1;
    thud();
    setTimeout(() => {
        dead = false;
        cam.position.set(29.05, -6 + EYE, -9.4);
        yaw = 0;
        pitch = 0;
        demon.position.set(29.05, -6, -13.2);
        $("dead").style.opacity = 0;
        setTimeout(() => $("dead").textContent = "SHE FOUND YOU", 1200);
    }, 3200);
}

// ---- good ending: Lily and her mother are reunited, the house lets go, and you walk out of the front door
const goodRun = { s: 0, t: 0, step: 0 }; // s: 1 reunion, 2 walk to the front door, 3 they wait there, 4 door open, 5 ending
const reunionLight = new THREE.PointLight(0xffd8a0, 0, 8, 2);
reunionLight.position.set(29.05, -4.6, -12.1);
scene.add(reunionLight);

const GOOD_STEPS = [
    [0, () => { say("The four offerings glow, and the ring holds. Warm light fills the circle.", 5000); flick(); chime(); }],
    [3.5, () => {
        lily.position.set(29.05, -6, -10.9);
        lily.lookAt(29.05, -6, -12.7);
        lilyOpacity(0.9);
        say("Lily: “Mommy. It’s me.”", 4000);
    }],
    [7, () => {
        demon.userData.fade = -1;
        growl();
        rumble(3, 0.35);
        quakeTarget = 0.6;
        setElenaFreed(true);
        elena.position.set(29.05, -6, -12.7);
        elena.rotation.set(0, 0, 0);
        em.forEach((m) => (m.opacity = 1));
        reunionLight.intensity = 0.8;
        say("The demon screams and lets go of her. Elena kneels where it stood, her face wet with tears.", 5000);
    }],
    [10, () => { quakeTarget = 0; say("Lily: “Mommy!”", 3000); }],
    [13, () => say("Elena: “Lily… my Lily. I am so sorry. I never meant for it to take you.”", 5000)],
    [17, () => say("Lily: “It’s over, Mommy. Let’s go home.”", 4000)],
    [21, () => say("Elena: “Thank you. Go to the front door. We will be waiting for you there.”", 5000)],
    [25, () => {
        say("The candles burn with a steady light. Upstairs, a chain falls. Walk out through the front door.", 6000);
        goodRun.s = 2;
        fin.s = 5;
        dead = false;
    }],
];

// ---- the endings
// True ending: you must have read most of the clues, played the tape and searched the nailed room.
const TRUE_CLUES = 7;
let truthShown = false;

const TRUTH_CARDS = [
    "Eleven years ago, Elena lost her husband in this house. After that, she could not bear the silence.",
    "She called out into the dark, to anything that would answer.",
    "Something answered. It promised her family back. It asked for one thing: a child’s name.",
    "She gave it Lily’s.",
    "It did not take Lily’s body. It took her into the walls, where it keeps the ones it has counted.",
    "Elena stayed with it, so that it would not take anyone else. The locket, the drawing and the photograph are all that remained of the family.",
    "Lily has been waiting at the door for eleven years. She was the only part of herself the house could not keep.",
];

// Show the truth as slow text cards, then continue with `next`.
// Set by the Skip button or the Space key to jump past the text cards.
let storySkip = false;
let truthActive = false;

function playTruth(next) {
    truthShown = true;
    truthActive = true;
    storySkip = false;
    const intro = $("intro");
    intro.style.display = "flex";
    $("introbegin").style.display = "none";
    let i = 0;
    let finished = false;
    const finish = () => {
        if (finished) return;
        finished = true;
        truthActive = false;
        intro.style.display = "none";
        next();
    };
    const show = () => {
        if (finished) return;
        if (storySkip || i >= TRUTH_CARDS.length) {
            finish();
            return;
        }
        const el = $("introline");
        el.style.opacity = 0;
        setTimeout(() => {
            if (finished) return;
            el.textContent = TRUTH_CARDS[i++];
            el.style.opacity = 1;
        }, 700);
        setTimeout(show, 6200);
    };
    show();
}

function goodEnding() {
    fin.s = 9;
    escapeRun.s = 0;
    quakeTarget = 0;
    dead = true; // the cutscene: you can only watch
    const trueEnding = clues.length >= TRUE_CLUES && tapePlayed && nailDoor.open && soulRescued;
    const start = () => {
        goodRun.s = 1;
        goodRun.t = 0;
        goodRun.step = 0;
    };
    if (trueEnding) {
        playTruth(start);
    } else {
        start();
    }
}

const atFrontDoor = () => floorOf(cam.position.y) === 1 && cam.position.x > 10.3 && cam.position.z > -13.7 && cam.position.z < -12.3;

function goodUpdate(dt) {
    if (goodRun.s === 0) return;
    goodRun.t += dt;
    const px = cam.position.x, pz = cam.position.z;
    if (goodRun.s === 1) {
        while (goodRun.step < GOOD_STEPS.length && goodRun.t >= GOOD_STEPS[goodRun.step][0]) GOOD_STEPS[goodRun.step++][1]();
        // Lily runs to her mother, then both fade into the light
        if (goodRun.t > 10 && goodRun.t < 12.5) lily.position.z = -10.9 - ((goodRun.t - 10) / 2.5) * 1.3;
        if (goodRun.t > 22) {
            const k = Math.max(0, 1 - (goodRun.t - 22) / 3);
            lilyOpacity(0.9 * k);
            em.forEach((m) => (m.opacity = k));
            reunionLight.intensity = 0.8 * k;
        }
        return;
    }
    const inFoyer = floorOf(cam.position.y) === 1 && px > 8 && pz < -10.5 && pz > -15.8;
    if (goodRun.s === 2 && inFoyer) {
        // Lily and Elena wait at the front door, hand in hand
        goodRun.s = 3;
        goodRun.t = 0;
        lily.position.set(10.3, -3, -13.5);
        elena.position.set(10.3, -3, -12.5);
        lily.lookAt(px, -3, pz);
        elena.rotation.set(0, -Math.PI / 2, 0);
        say("Lily and Elena are waiting by the front door, hand in hand.", 4500);
    }
    if (goodRun.s === 3) {
        const k = Math.min(1, goodRun.t / 1.5);
        lilyOpacity(0.9 * k);
        em.forEach((m) => (m.opacity = k));
        lily.lookAt(px, -3, pz);
        if (Math.hypot(px - 10.8, pz + 13) < 2.2) {
            goodRun.s = 4;
            goodRun.t = 0;
            openOutside(true);
            creak();
            chime();
            say("Lily: “Come on! The morning is here!”", 4000);
        }
    }
    if (goodRun.s === 4) {
        // they walk out into the light ahead of you
        const k = Math.min(1, goodRun.t / 3);
        lily.position.x = 10.3 + k * 1.8;
        elena.position.x = 10.3 + k * 1.8;
        const fade = goodRun.t > 2 ? Math.max(0, 1 - (goodRun.t - 2) / 2) : 1;
        lilyOpacity(0.9 * fade);
        em.forEach((m) => (m.opacity = fade));
        if (atFrontDoor() && goodRun.t > 1.5) {
            goodRun.s = 5;
            goodRun.t = 0;
        }
    }
    if (goodRun.s === 5) {
        goodRun.s = 6;
        startWalkOut(() => {
            if (truthShown) {
                showEnd("TRUE ENDING", "The Mother and the Girl", "Lily never left the house. Elena gave her name to the thing in the walls, and it kept her. Her last act was to stay at the door, so that someone would find the truth and set them both free. They walk out into the morning together, and the house is finally quiet.");
            } else {
                showEnd("GOOD ENDING", "Mother and Daughter", "Elena and Lily walk out into the morning together. Some questions died with the house. Why did the music box play by itself? What was Lily trying to tell you through the walls? The silence is peaceful now, but it is not complete.");
            }
        });
    }
}

function finalUpdate(dt, t) {
    const px = cam.position.x, pz = cam.position.z;
    // lights follow the power state
    bLights.forEach((o, i) => {
        let v = powerOn ? o.base : o.dim;
        if (o.tag === "c" && corr.s === 1) {
            v = 0;
        }
        o.l.intensity = v > 0 ? v + Math.sin(t * 9 + i) * 0.03 : 0;
    });
    if (sealedOpen && slab.position.y > -8.7) {
        const i = items.indexOf(slab);
        if (i >= 0) items.splice(i, 1); // an open door has no more "Open" prompt
        slab.position.y = Math.max(-8.7, slab.position.y - dt * 1.1); // sinks into the floor
        slab.visible = slab.position.y > -8.7;
    }
    // corridor encounter
    if (corr.s === 0 && px > 22 && px < 23.2 && pz < -7.2) {
        corr.s = 1;
        corr.t = 0;
        eyes.visible = true;
        eyesLight.intensity = 0.9;
        growl();
        flick();
    } else if (corr.s === 1) {
        corr.t += dt;
        if (corr.t > 2.6) {
            corr.s = 2;
            eyes.visible = false;
            eyesLight.intensity = 0;
            thud();
        }
    }
    // chamber: Elena kneels with her back to you
    if (fin.s === 0 && sealedOpen && px > 24.35 && px < 33.75 && pz < -9.7) {
        fin.s = 1;
        fin.t = 0;
        elena.position.set(29.05, -6, -13.2);
        elena.rotation.set(0, Math.PI, 0);
    }
    if (fin.s === 1) {
        fin.t += dt;
        const f = Math.min(1, fin.t / 1.5);
        em.forEach(m => m.opacity = f);
        if (Math.hypot(px - 29.05, pz + 13.2) < 5) {
            fin.s = 2;
            fin.t = 0;
            fin.step = 0;
        }
    } else if (fin.s === 2) {
        fin.t += dt;
        while (fin.step < FT.length && fin.t >= FT[fin.step][0]) {
            FT[fin.step][1]();
            fin.step++;
        }
    }
    // demon fades in / out
    if (demon.userData.fade) {
        const d = demon.userData.fade;
        dm.forEach(m => m.opacity = Math.max(0, Math.min(1, m.opacity + d * dt * 0.8)));
        demonLight.intensity = (dm[0].opacity) * 0.9;
        if (d < 0 && dm[0].opacity <= 0) {
            demon.userData.fade = 0;
        }
        if (d > 0 && dm[0].opacity >= 1) {
            demon.userData.fade = 0;
        }
    }
    if (dm[0].opacity > 0) {
        demonAnimate(t);
    }
    // demon hunts you inside the chamber
    if (fin.s === 3 && !dead && !ritual.bound) {
        const inCh = px > 24.35 && px < 33.75 && pz < -8.8, tx = inCh ? px : 29.05, tz = inCh ? pz : -9.4;
        const dx = tx - demon.position.x, dz = tz - demon.position.z, d = Math.hypot(dx, dz);
        if (d > 0.05) {
            const m = Math.min(1.1 * PLAYER_SCALE * dt, d);
            demon.position.x += dx / d * m;
            demon.position.z += dz / d * m;
            demon.rotation.y = Math.atan2(dx, dz);
        }
        const dP = Math.hypot(px - demon.position.x, pz - demon.position.z);
        if (inCh && dP < 1.2) {
            demonCaught();
        }
        chase.beat -= dt;
        if (chase.beat <= 0 && dP < 10) {
            chase.beat = 0.3 + dP * 0.05;
            pulse(58, 0.2 * (1 - dP / 10));
        }
        if (px < 13.3) {
            startEscape();
        }
    }
    escapeUpdate(dt);
    goodUpdate(dt);
}

// ---- bad ending: you run for the front door while the whole house shakes
const escapeRun = { s: 0, t: 0, rumbleTimer: 0 };

function startEscape() {
    fin.s = 4;
    escapeRun.s = 1;
    escapeRun.t = 0;
    quakeTarget = 0.9;
    rumble(6, 0.45);
    growl();
    flick();
    say("The whole house is shaking! RUN! Get out through the front door!", 5000);
}

function escapeUpdate(dt) {
    if (escapeRun.s === 0) return;
    escapeRun.t += dt;
    if (escapeRun.s === 1) {
        escapeRun.rumbleTimer -= dt;
        if (escapeRun.rumbleTimer <= 0) {
            escapeRun.rumbleTimer = 3;
            rumble(3.2, 0.4);
            flick();
        }
        const atDoor = floorOf(cam.position.y) === 1 && cam.position.x > 10.2 && cam.position.z > -13.6 && cam.position.z < -12.4;
        if (atDoor) {
            escapeRun.s = 2;
            escapeRun.t = 0;
            openOutside(false);
            thud();
            quakeTarget = 1;
            say("The chain snaps and the front door bursts open!", 3500);
        }
    } else if (escapeRun.s === 2 && escapeRun.t > 1) {
        escapeRun.s = 3;
        startWalkOut(() => showEnd("BAD ENDING", "The New Victim", "You throw yourself out of the house as it shakes itself apart. Lily and Elena are still inside. And somewhere in the dark, something is learning your name."));
    }
}
