// ===== Foyer details, the fuse box and the knocking =====
buildFloor = 1;

let ffk = 0.3, ffPowered = false, knockState = 0, doorTried = false, sirenMode = 1, sirenT = 0, sirenFlip = 0, tickT = 0;
kL.intensity = 0.12;
clL.intensity = 0.1;
pL.intensity = 0.1;
makeRug(9.25, -2.99, -13, 2.4, 2.8, "#4a1c1c");

// the missing fuse is in the kitchen
const fuse = holder("fuse", "", [10.65, -2.1, -0.6], [0.25, 0.15, 0.25]);
const fz = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 8), new THREE.MeshStandardMaterial({ color: 0xcfa860, emissive: 0x553311, roughness: 0.4 }));
fz.rotation.z = Math.PI / 2;
fz.position.y = 0.015;
fuse.add(fz);

// fuse box on the foyer's north wall
const fusebox = holder("fusebox", "", [8.3, -1.7, -15.94]);
box(0.36, 0.5, 0.12, mat(null, 0x3a3f44, 0.5), 0, 0, 0, fusebox);
box(0.3, 0.44, 0.02, mat(null, 0x2a2e32, 0.5), 0, 0, 0.07, fusebox);
box(0.04, 0.04, 0.03, mat(null, 0xa88a3a, 0.3), 0.12, 0, 0.09, fusebox);

// console table with the enlarged family portrait
const ctable = holder("console", "A narrow console table. A bowl for keys, filled with baby teeth.", [9.6, -3, -15.75]);
box(1.2, 0.05, 0.35, wood, 0, 0.75, 0, ctable);
for (const a of [-0.55, 0.55]) {
    box(0.05, 0.75, 0.3, wood, a, 0.375, 0, ctable);
}
obs(9.0, 10.2, -16, -15.5);
const fport = holder("fport", "The family photograph, enlarged. The mother’s face is scratched away. This frame is new. Someone keeps replacing it.", [9.6, -1.55, -15.94]);
box(0.88, 1.12, 0.04, mat(null, 0x2a1a10, 0.6), 0, 0, 0, fport);
const fpm = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.0), new THREE.MeshStandardMaterial({ map: familyPhotoTex, emissive: 0xffffff, emissiveMap: familyPhotoTex, emissiveIntensity: 0.18, roughness: 0.6 }));
fpm.position.z = 0.025;
fport.add(fpm);

// coat rack and wet boots
const rack = holder("rack", "Three coats on the rack: a man’s, a woman’s and a child’s. All of them damp.", [10.6, -3, -10.8]);
const rm = mat(null, 0x1a1614, 0.9);
cylinder(rack, 0.03, 0.03, 1.8, mat(null, 0x3a2a1c), 0, 0.9, 0);
[[1.45, 0.2, 0.75], [1.35, 0.18, 0.7], [1.0, 0.12, 0.45]].forEach(([y, r, h], i) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), rm);
    c.position.set((i - 1) * 0.07, y, (i - 1) * 0.05);
    rack.add(c);
});
obs(10.4, 10.8, -11.0, -10.6);
const boots = holder("boots", "A pair of small red rain boots by the door. Still wet.", [10.6, -3, -11.9]);
const bm = mat(null, 0x8a1c1c, 0.5);
box(0.1, 0.2, 0.14, bm, -0.07, 0.1, 0, boots);
box(0.1, 0.2, 0.14, bm, 0.07, 0.1, 0, boots);

// corkboard with notes about the police
box(0.04, 0.7, 0.9, mat(null, 0x6a4a2a, 0.9), 7.52, -1.6, -15.3);
note(7.55, -1.55, -15.1, Math.PI / 2, "Police dispatch log: “Units responding to a disturbance at this address, 11:42 PM.” Below it, in different ink: “No units ever arrived.”", "evpolice");
note(7.55, -1.65, -15.5, Math.PI / 2, "A neighbor’s note: “This house has been empty for years. Who keeps turning on the lights?”", "evneighbor");

// grandfather clock in the north-east corner
const gclock = holder("clock", "A grandfather clock. The hands are stopped at 11:42.", [10.7, -3, -15.3]);
box(0.3, 2.1, 0.5, wood, 0, 1.05, 0, gclock);
obs(10.45, 10.95, -15.6, -15.0);
const cface = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 20), mat(null, 0xcfc4a8, 0.6));
cface.rotation.z = Math.PI / 2;
cface.position.set(-0.16, 1.75, 0);
gclock.add(cface);
const h1 = box(0.01, 0.1, 0.01, mat(null, 0x111111), -0.175, 1.8, 0, gclock);
h1.rotation.x = 0.3;
const h2 = box(0.01, 0.07, 0.01, mat(null, 0x111111), -0.175, 1.76, 0, gclock);
h2.rotation.x = -2.4;
const pendulum = new THREE.Group();
pendulum.position.set(-0.16, 1.35, 0);
gclock.add(pendulum);
box(0.01, 0.6, 0.01, mat(null, 0x6a5a3a, 0.4), 0, -0.3, 0, pendulum);
const pendulumWeight = cylinder(pendulum, 0.06, 0.06, 0.02, mat(null, 0xa88a3a, 0.4), 0, -0.6, 0);
pendulumWeight.rotation.z = Math.PI / 2;

// side window by the front door: flashing police lights
const sirenGlow = plane(0.5, 1.3, new THREE.MeshBasicMaterial({ color: 0x2040ff, transparent: true, opacity: 0.4 }), 10.955, -1.7, -11.3, 0, -Math.PI / 2);
sirenGlow.visible = false; // no window by the front door any more

function startClock() {
    say("The grandfather clock begins to strike midnight.", 4000);
    for (let i = 0; i < 12; i++) {
        setTimeout(() => pulse(110, 0.3), i * 1100);
    }
    setTimeout(() => {
        knockState = 1;
        sirenMode = 2;
        [0, 450, 900].forEach(d => setTimeout(() => {
            pulse(160, 0.4);
            pulse(85, 0.3);
        }, d));
        flick();
        say("Someone pounds on the front door. Through the glass: flashing red and blue.", 5000);
    }, 13500);
    setTimeout(() => say("Lily: “Don’t answer it.”", 4000), 19500);
}

function foyerUpdate(dt, t) {
    const px = cam.position.x, py = cam.position.y;
    pendulum.rotation.x = Math.sin(t * 3) * 0.25;
    sirenT += dt;
    if (sirenMode === 0) {
        sirenGlow.material.color.setHex(0x0a0f1a);
        sirenGlow.material.opacity = 0.7;
    } else {
        if (sirenT > (sirenMode === 2 ? 0.3 : 0.55)) {
            sirenT = 0;
            sirenFlip ^= 1;
            sirenGlow.material.color.setHex(sirenFlip ? 0xff2030 : 0x2040ff);
        }
        sirenGlow.material.opacity = sirenMode === 2 ? 0.9 : 0.4;
    }
    if (py < -0.5 && px > 7.1 && px < 11) {
        tickT -= dt;
        if (tickT <= 0) {
            tickT = 1;
            pulse(950, 0.02);
        }
    }
}
