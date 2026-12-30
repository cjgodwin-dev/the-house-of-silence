// ===== Elena's chase =====
const chase = { s: 0, t: 0, q: [], lastKey: "", knows: false, beat: 0, step: 0 };
let hidden = false, dead = false;
const N = [[4.4, -6.0], [3.5, -6.0], [2.7, -6.0], [2, -3.6], [2, -2.3]];
const ROUTES = { "hall>study": [2, 1, 0], "hall>bed": [3, 4], "study>hall": [1, 2], "study>bed": [1, 2, 3, 4], "bed>hall": [4, 3], "bed>study": [4, 3, 2, 1, 0] };
const reg = (x, z) => z > -3.0 ? "bed" : (x > 3.55 && z < -3.5 ? "study" : "hall");

function startChase() {
    chase.s = 1;
    chase.t = 0;
    chase.q = [];
    chase.lastKey = "";
    elena.position.set(2, 0, -14);
    elena.rotation.set(0, 0, 0);
    em.forEach(m => m.opacity = 1);
    say("Lily: “Hide! In my wardrobe, quick!”", 4500);
}

function caught() {
    if (chase.s === 9) {
        return;
    }
    chase.s = 9;
    dead = true;
    thud();
    flick();
    $("dead").style.opacity = 1;
    setTimeout(restart, 3200);
}

function restart() {
    dead = false;
    hidden = false;
    $("hide").style.display = "none";
    $("dead").style.opacity = 0;
    cam.position.set(5.5, EYE, -6.5);
    yaw = Math.PI / 2;
    pitch = 0;
    stamina = 5;
    tired = false;
    setFlashlight(flOn);
    startChase();
}

function enterHide() {
    if (dead || chase.s === 9) {
        return;
    }
    hidden = true;
    chase.knows = chase.s === 2 && reg(elena.position.x, elena.position.z) === "bed" && Math.hypot(cam.position.x - elena.position.x, cam.position.z - elena.position.z) < 4.5;
    cam.position.set(-1.4, EYE, -2.5);
    yaw = Math.PI;
    pitch = 0;
    fl.intensity = 0;
    hand.visible = false;
    $("hide").style.display = "block";
    creak();
}

function exitHide() {
    hidden = false;
    cam.position.set(-1.4, EYE, -1.3);
    $("hide").style.display = "none";
    setFlashlight(flOn);
    const d = Math.hypot(cam.position.x - elena.position.x, cam.position.z - elena.position.z);
    if (chase.s === 3 && d < 3.5) {
        caught();
    } else if (chase.s === 4) {
        chase.s = 2;
    }
}

function chaseUpdate(dt, t) {
    if (chase.s === 0 || chase.s === 9 || chase.s === 5) {
        return;
    }
    const px = cam.position.x, pz = cam.position.z, ex = elena.position.x, ez = elena.position.z, dP = Math.hypot(px - ex, pz - ez);
    if (chase.s === 1) {
        chase.t += dt;
        if (chase.t > 3) {
            chase.s = 2;
        }
        return;
    }
    // sounds: footsteps and heartbeat grow louder as she gets close
    chase.step -= dt;
    if (chase.step <= 0 && chase.s !== 3) {
        chase.step = 0.55;
        pulse(45, 0.2 * Math.max(0, 1 - dP / 14));
    }
    chase.beat -= dt;
    if (chase.beat <= 0 && dP < 12) {
        chase.beat = 0.3 + dP * 0.05;
        pulse(62, 0.18 * (1 - dP / 12));
    }
    elena.rotation.z = Math.sin(t * 5) * 0.03;
    if (chase.s === 3) {
        elena.rotation.y = Math.atan2(-1.4 - ex, -2.55 - ez);
        chase.t += dt;
        if (!hidden) {
            if (dP < 3.5) {
                caught();
            } else {
                chase.s = 2;
            }
            return;
        }
        if (chase.t > 7) {
            chase.s = 4;
            creak();
        }
        return;
    }
    let tx = px, tz = pz, spd = 2.3 * PLAYER_SCALE;
    if (chase.s === 4) {
        tx = 2;
        tz = -12;
        spd = 1.2 * PLAYER_SCALE;
    } else if (hidden) {
        tx = -1.4;
        tz = chase.knows ? -1.7 : -1.2;
    }
    const re = reg(ex, ez), rp = reg(tx, tz);
    if (re !== rp) {
        const key = re + ">" + rp;
        if (chase.lastKey !== key || !chase.q.length) {
            chase.lastKey = key;
            chase.q = ROUTES[key].slice();
        }
    } else {
        chase.q = [];
        chase.lastKey = "";
    }
    if (chase.q.length) {
        tx = N[chase.q[0]][0];
        tz = N[chase.q[0]][1];
    }
    const dx = tx - ex, dz = tz - ez, d = Math.hypot(dx, dz);
    if (chase.q.length && d < 0.35) {
        chase.q.shift();
    } else if (d > 0.05) {
        const m = Math.min(spd * dt, d);
        elena.position.x += dx / d * m;
        elena.position.z += dz / d * m;
        elena.rotation.y = Math.atan2(dx, dz);
    }
    if (!hidden && chase.s === 2 && dP < 0.95) {
        caught();
        return;
    }
    if (hidden && chase.s === 2 && re === rp && !chase.q.length && d < 0.5) {
        if (chase.knows) {
            caught();
        } else {
            chase.s = 3;
            chase.t = 0;
        }
        return;
    }
    if (chase.s === 4 && re === rp && !chase.q.length && d < 0.6) {
        chase.s = 5;
        em.forEach(m => m.opacity = 0);
        say("She’s gone… for now. The key is where we ate dinner.", 7000);
    }
}
