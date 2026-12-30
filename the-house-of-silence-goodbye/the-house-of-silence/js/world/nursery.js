// ===== Nursery (upstairs, west of the long hallway; x -4..0.5, z -22.5..-16.5) =====
// The door opens when you bring the music box from the storage room. A crib, a rocking chair and a mobile.
buildFloor = 0;

const nurseryDoor = hinged("nurdoor", HX1, 0, -19.04, "z", 1.6);

// pale blue walls
function nurseryWall(w, h, x, y, z, ry) {
    const t = wallT.clone();
    t.needsUpdate = true;
    t.repeat.set(w / 2.3, h / 1.9);
    return wallSlab(w, h, new THREE.MeshStandardMaterial({ map: t, color: 0x8aa0b8, roughness: 0.9, side: THREE.DoubleSide, envMapIntensity: 0.5 }), x, y, z, 0, ry);
}
const nurseryFloorTex = floorT.clone();
nurseryFloorTex.needsUpdate = true;
nurseryFloorTex.repeat.set(2, 3);
plane(4.5, 6, new THREE.MeshStandardMaterial({ map: nurseryFloorTex, roughness: 0.9, envMapIntensity: 0.4 }), -1.75, 0, -19.5, -Math.PI / 2, 0);
plane(4.5, 6, mat(null, 0x2a2a30), -1.75, H, -19.5, Math.PI / 2, 0);
nurseryWall(6, H, -4, H / 2, -19.5, Math.PI / 2);
nurseryWall(4.5, H, -1.75, H / 2, -22.5, 0);
nurseryWall(4.5, H, -1.75, H / 2, -16.5, Math.PI);
makeRug(-1.75, 0.012, -19.5, 2.6, 2.8, "#3a4a6a");

// ---- the crib
const nurseryCrib = holder("nurcrib", "The crib is empty. The mattress is still warm, with a small dent in it, as if a baby had just been lifted out.", [-3.1, 0, -20.2]);
box(1.2, 0.08, 0.7, wood, 0, 0.4, 0, nurseryCrib);
box(1.1, 0.1, 0.6, mat(null, 0xe0dccf, 1), 0, 0.49, 0, nurseryCrib);
for (let i = 0; i < 11; i++) {
    box(0.03, 0.55, 0.03, wood, -0.55 + i * 0.11, 0.75, 0.33, nurseryCrib);
    box(0.03, 0.55, 0.03, wood, -0.55 + i * 0.11, 0.75, -0.33, nurseryCrib);
}
box(1.2, 0.04, 0.04, wood, 0, 1.03, 0.33, nurseryCrib);
box(1.2, 0.04, 0.04, wood, 0, 1.03, -0.33, nurseryCrib);
box(0.05, 0.8, 0.7, wood, -0.6, 0.8, 0, nurseryCrib);
box(0.05, 0.8, 0.7, wood, 0.6, 0.8, 0, nurseryCrib);
obs(-3.7, -2.5, -20.55, -19.85);

// ---- a mobile hanging over the crib
const mobile = new THREE.Group();
mobile.position.set(-3.1, 2.0, -20.2);
scene.add(mobile);
cylinder(mobile, 0.01, 0.01, 0.8, mat(null, 0x8a7a5a), 0, 0.4, 0);
for (let i = 0; i < 5; i++) {
    const a = (i * 2 * Math.PI) / 5;
    cylinder(mobile, 0.005, 0.005, 0.25, mat(null, 0x8a7a5a), Math.cos(a) * 0.35, -0.12, Math.sin(a) * 0.35);
    const toy = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), mat(null, new THREE.Color().setHSL(i / 5, 0.4, 0.7)));
    toy.position.set(Math.cos(a) * 0.35, -0.3, Math.sin(a) * 0.35);
    mobile.add(toy);
}

// ---- rocking chair that rocks by itself
const rocker = holder("rocker", "The rocking chair is rocking by itself. A knitted blanket on the seat is damp.", [-0.9, 0, -17.6]);
box(0.55, 0.06, 0.55, wood, 0, 0.45, 0, rocker);
box(0.55, 0.7, 0.05, wood, 0, 0.8, -0.25, rocker);
for (const side of [-1, 1]) {
    box(0.04, 0.4, 0.04, wood, side * 0.25, 0.22, 0.2, rocker);
    box(0.04, 0.4, 0.04, wood, side * 0.25, 0.22, -0.2, rocker);
    box(0.04, 0.04, 0.8, wood, side * 0.25, 0.04, 0, rocker);
}
rocker.rotation.y = Math.PI / 2;
obs(-1.2, -0.6, -18, -17.2);

// ---- baby monitor on a shelf and the baby book
const shelf = holder("nurshelf", "A shelf of folded baby clothes. Each one has been embroidered with the name LILY.", [-3.75, 0, -17.4]);
box(0.4, 1.0, 1.2, wood, 0, 0.5, 0, shelf);
obs(-4, -3.5, -18, -16.8);
const monitor = holder("monitor", "", [-3.75, 1.0, -17.4]);
box(0.1, 0.16, 0.06, mat(null, 0xd8d8d0, 0.5), 0, 0.08, 0, monitor);
box(0.02, 0.02, 0.02, mat(null, 0xff2020, 0.3), 0.03, 0.14, 0.035, monitor);
const babyBook = holder("babybook", "Lily’s baby book. First word: “down”. She said it while pointing at the floor. The next page has been torn out.", [-1.2, 0, -21.6]);
box(0.4, 0.5, 0.4, wood, 0, 0.25, 0, babyBook);
box(0.24, 0.03, 0.18, mat(null, 0x3a4a6a), 0, 0.515, 0, babyBook);
obs(-1.4, -1.0, -21.8, -21.4);

// ---- night sky painted on the north wall
const skyTex = tex(256, 160, (g, w, h) => {
    g.fillStyle = "#101a30";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#e8e4c8";
    for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, Math.random() * h * 0.8, 2, 2);
    g.beginPath();
    g.arc(200, 40, 18, 0, 7);
    g.fill();
    g.fillStyle = "#101a30";
    g.beginPath();
    g.arc(208, 36, 16, 0, 7);
    g.fill();
    g.fillStyle = "#e8e4c8";
    g.font = "bold 18px serif";
    g.textAlign = "center";
    g.fillText("GOODNIGHT, LILY", 100, 130);
});
const sky = holder("nursky", "A night sky painted on the wall: “GOODNIGHT, LILY”. Someone has added in red, underneath: “Don’t go down.”", [-1.75, 1.5, -22.44]);
sky.add(new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.1), new THREE.MeshBasicMaterial({ map: skyTex })));

const nurseryLight = new THREE.PointLight(0xb8c8ff, 0.3, 7, 2);
nurseryLight.position.set(-1.75, 2.3, -19.5);
scene.add(nurseryLight);

const nurseryEvt = { s: 0, t: 0 };

function nurseryUpdate(dt, t) {
    nurseryLight.intensity = 0.28 + Math.sin(t * 7) * 0.04 + (Math.random() < 0.01 ? -0.2 : 0);
    const px = cam.position.x, pz = cam.position.z;
    const inside = upstairs() && px > -3.7 && px < 0.2 && pz > -22.2 && pz < -16.8;
    // the chair rocks and the mobile turns, unless something wants your attention
    const calm = nurseryEvt.s === 1;
    if (!calm) rocker.rotation.z = Math.sin(t * 1.6) * 0.1;
    mobile.rotation.y += dt * (calm ? 0 : 0.6);
    if (!inside) return;
    if (nurseryEvt.s === 0 && Math.hypot(px + 3.1, pz + 20.2) < 2.3) {
        nurseryEvt.s = 1;
        nurseryEvt.t = 0;
        rocker.rotation.z = 0;
        thud();
        flick();
        say("Everything in the room stops at once. The crib begins to rock.", 4000);
    }
    if (nurseryEvt.s === 1) {
        nurseryEvt.t += dt;
        nurseryCrib.rotation.z = Math.sin(nurseryEvt.t * 9) * 0.03;
        if (nurseryEvt.t > 4) {
            nurseryEvt.s = 2;
            nurseryCrib.rotation.z = 0;
            say("Lily: “She sang to me here, every night.”", 4500);
        }
    }
}
