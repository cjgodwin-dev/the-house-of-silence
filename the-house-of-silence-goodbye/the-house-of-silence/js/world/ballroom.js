// ===== Kitchen with a dining table (ground floor, south of the library; x -8..3.5, z -6.4..1.6) =====
// Reached through the arch in the library's south wall.
buildFloor = 1;

// kitchen walls and ceiling: painted plaster, not the house's wallpaper
const kwWall = new THREE.MeshStandardMaterial({ color: 0xd9d2c0, roughness: 0.85, side: THREE.DoubleSide });
const kwCeil = new THREE.MeshStandardMaterial({ color: 0xece8de, roughness: 0.9, side: THREE.DoubleSide });
// kitchen floor: small light tiles with thin grout lines
const marbleTex = tex(256, 256, (g, w, h) => {
    g.fillStyle = "#6e6a62"; // grout
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
            g.fillStyle = (x + y) % 2 ? "#c9c5bb" : "#b8b4aa";
            g.fillRect(x * (w / 4) + 2, y * (h / 4) + 2, w / 4 - 4, h / 4 - 4);
        }
    }
    noise(g, w, h, 120, 0.15);
}, 6, 4);
plane(11.5, 8, new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.35, envMapIntensity: 0.6 }), -2.25, -3, -2.4, -Math.PI / 2, 0);
plane(11.5, 8, kwCeil, -2.25, -0.2, -2.4, Math.PI / 2, 0);
wallSlab(4, 2.8, kwWall, -6, -1.6, -6.4, 0, 0);
wallSlab(11.5, 2.8, kwWall, -2.25, -1.6, 1.6, 0, Math.PI);
wallSlab(8, 2.8, kwWall, -8, -1.6, -2.4, 0, Math.PI / 2);
wallSlab(8, 2.8, kwWall, 3.5, -1.6, -2.4, 0, -Math.PI / 2);

// the north wall: white plaster over the library's wallpaper, leaving the arch open
wallSlab(4.5, 2.8, kwWall, -1.75, -1.6, -6.34, 0, 0);
wallSlab(1.6, 0.7, kwWall, 1.3, -0.55, -6.34, 0, 0);
wallSlab(1.4, 2.8, kwWall, 2.8, -1.6, -6.34, 0, 0);

// two plain kitchen windows on the south wall
const kwFrame = mat(null, 0xe8e4da, 0.6);
const kwGlass = new THREE.MeshBasicMaterial({ color: 0x1e2e44 });
[-5.0, -1.0].forEach((x) => {
    plane(1.2, 1.4, kwGlass, x, -1.7, 1.56, 0, Math.PI);
    box(1.3, 0.08, 0.1, kwFrame, x, -1.0, 1.535);
    box(1.3, 0.08, 0.1, kwFrame, x, -2.4, 1.535);
    box(0.08, 1.5, 0.1, kwFrame, x - 0.6, -1.7, 1.535);
    box(0.08, 1.5, 0.1, kwFrame, x + 0.6, -1.7, 1.535);
    box(0.06, 1.5, 0.1, kwFrame, x, -1.7, 1.535);
});

// counters along the west wall, with a bkSink and a bkStove
const bkStone = mat(null, 0x6a6660, 0.5);
const bkCabinet = mat(null, 0x5a3a24, 0.8);
box(0.7, 0.9, 6.0, bkCabinet, -7.3, -2.55, -2.4, scene);
box(0.75, 0.05, 6.0, bkStone, -7.3, -2.08, -2.4, scene);
obs(-7.7, -6.9, -5.4, 0.6);
const bkSink = holder("bkSink", "A deep stone bkSink. The tap drips slowly into it, and the water is cold.", [-7.2, -2.06, -4.2], [0.6, 0.4, 0.6]);
box(0.5, 0.1, 0.5, bkStone, 0, 0, 0, bkSink);
const bkStove = holder("bkStove", "An old iron bkStove. It is cold, but the bkKettle on top is still warm.", [-7.2, -2.05, -1.0], [0.6, 0.6, 0.8]);
box(0.7, 0.85, 0.7, mat(null, 0x2a2a2e, 0.6), 0, -0.45, 0, bkStove);
const bkKettle = box(0.25, 0.22, 0.25, mat(null, 0x707078, 0.4), 0, 0.12, 0, bkStove);
const bkPantry = holder("pantryjars", "Jars on a shelf, every label in the same careful hand. Each one says LILY.", [-7.2, -1.5, 1.2], [0.6, 1.2, 0.8]);
box(0.4, 0.04, 2.0, wood, 0, 0, 0, bkPantry);

// a dining table, laid for a family meal, with six chairs
const bkTable = holder("ballroomtable", "A dining table laid for a family meal. Six plates, untouched. The food on them has gone bad.", [-2.5, -3, -2.4], [4.2, 1.0, 1.4]);
box(4.0, 0.06, 1.2, wood, 0, 0.76, 0, bkTable);
for (const [lx, lz] of [[-1.8, -0.5], [1.8, -0.5], [-1.8, 0.5], [1.8, 0.5]]) {
    box(0.08, 0.76, 0.08, wood, lx, 0.38, lz, bkTable);
}
for (const [px, pz] of [[-1.0, -0.38], [1.0, -0.38], [-1.0, 0.38], [1.0, 0.38], [-1.75, 0], [1.75, 0]]) {
    box(0.3, 0.04, 0.25, mat(null, 0xd8d0c4, 0.5), px, 0.8, pz, bkTable);
}
obs(-4.5, -0.5, -3.0, -1.8);
for (const [cx, cz, ry] of [[-3.5, -3.25, 0], [-1.5, -3.25, 0], [-3.5, -1.55, Math.PI], [-1.5, -1.55, Math.PI], [-4.75, -2.4, Math.PI / 2], [-0.25, -2.4, -Math.PI / 2]]) {
    const chair = holder("ballroomchair", "A dining chair, pulled out. The seat has a child’s cushion on it.", [cx, -3, cz], [0.5, 1.0, 0.5]);
    box(0.45, 0.06, 0.45, wood, 0, 0.45, 0, chair);
    box(0.45, 0.45, 0.05, wood, 0, 0.72, -0.2, chair);
    for (const [bx, bz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) box(0.05, 0.45, 0.05, wood, bx, 0.22, bz, chair);
    chair.rotation.y = ry;
}

// a warm lamp over the table, and a clock on the wall
const bkLight = new THREE.PointLight(0xffb070, 0.6, 12, 2);
bkLight.position.set(-2.5, -0.8, -2.4);
scene.add(bkLight);

// ---- the things a used kitchen holds
const kCyl = (r, h, m, x, y, z) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 14), m);
    c.position.set(x, y, z);
    scene.add(c);
    return c;
};
const iron = mat(null, 0x3a3a40, 0.5), copper = mat(null, 0x9a5a32, 0.4), china = mat(null, 0xe8e0d0, 0.4);
// wall shelves with plates and jars, and a rail of hanging pans
for (const y of [-1.45, -1.0]) box(0.3, 0.04, 2.2, wood, -7.8, y, -3.0);
for (let i = 0; i < 8; i++) {
    kCyl(0.1, 0.03, china, -7.8, -1.415 + i % 2 * 0.012, -3.95 + i * 0.27);
    kCyl(0.07, 0.18, i % 2 ? copper : china, -7.8, -0.89, -3.95 + i * 0.27);
}
box(0.04, 0.04, 1.4, iron, -7.9, -1.0, -0.6);
for (let i = 0; i < 4; i++) {
    box(0.02, 0.25, 0.02, iron, -7.88, -1.14, -1.15 + i * 0.38);
    kCyl(0.13, 0.05, i % 2 ? iron : copper, -7.86, -1.38, -1.15 + i * 0.38).rotation.z = Math.PI / 2;
}
// on the counter: bread, a chopping board, bottles
box(0.45, 0.03, 0.3, wood, -7.25, -2.04, -2.6);
box(0.26, 0.12, 0.14, mat(null, 0xa8743a, 0.9), -7.25, -1.96, -2.6);
for (let i = 0; i < 3; i++) kCyl(0.05, 0.28, mat(null, [0x2a4a2a, 0x5a2a1a, 0x8a7a4a][i], 0.3), -7.45, -1.92, -3.3 - i * 0.16);
// an old cupboard and a sack of flour against the south wall
box(1.4, 2.0, 0.45, bkCabinet, 2.2, -2.0, 1.3);
for (const x of [1.95, 2.45]) box(0.05, 0.18, 0.04, copper, x, -1.9, 1.05);
kCyl(0.28, 0.6, mat(null, 0xc8b898, 1), 0.9, -2.7, 1.25);
obs(0.6, 2.9, 1.05, 1.55);
// on the table: a bowl of fruit and a candle
kCyl(0.18, 0.08, copper, -2.0, -2.17, -2.4);
for (const [dx, dz] of [[-0.06, 0], [0.06, 0.03], [0, -0.06]]) kCyl(0.05, 0.08, mat(null, 0x8a2a1a, 0.7), -2.0 + dx, -2.1, -2.4 + dz);
kCyl(0.03, 0.22, china, -3.05, -2.1, -2.4);

// ---- Elena cooking at the stove, and the holy water
const potPos = { x: -7.15, z: -0.72 };
kCyl(0.17, 0.2, iron, potPos.x, -1.97, potPos.z);
const spoon = box(0.03, 0.4, 0.03, wood, potPos.x, -1.78, potPos.z);
const steam = [0, 1, 2, 3].map(() => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), new THREE.MeshBasicMaterial({ color: 0xd8d8d8, transparent: true, opacity: 0, depthWrite: false }));
    scene.add(p);
    return p;
});
const holyWater = holder("holywater", "A small bottle of holy water, with a cross scratched into the glass. It moved here by itself.", [-7.2, -1.5, -0.45], [0.3, 0.45, 0.3]);
items.splice(items.indexOf(holyWater), 1); // cannot be inspected until it has landed on the table
const glassM = new THREE.MeshStandardMaterial({ color: 0xbfe0ff, emissive: 0x4a90d0, emissiveIntensity: 0.7, roughness: 0.15, transparent: true, opacity: 0.85 });
for (const [r, h, y] of [[0.07, 0.18, 0.09], [0.028, 0.08, 0.22]]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 12), glassM);
    m.position.y = y;
    holyWater.add(m);
}
box(0.012, 0.09, 0.008, china, 0, 0.09, 0.072, holyWater);
box(0.055, 0.012, 0.008, china, 0, 0.105, 0.072, holyWater);
holyWater.visible = false;

const cook = { s: 0, t: 0, g: null };

function makeCook() {
    const g = cloneElena();
    g.traverse((o) => {
        if (o.material) {
            o.material = o.material.clone();
            o.material.opacity = 1;
            o.material.visible = true; // the original may be hidden right now
        }
    });
    g.position.set(-6.5, -3, -0.72);
    g.rotation.set(0, -Math.PI / 2, 0); // facing the stove
    scene.add(g);
    return g;
}

function cookUpdate(dt, t) {
    if (!cook.g && cook.s === 0 && downstairs()) cook.g = makeCook();
    const cooking = cook.s < 3;
    steam.forEach((p, i) => {
        const k = (t * 0.4 + i / 4) % 1;
        p.position.set(potPos.x + Math.sin(t + i) * 0.04, -1.85 + k * 0.7, potPos.z);
        p.scale.setScalar(0.5 + k);
        p.material.opacity = cooking ? 0.22 * (1 - k) : 0;
    });
    const px = cam.position.x, pz = cam.position.z;
    const inKitchen = downstairs() && px > -8 && px < 3.5 && pz > -6.1 && pz < 1.6;
    if (cook.s < 2) spoon.position.set(potPos.x + Math.cos(t * 3) * 0.06, -1.78, potPos.z + Math.sin(t * 3) * 0.06);
    if (cook.s === 0 && inKitchen) {
        cook.s = 1;
        cook.t = 0;
        say("Elena is at the stove, cooking and humming to herself.", 4000);
    } else if (cook.s === 1) {
        // she goes on cooking for a moment, then takes up the holy water
        cook.t += dt;
        if (cook.t > 2.5) {
            cook.s = 2;
            cook.t = 0;
            holyWater.visible = true;
            tick(500);
        }
    } else if (cook.s === 2 && inKitchen) {
        cook.t += dt;
        const near = Math.hypot(px + 6.5, pz + 0.72) < 4;
        if ((near && cook.t > 1) || cook.t > 7) {
            cook.s = 3;
            cook.t = 0;
            cook.g.rotation.y = Math.atan2(px + 6.5, pz + 0.72); // she sees you
            say("She turns. She sees you.", 2500);
            whisper(1.5);
        }
    } else if (cook.s === 3) {
        cook.t += dt;
        if (cook.t > 0.9) {
            scene.remove(cook.g); // and she is gone
            cook.s = 4;
            cook.t = 0;
            flick();
            thud();
        }
    } else if (cook.s === 4) {
        // the bottle drops to the floor
        holyWater.position.y = Math.max(-3, holyWater.position.y - cook.t * 6 * dt);
        cook.t += dt;
        if (cook.t > 2) {
            cook.s = 5;
            cook.t = 0;
            cook.from = holyWater.position.clone();
            chime();
            say("The holy water lifts off the floor and drifts to the dining table by itself.", 5000);
        }
    } else if (cook.s === 5) {
        cook.t = Math.min(1, cook.t + dt / 4);
        holyWater.position.lerpVectors(cook.from, new THREE.Vector3(-2.5, -2.21, -2.4), cook.t);
        holyWater.position.y += Math.sin(cook.t * Math.PI) * 1.1;
        holyWater.rotation.y = cook.t * Math.PI * 4;
        if (cook.t === 1) {
            cook.s = 6;
            items.push(holyWater);
            tick(300);
        }
    }
}

// the room counts as found when you enter it (the optional objective uses this)
const ballEvt = { s: 0, t: 0, opacity: 0 };
function ballroomUpdate(dt, t) {
    cookUpdate(dt, t);
    const px = cam.position.x, pz = cam.position.z;
    if (ballEvt.s === 0 && downstairs() && px > -7 && px < 3 && pz > -5.6 && pz < 1.2) {
        ballEvt.s = 2;
        say("A kitchen with a dining table laid for a family meal. The food has gone bad.", 6000);
    }
    bkLight.intensity = 0.6 + Math.sin(t * 5) * 0.03;
}
