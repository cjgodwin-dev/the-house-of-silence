// ===== The attic: above the hallway's far end, reached by a straight ladder through a hatch =====
// The hatch cord pulls the ladder down (and up again). Stand at the ladder's foot and press E to climb it.
buildFloor = 3; // the attic's furniture stands on the attic floor, not the hallway's

const ATTIC_FLOOR_Y = 3.0;
const ATTIC_CEILING_Y = 5.2;
const LADDER_X = 2.0; // the middle of the hallway
const LADDER_Z = -25.2;

// ---- the attic covers the whole upper floor: x -6..8, z -27..-2
const AT = { x1: -6, x2: 8, z1: -27, z2: -2 };
const AT_CX = (AT.x1 + AT.x2) / 2, AT_CZ = (AT.z1 + AT.z2) / 2;
const AT_W = AT.x2 - AT.x1, AT_L = AT.z2 - AT.z1;
const atticFloorTex = floorT.clone();
atticFloorTex.needsUpdate = true;
atticFloorTex.repeat.set(AT_W / 3, AT_L / 3);
const atticFloor = plane(AT_W, AT_L, new THREE.MeshStandardMaterial({ map: atticFloorTex, roughness: 0.9, envMapIntensity: 0.4, side: THREE.DoubleSide }), AT_CX, ATTIC_FLOOR_Y, AT_CZ, -Math.PI / 2, 0);
studyWall(AT_L, 2.2, AT.x1, ATTIC_FLOOR_Y + 1.1, AT_CZ, Math.PI / 2);
studyWall(AT_L, 2.2, AT.x2, ATTIC_FLOOR_Y + 1.1, AT_CZ, -Math.PI / 2);
studyWall(AT_W, 2.2, AT_CX, ATTIC_FLOOR_Y + 1.1, AT.z2, Math.PI);
studyWall(AT_W, 2.2, AT_CX, ATTIC_FLOOR_Y + 1.1, AT.z1, 0);

// a pitched roof: two sloping boards meeting at a ridge, seen from inside
const roofMat = new THREE.MeshStandardMaterial({ color: 0x2a211b, roughness: 1, side: THREE.DoubleSide });
const ROOF_RISE = 1.0, ROOF_HALF = AT_W / 2;
const ROOF_ANGLE = Math.atan(ROOF_RISE / ROOF_HALF);
for (const [cx, rz] of [[AT.x1 + ROOF_HALF / 2, ROOF_ANGLE], [AT.x2 - ROOF_HALF / 2, -ROOF_ANGLE]]) {
    const geo = new THREE.PlaneGeometry(Math.hypot(ROOF_HALF, ROOF_RISE), AT_L);
    geo.rotateX(-Math.PI / 2);
    const roof = new THREE.Mesh(geo, roofMat);
    roof.position.set(cx, ATTIC_CEILING_Y + ROOF_RISE / 2, AT_CZ);
    roof.rotation.z = rz;
    scene.add(roof);
}
box(AT_L, 0.2, 0.2, mat(null, 0x3a2616, 0.9), AT_CX, ATTIC_CEILING_Y + ROOF_RISE, AT_CZ, scene).rotation.y = Math.PI / 2; // the ridge beam
// exposed beams across the ceiling
const beamMat = mat(null, 0x3a2616, 0.9);
for (let z = AT.z1 + 1; z <= AT.z2 - 1; z += 2.4) box(AT_W, 0.25, 0.2, beamMat, AT_CX, ATTIC_CEILING_Y - 0.15, z, scene);

// the triangles between the top of each end wall and the roof
const gableMat = new THREE.MeshStandardMaterial({ color: 0x2a211b, roughness: 1, side: THREE.DoubleSide });
for (const z of [AT.z1, AT.z2]) {
    const tri = new THREE.Shape();
    tri.moveTo(AT.x1, ATTIC_CEILING_Y);
    tri.lineTo(AT.x2, ATTIC_CEILING_Y);
    tri.lineTo(AT_CX, ATTIC_CEILING_Y + ROOF_RISE);
    const gable = new THREE.Mesh(new THREE.ShapeGeometry(tri), gableMat);
    gable.position.z = z;
    scene.add(gable);
}

// a small window at the far end, with moonlight behind it
const atticWindow = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.8), new THREE.MeshBasicMaterial({ color: 0x3a5a8a }));
atticWindow.position.set(LADDER_X, ATTIC_FLOOR_Y + 1.2, AT.z1 + 0.04);
scene.add(atticWindow);

// ---- the hatch in the hallway ceiling, with its cord
const atticHatch = holder("atticHatch", "A square hatch in the hallway ceiling, by the window. A cord hangs from it.", [LADDER_X, 2.79, LADDER_Z], [0.8, 0.1, 0.8]);
const hatchPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 1 }));
hatchPanel.rotation.x = Math.PI / 2;
hatchPanel.position.set(0, -0.005, 0);
atticHatch.add(hatchPanel);
const hatchCord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 6), mat(null, 0x3a2a1a, 0.9));
hatchCord.position.set(0.25, -0.25, 0);
atticHatch.add(hatchCord);

// ---- the ladder: straight and vertical, from the hallway floor up to the attic floor
const ladderGroup = new THREE.Group();
scene.add(ladderGroup);
const ladderWood = mat(null, 0x6a4a28, 0.9);
const ladderParts = [];
function ladderPart(mesh) {
    ladderParts.push({ mesh, baseY: mesh.position.y });
}
for (const dx of [-0.12, 0.12]) {
    ladderPart(box(0.05, ATTIC_FLOOR_Y, 0.05, ladderWood, LADDER_X + dx, ATTIC_FLOOR_Y / 2, LADDER_Z, ladderGroup));
}
for (let i = 1; i <= 7; i++) {
    ladderPart(box(0.3, 0.04, 0.05, ladderWood, LADDER_X, i * 0.4, LADDER_Z, ladderGroup));
}

// ---- the opening: cut through the attic floor and the hallway ceiling, so you can see down the ladder
const HATCH = 0.7;
function cutHatch(mesh, w, h, holeX, holeY) {
    const rect = (path, x, y, rw, rh) => {
        path.moveTo(x - rw / 2, y - rh / 2);
        path.lineTo(x + rw / 2, y - rh / 2);
        path.lineTo(x + rw / 2, y + rh / 2);
        path.lineTo(x - rw / 2, y + rh / 2);
        path.lineTo(x - rw / 2, y - rh / 2);
        return path;
    };
    const shape = rect(new THREE.Shape(), 0, 0, w, h);
    shape.holes.push(rect(new THREE.Path(), holeX, holeY, HATCH, HATCH));
    const geo = new THREE.ShapeGeometry(shape);
    // keep the texture laid out as it was on the plain sheet
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
    mesh.geometry.dispose();
    mesh.geometry = geo;
}
cutHatch(atticFloor, AT_W, AT_L, LADDER_X - AT_CX, AT_CZ - LADDER_Z);
cutHatch(hallCeiling, 3, 24, LADDER_X - 2, LADDER_Z + 15);
// a wooden rim round the opening
for (const s of [-1, 1]) {
    box(0.06, 0.08, HATCH + 0.12, wood, LADDER_X + s * (HATCH / 2 + 0.03), ATTIC_FLOOR_Y + 0.04, LADDER_Z);
    box(HATCH, 0.08, 0.06, wood, LADDER_X, ATTIC_FLOOR_Y + 0.04, LADDER_Z + s * (HATCH / 2 + 0.03));
}
// a lamp glow at the foot of the ladder, so the way down can be seen
const shaftLight = new THREE.PointLight(0xffb070, 0, 4, 2);
shaftLight.position.set(LADDER_X, 1.4, LADDER_Z + 0.6);
scene.add(shaftLight);

// u: 0 = the ladder is down, 1 = it is up in the ceiling. It moves between them over 1.6 seconds.
const ladder = { u: 1, target: 1 };
const LADDER_LIFT = 4.0;
function setLadderPose(u) {
    const eased = u * u * (3 - 2 * u);
    ladderParts.forEach((p) => (p.mesh.position.y = p.baseY + eased * LADDER_LIFT));
    ladderGroup.visible = u < 0.999;
    hatchPanel.visible = u >= 0.999; // the lid covers the opening only while the ladder is up
    shaftLight.intensity = u < 0.999 ? 0.6 : 0;
}
setLadderPose(1);

// the climbing state: 0 at the hallway floor, ATTIC_FLOOR_Y at the top
const climb = { height: 0, target: 0 };

function pullDownLadder() {
    ladder.target = 0;
    creak();
    rumble(1.8, 0.25);
    quakeTarget = 0.25;
    say("You pull the cord. The ladder slides down out of the ceiling, with a long groan of wood.", 4500);
}

function pullUpLadder() {
    if (climb.target > 0 || cam.position.y > EYE + 1.5) {
        return say("Climb down the ladder first, then pull the cord.", 4000);
    }
    ladderDown = false;
    ladder.target = 1;
    creak();
    rumble(1.6, 0.2);
    quakeTarget = 0.2;
    say("You pull the cord. The ladder folds up into the ceiling and the hatch closes.", 4500);
}

function ladderUpdate(dt) {
    if (ladder.u !== ladder.target) {
        const step = dt / 1.6;
        ladder.u = ladder.target > ladder.u ? Math.min(ladder.target, ladder.u + step) : Math.max(ladder.target, ladder.u - step);
        setLadderPose(ladder.u);
        if (ladder.u === 0) {
            ladderDown = true;
            quakeTarget = 0;
        } else if (ladder.u === 1) {
            quakeTarget = 0;
        }
    }
    if (climb.height !== climb.target) {
        const step = dt * 1.2;
        climb.height = climb.target > climb.height ? Math.min(climb.target, climb.height + step) : Math.max(climb.target, climb.height - step);
    }
}

let ladderDown = false;

// stand at the foot of the ladder to climb it
const inLadderZone = () => cam.position.x > LADDER_X - 0.2 && cam.position.x < LADDER_X + 0.2 && cam.position.z > -25.9 && cam.position.z < -24.5;

handlers.atticHatch = function () {
    if (ladder.u !== ladder.target) return say("The ladder is still moving.", 2500);
    if (ladder.target === 1) pullDownLadder();
    else pullUpLadder();
};
PROMPTS.atticHatch = () => (ladder.target === 1 ? "Pull down" : "Pull up");

// the ladder itself: E at its foot to climb, E at the top to come down
const ladderRungs = holder("ladderrungs", "", [LADDER_X, 1.5, LADDER_Z], [0.4, 3.0, 0.3]);
handlers.ladderrungs = function () {
    if (!ladderDown) return say("The ladder is folded up in the ceiling. Pull the cord to lower it.", 3500);
    if (!inLadderZone()) return say("Stand at the foot of the ladder to climb it.", 3000);
    climb.target = climb.target > 0 ? 0 : ATTIC_FLOOR_Y;
    creak();
    say(climb.target > 0 ? "You climb the ladder, one rung at a time." : "You climb back down to the hallway.", 3000);
};
PROMPTS.ladderrungs = () => (climb.target > 0 ? "Climb down" : "Climb");

// the height the ladder gives the player (used by the floor rule in player.js)
function ladderHeight() {
    return ladderDown ? climb.height : 0;
}

// ---- the lights in the attic: two dim lamps, which flicker when the attic is revisited
const atticLampN = new THREE.PointLight(0xffb070, 0.45, 6, 2);
atticLampN.position.set(AT_CX, ATTIC_FLOOR_Y + 1.4, -24.0);
scene.add(atticLampN);
const atticLampS = new THREE.PointLight(0xffb070, 0.4, 6, 2);
atticLampS.position.set(AT_CX, ATTIC_FLOOR_Y + 1.4, -8.0);
scene.add(atticLampS);
function atticUpdate(t) {
    atticLampN.intensity = 0.8 + Math.sin(t * 8) * 0.05;
    atticLampS.intensity = 0.75 + Math.sin(t * 6) * 0.05;
}

// ---- more of the attic's storage: boxes and sheets spread across the whole floor (shapes only)
const atticSpread = [[-4.5, -21, 0.6], [-3.6, -21.6, 0.9], [-4.5, -14, 0.5], [-2.5, -10, 0.7], [-0.5, -5, 0.6], [-5.2, -5.5, 0.8], [5.6, -10, 0.6], [6.4, -13, 0.9], [5.4, -6.5, 0.5], [6.5, -24, 0.7], [4.3, -24.5, 0.5], [-1.2, -8.2, 0.5]];
for (const [x, z, h] of atticSpread) {
    box(0.8, h, 0.7, mat(null, 0x8a6a46, 0.95), x, ATTIC_FLOOR_Y + h / 2, z, scene);
    obs(x - 0.4, x + 0.4, z - 0.35, z + 0.35);
}
for (const [x, z] of [[-3.0, -16], [5.0, -16.5], [-5.0, -9.5], [4.4, -3.8]]) {
    const sheet = box(1.1, 0.7, 0.9, mat(null, 0xe4e0d4, 1), x, ATTIC_FLOOR_Y + 0.35, z, scene);
    sheet.userData.sheet = true;
    obs(x - 0.55, x + 0.55, z - 0.45, z + 0.45);
}
for (const [x, z] of [[-2.8, -6.5], [-1.8, -6.2]]) {
    const dollGroup = new THREE.Group();
    dollGroup.position.set(x, ATTIC_FLOOR_Y, z);
    scene.add(dollGroup);
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 8), mat(null, 0x6b2f3a, 0.8));
    body.position.y = 0.15;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), mat(null, 0xd9c9bf, 0.6));
    head.position.y = 0.37;
    dollGroup.add(body, head);
}

// ---- the furniture and objects from the prompt (shapes only)
// sheets over old furniture
for (const [x, z, w, d] of [[0.9, -20.4, 0.9, 0.6], [3.0, -25.0, 0.8, 0.8]]) {
    const sheet = box(w, 0.6, d, mat(null, 0xe4e0d4, 1), x, ATTIC_FLOOR_Y + 0.3, z, scene);
    sheet.userData.sheet = true;
    obs(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
}
// stacked cardboard boxes
for (const [x, z, h] of [[3.1, -18.6, 0.5], [3.1, -18.6, 0.9], [2.6, -18.4, 0.45]]) {
    box(0.5, h, 0.5, mat(null, 0x8a6a46, 0.95), x, ATTIC_FLOOR_Y + h / 2, z, scene);
}
obs(2.85, 3.35, -18.85, -18.15);
// a rocking chair near the window
const atticChair = holder("rockingchair", "A rocking chair by the window. It is still rocking, very slightly.", [3.0, ATTIC_FLOOR_Y, -25.1]);
box(0.5, 0.06, 0.5, mat(null, 0x5a3a20, 0.8), 0, 0.42, 0, atticChair);
box(0.5, 0.6, 0.05, mat(null, 0x5a3a20, 0.8), 0, 0.75, -0.22, atticChair);
for (const sx of [-0.2, 0.2]) for (const sz of [-0.2, 0.2]) box(0.04, 0.4, 0.04, mat(null, 0x5a3a20, 0.8), sx, 0.2, sz, atticChair);
obs(2.75, 3.25, -25.35, -24.85);
// a wooden desk with a letter on it
const atticDesk = holder("atticdesk", "A wooden desk, its drawers half open. Papers are spread across it.", [1.2, ATTIC_FLOOR_Y, -23.4]);
box(0.9, 0.05, 0.5, wood, 0, 0.75, 0, atticDesk);
for (const sx of [-0.4, 0.4]) for (const sz of [-0.2, 0.2]) box(0.05, 0.75, 0.05, wood, sx, 0.375, sz, atticDesk);
obs(0.75, 1.65, -23.65, -23.15);
// Lily's corner: a mattress, a stuffed bear and a music box
const lilyMattress = holder("lilymattress", "A small mattress, with a blanket folded at the foot. It is the only neat thing in the attic.", [2.9, ATTIC_FLOOR_Y, -19.9]);
box(0.7, 0.14, 1.0, mat(null, 0xb8a8b0, 0.95), 0, 0.07, 0, lilyMattress);
obs(2.55, 3.25, -20.4, -19.4);
const lilyMusicBox = holder("atticmusicbox", "A small music box on the mattress. It is closed, and warm.", [2.95, ATTIC_FLOOR_Y + 0.16, -19.9]);
box(0.18, 0.1, 0.14, mat(null, 0x5a3a24, 0.5), 0, 0.05, 0, lilyMusicBox);
// the wall with scratches at the north end, with a little tally of marks on it
const scratchWall = holder("scratches", "Scratches in the wood of the north wall: hundreds of short lines, some of them deep, grouped in fives.", [1.3, ATTIC_FLOOR_Y + 1.0, -26.95]);
box(0.9, 0.9, 0.03, mat(null, 0x6a5040, 0.95), 0, 0, 0, scratchWall);

// ---- the three keepsakes under the eaves, made easier to see
const attic1 = holder("keepsake", "", [1.0, ATTIC_FLOOR_Y, -20.0], [0.4, 0.2, 0.4]);
box(0.26, 0.12, 0.2, mat(null, 0x6a6aa8, 0.5), 0, 0.06, 0, attic1);
const attic2 = holder("keepsake", "", [2.5, ATTIC_FLOOR_Y, -21.8], [0.4, 0.2, 0.4]);
box(0.18, 0.08, 0.1, mat(null, 0xc84a4a, 0.6), 0, 0.04, 0, attic2);
box(0.18, 0.08, 0.1, mat(null, 0xc84a4a, 0.6), 0.14, 0.04, 0, attic2);
const attic3 = holder("keepsake", "", [1.4, ATTIC_FLOOR_Y, -18.9], [0.4, 0.2, 0.4]);
box(0.34, 0.22, 0.26, mat(null, 0xb08a4a, 0.8), 0, 0.11, 0, attic3);

handlers.keepsake = function (o) {
    if (o === attic1) {
        takeItem(o, "Lily’s school report", 200);
        addClue("Lily’s school report, tucked under the eaves: “She draws the same woman every day, and always from behind.”");
        say("Lily’s school report. Her teacher wrote: “She draws the same woman every day, and always from behind.”", 8000);
    } else if (o === attic2) {
        takeItem(o, "Lily’s little shoes", 200);
        say("A pair of little shoes, worn at the toes. They are damp, as if they have been walking.", 6000);
    } else {
        takeItem(o, "Box of photographs", 200);
        addClue("A box of photographs in the attic. Every picture of Elena has her face turned away, and every picture of Lily is taken from the stairs.");
        say("A box of photographs. Every picture of Elena has her face turned away.", 7000);
    }
};
PROMPTS.keepsake = "Take";

// ===== The ancient book: the story of Duke Klark, told line by line like the opening =====
// E, Space or Enter turns the page. The game stands still while you read.
const BOOK_LINES = [
    "“I write this so the house is never forgotten, and never opened again.”",
    "“Long ago, Duke Klark built this house on Marrow Lane. He had land and a title, but he wanted more.”",
    "“Beneath the cellar he dug a chamber, where something in the dark offered him power.”",
    "“Its price was innocence. Children began to vanish, and the Duke grew stronger.”",
    "“At last I came with soldiers. We broke down the door, stopped the ritual and took the Duke away.”",
    "“We could not destroy what he had fed. We closed the chamber and broke its seal into four pieces.”",
    "“It is not dead. It waits in the silence, for someone lonely enough to call.”",
    "“If it answers you, do not give it a name.”",
];
let bookPage = 0;

const bookPanel = document.createElement("div");
bookPanel.style.cssText = "position:fixed;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;background:rgba(0,0,0,.93);color:#d8d0c8;text-align:center;padding:0 24px;z-index:7;cursor:pointer";
const bookLine = document.createElement("p");
bookLine.style.cssText = "max-width:620px;font-size:22px;line-height:1.6;font-style:italic";
const bookHint = document.createElement("small");
bookHint.style.opacity = 0.5;
bookPanel.append(bookLine, bookHint);
document.body.appendChild(bookPanel);
bookPanel.addEventListener("click", () => turnPage());

function showPage() {
    bookLine.textContent = BOOK_LINES[bookPage];
    bookHint.textContent = "Page " + (bookPage + 1) + " of " + BOOK_LINES.length + " · press E to " + (bookPage === BOOK_LINES.length - 1 ? "close the book" : "turn the page");
}

function openBook() {
    reading = true;
    bookPage = 0;
    for (const k in keys) keys[k] = false;
    showPage();
    bookPanel.style.display = "flex";
}

function turnPage() {
    bookPage++;
    if (bookPage < BOOK_LINES.length) return showPage();
    reading = false;
    bookPanel.style.display = "none";
    addClue("The ancient book in the attic: Duke Klark traded children to something beneath the house for power. A priest and soldiers stopped him, closed the chamber and broke the seal into four. It still answers whoever calls.");
}

// ---- the book is buried in a pile of boxes at the far end of the attic
const PILE = { x: 1.5, z: -3.4 };
const ancientBook = holder("klarkbook", "", [PILE.x, ATTIC_FLOOR_Y, PILE.z], [0.6, 0.8, 0.5]);
items.splice(items.indexOf(ancientBook), 1); // cannot be used until the boxes are gone
box(0.55, 0.5, 0.45, wood, 0, 0.25, 0, ancientBook);
const coverM = mat(null, 0x3a1410, 0.8);
const closedBook = box(0.34, 0.1, 0.42, coverM, 0, 0.55, 0, ancientBook);
box(0.04, 0.11, 0.42, mat(null, 0xc9a24a, 0.4), -0.16, 0, 0, closedBook);
const pageM = new THREE.MeshStandardMaterial({ color: 0xcbb78a, roughness: 0.9, emissive: 0xffc860, emissiveIntensity: 0 });
const openedBook = new THREE.Group();
openedBook.visible = false;
ancientBook.add(openedBook);
box(0.66, 0.03, 0.44, coverM, 0, 0.515, 0, openedBook);
for (const s of [-1, 1]) box(0.3, 0.05, 0.4, pageM, s * 0.155, 0.55, 0, openedBook).rotation.z = s * 0.08;
const bookGlow = new THREE.PointLight(0xffc860, 0, 5, 2);
bookGlow.position.set(PILE.x, ATTIC_FLOOR_Y + 1.0, PILE.z);
scene.add(bookGlow);

const pileBoxes = [];
const pileM = [0x8a6a46, 0x7a5a3a, 0x97764e].map((c) => mat(null, c, 0.95));
[
    [-0.6, 0, -0.5], [0, 0, -0.55], [0.6, 0, -0.5], [-0.65, 0, 0.1], [0.65, 0, 0.1], [-0.55, 0, 0.65], [0.05, 0, 0.65], [0.6, 0, 0.65],
    [-0.35, 1, -0.45], [0.3, 1, -0.45], [-0.45, 1, 0.2], [0.45, 1, 0.2], [0, 1, 0.5], [0, 1.45, -0.1], [0.05, 2, 0.1],
].forEach(([x, level, z], i) => {
    const size = 0.52 + (i % 3) * 0.05;
    const b = box(size, size, size, pileM[i % 3], PILE.x + x, ATTIC_FLOOR_Y + size / 2 + level * 0.48, PILE.z + z);
    b.rotation.y = (i % 5) * 0.14 - 0.28;
    pileBoxes.push(b);
});
obs(PILE.x - 0.95, PILE.x + 0.95, PILE.z - 0.8, PILE.z + 0.95);
const pileBlock = obstacles[obstacles.length - 1];

// ---- Elena: she appears behind you, walks into the boxes, and they fly apart
const pileScene = { s: 0, t: 0, ghost: null, opened: false };

function spawnPileElena() {
    const g = cloneElena();
    g.traverse((o) => {
        if (o.material) {
            o.material = o.material.clone();
            o.material.opacity = 1;
            o.material.visible = true; // the original may be hidden right now
        }
    });
    // two steps behind where you are looking, kept inside the attic
    const x = Math.max(AT.x1 + 0.5, Math.min(AT.x2 - 0.5, cam.position.x + Math.sin(yaw) * 1.8));
    const z = Math.max(AT.z1 + 0.5, Math.min(AT.z2 - 0.5, cam.position.z + Math.cos(yaw) * 1.8));
    g.position.set(x, ATTIC_FLOOR_Y, z);
    g.rotation.set(0, Math.atan2(cam.position.x - x, cam.position.z - z), 0);
    scene.add(g);
    return g;
}

function burstPile() {
    pileBoxes.forEach((b, i) => {
        const dx = b.position.x - PILE.x || (i % 2 ? 0.2 : -0.2), dz = b.position.z - PILE.z || -0.2;
        const d = Math.hypot(dx, dz);
        b.userData.v = new THREE.Vector3((dx / d) * (2 + Math.random() * 2), 2.5 + Math.random() * 2.5, (dz / d) * (2 + Math.random() * 2));
    });
    obstacles.splice(obstacles.indexOf(pileBlock), 1);
    obs(PILE.x - 0.28, PILE.x + 0.28, PILE.z - 0.23, PILE.z + 0.23);
    obstacles[obstacles.length - 1].floor = 3; // this runs after loading, so set the attic floor by hand
    items.push(ancientBook);
    thud();
    growl();
    flick();
    quakeTarget = 0.5;
    setTimeout(() => (quakeTarget = 0), 1200);
}

function pileUpdate(dt, t) {
    const up = cam.position.y > EYE + 2.5;
    if (pileScene.s === 0) {
        if (up && Math.hypot(cam.position.x - PILE.x, cam.position.z - PILE.z) < 3.5) {
            pileScene.s = 1;
            pileScene.t = 0;
            pileScene.ghost = spawnPileElena();
            whisper(2);
            say("Someone is standing right behind you.", 3500);
        }
    } else if (pileScene.s === 1) {
        // she waits until you turn round (or a few seconds pass)
        pileScene.t += dt;
        const g = pileScene.ghost.position;
        const dx = g.x - cam.position.x, dz = g.z - cam.position.z, d = Math.hypot(dx, dz) || 1;
        const seen = (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / d > 0.7;
        if ((seen && pileScene.t > 0.8) || pileScene.t > 4) {
            pileScene.s = 2;
            pulse(50, 0.4);
        }
    } else if (pileScene.s === 2) {
        const g = pileScene.ghost;
        const dx = PILE.x - g.position.x, dz = PILE.z - g.position.z, d = Math.hypot(dx, dz);
        g.rotation.y = Math.atan2(dx, dz);
        const step = Math.min(d, 1.3 * dt);
        if (d > 0.6) {
            g.position.x += (dx / d) * step;
            g.position.z += (dz / d) * step;
        } else {
            scene.remove(g); // she vanishes into the boxes
            pileScene.s = 3;
            pileScene.t = 0;
            burstPile();
        }
    } else if (pileScene.s === 3) {
        pileScene.t += dt;
        pileBoxes.forEach((b) => {
            const v = b.userData.v;
            if (!v) return;
            v.y -= 9 * dt;
            b.position.addScaledVector(v, dt);
            b.position.x = Math.max(AT.x1 + 0.4, Math.min(AT.x2 - 0.4, b.position.x));
            b.position.z = Math.max(AT.z1 + 0.4, Math.min(AT.z2 - 0.4, b.position.z));
            b.rotation.x += dt * 5;
            b.rotation.z += dt * 4;
            const floor = ATTIC_FLOOR_Y + b.geometry.parameters.height / 2;
            if (b.position.y <= floor) {
                b.position.y = floor;
                b.rotation.set(0, b.rotation.y, 0);
                b.userData.v = null;
            }
        });
    }
    if (pileScene.opened) {
        pageM.emissiveIntensity = 0.7 + Math.sin(t * 4) * 0.25;
        bookGlow.intensity = 1.6 + Math.sin(t * 4) * 0.4;
    }
}

// the first press opens the book and it shines; then the story begins
function useBook() {
    if (pileScene.opened) {
        if (pileScene.ready) openBook();
        return;
    }
    pileScene.opened = true;
    closedBook.visible = false;
    openedBook.visible = true;
    chime();
    flick();
    setTimeout(() => {
        pileScene.ready = true;
        openBook();
    }, 2000);
}
