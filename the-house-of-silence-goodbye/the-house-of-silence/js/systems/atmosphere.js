// Screen atmosphere: a red pulse when something dangerous is close, a ring on the crosshair
// when you are looking at something you can use, and the camera shake of an earthquake.
function dangerDistance() {
    const away = (g) => Math.hypot(cam.position.x - g.position.x, cam.position.z - g.position.z);
    let d = Infinity;
    if (chase.s >= 2 && chase.s <= 4) d = Math.min(d, away(elena));
    if (fin.s === 3) d = Math.min(d, away(demon));
    return d;
}

// Camera shake. Scenes set `quakeTarget` (0 = none, 1 = strong earthquake); `quake` follows it smoothly.
let quakeTarget = 0;
let quake = 0;

function atmosphereUpdate(t, dt) {
    const danger = Math.max(0, 1 - dangerDistance() / 9);
    $("fear").style.opacity = (danger * 0.65 * (0.75 + 0.25 * Math.sin(t * 9))).toFixed(3);
    // the demon makes the ground tremble as it gets close
    const tremble = fin.s === 3 ? danger * 0.3 : 0;
    quake += (Math.max(quakeTarget, tremble) - quake) * Math.min(1, dt * 3);
}
