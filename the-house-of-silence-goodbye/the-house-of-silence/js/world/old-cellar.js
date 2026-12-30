// ===== The old cellar: more to look at, all of it dust-covered =====
// Loaded after the basement. The room itself is unchanged; these objects sit against its walls and corners.
buildFloor = 2;

// dust-covered boxes in the south-west corner
const cellarBoxes = holder("cellarboxes", "A stack of boxes under a grey skin of dust. The top box has a child’s handprint pressed into the dust on its lid.", [18.55, -6, -6.6]);
box(0.55, 0.4, 0.5, mat(null, 0x5a4630, 0.95), 0, 0.2, 0, cellarBoxes);
box(0.5, 0.35, 0.45, mat(null, 0x4a3a28, 0.95), 0.02, 0.57, 0, cellarBoxes);
obs(18.25, 18.85, -6.85, -6.35);

// a mirror under a dust sheet, on the north wall
const cellarMirror = holder("cellarmirror", "A mirror under a dust sheet. Lift the sheet and the glass shows the room, and a figure standing behind you.", [21.45, -4.6, -9.95]);
box(0.7, 0.95, 0.05, mat(null, 0xd8d0c4, 1), 0, 0, 0.02, cellarMirror);
box(0.6, 0.85, 0.02, mat(null, 0x111115, 0.05), 0, 0, 0.04, cellarMirror);

// a shelf of old jars on the south wall
const cellarShelf = holder("cellarshelf", "A shelf of old jars. Each one is labelled with a date, and the labels all say the same name: LILY.", [20.6, -6, -6.2]);
box(0.8, 0.04, 0.22, wood, 0, 1.0, 0, cellarShelf);
box(0.8, 0.04, 0.22, wood, 0, 0.6, 0, cellarShelf);
for (let i = 0; i < 5; i++) {
    box(0.1, 0.18, 0.1, mat(null, new THREE.Color().setHSL(0.1, 0.25, 0.25 + i * 0.03), 0.6), -0.3 + i * 0.15, 1.1, 0, cellarShelf);
}
obs(20.2, 21.0, -6.4, -6.0);

// a rusted tool chest in the east corner
const cellarChest = holder("cellarchest", "A rusted tool chest. Inside, a heavy hammer and a box of rusted nails, and beneath them a child’s hair ribbon.", [21.4, -6, -7.2]);
box(0.6, 0.5, 0.4, mat(null, 0x4a3a30, 0.9), 0, 0.25, 0, cellarChest);
obs(21.1, 21.7, -7.4, -7.0);

// ===== The house's history: Duke Klark, the ritual, and the night the chamber was closed =====
// Each object is a clue: inspecting it adds its text to the journal.
function klarkThing(text, pos, hit) {
    return holder("klark", text, pos, hit);
}

// the Duke's portrait on the north wall
const dukePortrait = klarkThing("A portrait with a brass plate: “Duke Klark, master of this house.” He built the house, and then he dug beneath it.", [19.3, -4.35, -9.95]);
box(0.62, 0.8, 0.05, mat(null, 0x6a4a1c, 0.5), 0, 0, 0, dukePortrait);
const dukeFace = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.7), new THREE.MeshStandardMaterial({ map: portraitTex({ dress: "#3a0d12", hair: "#c8c4bc", long: true }), roughness: 0.7 }));
dukeFace.position.z = 0.03;
dukePortrait.add(dukeFace);

// the Duke's ledger on a stone stand
const dukeLedger = klarkThing("The Duke’s ledger: “The thing below grants power for innocence. A child for each favour.” A list of names follows. He counted every one.", [18.6, -6, -9.4], [0.5, 1.1, 0.5]);
box(0.3, 0.85, 0.3, mat(null, 0x55524e, 0.95), 0, 0.425, 0, dukeLedger);
box(0.4, 0.08, 0.3, mat(null, 0x4a1c1c, 0.8), 0, 0.9, 0, dukeLedger);
obs(18.45, 18.75, -9.55, -9.25);

// small shoes in a row, and iron chains on the wall
const smallShoes = klarkThing("Small shoes, set in a neat row. Different sizes, all very old. No one ever came back for them.", [19.9, -6, -6.5], [1.1, 0.2, 0.35]);
for (let i = 0; i < 5; i++) {
    for (const s of [-0.04, 0.04]) box(0.06, 0.06, 0.14, mat(null, 0x3a2418, 0.9), -0.44 + i * 0.22 + s, 0.03, 0, smallShoes);
}
const oldChains = klarkThing("Rusted chains fixed to the wall, hung low. Too low for a grown person.", [19.35, -5.1, -6.08]);
for (const x of [-0.2, 0.2]) {
    for (let k = 0; k < 6; k++) {
        const link = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 5, 10), mat(null, 0x5a4438, 0.6));
        link.position.set(x, -k * 0.07, 0);
        link.rotation.y = k % 2 ? Math.PI / 2 : 0;
        oldChains.add(link);
    }
}

// what the soldiers left behind
const soldierGear = klarkThing("A soldier’s dented helmet and a rusted sword. The night the priest came, the soldiers broke down the door, stopped the ritual and took the Duke away.", [21.15, -6, -9.2], [0.7, 0.35, 0.6]);
const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(null, 0x6a6a6e, 0.4));
helmet.position.set(-0.15, 0, 0);
soldierGear.add(helmet);
box(0.05, 0.02, 0.75, mat(null, 0x7a6a5a, 0.5), 0.15, 0.02, 0, soldierGear);
box(0.22, 0.03, 0.05, mat(null, 0x6a4a1c, 0.5), 0.15, 0.03, 0.26, soldierGear);

// the priest's warning, pinned beside the sealed door
note(23.16, -4.6, -10.8, -Math.PI / 2, "The priest’s warning: “The children are at rest, but the thing he fed is not. I have closed the chamber and broken the seal into four. Let no one call to it again. It still answers.”", "klark");
