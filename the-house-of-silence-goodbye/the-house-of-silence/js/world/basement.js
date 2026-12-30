// ===== The basement =====
buildFloor = 2;

let powerOn = false, sealedOpen = 0, genCranks = 0, tapePlayed = false;
const stoneT = tex(256, 256, (g, w, h) => {
    g.fillStyle = "#4a4a4c";
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
        for (let x = (y / 32 % 2) * 32; x < w; x += 64) {
            g.fillStyle = "rgba(0,0,0," + (0.15 + Math.random() * 0.2) + ")";
            g.fillRect(x + 2, y + 2, 60, 28);
        }
    }
    noise(g, w, h, 220, 0.4);
});

function bw(w, h, x, y, z, ry) {
    const t = stoneT.clone();
    t.needsUpdate = true;
    t.repeat.set(w / 2, h / 2);
    return wallSlab(w, h, new THREE.MeshStandardMaterial({ map: t, color: 0x9a9a9a, roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.3 }), x, y, z, 0, ry || 0);
}
const bfT = floorT.clone();
bfT.needsUpdate = true;

function bfl(w, d, x, z, h) {
    const t = bfT.clone();
    t.needsUpdate = true;
    t.repeat.set(w / 2, d / 2);
    plane(w, d, new THREE.MeshStandardMaterial({ map: t, color: 0x808080, roughness: 0.95, envMapIntensity: 0.3 }), x, -6, z, -Math.PI / 2, 0);
    plane(w, d, mat(null, 0x1a1816), x, -6 + h, z, Math.PI / 2, 0);
}
const stoneM = mat(null, 0x55524e, 0.95);

// --- stairs down from the pantry
// steps and landing take the same shade as the basement floor they lead to
const cellarStepM = new THREE.MeshStandardMaterial({ map: bfT, color: 0x808080, roughness: 0.95, envMapIntensity: 0.3 });
for (let i = 0; i < 11; i++) {
    const top = -3 - (i + 1) * 0.25, h = top + 6;
    box(0.27, h, 1.16, cellarStepM, 13.4 + 0.135 + i * 0.27, -6 + h / 2, -2.5);
}
box(0.4, 0.25, 1.16, ffM, 13.3, -3.125, -2.5);
plane(0.5, 1.2, cellarStepM, 16.35, -6, -2.5, -Math.PI / 2, 0); // ends where the storage room floor starts
bw(3.44, 5.8, 14.92, -3.1, -3.1, 0);
bw(3.44, 5.8, 14.92, -3.1, -1.9, Math.PI);
plane(3.44, 1.2, ceM, 14.92, -0.2, -2.5, Math.PI / 2, 0);
bw(1.2, 3.2, 16.64, -1.8, -2.5, -Math.PI / 2);

// --- storage room (x 16.6..20.6, z -4.5..-.5)
bfl(4, 4, 18.6, -2.5, 2.6);
bw(1.4, 2.6, 16.6, -4.7, -3.8, Math.PI / 2);
bw(1.4, 2.6, 16.6, -4.7, -1.2, Math.PI / 2);
bw(4, 2.6, 18.6, -4.7, -4.5, 0);
bw(4, 2.6, 18.6, -4.7, -0.5, Math.PI);
bw(1.4, 2.6, 20.6, -4.7, -3.8, -Math.PI / 2);
bw(1.4, 2.6, 20.6, -4.7, -1.2, -Math.PI / 2);
box(2.6, 0.05, 0.4, wood, 18.5, -5.0, -4.25);
box(2.6, 0.05, 0.4, wood, 18.5, -4.3, -4.25);
for (let i = 0; i < 6; i++) {
    box(0.3, 0.3, 0.3, mat(null, new THREE.Color().setHSL(0.08, 0.3, 0.15 + Math.random() * 0.1)), 17.4 + i * 0.4, -4.82, -4.25);
}
const crate = holder("crate", "Boxes of a child’s clothes. Labeled in a woman’s handwriting: LILY.", [17.4, -6, -0.9]);
box(0.6, 0.55, 0.6, wood, 0, 0.275, 0, crate);
obs(17.1, 17.7, -1.2, -0.6);
const crate2 = holder("crate", "Old toys, a wooden horse with its head snapped off.", [19.9, -6, -4.1]);
box(0.7, 0.5, 0.5, wood, 0, 0.25, 0, crate2);
obs(19.55, 20.25, -4.35, -3.85);
const ghandle = holder("ghandle", "", [17.4, -5.45, -0.9], [0.5, 0.25, 0.3]);
const gmM = mat(null, 0x6a6a6e, 0.4);
gmM.metalness = 0.5;
ghandle.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 8), gmM));
const gk = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.18), gmM);
gk.position.set(0, 0.2, 0.07);
ghandle.add(gk);
ghandle.rotation.z = 1.2;

// --- boiler room (x 20.6..24.6, z -4.5..-.5)
bfl(4, 4, 22.6, -2.5, 2.6);
bw(1.4, 2.6, 21.3, -4.7, -4.5, 0);
bw(1.4, 2.6, 23.9, -4.7, -4.5, 0);
bw(4, 2.6, 22.6, -4.7, -0.5, Math.PI);
// the east wall, with a doorway (z -3.7..-2.6) into the deep cellar (see deep-cellar.js)
bw(0.8, 2.6, 24.6, -4.7, -4.1, -Math.PI / 2);
bw(2.1, 2.6, 24.6, -4.7, -1.55, -Math.PI / 2);
bw(1.1, 0.5, 24.6, -3.65, -3.15, -Math.PI / 2); // lintel
const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.0, 20), mat(null, 0x3a3532, 0.5));
boiler.position.set(23.7, -5, -1.5);
scene.add(boiler);
obs(23.0, 24.4, -2.2, -0.8);
for (let i = 0; i < 3; i++) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 8), mat(null, 0x5a4a3a, 0.5));
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(24.4, -3.8 + i * 0.15, -2.5); // above the doorway
    scene.add(pipe);
}
const gen = holder("gen", "", [21.3, -6, -1.0]);
box(0.9, 0.8, 0.6, mat(null, 0x2e3a2e, 0.6), 0, 0.4, 0, gen);
box(0.3, 0.3, 0.05, mat(null, 0x888888, 0.4), 0, 0.5, -0.33, gen);
obs(20.85, 21.75, -1.3, -0.7);

// --- dark corridor (x 22..23.2, z -4.5..-12)
bfl(1.2, 7.5, 22.6, -8.25, 2.6);
bw(2.8, 2.6, 22.0, -4.7, -5.9, Math.PI / 2);
bw(3.3, 2.6, 22.0, -4.7, -10.35, Math.PI / 2);
bw(7.5, 2.6, 23.2, -4.7, -8.25, -Math.PI / 2);

// --- old cellar (x 18..22, z -10..-6)
bfl(4, 4, 20, -8, 2.6);
bw(4, 2.6, 18, -4.7, -8, Math.PI / 2);
// the north wall, with the doorway to the armory hallway (see armory.js)
bw(1.95, 2.6, 18.975, -4.7, -10, 0);
bw(1.05, 2.6, 21.475, -4.7, -10, 0);
bw(4, 2.6, 20, -4.7, -6, Math.PI);
const chalkT = tex(256, 256, (g, w, h) => {
    g.strokeStyle = "#d8d0c0";
    g.lineWidth = 5;
    g.beginPath();
    g.arc(128, 128, 118, 0, 7);
    g.stroke();
    g.beginPath();
    g.arc(128, 128, 96, 0, 7);
    g.stroke();
    g.beginPath();
    for (let i = 0; i < 5; i++) {
        const a = i * 4 * Math.PI / 5 - Math.PI / 2;
        g[i ? "lineTo" : "moveTo"](128 + 96 * Math.cos(a), 128 + 96 * Math.sin(a));
    }
    g.closePath();
    g.stroke();
    noise(g, w, h, 60, 0.4);
});
const chalkM = new THREE.MeshStandardMaterial({ map: chalkT, transparent: true, roughness: 1 });
plane(2.6, 2.6, chalkM, 20, -5.99, -8, -Math.PI / 2, 0);
for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3, cd = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8), mat(null, 0xcfc4a8));
    cd.position.set(20 + Math.cos(a) * 1.3, -5.94, -8 + Math.sin(a) * 1.3);
    scene.add(cd);
    const fl2 = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffb050 }));
    fl2.position.set(cd.position.x, -5.86, cd.position.z);
    scene.add(fl2);
}

function note(x, y, z, ry, text, id = "note") {
    const t = tex(128, 160, (g, w, h) => {
        g.fillStyle = "#d8cfb4";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#3a3024";
        for (let i = 0; i < 9; i++) {
            g.fillRect(14, 20 + i * 14, w - 28 - Math.random() * 40, 3);
        }
        noise(g, w, h, 40, 0.3);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.38), new THREE.MeshStandardMaterial({ map: t, roughness: 1 }));
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.userData = { id, text };
    scene.add(m);
    items.push(m);
}
note(18.05, -4.6, -7.2, Math.PI / 2, "A newspaper clipping: “GIRL, 6, MISSING. MOTHER FOUND UNRESPONSIVE IN THE CELLAR.”");
note(18.05, -4.7, -8.0, Math.PI / 2, "Pages of the same sentence, over and over: “I WILL GIVE YOU ANYTHING.”");
note(18.05, -4.6, -8.8, Math.PI / 2, "A child’s drawing of a tall black shape holding two small hands.");
const otable = holder("otable", "A small table. Candle wax everywhere.", [19.3, -6, -9.3]);
box(1.0, 0.05, 0.6, wood, 0, 0.75, 0, otable);
for (const a of [-0.45, 0.45]) {
    for (const b of [-0.25, 0.25]) {
        box(0.05, 0.75, 0.05, wood, a, 0.375, b, otable);
    }
}
obs(18.8, 19.8, -9.6, -9.0);
const recorder = holder("recorder", "", [19.1, -5.2, -9.3], [0.5, 0.25, 0.35]);
box(0.32, 0.1, 0.22, mat(null, 0x222222, 0.5), 0, 0.05, 0, recorder);
for (const a of [-0.08, 0.08]) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 12), mat(null, 0x999999, 0.4));
    r.position.set(a, 0.105, 0);
    recorder.add(r);
}
const tape = holder("tape", "", [19.6, -5.2, -9.4], [0.25, 0.15, 0.25]);
box(0.1, 0.015, 0.065, mat(null, 0x111111, 0.5), 0, 0.008, 0, tape);

// the dark corridor now ends in a plain wall
bw(1.2, 2.6, 22.6, -4.7, -12, 0);

// --- sealed door + ritual chamber (x 24.05..34.05, z -16.5..-8.5), at the end of the deep cellar tunnel
const slab = new THREE.Group();
slab.position.set(29.05, -6, -8.5);
slab.userData = { id: "sealed" };
scene.add(slab);
items.push(slab);
box(1.2, 2.6, 0.2, mat(null, 0x2a2220, 0.9), 0, 1.3, 0, slab);
const sealT = tex(256, 256, (g, w, h) => {
    g.strokeStyle = "#8a1c1c";
    g.lineWidth = 6;
    g.beginPath();
    g.arc(128, 128, 100, 0, 7);
    g.stroke();
    g.beginPath();
    g.moveTo(128, 30);
    g.lineTo(60, 200);
    g.lineTo(196, 200);
    g.closePath();
    g.stroke();
    noise(g, w, h, 60, 0.4);
});
const sealP = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshStandardMaterial({ map: sealT, transparent: true, roughness: 1 }));
sealP.position.set(0, 1.3, 0.105);
slab.add(sealP);

// --- the other way through: four stone pieces hidden in the basement fit into the door
const doorPieces = { found: 0, placed: 0 };
const pieceM = new THREE.MeshStandardMaterial({ color: 0xc9a24a, emissive: 0x8a5a18, emissiveIntensity: 0.8, roughness: 0.6 });
const pieceGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.05, 3);
[
    [19.9, -1.0], // storage room
    [24.0, -3.8], // boiler room
    [19.35, -6.6], // old cellar, on the floor beside the dusty boxes
    [22.95, -10.2], // dark corridor
].forEach(([x, z]) => {
    const p = holder("sealpiece", "", [x, -6, z], [0.4, 0.3, 0.4]);
    const m = new THREE.Mesh(pieceGeo, pieceM);
    m.position.y = 0.04;
    p.add(m);
});
// the four hollows in the door, and the pieces that appear in them
const doorSlots = [[-0.3, 1.6], [0.3, 1.6], [-0.3, 1.0], [0.3, 1.0]].map(([x, y]) => {
    const hollow = new THREE.Mesh(new THREE.CircleGeometry(0.14, 3), new THREE.MeshBasicMaterial({ color: 0x050303 }));
    hollow.position.set(x, y, 0.11);
    slab.add(hollow);
    const piece = new THREE.Mesh(pieceGeo, pieceM);
    piece.rotation.x = Math.PI / 2;
    piece.position.set(x, y, 0.135);
    piece.visible = false;
    slab.add(piece);
    return piece;
});
bfl(10, 8, 29.05, -12.5, 3.6);
bw(4.4, 3.6, 26.25, -4.2, -8.5, Math.PI);
bw(4.4, 3.6, 31.85, -4.2, -8.5, Math.PI);
bw(1.2, 1, 29.05, -2.9, -8.5, Math.PI);
bw(8, 3.6, 24.05, -4.2, -12.5, Math.PI / 2);
bw(8, 3.6, 34.05, -4.2, -12.5, -Math.PI / 2);
bw(10, 3.6, 29.05, -4.2, -16.5, 0);
plane(6, 6, chalkM, 29.05, -5.99, -11.5, -Math.PI / 2, 0);
const altar = holder("altar", "", [29.05, -6, -11.5]);
for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, cd = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.25, 8), mat(null, 0xcfc4a8));
    cd.position.set(29.05 + Math.cos(a) * 2.6, -5.87, -11.5 + Math.sin(a) * 2.6);
    scene.add(cd);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff9040 }));
    f.position.set(cd.position.x, -5.72, cd.position.z);
    scene.add(f);
    altarFlames.push(f);
}

// --- lights for the basement
const bLights = [];

function bl(x, y, z, base, dim, tag, col) {
    const l = new THREE.PointLight(col || 0xffb070, 0, 9, 2);
    l.position.set(x, y, z);
    scene.add(l);
    bLights.push({ l, base, dim, tag });
    return l;
}
bl(18.6, -4.0, -2.5, 0.5, 0.12);
bl(22.6, -4.0, -2.5, 0.5, 0);
bl(22.6, -4.1, -6, 0.4, 0, "c");
bl(22.6, -4.1, -10, 0.4, 0, "c");
bl(20, -4.0, -8, 0.45, 0.1);
bl(29.05, -3.3, -11.5, 0.6, 0.15, "", 0xff7040);

// --- the demon: tall and hunched, with a skull face, curved horns, very long arms and glowing eyes and mouth
const demon = new THREE.Group();
const dm = []; // every demon material, so the whole demon can fade in and out together
const dmat = (color, emissive) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.8, transparent: true, opacity: 0, emissive: emissive || 0, side: THREE.DoubleSide });
    dm.push(m);
    return m;
};
const dadd = (parent, geometry, material, x, y, z) => {
    const o = new THREE.Mesh(geometry, material);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
};
const dskin = dmat(0x100606, 0x240404), dbone = dmat(0xcfc6b4, 0x201a14), dfire = dmat(0xff2010, 0xff2010);
const demonBody = new THREE.Group();
demon.add(demonBody);
// torn robe with ragged strips hanging from the hem
dadd(demonBody, new THREE.ConeGeometry(0.95, 1.7, 7), dskin, 0, 0.85, 0);
dadd(demonBody, new THREE.ConeGeometry(0.7, 1.5, 6), dskin, 0, 1.75, 0.05);
for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const strip = dadd(demonBody, new THREE.ConeGeometry(0.08, 1.0 + (i % 3) * 0.3, 4), dskin, Math.cos(a) * 0.8, 0.4, Math.sin(a) * 0.8);
    strip.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
}
dadd(demonBody, new THREE.BoxGeometry(1.5, 0.4, 0.55), dskin, 0, 2.5, 0.1); // hunched shoulders
// head, leaning forward
const demonHead = new THREE.Group();
demonHead.position.set(0, 2.95, 0.35);
demonBody.add(demonHead);
dadd(demonHead, new THREE.SphereGeometry(0.3, 12, 12), dbone, 0, 0.25, 0.05).scale.set(0.8, 1.6, 0.9);
for (const side of [-1, 1]) {
    const eye = dadd(demonHead, new THREE.SphereGeometry(0.07, 8, 8), dfire, side * 0.12, 0.38, 0.28);
    eye.scale.set(1.4, 0.6, 0.6);
    eye.rotation.z = -side * 0.4;
}
dadd(demonHead, new THREE.BoxGeometry(0.3, 0.07, 0.1), dfire, 0, 0.02, 0.3); // glowing mouth
for (let i = 0; i < 6; i++) {
    dadd(demonHead, new THREE.ConeGeometry(0.02, 0.1, 4), dbone, -0.12 + i * 0.048, -0.04, 0.33).rotation.x = Math.PI; // teeth
}
// two long horns, each made of curving segments
for (const side of [-1, 1]) {
    let x = side * 0.16, y = 0.55;
    for (let i = 0; i < 4; i++) {
        const angle = side * (0.3 + i * 0.4), len = 0.32;
        const dx = Math.sin(angle), dy = Math.cos(angle);
        dadd(demonHead, new THREE.ConeGeometry(0.065 - i * 0.012, len, 6), dbone, x + (dx * len) / 2, y + (dy * len) / 2, 0).rotation.z = -angle;
        x += dx * len;
        y += dy * len;
    }
}
// very long arms: shoulder, elbow, claws
const demonArms = [];
for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * 0.8, 2.5, 0.1);
    demonBody.add(arm);
    dadd(arm, new THREE.CylinderGeometry(0.07, 0.09, 1.0, 8), dskin, 0, -0.5, 0);
    const forearm = new THREE.Group();
    forearm.position.y = -1.0;
    arm.add(forearm);
    dadd(forearm, new THREE.CylinderGeometry(0.05, 0.07, 1.3, 8), dskin, 0, -0.65, 0);
    for (let c = 0; c < 4; c++) {
        const claw = dadd(forearm, new THREE.ConeGeometry(0.025, 0.4, 5), dfire, (c - 1.5) * 0.06, -1.5, 0);
        claw.rotation.set(Math.PI, 0, (c - 1.5) * 0.18);
    }
    arm.rotation.z = side * 0.25;
    forearm.rotation.x = -0.45;
    demonArms.push({ arm, side });
}
// smoke tendrils curling round the hem
const tendrils = new THREE.Group();
demon.add(tendrils);
for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    dadd(tendrils, new THREE.ConeGeometry(0.06, 1.4, 4), dskin, Math.cos(a) * 1.1, 0.7, Math.sin(a) * 1.1).rotation.z = Math.cos(a) * 0.3;
}
demon.scale.setScalar(1.25);
demon.position.set(29.05, -6, -13.2);
scene.add(demon);
const demonLight = new THREE.PointLight(0xff2010, 0, 7, 2);
demonLight.position.set(0, 2.6, 0.7);
demon.add(demonLight);

// The demon sways, its arms swing and its smoke turns.
function demonAnimate(t) {
    demonBody.rotation.z = Math.sin(t * 1.1) * 0.04;
    demonHead.rotation.x = 0.25 + Math.sin(t * 0.9) * 0.06;
    demonArms.forEach(({ arm, side }) => (arm.rotation.z = side * (0.25 + Math.sin(t * 1.3 + side) * 0.08)));
    tendrils.rotation.y = t * 0.5;
}

// --- corridor encounter (red eyes at the end of the corridor)
const corr = { s: 0, t: 0 };
const eyes = new THREE.Group();
eyes.visible = false;
for (const sd of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff2010 }));
    e.position.set(sd * 0.1, 0, 0);
    eyes.add(e);
}
eyes.position.set(22.6, -4.1, -11.3);
scene.add(eyes);
const eyesLight = new THREE.PointLight(0xff2010, 0, 6, 2);
eyesLight.position.copy(eyes.position);
scene.add(eyesLight);
function playTape() {
    tapePlayed = true;
    // [seconds after pressing play, subtitle]
    const lines = [
        [0, "Tape: “This is Elena. If you are hearing this, I have already lost.”"],
        [5, "“After my husband died, the silence in this house was unbearable. I called out for anything that would answer.”"],
        [12, "“Something answered. It promised me my family back. It asked for one thing: a child’s name.”"],
        [19, "“I said Lily. God forgive me, I said Lily. I never knew it would take her first.”"],
        [26, "“Now it wears me like a dress. If you find her… bring the three things that remember us. The drawing. The locket. The photograph.”"],
        [35, "“…it is listening.”"],
    ];
    lines.forEach(([delay, text]) => setTimeout(() => say(text, delay === 35 ? 3000 : 6500), delay * 1000));
    setTimeout(() => {
        thud();
        flick();
    }, 36500);
}
