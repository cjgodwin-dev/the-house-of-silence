// ===== Kitchen, utility closet, pantry and the boarded cellar door =====
// kitchen (x 7.5..11, z -5..0)
buildFloor = 1;

plane(3.5, 5, ffM, 9.25, -3, -2.5, -Math.PI / 2, 0);
plane(3.5, 5, ceM, 9.25, -0.2, -2.5, Math.PI / 2, 0);
studyWall(1.2, 2.8, 8.1, -1.6, 0, Math.PI);
studyWall(0.92, 0.7, 9.16, -0.55, 0, Math.PI); // lintel over the laundry door
studyWall(1.38, 2.8, 10.31, -1.6, 0, Math.PI); // south wall, beside the laundry door
box(0.05, 2.1, 0.05, wood, 8.7, -1.95, 0);
box(0.05, 2.1, 0.05, wood, 9.8, -1.95, 0);
box(1.15, 0.05, 0.05, wood, 9.25, -0.925, 0); // wooden head across the doorway
studyWall(2.18, 2.8, 7.5, -1.6, -3.91, Math.PI / 2); // west wall, beside the closet door
studyWall(0.92, 0.7, 7.5, -0.55, -2.36, Math.PI / 2); // lintel over the closet door
studyWall(1.9, 2.8, 7.5, -1.6, -0.95, Math.PI / 2);
studyWall(1.95, 2.8, 11, -1.6, -4.025, -Math.PI / 2);
studyWall(1.1, 0.7, 11, -0.55, -2.5, -Math.PI / 2);
studyWall(1.95, 2.8, 11, -1.6, -0.975, -Math.PI / 2);
box(0.05, 2.1, 0.05, wood, 11, -1.95, -3.05);
box(0.05, 2.1, 0.05, wood, 11, -1.95, -1.95);
box(0.05, 0.05, 1.15, wood, 11, -0.925, -2.5); // wooden head across the doorway
const counter1 = holder("counter", "The sink is full of black water. Something moves under the surface… then stops.", [10.7, -3, -4.05]);
box(0.6, 0.9, 1.7, wood, 0, 0.45, 0, counter1);
obs(10.4, 11, -4.9, -3.2);
const counter2 = holder("counter", "Dishes, still stacked. A knife is missing from the block.", [10.7, -3, -0.95]);
box(0.6, 0.9, 1.7, wood, 0, 0.45, 0, counter2);
obs(10.4, 11, -1.8, -0.1);
const kTable = holder("ktable", "A kitchen table. Three chairs for four people.", [9.2, -3, -2.5]);
box(1.2, 0.05, 0.8, wood, 0, 0.78, 0, kTable);
for (const a of [-0.5, 0.5]) {
    for (const b of [-0.32, 0.32]) {
        box(0.06, 0.76, 0.06, wood, a, 0.38, b, kTable);
    }
}
obs(8.6, 9.8, -2.9, -2.1);
const stove = holder("stove", "The stove is cold. Something burned here long ago.", [8.0, -3, -4.6]);
box(0.6, 0.9, 0.6, mat(null, 0x2a2a2a), 0, 0.45, 0, stove);
obs(7.7, 8.3, -4.9, -4.3);
const kL = new THREE.PointLight(0xffb070, 0.4, 8, 2);
kL.position.set(9.25, -0.7, -2.5);
scene.add(kL);

// utility closet (x 5.2..7.5, z -3.5..-1) behind a door in the kitchen's west wall
plane(2.3, 2.5, ffM, 6.35, -3, -2.25, -Math.PI / 2, 0);
plane(2.3, 2.5, ceM, 6.35, -0.2, -2.25, Math.PI / 2, 0);
studyWall(2.5, 2.8, 5.2, -1.6, -2.25, Math.PI / 2);
studyWall(2.3, 2.8, 6.35, -1.6, -3.5, 0);
studyWall(2.3, 2.8, 6.35, -1.6, -1, Math.PI);
box(0.1, 0.1, 1.2, wood, 7.5, -0.95, -2.45);
const closetDoor = hinged("cldoor", 7.5, -3, -1.9, "z", 1.6);
box(1.6, 0.04, 0.35, wood, 6.3, -1.8, -3.3);
box(1.6, 0.04, 0.35, wood, 6.3, -2.4, -3.3);
for (let i = 0; i < 8; i++) {
    const j = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 10), mat(null, new THREE.Color().setHSL(Math.random() * 0.12, 0.4, 0.25)));
    j.position.set(5.65 + i * 0.2, -1.71, -3.3);
    scene.add(j);
}
const axe = holder("axe", "", [5.55, -3, -2.0], [0.4, 1.0, 0.4]);
const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.95, 8), mat(null, 0x5a3a1c));
handle.position.set(0, 0.47, 0);
handle.rotation.z = 0.18;
axe.add(handle);
const ahead = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.03), mat(null, 0x6a6a6e, 0.4));
ahead.position.set(-0.06, 0.92, 0);
ahead.rotation.z = 0.18;
axe.add(ahead);
const axeGlint = new THREE.PointLight(0xffc080, 0.35, 1.8, 2);
axeGlint.position.set(5.9, -2, -2);
scene.add(axeGlint);
const clL = new THREE.PointLight(0xffb070, 0.3, 5, 2);
clL.position.set(6.4, -0.8, -2.25);
scene.add(clL);

// pantry (x 11..13.2, z -4..-1) with the cellar door in its far wall
plane(2.2, 3, ffM, 12.1, -3, -2.5, -Math.PI / 2, 0);
plane(2.2, 3, ceM, 12.1, -0.2, -2.5, Math.PI / 2, 0);
studyWall(2.2, 2.8, 12.1, -1.6, -4, 0);
studyWall(2.2, 2.8, 12.1, -1.6, -1, Math.PI);
studyWall(0.95, 2.8, 13.2, -1.6, -3.525, -Math.PI / 2);
studyWall(0.95, 2.8, 13.2, -1.6, -1.475, -Math.PI / 2);
studyWall(1.1, 0.7, 13.2, -0.55, -2.5, -Math.PI / 2);
box(1.8, 0.04, 0.3, wood, 12.1, -1.8, -3.82);
box(1.8, 0.04, 0.3, wood, 12.1, -2.4, -3.82);
for (let i = 0; i < 7; i++) {
    const j = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 10), mat(null, new THREE.Color().setHSL(Math.random() * 0.12, 0.4, 0.22)));
    j.position.set(11.4 + i * 0.2, -1.71, -3.82);
    scene.add(j);
}
const pL = new THREE.PointLight(0xffb070, 0.3, 5, 2);
pL.position.set(12.1, -0.8, -2.5);
scene.add(pL);
const cellarDoor = hinged("cdoor", 13.2, -3, -1.95, "z", -1.6, "cellar");
// a stone frame around the cellar doorway
const frameStone = mat(null, 0x55524e, 0.95);
box(0.2, 2.3, 0.16, frameStone, 13.2, -1.85, -1.95);
box(0.2, 2.3, 0.16, frameStone, 13.2, -1.85, -3.05);
box(0.2, 0.16, 1.3, frameStone, 13.2, -0.8, -2.5);

// boards nailed across the cellar door
const boards = new THREE.Group();
boards.position.set(12.95, -3, -2.5);
boards.userData = { id: "boards" };
scene.add(boards);
items.push(boards);
[[0.45, 0.1], [1.0, -0.08], [1.55, 0.06]].forEach(([y, r]) => {
    const b = box(0.06, 0.17, 1.55, mat(null, 0x4a3420), 0, y, 0, boards);
    b.rotation.x = r;
});
let boardHits = 0, boardsFall = 0;

function hitBoards() {
    if (boardsFall) {
        return;
    }
    boardHits++;
    pulse(90, 0.35);
    tick(160);
    boards.userData.shake = 0.35;
    if (boardHits >= 3) {
        boardsFall = 0.001;
        say("The planks splinter and fall away.", 3500);
        setTimeout(() => say("Behind them, an old door with a rusty lock.", 4000), 3500);
    } else {
        say("You swing the axe. The boards crack.", 2000);
    }
}

function boardsUpdate(dt) {
    if (boards.userData.shake > 0) {
        boards.userData.shake -= dt;
        boards.position.z = -2.5 + Math.sin(performance.now() * 0.08) * 0.02;
    } else if (!boardsFall) {
        boards.position.z = -2.5;
    }
    if (boardsFall) {
        boardsFall += dt;
        boards.children.forEach((c, i) => {
            c.position.y -= dt * (1.5 + i * 0.6) * boardsFall;
            c.rotation.z += dt * (i % 2 ? 1 : -1) * 1.5;
        });
        if (boardsFall > 1.6) {
            scene.remove(boards);
            const ix = items.indexOf(boards);
            if (ix >= 0) {
                items.splice(ix, 1);
            }
            boardsFall = 0;
        }
    }
}
