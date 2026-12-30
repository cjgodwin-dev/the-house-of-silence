// ===== Stairs down and the first-floor foyer/dining shell =====
buildFloor = 1;

const ffT = floorT.clone();
ffT.needsUpdate = true;
ffT.repeat.set(2, 3);
const ffM = new THREE.MeshStandardMaterial({ map: ffT, roughness: 0.9, envMapIntensity: 0.4 }), ceM = mat(null, 0x1d1816);

// stair shaft: steps, walls, ceiling
box(0.4, 0.25, 2.2, wood, 3.7, -0.125, -13.5);
// The floor at the foot of the stairs uses the foyer's own material. Its texture coordinates carry on
// from the foyer floor (x 7.5..11, z -16..-10), so the boards run straight across with no change.
const foot = plane(0.8, 2.2, ffM, 7.1, -3, -13.5, -Math.PI / 2, 0);
const footUV = foot.geometry.attributes.uv, footPos = foot.geometry.attributes.position;
for (let i = 0; i < footUV.count; i++) {
    const x = 7.1 + footPos.getX(i), z = -13.5 - footPos.getY(i);
    footUV.setXY(i, (x - 7.5) / 3.5, (-10 - z) / 6);
}
// A barricade across the top of the stairs. It is thrown aside when the guest room door slams.
const stairGate = holder("stairgate", "A fallen cabinet and heavy boards block the stairs down. You cannot get past. Not yet.", [3.62, 0, -13.5]);
for (let i = 0; i < 4; i++) {
    const plank = box(0.1, 0.22, 2.4, mat(null, 0x4a3420), 0, 0.3 + i * 0.5, 0, stairGate);
    plank.rotation.x = (i % 2 ? 0.05 : -0.04);
}
box(0.3, 1.6, 0.6, wood, 0.15, 0.8, 0.5, stairGate);
function stairGateUpdate() {
    if (!stairGate.visible || !(chase.s === 5 || TEST_MODE)) return;
    stairGate.visible = false;
    items.splice(items.indexOf(stairGate), 1);
    if (!TEST_MODE) {
        thud();
        say("Something crashes by the stairs. The barricade has been thrown aside.", 5000);
    }
}
for (let i = 0; i < 11; i++) {
    const top = -(i + 1) * 0.25, h = top + 3;
    box(0.27, h, 2.16, wood, 3.9 + 0.135 + i * 0.27, -3 + h / 2, -13.5);
}
studyWall(4, 5.8, 5.5, -0.1, -14.6, 0);
studyWall(4, 5.8, 5.5, -0.1, -12.4, Math.PI);
plane(4, 2.2, ceM, 5.5, H, -13.5, Math.PI / 2, 0);
studyWall(2.2, 3, 7.5, 1.3, -13.5, -Math.PI / 2);

// foyer (x 7.5..11, z -16..-10) and dining room (x 7.5..11, z -10..-5), one floor down
plane(3.5, 6, ffM, 9.25, -3, -13, -Math.PI / 2, 0);
plane(3.5, 6, ceM, 9.25, -0.2, -13, Math.PI / 2, 0);
plane(6.5, 5, ffM, 10.75, -3, -7.5, -Math.PI / 2, 0);
plane(6.5, 5, ceM, 10.75, -0.2, -7.5, Math.PI / 2, 0);
studyWall(0.4, 2.8, 7.5, -1.6, -10.2, Math.PI / 2);
studyWall(1.6, 0.7, 7.5, -0.55, -11.2, Math.PI / 2);
studyWall(0.4, 2.8, 7.5, -1.6, -12.2, Math.PI / 2);
box(0.05, 2.1, 0.05, wood, 7.5, -1.95, -10.4);
box(0.05, 2.1, 0.05, wood, 7.5, -1.95, -12.0);
box(0.05, 0.05, 1.65, wood, 7.5, -0.925, -11.2); // wooden head across the doorway
studyWall(1.4, 2.8, 7.5, -1.6, -15.3, Math.PI / 2);
studyWall(3.5, 2.8, 9.25, -1.6, -16, 0);
// the foyer's east wall, with an opening at z -13.37..-12.45 for the front door (0.92 m wide)
studyWall(2.63, 2.8, 11, -1.6, -14.685, -Math.PI / 2);
studyWall(2.45, 2.8, 11, -1.6, -11.225, -Math.PI / 2);
studyWall(0.92, 0.7, 11, -0.55, -12.91, -Math.PI / 2); // lintel over the front door
studyWall(1.1, 2.8, 8.05, -1.6, -10, 0);
studyWall(4.1, 2.8, 11.95, -1.6, -10, 0);
studyWall(1.3, 0.7, 9.25, -0.55, -10, 0);
studyWall(5, 2.8, 7.5, -1.6, -7.5, Math.PI / 2);
studyWall(5, 2.8, 14, -1.6, -7.5, -Math.PI / 2);
studyWall(1.1, 2.8, 8.05, -1.6, -5, Math.PI);
studyWall(4.1, 2.8, 11.95, -1.6, -5, Math.PI);
studyWall(1.3, 0.7, 9.25, -0.55, -5, Math.PI);
box(0.05, 2.1, 0.05, wood, 8.6, -1.95, -5);
box(0.05, 2.1, 0.05, wood, 9.9, -1.95, -5);
box(0.05, 2.1, 0.05, wood, 8.6, -1.95, -10);
box(0.05, 2.1, 0.05, wood, 9.9, -1.95, -10);
box(1.35, 0.05, 0.05, wood, 9.25, -0.925, -5); // wooden head across the doorway
box(1.35, 0.05, 0.05, wood, 9.25, -0.925, -10); // wooden head across the doorway

// front door (chained)
const fdoor = staticDoor("fdoor", "The front door is chained from the inside. Far away, faint sirens.", [11, -3, -13]);
box(0.04, 0.05, 1.0, mat(null, 0x555555, 0.4), -0.12, 1.1, 0, fdoor);

// dining table, chairs, plates
const dTable = holder("dtable", "A long dining table, set for four. Everything is covered in dust.", [10.75, -3, -7.5]);
box(1, 0.06, 2.2, wood, 0, 0.76, 0, dTable);
for (const a of [-0.42, 0.42]) {
    for (const b of [-0.95, 0.95]) {
        box(0.07, 0.73, 0.07, wood, a, 0.365, b, dTable);
    }
}
obs(10.25, 11.25, -8.6, -6.4);
const dChairs = [];
for (const [x, z, r] of [[9.85, -8.1, 90], [9.85, -6.9, 90], [11.65, -8.1, -90], [11.65, -6.9, -90]]) {
    const c = holder("chair", "One of the chairs is pulled out. As if someone left in a hurry.", [x, -3, z]);
    buildChair(c);
    c.rotation.y = r * Math.PI / 180;
    dChairs.push(c);
}
for (const [x, z] of [[10.45, -8.1], [10.45, -6.9], [11.05, -8.1], [11.05, -6.9]]) {
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.015, 18), mat(null, 0xc9c2b4, 0.5));
    pl.position.set(x, -3 + 0.8, z);
    scene.add(pl);
}

// the cellar key, hidden under a plate
const bkey = holder("bkey", "", [11.05, -3 + 0.81, -6.9], [0.35, 0.2, 0.35]);
buildKey(bkey, 0x6a5a3a);
const kGlint = new THREE.PointLight(0xffd27a, 0.3, 1.6, 2);
kGlint.position.set(11.05, -2, -6.9);
scene.add(kGlint);

// first-floor lights
const fL1 = new THREE.PointLight(0xffb070, 0.45, 8, 2);
fL1.position.set(9.25, -0.7, -13);
scene.add(fL1);
const fL2 = new THREE.PointLight(0xffb070, 0.4, 8, 2);
fL2.position.set(10.75, -0.7, -7.5);
scene.add(fL2);

// Downstairs, Elena is standing in the foyer. When you see her, she walks to the television and is gone.
const stairEvt = { s: 0, t: 0, leg: 0 };
// round the sofa and the coffee table
const TV_PATH = [{ x: 7.0, z: -11.2 }, { x: 6.9, z: -9.8 }, { x: 4.5, z: -9.8 }, { x: 4.5, z: -11.3 }];

function stairUpdate(dt) {
    const down = cam.position.y < -0.5;
    if (stairEvt.s === 0 && chase.s === 5 && down && cam.position.x > 6.6 && cam.position.z < -12) {
        stairEvt.s = 1;
        stairEvt.t = 0;
        elena.position.set(8.3, -3, -11.2);
        elena.rotation.set(0, Math.PI, 0);
        em.forEach(m => m.opacity = 1);
        thud();
        flick();
    } else if (stairEvt.s === 1) {
        // she waits until you look at her
        stairEvt.t += dt;
        if (stairEvt.t > 0.8 && (lookingAt(elena) || stairEvt.t > 8)) {
            stairEvt.s = 2;
            stairEvt.t = 0;
            whisper(2.2);
        }
    } else if (stairEvt.s === 2) {
        const next = TV_PATH[stairEvt.leg];
        if (next) {
            if (elenaGoTo(next.x, next.z, 1.2, dt)) stairEvt.leg++;
        } else {
            stairEvt.s = 3;
            stairEvt.t = 0;
            elena.rotation.y = -Math.PI / 2; // facing the screen
            if (tvMode === 0) {
                tvMode = 1;
                hissOn();
            }
            flick();
        }
    } else if (stairEvt.s === 3) {
        stairEvt.t += dt;
        if (stairEvt.t > 1.5) {
            stairEvt.s = 4;
            em.forEach(m => m.opacity = 0);
            elena.position.y = 0;
            thud();
            say("Elena is gone.", 4000);
        }
    }
    fL1.intensity = ffk * (0.42 + Math.sin(performance.now() * 0.011) * 0.04);
    fL2.intensity = dinDark ? 0 : ffk * (0.38 + dinLit + Math.sin(performance.now() * 0.013) * 0.04);
}
