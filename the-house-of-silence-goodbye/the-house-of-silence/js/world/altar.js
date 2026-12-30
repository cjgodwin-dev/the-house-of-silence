// ===== The ritual altar: four pedestals, a ring that holds the thing, and what it was keeping =====
// Loads after basement.js. The chalk circle and candles in basement.js are kept as they were.
buildFloor = 2;

const ALTAR = { x: 29.05, z: -11.5 };
const RING_RADIUS = 2.0; // marked on the floor only; you can walk across it
const PEDESTAL_OFFSET = 2.12; // pedestals stand on the diagonals, leaving the doorway clear
const OFFERINGS = ["Teddy bear", "Family photograph", "Music box", "Handwritten letter"];
const OFFERING_PLACES = {
    "Teddy bear": { x: 0.2, z: 2.0, floor: 0 },
    "Family photograph": { x: -2.9, z: 0.4, floor: 0 },
    "Music box": { x: -3.0, z: -4.6, floor: 0 },
    "Handwritten letter": { x: 7.2, z: -6.5, floor: 0 },
};
const OFFERING_TEXT = {
    "Teddy bear": "The teddy bear is set on the stone. Its head turns slowly towards the altar.",
    "Family photograph": "The photograph is set down. The scratched face is turned towards the stone.",
    "Music box": "The music box is placed on the stone. It plays a single note, then stops.",
    "Handwritten letter": "The letter is laid flat. The ink has run, and the handwriting is a child’s.",
};
const PEDESTAL_POS = [[1, -1], [1, 1], [-1, 1], [-1, -1]].map(
    ([sx, sz]) => [ALTAR.x + sx * PEDESTAL_OFFSET, ALTAR.z + sz * PEDESTAL_OFFSET]
);

const ritual = { placed: [], used: [false, false, false, false], bound: false, done: false };
const ritualSigils = [];
const ritualSmoke = [];
const ritualChains = [];

// ---- the four pedestals, each with a sigil that lights when an offering is placed
function sigilTexture(i) {
    return tex(128, 128, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.strokeStyle = "#ffffff";
        g.lineWidth = 5;
        g.beginPath();
        g.arc(64, 64, 52, 0, 7);
        g.stroke();
        for (let k = 0; k < i + 3; k++) {
            const a = (k * 2 * Math.PI) / (i + 3);
            g.beginPath();
            g.moveTo(64, 64);
            g.lineTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52);
            g.stroke();
        }
    });
}

PEDESTAL_POS.forEach(([x, z], i) => {
    const p = holder("pedestal", "", [x, -6, z], [0.5, 1.0, 0.5]);
    p.userData.slot = i;
    cylinder(p, 0.22, 0.26, 0.9, mat(null, 0x3a3836, 0.95), 0, 0.45, 0);
    const sigil = new THREE.Mesh(
        new THREE.PlaneGeometry(0.36, 0.36),
        new THREE.MeshBasicMaterial({ map: sigilTexture(i), transparent: true, color: 0x8a1c1c, opacity: 0.6, depthWrite: false })
    );
    sigil.rotation.x = -Math.PI / 2;
    sigil.position.y = 0.905;
    p.add(sigil);
    ritualSigils.push(sigil.material);
    obs(x - 0.25, x + 0.25, z - 0.25, z + 0.25);
});

function sigilOn(i) {
    ritualSigils[i].color.setHex(0xffc060);
    ritualSigils[i].opacity = 1;
}

// ---- the ring, and the writing around it
const ritualRing = new THREE.Mesh(
    new THREE.TorusGeometry(RING_RADIUS, 0.025, 6, 72),
    new THREE.MeshBasicMaterial({ color: 0xb02020, transparent: true, opacity: 0.5 })
);
ritualRing.rotation.x = Math.PI / 2;
ritualRing.position.set(ALTAR.x, -5.96, ALTAR.z);
scene.add(ritualRing);

function writingTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const g = c.getContext("2d");
    g.fillStyle = "#d8c8a8";
    g.font = "bold 22px serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    const text = "I KEEP WHAT I COUNT · HOLD THE RING · DO NOT CROSS · ";
    for (let i = 0; i < text.length; i++) {
        const a = (i / text.length) * Math.PI * 2;
        g.save();
        g.translate(256 + Math.cos(a) * 180, 256 + Math.sin(a) * 180);
        g.rotate(a + Math.PI / 2);
        g.fillText(text[i], 0, 0);
        g.restore();
    }
    return new THREE.CanvasTexture(c);
}
const ritualWriting = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 5.6),
    new THREE.MeshBasicMaterial({ map: writingTexture(), transparent: true, opacity: 0.35, depthWrite: false })
);
ritualWriting.rotation.x = -Math.PI / 2;
ritualWriting.position.set(ALTAR.x, -5.97, ALTAR.z);
scene.add(ritualWriting);

// a dark patch on the floor that drifts around the ring
const ritualShadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.3, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false })
);
ritualShadow.rotation.x = -Math.PI / 2;
ritualShadow.position.set(ALTAR.x, -5.98, ALTAR.z);
scene.add(ritualShadow);

const ritualLight = new THREE.PointLight(0xff3020, 0.25, 6, 2);
ritualLight.position.set(ALTAR.x, -5.2, ALTAR.z);
scene.add(ritualLight);

// ---- chains hanging from the ceiling, outside the ring
for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const chain = new THREE.Group();
    chain.position.set(ALTAR.x + Math.cos(a) * 3.4, -3.4, ALTAR.z + Math.sin(a) * 3.4);
    scene.add(chain);
    for (let k = 0; k < 7; k++) {
        const link = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 5, 10), mat(null, 0x3a3530, 0.6));
        link.position.y = -0.18 * k - 0.1;
        link.rotation.x = k % 2 ? 0 : Math.PI / 2;
        chain.add(link);
    }
    ritualChains.push(chain);
}

// ---- dark smoke rising from the stone
for (let i = 0; i < 16; i++) {
    const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.25, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x2a0808, transparent: true, opacity: 0.12, depthWrite: false })
    );
    puff.userData = { phase: i / 16, angle: i * 2.4 };
    scene.add(puff);
    ritualSmoke.push(puff);
}

// ---- candles: the flames flicker, and go out as offerings are placed
function extinguishCandles(n) {
    let out = 0;
    for (const f of altarFlames) {
        if (f.visible && out < n) {
            f.visible = false;
            out++;
        }
    }
}

// ---- placing an offering
function placeOffering(slot) {
    if (slot === undefined) return;
    if (ritual.done) {
        return say("The altar is quiet now.", 3000);
    }
    if (ritual.used[slot]) {
        return say("This pedestal is already holding an offering.", 3000);
    }
    const name = OFFERINGS.find((n) => hasItem(n) && !ritual.placed.includes(n));
    if (!name) {
        const need = OFFERINGS.filter((n) => !ritual.placed.includes(n));
        return say("An empty pedestal. It wants: " + need.join(", ") + ".", 6000);
    }
    inv.splice(inv.indexOf(name), 1);
    renderBag();
    ritual.placed.push(name);
    ritual.used[slot] = true;
    ritual.bound = true;
    sigilOn(slot);
    extinguishCandles(2);
    demon.userData.fade = -1; // the thing under the stone is held, and fades back down
    pulse(55, 0.4);
    tick(260);
    whisper();
    say(OFFERING_TEXT[name], 5000);
    if (ritual.placed.length === OFFERINGS.length) {
        startRitualFinale();
    }
}

// ---- after the fourth offering: the altar shakes, the voices come, Lily steps between you and the stone
function startRitualFinale() {
    ritual.done = true;
    setTimeout(() => {
        quakeTarget = 0.6;
        rumble(5, 0.5);
        pulse(50, 0.5);
        say("The ring hums. The stone under the altar begins to tremble.", 4500);
    }, 1500);
    setTimeout(() => {
        whisper();
        whisper();
        say("Whispers rise from the stone. Dozens of voices, all counting.", 4500);
    }, 5500);
    setTimeout(() => {
        quakeTarget = 0;
        const dx = cam.position.x - ALTAR.x, dz = cam.position.z - ALTAR.z, d = Math.hypot(dx, dz) || 1;
        lily.position.set(ALTAR.x + (dx / d) * 2.1, -6, ALTAR.z + (dz / d) * 2.1);
        lily.lookAt(cam.position.x, -6, cam.position.z);
        lilyOpacity(0.9);
        say("Lily: “Don’t turn around. It was never trying to get out.”", 6000);
    }, 9500);
    setTimeout(() => say("Lily: “It was trying to reach you. Mommy made a bargain to keep it from taking me. I have been standing at the door ever since, so it could never get to you.”", 10000), 16000);
    setTimeout(() => say("Lily: “It opened because of you. My soul is through there, and I cannot leave without you.”", 5000), 27000);
    setTimeout(() => openPortal(), 4000);
}

function altarUpdate(dt, t) {
    altarFlames.forEach((f, i) => {
        if (f.visible) f.scale.setScalar(0.85 + Math.sin(t * 9 + i * 1.7) * 0.12 + Math.random() * 0.05);
    });
    ritualChains.forEach((c, i) => (c.rotation.z = Math.sin(t * 1.2 + i * 1.5) * 0.04));
    ritualRing.material.opacity = 0.4 + Math.sin(t * 2) * 0.12;
    ritualWriting.material.opacity = 0.3 + Math.sin(t * 0.8) * 0.08;
    ritualShadow.material.opacity = 0.18 + Math.sin(t * 0.5) * 0.1;
    ritualShadow.position.x = ALTAR.x + Math.cos(t * 0.35) * 1.4;
    ritualShadow.position.z = ALTAR.z + Math.sin(t * 0.35) * 1.4;
    ritualLight.intensity = 0.2 + Math.sin(t * 7) * 0.05 + (ritual.bound ? 0.1 : 0);
    ritualSmoke.forEach((p, i) => {
        const u = Math.min(1, dt * 0.08);
        p.userData.phase = (p.userData.phase + u) % 1;
        const k = p.userData.phase;
        const r = 0.4 + k * 0.9;
        p.position.set(ALTAR.x + Math.cos(p.userData.angle + t * 0.3) * r, -5.9 + k * 2.8, ALTAR.z + Math.sin(p.userData.angle + t * 0.3) * r);
        p.scale.setScalar(0.6 + k * 1.6);
        p.material.opacity = 0.2 * Math.sin(k * Math.PI);
    });
}
