// ===== Two upstairs rooms behind the hallway doors =====
// The guest room (east of the hallway) and a small nailed-up room (west). Both doors open.
buildFloor = 0;

// ---- guest room: x 3.5..7.5, z -23.2..-18.6
plane(4, 4.6, new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.9, envMapIntensity: 0.4 }), 5.5, 0, -20.9, -Math.PI / 2, 0);
plane(4, 4.6, mat(null, 0x1d1816), 5.5, H, -20.9, Math.PI / 2, 0);
studyWall(4, H, 5.5, H / 2, -18.6, Math.PI);
studyWall(4, H, 5.5, H / 2, -23.2, 0);
studyWall(4.6, H, 7.5, H / 2, -20.9, -Math.PI / 2);

// The guest room has no bed: only a low chest of drawers, with a christening gown left in it.
const guestChest = holder("guestchest", "A low chest of drawers. Under the lid, a christening gown folded with care, and a name tag: LILY.", [5.8, 0, -21.6]);
box(0.9, 0.5, 0.5, wood, 0, 0.25, 0, guestChest);
obs(5.3, 6.3, -21.85, -21.35);

const guestDresser = holder("dresser", "A dresser. In the top drawer, a christening gown, folded with care, and a name tag: LILY.", [7.1, 0, -19.6]);
box(0.5, 0.9, 1.2, wood, 0, 0.45, 0, guestDresser);
obs(6.8, 7.4, -20.2, -19.0);

const guestMirror = holder("guestmirror", "A cracked mirror. In the reflection, the bed is not empty.", [7.46, 1.5, -21.6]);
box(0.05, 1.1, 0.7, mat(null, 0x3a2a1c, 0.6), 0, 0, 0, guestMirror);
guestMirror.rotation.y = Math.PI; // turns the glass side into the room

// the glass, with cracks spreading from one point
const guestGlassT = tex(256, 420, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, "#8fa3ad");
    gr.addColorStop(0.5, "#3e4d57");
    gr.addColorStop(1, "#6d808a");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#e8f2f6";
    for (let i = 0; i < 11; i++) {
        const angle = (i / 11) * Math.PI * 2;
        let x = 150, y = 150;
        g.lineWidth = i % 3 ? 1.5 : 3;
        g.beginPath();
        g.moveTo(x, y);
        for (let j = 1; j < 8; j++) {
            x += Math.cos(angle + (j % 2 ? 0.25 : -0.2)) * 42;
            y += Math.sin(angle + (j % 2 ? 0.25 : -0.2)) * 42;
            g.lineTo(x, y);
        }
        g.stroke();
    }
});
const guestGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.0), new THREE.MeshStandardMaterial({ map: guestGlassT, emissive: 0xffffff, emissiveMap: guestGlassT, emissiveIntensity: 0.15, roughness: 0.2 }));
guestGlass.position.x = 0.028; // just in front of the wooden back
guestGlass.rotation.y = Math.PI / 2;
guestMirror.add(guestGlass);

const guestLight = new THREE.PointLight(0xffb070, 0.3, 6, 2);
guestLight.position.set(5.5, 2.3, -20.9);
scene.add(guestLight);

// ---- nailed room: x -3.0..0.5, z -26.2..-23.1 (a child's room that was sealed up)
plane(3.5, 3.1, new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.9, envMapIntensity: 0.4 }), -1.25, 0, -24.65, -Math.PI / 2, 0);
plane(3.5, 3.1, mat(null, 0x1d1816), -1.25, H, -24.65, Math.PI / 2, 0);
studyWall(3.5, H, -1.25, H / 2, -23.1, Math.PI);
studyWall(3.5, H, -1.25, H / 2, -26.2, 0);
studyWall(3.1, H, -3.0, H / 2, -24.65, Math.PI / 2);

// a rug and a cold, low ceiling light
makeRug(-1.25, 0.012, -24.65, 2.2, 2.2, "#4a2a34");
const nailLight = new THREE.PointLight(0xffb070, 0.6, 6, 2);
nailLight.position.set(-1.25, 2.3, -24.65);
scene.add(nailLight);

// a rocking horse, its eyes painted over
const nailHorse = holder("nailhorse", "A rocking horse, its eyes painted over in black. Its rockers are scratched, as if it has been rocked very hard, very often.", [-1.9, 0, -24.2]);
const horseWood = mat(null, 0x7a5a34, 0.8);
box(0.7, 0.28, 0.22, horseWood, 0, 0.5, 0, nailHorse);
box(0.18, 0.3, 0.2, horseWood, 0.4, 0.68, 0, nailHorse);
box(0.1, 0.12, 0.16, horseWood, 0.52, 0.74, 0, nailHorse);
box(0.95, 0.04, 0.04, horseWood, 0, 0.1, 0.12, nailHorse);
box(0.95, 0.04, 0.04, horseWood, 0, 0.1, -0.12, nailHorse);
obs(-2.2, -1.6, -24.5, -23.9);

// the crate that was nailed shut from the inside
const nailCrate = holder("nailcrate", "Nailed shut from this side too. Inside, a bundle of baby clothes and a single shoe, sized for a child.", [-2.4, 0, -25.5]);
box(0.9, 0.8, 0.8, wood, 0, 0.4, 0, nailCrate);
obs(-2.85, -1.95, -25.9, -25.1);

// a chair turned to face the wall
const nailChair = holder("nailchair", "A chair set facing the wall. The seat is worn, as if someone sat here every night for years.", [-1.45, 0, -23.7]);
buildChair(nailChair);
nailChair.rotation.y = Math.PI;
obs(-1.66, -1.24, -23.91, -23.49);

// a sheet over a cabinet, and a dresser with toys still in it
const nailCabinet = holder("nailcabinet", "A cabinet under a dust sheet. When you lift the corner, there are dozens of small clay figures, all facing the door.", [-0.5, 0, -26.0]);
box(0.7, 1.3, 0.5, mat(null, 0x6a5040, 0.9), 0, 0.65, 0, nailCabinet);
box(0.7, 1.3, 0.5, mat(null, 0xd8d0c4, 1), 0, 0.65, 0.01, nailCabinet).scale.set(1.02, 1.02, 1.02);
obs(-0.85, -0.15, -26.25, -25.75);

const nailDresser = holder("naildresser", "Small toys lined up along the dresser, every one of them turned to face the wall.", [-2.7, 0, -23.7]);
box(0.5, 0.9, 0.9, wood, 0, 0.45, 0, nailDresser);
for (let i = 0; i < 4; i++) box(0.08, 0.1, 0.08, mat(null, new THREE.Color().setHSL(i / 4, 0.4, 0.5)), 0.2, 0.95, -0.3 + i * 0.2, nailDresser);
obs(-2.97, -2.43, -24.1, -23.3);

// a child's drawing on the north wall, the one with the tall figure, and a framed photo of a man
const nailDrawing = drawing(-1.25, 1.5, -23.1 - 0.045, Math.PI, false);
nailDrawing.userData = { id: "nailart", text: "A drawing of a girl sitting in this room. Behind her stands a tall figure with very long fingers. Underneath, in crayon: “SHE STAYED WITH ME.”" };
