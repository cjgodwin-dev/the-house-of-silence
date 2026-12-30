// ===== Storage room (upstairs, west of the hallway; x -4..0.5, z -8.5..-3.5) =====
// The door opens after Elena's first appearance. Old family belongings, a rocking horse and a music box.
buildFloor = 0;

const storageDoor = hinged("stdoor", HX1, 0, -5.54, "z", 1.6);

const storageFloorTex = floorT.clone();
storageFloorTex.needsUpdate = true;
storageFloorTex.repeat.set(2, 2);
plane(4.5, 5, new THREE.MeshStandardMaterial({ map: storageFloorTex, roughness: 0.9, envMapIntensity: 0.4 }), -1.75, 0, -6, -Math.PI / 2, 0);
plane(4.5, 5, mat(null, 0x1d1816), -1.75, H, -6, Math.PI / 2, 0);
studyWall(5, H, -4, H / 2, -6, Math.PI / 2);
studyWall(4.5, H, -1.75, H / 2, -3.5, Math.PI);

// A wooden crate you can read about.
function storageCrate(x, z, w, d, h, text) {
    const c = holder("crate", text, [x, 0, z]);
    box(w, h, d, mat(null, 0x5a4026), 0, h / 2, 0, c);
    obs(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
    return c;
}
storageCrate(-3.4, -4.2, 0.8, 0.7, 0.7, "Boxes of baby clothes labeled LILY – BABY. All of them are damp.");
storageCrate(-2.5, -4.1, 0.6, 0.6, 0.5, "Old school books. Every page has the same sentence written across it: “She is still here.”");
storageCrate(-3.4, -7.8, 0.9, 0.7, 0.9, "Christmas decorations. A child’s drawing is taped to the lid: a house with a tall black figure standing inside.");
storageCrate(-0.4, -7.9, 0.8, 0.6, 0.6, "A box of photographs. Every face in every picture has been scratched out.");

// A rocking horse that rocks by itself.
const horse = holder("horse", "A rocking horse. It was rocking before you came in.", [-2.4, 0, -6.4]);
const horseMat = mat(null, 0x7a5a34);
box(0.7, 0.28, 0.22, horseMat, 0, 0.5, 0, horse);
box(0.18, 0.3, 0.2, horseMat, 0.4, 0.68, 0, horse);
box(0.1, 0.12, 0.16, horseMat, 0.52, 0.74, 0, horse);
for (const side of [-1, 1]) {
    box(0.06, 0.34, 0.06, horseMat, -0.25, 0.3, side * 0.08, horse);
    box(0.06, 0.34, 0.06, horseMat, 0.25, 0.3, side * 0.08, horse);
    box(0.95, 0.04, 0.04, horseMat, 0, 0.1, side * 0.12, horse);
}
obs(-2.8, -2.0, -6.7, -6.1);

// A dismantled crib leaning against the wall.
const crib = holder("crib", "A crib, taken apart. One of the slats is stained.", [-3.5, 0, -6.2]);
for (let i = 0; i < 7; i++) box(0.04, 0.6, 0.04, wood, 0, 0.45, -0.3 + i * 0.1, crib);
box(0.06, 0.06, 0.8, wood, 0, 0.78, 0, crib);
box(0.06, 0.06, 0.8, wood, 0, 0.18, 0, crib);

// A mirror covered with a sheet.
const coveredMirror = holder("mirrorsheet", "A mirror under a dusty sheet. You decide not to lift it.", [-1.75, 1, -3.62]);
box(0.9, 1.7, 0.06, mat(null, 0xd8d0c4, 1), 0, 0, 0, coveredMirror);

// The music box (press E to wind it).
const musicBox = holder("musicbox", "", [-3.4, 0.7, -4.2], [0.35, 0.25, 0.3]);
box(0.22, 0.1, 0.16, mat(null, 0x5a3a24, 0.5), 0, 0.05, 0, musicBox);
box(0.22, 0.03, 0.16, mat(null, 0x6a4632, 0.5), 0, 0.115, 0, musicBox);
box(0.03, 0.03, 0.03, brass, 0.14, 0.05, 0, musicBox);

const storageLight = new THREE.PointLight(0xffb070, 0.3, 6, 2);
storageLight.position.set(-1.75, 2.3, -6);
scene.add(storageLight);

function storageUpdate(t) {
    storageLight.intensity = 0.28 + Math.sin(t * 9) * 0.04 + (Math.random() < 0.01 ? -0.2 : 0);
    horse.rotation.z = Math.sin(t * 1.4) * 0.09;
}

// A police badge hidden in the dark behind the crates. You can only see it with the flashlight on.
const policeBadge = holder("badge", "", [-0.7, 0.03, -6.5], [0.3, 0.1, 0.25]);
const badgeMetal = mat(null, 0xc9a24a, 0.3);
badgeMetal.metalness = 0.6;
box(0.09, 0.012, 0.12, badgeMetal, 0, 0, 0, policeBadge);
