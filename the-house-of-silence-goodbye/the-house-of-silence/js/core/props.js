// Furniture and decoration built from Three.js shapes (boxes, cylinders, spheres). No external files.
const grain = (base) => tex(256, 512, (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
        g.fillStyle = i % 5 ? "rgba(0,0,0,0.18)" : "rgba(190,140,90,0.14)";
        g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 30 + Math.random() * 160);
    }
});
const doorWood = mat(grain("#4a301c"));
const doorPanel = mat(grain("#38220f"));
const brass = mat(null, 0xa88a3a, 0.3);
brass.metalness = 0.5;

// A door leaf 1.1 m wide and 2.1 m tall with two panels and a knob on each side.
// axis "x": hinge at the origin, leaf runs along +x.
// axis "z": hinge at the origin, leaf runs along -z.
// axis "center": leaf centred on the origin, running along z (doors set into side walls).
function buildDoorLeaf(parent, axis, style) {
    const leaf = new THREE.Group();
    leaf.scale.set(style === "cellar" ? 1.0 / 1.1 : 0.92 / 1.1, 2.1 / 2.1, 1); // the leaf fills its opening: 1.0 m wide, 2.1 m tall // every door leaf: 0.92 m wide and 2.02 m tall, between the sizes tried before
    if (style === "cellar") {
        // heavy planks, three iron bands, a ring handle and a padlock
        const plank = mat(null, 0x3a2a1c, 0.9);
        const iron = mat(null, 0x1c1c20, 0.4);
        for (let i = 0; i < 5; i++) {
            box(0.22, 2.1, 0.1, plank, 0.11 + i * 0.22, 1.05, 0, leaf);
        }
        for (const y of [0.35, 1.05, 1.75]) {
            box(1.12, 0.12, 0.13, iron, 0.55, y, 0, leaf);
        }
        for (const side of [-1, 1]) {
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 14), iron);
            ring.position.set(0.95, 1.05, side * 0.08);
            leaf.add(ring);
            box(0.12, 0.16, 0.05, brass, 0.78, 0.9, side * 0.09, leaf);
        }
    } else {
        box(1.1, 2.1, 0.07, doorWood, 0.55, 1.05, 0, leaf);
        for (const side of [-1, 1]) {
            box(0.8, 0.7, 0.02, doorPanel, 0.55, 1.5, side * 0.04, leaf);
            box(0.8, 0.7, 0.02, doorPanel, 0.55, 0.6, side * 0.04, leaf);
            for (const y of [1.5, 0.6]) {
                for (const e of [-0.36, 0.36]) box(0.84, 0.04, 0.025, doorWood, 0.55, y + e, side * 0.052, leaf);
                for (const e of [-0.4, 0.4]) box(0.04, 0.72, 0.025, doorWood, 0.55 + e, y, side * 0.052, leaf);
            }
            box(0.07, 0.22, 0.012, brass, 1.0, 0.98, side * 0.042, leaf);
            const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), brass);
            knob.position.set(1.0, 1.0, side * 0.08);
            leaf.add(knob);
        }
    }
    if (axis !== "x") {
        leaf.rotation.y = Math.PI / 2;
        if (axis === "center") {
            leaf.position.z = 0.55;
        }
    }
    // every door gets the same frame: two posts and a lintel that match its 1.0 m opening (not the cellar door, which has its stone frame)
    if (style !== "cellar") {
        const fr = new THREE.Group();
        fr.rotation.copy(leaf.rotation);
        fr.position.copy(leaf.position);
        const doorFrame = mat(null, 0x3a2616, 0.8);
        box(0.1, 2.2, 0.1, doorFrame, -0.05, 1.1, 0, fr);
        box(0.1, 2.2, 0.1, doorFrame, 0.97, 1.1, 0, fr);
        box(1.12, 0.1, 0.1, doorFrame, 0.46, 2.15, 0, fr);
        parent.add(fr);
    }
    parent.add(leaf);
}

// A door that can swing open. `openRot` is the final rotation in radians; set `.open = 1` to open it.
const hdoors = [];

function hinged(id, x, y, z, axis, openRot, style) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.userData = { id };
    scene.add(g);
    items.push(g);
    buildDoorLeaf(g, axis, style);
    const door = { g, open: 0, rot: openRot };
    hdoors.push(door);
    return door;
}

function updateDoors(dt) {
    for (const d of hdoors) {
        if (!d.open || d.done) {
            continue;
        }
        d.g.rotation.y += Math.sign(d.rot) * dt * 0.8;
        if (Math.abs(d.g.rotation.y) > Math.abs(d.rot)) {
            d.g.rotation.y = d.rot;
            d.done = true;
            // an open door needs no more "Open" prompt
            const i = items.indexOf(d.g);
            if (i >= 0) {
                items.splice(i, 1);
            }
        }
    }
}

// A door that stays closed (hallway doors, the front door).
function staticDoor(id, text, pos) {
    const g = holder(id, text, pos);
    buildDoorLeaf(g, "center");
    return g;
}

// Add a cylinder to a group.
function cylinder(parent, rTop, rBottom, height, material, x, y, z) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, height, 14), material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
}

// A wooden chair that faces +z (the back is on the -z side).
function buildChair(parent) {
    box(0.42, 0.05, 0.42, mat(null, 0x4a3020), 0, 0.45, 0, parent);
    for (const x of [-0.18, 0.18]) {
        for (const z of [-0.18, 0.18]) {
            box(0.04, 0.45, 0.04, wood, x, 0.225, z, parent);
        }
    }
    box(0.42, 0.5, 0.04, wood, 0, 0.72, -0.19, parent);
}

// A small bedside table with a drawer.
function buildBedsideTable(parent) {
    box(0.42, 0.04, 0.42, wood, 0, 0.53, 0, parent);
    for (const x of [-0.18, 0.18]) {
        for (const z of [-0.18, 0.18]) {
            box(0.04, 0.51, 0.04, wood, x, 0.255, z, parent);
        }
    }
    box(0.36, 0.12, 0.02, doorPanel, 0, 0.44, 0.2, parent);
}

// A table lamp with a lampshade (the light itself is added separately).
function buildLamp(parent) {
    const metal = mat(null, 0x4a4036, 0.4);
    cylinder(parent, 0.07, 0.09, 0.05, metal, 0, 0.025, 0);
    cylinder(parent, 0.015, 0.015, 0.25, metal, 0, 0.17, 0);
    const shadeMat = new THREE.MeshStandardMaterial({ color: 0xc9b48a, emissive: 0x442200, roughness: 1, side: THREE.DoubleSide });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.18, 16, 1, true), shadeMat);
    shade.position.y = 0.36;
    parent.add(shade);
}

// A teddy bear missing one button eye.
function buildTeddy(parent) {
    const fur = mat(null, 0x8a6a42, 1);
    const ball = (r, x, y, z, m = fur) => {
        const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), m);
        s.position.set(x, y, z);
        s.castShadow = true;
        parent.add(s);
    };
    ball(0.08, 0, 0.09, 0);
    ball(0.06, 0, 0.22, 0);
    ball(0.02, -0.045, 0.27, 0);
    ball(0.02, 0.045, 0.27, 0);
    ball(0.025, 0, 0.21, 0.055, mat(null, 0xb89868));
    ball(0.012, 0.025, 0.235, 0.055, mat(null, 0x000000));
    for (const side of [-1, 1]) {
        ball(0.028, side * 0.085, 0.12, 0.02);
        ball(0.032, side * 0.05, 0.03, 0.04);
    }
}

// A cracked window frame facing +z. Rotate the group to face another way.
function crackedGlassTexture() {
    return tex(128, 192, (g, w, h) => {
        g.fillStyle = "rgba(140,170,200,.25)";
        g.fillRect(0, 0, w, h);
        g.strokeStyle = "rgba(235,245,255,.8)";
        g.lineWidth = 1.5;
        for (let i = 0; i < 14; i++) {
            g.beginPath();
            g.moveTo(w * 0.6, h * 0.4);
            g.lineTo(w * 0.6 + (Math.random() - 0.5) * w * 1.6, h * 0.4 + (Math.random() - 0.5) * h * 1.6);
            g.stroke();
        }
    });
}

function buildWindow(parent) {
    box(0.05, 1.5, 0.08, wood, -0.475, 0.75, 0, parent);
    box(0.05, 1.5, 0.08, wood, 0.475, 0.75, 0, parent);
    box(0.95, 0.05, 0.08, wood, 0, 0.025, 0, parent);
    box(0.95, 0.05, 0.08, wood, 0, 1.475, 0, parent);
    box(0.03, 1.4, 0.04, wood, 0, 0.75, 0, parent);
    box(0.9, 0.03, 0.04, wood, 0, 0.8, 0, parent);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.4), new THREE.MeshBasicMaterial({ map: crackedGlassTexture(), transparent: true }));
    glass.position.set(0, 0.75, 0.01);
    parent.add(glass);
}

// A flat rug lying on the floor.
function makeRug(x, y, z, w, d, color) {
    const texture = tex(128, 128, (g, s) => {
        g.fillStyle = color;
        g.fillRect(0, 0, s, s);
        g.strokeStyle = "#c9a85a";
        g.lineWidth = 4;
        g.strokeRect(10, 10, s - 20, s - 20);
        g.strokeRect(20, 20, s - 40, s - 40);
        noise(g, s, s, 60, 0.4);
    });
    return plane(w, d, new THREE.MeshStandardMaterial({ map: texture, roughness: 1 }), x, y, z, -Math.PI / 2, 0);
}

// An old key: a ring, a shaft and a tooth.
function buildKey(parent, color) {
    const m = mat(null, color, 0.4);
    m.metalness = 0.5;
    parent.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.012, 0.014), m));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.006, 6, 14), m);
    ring.rotation.x = Math.PI / 2;
    ring.position.x = -0.08;
    parent.add(ring);
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.012, 0.02), m);
    tooth.position.set(0.06, 0, 0.012);
    parent.add(tooth);
}

// ---- the family photograph (drawn with canvas; the mother's face is scratched out)
function makeFamilyPhoto() {
    return tex(200, 260, (g, w, h) => {
        const bg = g.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "#b8a07c");
        bg.addColorStop(1, "#6a5238");
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
        // window in the studio backdrop
        g.strokeStyle = "#3a2a1c";
        g.lineWidth = 5;
        g.strokeRect(140, 20, 50, 150);
        g.beginPath();
        g.moveTo(165, 20);
        g.lineTo(165, 170);
        g.moveTo(140, 95);
        g.lineTo(190, 95);
        g.stroke();
        // mother: tall, dark dress
        g.fillStyle = "#2a1812";
        g.beginPath();
        g.moveTo(70, 90);
        g.lineTo(110, 90);
        g.lineTo(125, 250);
        g.lineTo(55, 250);
        g.closePath();
        g.fill();
        g.fillStyle = "#cdb89a";
        g.beginPath();
        g.ellipse(90, 65, 20, 26, 0, 0, 7);
        g.fill();
        g.fillStyle = "#1a0e08";
        g.beginPath();
        g.ellipse(90, 52, 22, 20, 0, Math.PI, 0);
        g.fill();
        // child: small, light dress
        g.fillStyle = "#e8e0d0";
        g.beginPath();
        g.moveTo(150, 150);
        g.lineTo(178, 150);
        g.lineTo(184, 235);
        g.lineTo(144, 235);
        g.closePath();
        g.fill();
        g.fillStyle = "#cdb89a";
        g.beginPath();
        g.arc(164, 135, 14, 0, 7);
        g.fill();
        g.fillStyle = "#2a1810";
        g.beginPath();
        g.arc(164, 128, 15, Math.PI, 0);
        g.fill();
        // scratches over the mother's face
        g.fillStyle = "#1c100b";
        g.beginPath();
        g.ellipse(90, 66, 24, 30, 0, 0, 7);
        g.fill();
        for (let i = 0; i < 40; i++) {
            g.strokeStyle = Math.random() < 0.7 ? "#0b0605" : "#d2c3a0";
            g.lineWidth = 1 + Math.random() * 3;
            const x = 90 + (Math.random() - 0.5) * 50, y = 66 + (Math.random() - 0.5) * 64;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x + (Math.random() - 0.5) * 40, y + (Math.random() - 0.5) * 50);
            g.stroke();
        }
        noise(g, w, h, 120, 0.3);
    });
}
const familyPhotoTex = makeFamilyPhoto();

// ---- larger furniture shared by several rooms
// A single bed with the headboard on the -z side.
function buildBed(parent) {
    box(1.4, 0.35, 2.2, wood, 0, 0.25, 0, parent);
    box(1.3, 0.2, 2.0, mat(null, 0x9a8a8f), 0, 0.5, 0, parent);
    box(1.3, 0.08, 0.9, mat(null, 0xc9bdb8), 0, 0.65, -0.5, parent);
    box(1.4, 1, 0.08, wood, 0, 0.7, -1.1, parent);
}

// A tall wardrobe whose doors face +z.
function buildWardrobe(parent) {
    box(1.4, 2.1, 0.9, wood, 0, 1.05, 0, parent);
    box(0.02, 1.9, 0.02, mat(null, 0x000000), 0, 1.05, 0.46, parent);
    for (const side of [-1, 1]) {
        box(0.04, 0.12, 0.04, brass, side * 0.1, 1.05, 0.48, parent);
    }
}

// A desk with its front facing -x (against an east wall).
function buildDesk(parent) {
    box(0.9, 0.06, 1.6, wood, 0, 0.75, 0, parent);
    box(0.06, 0.75, 1.5, wood, -0.38, 0.375, 0, parent);
    box(0.06, 0.75, 1.5, wood, 0.38, 0.375, 0, parent);
}
