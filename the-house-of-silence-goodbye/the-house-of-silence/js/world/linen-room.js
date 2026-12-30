// ===== Laundry room (ground floor, south of the kitchen; x 7.5..11, z 0..4) =====
// The door is in the kitchen's south wall. Sheets on a clothesline sway, and a sheeted shape stands in the corner.
buildFloor = 1;

const linenDoor = hinged("lndoor", 8.7, -3, 0, "x", -1.6);

plane(3.5, 4, ffM, 9.25, -3, 2, -Math.PI / 2, 0);
plane(3.5, 4, ceM, 9.25, -0.2, 2, Math.PI / 2, 0);
studyWall(4, 2.8, 7.5, -1.6, 2, Math.PI / 2);
studyWall(4, 2.8, 11, -1.6, 2, -Math.PI / 2);
studyWall(3.5, 2.8, 9.25, -1.6, 4, Math.PI);

// ---- shelves of folded sheets along the east wall (the sheets face into the room)
const linenShelf = holder("linenshelf", "Shelves of folded sheets. Every stack has a small damp handprint on top.", [10.8, -3, 2]);
box(0.05, 2.2, 3.6, wood, 0.17, 1.1, 0, linenShelf);
box(0.4, 2.2, 0.05, wood, 0, 1.1, -1.8, linenShelf);
box(0.4, 2.2, 0.05, wood, 0, 1.1, 1.8, linenShelf);
for (let row = 0; row < 4; row++) {
    box(0.36, 0.04, 3.6, wood, 0, 0.4 + row * 0.5, 0, linenShelf);
    for (let i = 0; i < 4; i++) {
        box(0.3, 0.14, 0.7, mat(null, row % 2 ? 0xd8d0c4 : 0xc2c8c8, 1), -0.01, 0.49 + row * 0.5, -1.3 + i * 0.85, linenShelf);
    }
}
obs(10.6, 11, 0.2, 3.8);

// ---- laundry basket and ironing board
const basket = holder("basket", "A laundry basket full of small clothes. They are still wet.", [8.2, -3, 3.3]);
cylinder(basket, 0.32, 0.26, 0.5, mat(null, 0x7a5a34, 1), 0, 0.25, 0);
cylinder(basket, 0.3, 0.3, 0.04, mat(null, 0xc8c0b0, 1), 0, 0.5, 0);
obs(7.9, 8.5, 3.0, 3.6);
const ironing = holder("ironing", "An ironing board. The iron is plugged into nothing, and it is hot.", [9.4, -3, 3.5]);
box(1.2, 0.04, 0.4, mat(null, 0xb8b0a0, 1), 0, 0.85, 0, ironing);
box(0.04, 0.85, 0.04, mat(null, 0x555555), -0.35, 0.42, 0, ironing);
box(0.04, 0.85, 0.04, mat(null, 0x555555), 0.35, 0.42, 0, ironing);
obs(8.8, 10.0, 3.3, 3.7);

// ---- clothesline with sheets that sway
box(2.8, 0.015, 0.015, mat(null, 0x6a5a3a), 9.25, -0.9, 1.4);
const hangingSheets = [];
for (let i = 0; i < 4; i++) {
    const sheet = holder("hsheet", "A sheet on the line. It is wet, and it smells of lilies.", [8.2 + i * 0.7, -0.9, 1.4]);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.3), new THREE.MeshStandardMaterial({ color: 0xe0dccf, roughness: 1, side: THREE.DoubleSide }));
    cloth.position.y = -0.65;
    sheet.add(cloth);
    hangingSheets.push(sheet);
}

// ---- the sheeted shape in the corner: it only moves when you are not looking at it
const sheetFigure = holder("sheetfig", "A tall shape under a sheet, standing in the corner.", [10.3, -3, 3.4]);
const figureCloth = mat(null, 0xe4e0d4, 1);
cylinder(sheetFigure, 0.22, 0.4, 1.5, figureCloth, 0, 0.75, 0);
const figureHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), figureCloth);
figureHead.position.y = 1.6;
sheetFigure.add(figureHead);

const linenLight = new THREE.PointLight(0xd8e0ff, 0.3, 6, 2);
linenLight.position.set(9.25, -0.7, 2);
scene.add(linenLight);

const linenDir = new THREE.Vector3();
const linenEvt = { s: 0, unseenFor: 0, cooldown: 0, collapsed: false };

function linenUpdate(dt, t) {
    linenLight.intensity = 0.28 + Math.sin(t * 11) * 0.04 + (Math.random() < 0.012 ? -0.2 : 0);
    hangingSheets.forEach((s, i) => (s.rotation.z = Math.sin(t * 1.3 + i) * 0.06));
    const px = cam.position.x, pz = cam.position.z;
    const inside = floorOf(cam.position.y) === 1 && px > 7.85 && px < 10.65 && pz > 0.35 && pz < 3.65;
    if (!inside || linenEvt.collapsed) return;
    if (linenEvt.s === 0) {
        linenEvt.s = 1;
        say("The wet sheets move, though there is no draught.", 3500);
    }
    // is the player looking at the figure?
    cam.getWorldDirection(linenDir);
    const dx = sheetFigure.position.x - px, dz = sheetFigure.position.z - pz;
    const dist = Math.hypot(dx, dz);
    const seen = (linenDir.x * dx + linenDir.z * dz) / dist > 0.5;
    if (seen) {
        linenEvt.unseenFor = 0;
        return;
    }
    linenEvt.unseenFor += dt;
    linenEvt.cooldown -= dt;
    if (linenEvt.unseenFor > 0.35 && linenEvt.cooldown <= 0) {
        linenEvt.cooldown = 0.9;
        // one step towards the player (dx, dz point from the player to the figure)
        sheetFigure.position.x -= (dx / dist) * 0.9;
        sheetFigure.position.z -= (dz / dist) * 0.9;
        pulse(70, 0.12);
    }
    if (dist < 1.4) {
        linenEvt.collapsed = true;
        sheetFigure.scale.y = 0.12;
        sheetFigure.position.y = -2.98;
        thud();
        flick();
        say("It was only a sheet on a coat stand. Wasn’t it?", 5000);
    }
}
