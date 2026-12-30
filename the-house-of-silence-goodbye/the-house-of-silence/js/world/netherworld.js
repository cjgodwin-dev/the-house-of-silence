// ===== The Netherworld: the portal above the altar leads here =====
// The Netherworld is far away from the house (x 1000), so it is built beside it.
// Area 1: the portal grounds. A path and a bridge of ashes cross the lava to the castle courtyard,
// where the great gate is barred and IT's shadow first appears.
// Loaded after the interaction table (it adds handlers).
buildFloor = 0;

const NETHER = { x: 1000, z: 0, radius: 16 };
const CASTLE_Z = NETHER.z - 110;
let netherActive = false;
const netherState = { ghostsSeen: {}, portalOpen: false, savedBg: null, savedFog: null };

// ---- the sky, the ground and the lights (the sky and fog switch on when you enter)
const netherSky = new THREE.Color(0x2a0604);
const netherFog = new THREE.FogExp2(0x3a0a06, 0.006);
const netherGroundTex = tex(256, 256, (g, w, h) => {
    g.fillStyle = "#1a0806";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,90,20,0.8)";
    g.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
        g.beginPath();
        g.moveTo(Math.random() * w, Math.random() * h);
        g.lineTo(Math.random() * w, Math.random() * h);
        g.stroke();
    }
    noise(g, w, h, 120, 0.3);
}, 40, 40);
const netherGround = new THREE.Mesh(
    new THREE.PlaneGeometry(800, 800),
    new THREE.MeshStandardMaterial({ map: netherGroundTex, roughness: 1, emissive: 0x3a0a02, emissiveMap: netherGroundTex, emissiveIntensity: 0.3 })
);
netherGround.rotation.x = -Math.PI / 2;
netherGround.position.set(NETHER.x, -0.01, NETHER.z);
scene.add(netherGround);
const netherLight = new THREE.PointLight(0xff5020, 0.8, 120, 1.2);
netherLight.position.set(NETHER.x, 30, NETHER.z - 40);
scene.add(netherLight);

// ---- the lava river, crossed by the bridge of ashes
const lavaMat = new THREE.MeshStandardMaterial({ color: 0xff5a10, emissive: 0xff4010, emissiveIntensity: 1.2, roughness: 0.4 });
const lava = new THREE.Mesh(new THREE.PlaneGeometry(400, 10), lavaMat);
lava.rotation.x = -Math.PI / 2;
lava.position.set(NETHER.x, 0.02, NETHER.z - 28);
scene.add(lava);
const bridgeStone = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.2, 14), mat(null, 0x0b0808, 0.95));
bridgeStone.position.set(NETHER.x, 0.1, NETHER.z - 28);
scene.add(bridgeStone);
for (const dx of [-1.5, 1.5]) box(0.2, 0.8, 14, mat(null, 0x0b0808, 0.95), NETHER.x + dx, 0.5, NETHER.z - 28, scene);

// ---- black mountains around the valley
for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    // the northern peaks stand well behind the castle, clear of the road and the gate
    const r = 70 + (i % 3) * 14 + (Math.sin(a) < -0.3 ? 110 : 0);
    const peak = new THREE.Mesh(new THREE.ConeGeometry(18 + (i % 4) * 5, 40 + (i % 5) * 12, 7), mat(null, 0x0a0606, 1));
    peak.position.set(NETHER.x + Math.cos(a) * r, 15, NETHER.z + Math.sin(a) * r);
    scene.add(peak);
}

// ---- the castle of IT: black stone, towers and red windows
const castleStone = mat(null, 0x0b0808, 0.95);
// the castle is hollow: front wall with a gate opening, back wall, side walls, and a roof
box(17, 26, 1, castleStone, NETHER.x - 11.5, 13, -95.5, scene);
box(17, 26, 1, castleStone, NETHER.x + 11.5, 13, -95.5, scene);
box(6, 16, 1, castleStone, NETHER.x, 18, -95.5, scene); // lintel over the gate
box(40, 26, 1, castleStone, NETHER.x, 13, -124.5, scene);
box(1, 26, 30, castleStone, NETHER.x - 20, 13, CASTLE_Z, scene);
box(1, 26, 30, castleStone, NETHER.x + 20, 13, CASTLE_Z, scene);
box(42, 1, 31, castleStone, NETHER.x, 26.5, CASTLE_Z, scene); // roof
const castleFloor = new THREE.Mesh(new THREE.PlaneGeometry(38, 28), new THREE.MeshStandardMaterial({ color: 0x0c0a0a, roughness: 0.9 }));
castleFloor.rotation.x = -Math.PI / 2;
castleFloor.position.set(NETHER.x, 0.03, CASTLE_Z);
scene.add(castleFloor);
for (const [dx, dz] of [[-22, -12], [22, -12], [-22, 12], [22, 12]]) {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(5, 6, 60, 10), castleStone);
    tower.position.set(NETHER.x + dx, 30, CASTLE_Z + dz);
    scene.add(tower);
}
const windowMat = new THREE.MeshBasicMaterial({ color: 0xff2010 });
for (let i = 0; i < 12; i++) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), windowMat);
    w.position.set(NETHER.x - 16 + (i % 6) * 6.4, 10 + Math.floor(i / 6) * 8, CASTLE_Z + 15.1);
    scene.add(w);
}

// ---- the great gate: barred from the inside, with chains
const netGate = holder("netgate", "", [NETHER.x, 5, -95.5], [6, 10, 0.6]);
box(6, 10, 0.5, mat(null, 0x1a1414, 0.9), 0, 0, 0, netGate);
for (const dx of [-2, 2]) box(0.3, 9, 0.3, mat(null, 0x3a3434, 0.5), dx, 0, 0.3, netGate);
box(0.2, 8, 0.2, mat(null, 0x4a4444, 0.4), 0, 0, 0.35, netGate);
// the gate: a winch in the courtyard lifts it
let netherGateOpen = false;
let gateLift = 0;
handlers.netgate = function () {
    if (netherGateOpen) return say("The gate stands open. Beyond it, the hall of the castle.", 3000);
    say("The gate is barred from the inside. Chains rattle, and something very large breathes on the other side.", 5500);
    tick(70);
};
const winch = holder("winch", "", [NETHER.x + 9, 1, -90], [0.8, 1.6, 0.8]);
// A wooden frame on a stone foot, a drum wound with chain, and a big spoked wheel on each end.
// The holder sits at y = 1 and the ground is at y = 0, so the parts start at y = -1.
{
    const timber = mat(null, 0x9a6a3a, 0.8), iron = mat(null, 0x8a8a92, 0.4), stone = mat(null, 0x57504c, 0.9);
    const brass = new THREE.MeshStandardMaterial({ color: 0xffc860, emissive: 0x6a4008, roughness: 0.4 });
    const add = (geo, m, x, y, z, rx, ry, rz) => {
        const o = new THREE.Mesh(geo, m);
        o.position.set(x, y, z);
        o.rotation.set(rx || 0, ry || 0, rz || 0);
        winch.add(o);
        return o;
    };
    box(1.3, 0.2, 0.9, stone, 0, -0.9, 0, winch);
    for (const x of [-0.45, 0.45]) box(0.14, 1.0, 0.18, timber, x, -0.3, 0, winch);
    add(new THREE.CylinderGeometry(0.17, 0.17, 0.76, 14), timber, 0, 0.1, 0, 0, 0, Math.PI / 2); // drum
    for (let x = -0.28; x <= 0.29; x += 0.14) add(new THREE.TorusGeometry(0.19, 0.035, 8, 18), iron, x, 0.1, 0, 0, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 8), iron, 0, 0.1, 0, 0, 0, Math.PI / 2); // axle
    for (const x of [-0.62, 0.62]) {
        add(new THREE.TorusGeometry(0.48, 0.05, 8, 28), brass, x, 0.1, 0, 0, Math.PI / 2);
        for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.028, 0.028, 0.96, 8), brass, x, 0.1, 0, (i * Math.PI) / 4);
        add(new THREE.SphereGeometry(0.09, 12, 12), iron, x, 0.1, 0);
        add(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 8), timber, x * 1.18, 0.58, 0, 0, 0, Math.PI / 2); // handle
    }
}
handlers.winch = function () {
    if (netherGateOpen) return say("The winch is locked. The gate is already up.", 3000);
    netherGateOpen = true;
    creak();
    rumble(4, 0.4);
    quakeTarget = 0.2;
    setTimeout(() => (quakeTarget = 0), 4000);
    say("You turn the winch. The chains groan, and the great gate lifts slowly into the lintel.", 6000);
};
PROMPTS.winch = "Turn winch";
PROMPTS.netgate = "Inspect";

// IT's shadow on the castle front: it fades in once you reach the courtyard
const itShadow = new THREE.Mesh(new THREE.PlaneGeometry(14, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false }));
itShadow.position.set(NETHER.x, 12, CASTLE_Z + 15.3);
scene.add(itShadow);
const itState = { seen: false, t: -1 };

// ---- ash falling through the air
const ASH_COUNT = 300;
const ashPositions = new Float32Array(ASH_COUNT * 3);
for (let i = 0; i < ASH_COUNT; i++) {
    ashPositions[i * 3] = NETHER.x - 40 + Math.random() * 80;
    ashPositions[i * 3 + 1] = Math.random() * 25;
    ashPositions[i * 3 + 2] = NETHER.z - 40 + Math.random() * 80;
}
const ashGeometry = new THREE.BufferGeometry();
ashGeometry.setAttribute("position", new THREE.BufferAttribute(ashPositions, 3));
scene.add(new THREE.Points(ashGeometry, new THREE.PointsMaterial({ color: 0xff9a60, size: 0.12, transparent: true, opacity: 0.6, depthWrite: false })));

// ---- the lost souls: pale figures that wander, fade when approached, and speak once
const SOULS = [
    { x: 8, z: -10, line: "Turn back." },
    { x: -12, z: -6, line: "IT is watching you." },
    { x: 14, z: 4, line: "Nobody escapes the castle." },
    { x: -6, z: -22, line: "She is still alive." },
    { x: -4, z: -50, line: "Cross quickly. Do not stop on the bridge." },
    { x: 6, z: -72, line: "Do not look at the castle windows." },
];
const souls = SOULS.map((s, i) => {
    const g = new THREE.Group();
    const m = new THREE.MeshBasicMaterial({ color: 0xbfc8d8, transparent: true, opacity: 0.55, depthWrite: false });
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.5, 8), m);
    body.position.y = 0.8;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), m);
    head.position.y = 1.7;
    g.add(body, head);
    g.position.set(NETHER.x + s.x, 0, NETHER.z + s.z);
    scene.add(g);
    return { group: g, mat: m, line: s.line, id: "soul" + i, home: { x: NETHER.x + s.x, z: NETHER.z + s.z }, phase: i };
});

// ---- the portal above the altar: a dark red disc that turns to face you
const netherPortalDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.9, 32),
    new THREE.MeshBasicMaterial({ color: 0x3a0606, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
);
const netherPortalRing = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.05, 8, 40), new THREE.MeshBasicMaterial({ color: 0xff2a10, transparent: true, opacity: 0 }));
const netherPortal = holder("netherportal", "", [29.05, -4.2, -11.5], [2.4, 3.2, 2.4]);
netherPortal.children[0].position.y = 0; // the aiming box is centred on the portal
netherPortalDisc.scale.set(2.4, 1.9, 1); // a wide oval that fills the space from floor to ceiling
netherPortalRing.scale.set(2.4, 1.9, 1);
netherPortal.add(netherPortalDisc, netherPortalRing);
netherPortal.visible = false;
const netherPortalLight = new THREE.PointLight(0xff3020, 0, 6, 2);
netherPortalLight.position.set(29.05, -5.0, -11.5);
scene.add(netherPortalLight);

// ---- the way back, in the Netherworld by the portal grounds
const returnDisc = new THREE.Mesh(netherPortalDisc.geometry, new THREE.MeshBasicMaterial({ color: 0x3a0606, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false }));
const returnRing = new THREE.Mesh(netherPortalRing.geometry, new THREE.MeshBasicMaterial({ color: 0xff2a10, transparent: true }));
const returnPortal = holder("returnportal", "A dark gate in the air. Through it you can see the altar chamber of the house.", [NETHER.x, 1.8, NETHER.z + 8.5], [2.4, 3.2, 2.4]); // the way out, just behind where you arrive
returnPortal.children[0].position.y = 0; // the aiming box is centred on the portal
returnDisc.scale.copy(netherPortalDisc.scale); // the same wide oval as the one above the altar
returnRing.scale.copy(netherPortalRing.scale);
returnPortal.add(returnDisc, returnRing);
const returnLight = new THREE.PointLight(0xff3020, 0, 6, 2);
returnLight.position.set(NETHER.x, 1.0, NETHER.z + 8.5);
scene.add(returnLight);
returnPortal.visible = false;

// ---- the walkable route: the grounds, the path and bridge over the lava, and the castle courtyard
function netherCanWalk(x, z) {
    const dx = x - NETHER.x;
    const upper = upperCanWalk(x, z);
    if (upper !== null) return upper;
    if (Math.hypot(dx, z - NETHER.z) < NETHER.radius) return true;
    if (Math.abs(dx) < 1.4 && z < -14 && z > -88) return true;
    if (Math.abs(dx) < 14 && z <= -88 && z > -95.5) return true; // the courtyard
    if (netherGateOpen && Math.abs(dx) < 3 && z <= -95.5 && z > -96.5) return true; // the gate passage
    if (Math.abs(dx) < 17 && z <= -96.5 && z > -123) return !netherBlocked(x, z); // the hall (you can stay inside when the gate closes)
    return false;
}

// the pillars and the cells stand in the hall; you cannot walk through them
const HALL_PILLARS = [[994, -104], [1006, -104], [994, -116], [1006, -116]];
const HALL_CELLS = [{ x: 982.5, z: -102 }, { x: 982.5, z: -108 }, { x: 982.5, z: -114 }];
// The escape barrier: once you are through the hall during the chase, a stone wall drops behind you.
// It has a gap in the middle, and the east end can be walked around, so there is always a way through.
const BARRIER_Z = -97.5;
const barrierGroup = new THREE.Group();
barrierGroup.position.y = 6; // raised, out of the way, until it drops
scene.add(barrierGroup);
box(26, 3.2, 0.9, mat(null, 0x2a2024, 0.95), NETHER.x - 3, 1.6, BARRIER_Z, barrierGroup);
const barrier = { triggered: false, down: false };
function barrierUpdate(dt) {
    if (barrier.down && barrierGroup.position.y > 0) {
        barrierGroup.position.y = Math.max(0, barrierGroup.position.y - dt * 6);
    }
}
function barrierBlocks(x, z) {
    return barrier.down && Math.abs(z - BARRIER_Z) < 0.6 && x > NETHER.x - 16 && x < NETHER.x + 10 && Math.abs(x - NETHER.x) > 2;
}
function netherBlocked(x, z) {
    if (barrierBlocks(x, z)) return true;
    for (const [px, pz] of HALL_PILLARS) if (Math.hypot(x - px, z - pz) < 1.1) return true;
    for (const c of HALL_CELLS) if (Math.abs(x - c.x) < 2.2 && Math.abs(z - c.z) < 2.2) return true;
    return false;
}

// the objective follows where you are along the route
function netherObjectiveText() {
    const z = cam.position.z;
    if (soulRescued) return "Go back to the portal where you arrived. Lily is beside you.";
    if (itChaseActive && !netherGateOpen) return netherHeight() > 0.5 ? "Get down the stairs, then hide beside a pillar." : "Hide beside a pillar until IT goes back to its throne.";
    if (netherGateOpen && z < -96.5 && itChaseActive) return "Get out of the castle, and back to the portal where you arrived.";
    if (z > -26) return "Follow the path north. The bridge of ashes crosses the lava.";
    if (z > -88) return "Cross the bridge, and reach the castle gate.";
    if (!netherGateOpen) return "The gate is barred. Turn the winch beside the courtyard to lift it.";
    if (z > -96.5) return "Go through the gate into the castle.";
    return "Climb the stairs on the right side of the hall. Lily is upstairs.";
}

// ---- entering and leaving
function fadeTo(callback) {
    const el = $("dead");
    el.textContent = "";
    el.style.opacity = 1;
    setTimeout(() => {
        callback();
        setTimeout(() => (el.style.opacity = 0), 400);
    }, 1200);
}

// ---- the cinematic opening: a slit of light tears upward, then slowly widens into the portal
const OPENING = 9; // seconds
let portalT = 0;
const swirlTex = tex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.lineWidth = 5;
    for (let arm = 0; arm < 7; arm++) {
        g.strokeStyle = arm % 2 ? "rgba(255,110,30,.8)" : "rgba(220,20,10,.8)";
        g.beginPath();
        for (let r = 6; r < 124; r += 4) {
            const a = arm * Math.PI * 2 / 7 + r * 0.04;
            g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
        }
        g.stroke();
    }
});
const swirls = [0.88, 0.6].map((r, i) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ map: swirlTex, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.scale.set(2.4, 1.9, 1);
    m.position.z = 0.02 * (i + 1);
    netherPortal.add(m);
    return m;
});
const emberGeo = new THREE.BufferGeometry();
emberGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(90 * 3), 3));
const embers = new THREE.Points(emberGeo, new THREE.PointsMaterial({ color: 0xff7a20, size: 0.06, transparent: true, depthWrite: false }));
embers.raycast = () => {}; // never blocks the player's aim
netherPortal.add(embers);
// the way back has the same swirls and embers (its own materials, so the altar portal can fade without it)
swirls.forEach((m) => {
    const copy = m.clone();
    copy.material = m.material.clone();
    copy.material.opacity = 0.85;
    returnPortal.add(copy);
});
const returnEmbers = new THREE.Points(emberGeo, embers.material.clone());
returnEmbers.material.opacity = 1;
returnEmbers.raycast = () => {};
returnPortal.add(returnEmbers);
// black cinema bars at the top and bottom of the screen
const bars = ["top", "bottom"].map((side) => {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;left:0;right:0;height:0;background:#000;pointer-events:none;transition:height 1.2s;z-index:4;" + side + ":0";
    document.body.appendChild(d);
    return d;
});
const smooth = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

function portalOpening(dt, t, visible) {
    if (visible) portalT += dt;
    const tall = smooth(portalT / 3.5), wide = smooth((portalT - 3) / (OPENING - 3));
    netherPortal.scale.set(0.03 + 0.97 * wide, 0.02 + 0.98 * tall, 1);
    swirls.forEach((m, i) => {
        m.rotation.z = 0; // turn the picture, not the oval
        m.material.opacity = visible ? wide * 0.85 : 0;
    });
    swirlTex.center.set(0.5, 0.5);
    swirlTex.rotation = t * 0.9;
    const pos = emberGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
        const k = 1 - ((t * 0.25 + i / pos.count) % 1); // embers are drawn inwards
        const a = i * 2.4 + t * 1.2 + k * 3;
        pos.setXYZ(i, Math.cos(a) * 2.6 * k, Math.sin(a) * 1.75 * k, 0.1 + 0.25 * Math.sin(i));
    }
    pos.needsUpdate = true;
    embers.material.opacity = visible ? tall : 0;
    // the camera turns slowly to watch, between the bars
    const watching = visible && portalT < OPENING;
    bars.forEach((b) => (b.style.height = watching ? "9vh" : "0"));
    if (watching) {
        const dx = netherPortal.position.x - cam.position.x, dy = netherPortal.position.y - cam.position.y, dz = netherPortal.position.z - cam.position.z;
        const ease = Math.min(1, dt * 2);
        const turn = Math.atan2(-dx, -dz) - yaw;
        yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * ease;
        pitch += (Math.atan2(dy, Math.hypot(dx, dz)) - pitch) * ease;
        quakeTarget = Math.max(quakeTarget, 0.12 * tall * (1 - wide));
        if (portalT > OPENING - 0.3) quakeTarget = 0;
    }
    return { tall, wide };
}

function openPortal() {
    netherState.portalOpen = true;
    portalT = 0;
    netherPortal.scale.set(0.03, 0.02, 1);
    fin.s = 7;
    netherPortal.visible = true;
    altarFlames.forEach((f) => (f.visible = false));
    quakeTarget = 0.5;
    rumble(4, 0.5);
    whisper(2.5);
    pulse(45, 0.5);
    setTimeout(() => (quakeTarget = 0.1), 3500);
    setTimeout(() => (quakeTarget = 0), 6000);
    say("The candles go out. The room goes silent. The altar opens, and a dark red portal turns in the air above it, with screams far away on the other side.", 9000);
}

function enterNetherworld() {
    if (netherActive) return;
    fadeTo(() => {
        netherActive = true;
        netherState.savedBg = scene.background;
        netherState.savedFog = scene.fog;
        scene.background = netherSky;
        scene.fog = netherFog;
        cam.far = 3000;
        cam.updateProjectionMatrix();
        cam.position.set(NETHER.x, EYE, NETHER.z + 6);
        cam.rotation.set(0, 0, 0);
        yaw = 0;
        pitch = 0;
        returnPortal.visible = false; // it appears in the hall once the gate is open
        netherPortal.visible = false;
        netherLight.intensity = 0.8;
        ambL.intensity = 0.4;
        tension.level = Math.min(1, tension.level + 0.2);
        say("The portal takes you through. The air is hot and thick with ash. Far away, a castle stands black against a red sky.", 9000);
    });
}

function returnFromNetherworld() {
    fadeTo(() => {
        netherActive = false;
        scene.background = netherState.savedBg || scene.background;
        scene.fog = netherState.savedFog || scene.fog;
        cam.far = 50;
        cam.updateProjectionMatrix();
        cam.position.set(29.05, -6 + EYE, -9.4);
        yaw = 0;
        dead = true; // hold still for the reunion
        pitch = 0;
        returnPortal.visible = false;
        netherLight.intensity = 0;
        ambL.intensity = 1.1;
        say(soulRescued ? "You step back into the altar chamber, with Lily beside you." : "You step back through into the altar chamber, without her. The portal is still open, and a voice behind it says: “Come back for me.”", 7000);
        if (soulRescued) {
            // Lily stands beside you, and the house goes quiet
            lily.position.set(cam.position.x + 0.9, -6, cam.position.z + 0.5);
            lily.lookAt(cam.position.x, -6, cam.position.z);
            lilyMats.forEach((m) => (m.opacity = 0.85));
            setTimeout(() => say("Investigator: “We’re safe now.”", 3500), 2500);
            setTimeout(() => lilySay("Lily: “No... we’re not.”", 3500), 6000);
            setTimeout(() => say("Investigator: “What do you mean?”", 3000), 9500);
            setTimeout(() => {
                lilySay("Lily: “IT knows the way back.”", 4000);
                flick();
                creak();
                rumble(2, 0.3);
            }, 12500);
            setTimeout(() => startFinalWalk(), 18500);
        } else {
            setTimeout(() => startFinalWalk(), 1500);
        }
    });
}

handlers.netherportal = function () {
    if (portalT < OPENING) return say("The portal is still opening.", 2000);
    if (fin.s !== 7) return say("A portal, turning slowly above the altar. It is not ready yet.", 3000);
    enterNetherworld();
};
PROMPTS.netherportal = "Enter";
handlers.returnportal = function () {
    if (!soulRescued) return say("The portal will not take you back without Lily. She is in the castle.", 4500);
    returnFromNetherworld();
};
PROMPTS.returnportal = "Return";

// IT's first appearance: its shadow, its footsteps and its voice, once, when you reach the courtyard
function itUpdate(dt) {
    if (!netherActive) return;
    if (!itState.seen && cam.position.z < -86) {
        itState.seen = true;
        itState.t = 0;
        thud();
        say("A deep voice from behind the gate: “Little light. You should not have come.”", 6000);
    }
    if (itState.t >= 0) {
        itState.t += dt;
        itShadow.material.opacity = Math.min(0.7, itState.t * 0.25) * (itState.t > 6 ? Math.max(0, 1 - (itState.t - 6) / 4) : 1);
        if (itState.t > 0.5 && itState.t < 0.6) pulse(35, 0.5);
        if (itState.t > 2.2 && itState.t < 2.3) pulse(35, 0.5);
        if (itState.t > 4.4 && itState.t < 4.5) pulse(35, 0.5);
        if (itState.t > 10) itState.t = -2;
    }
}

// the portal turns to face you, pulses, and its light flickers; the Netherworld moves and speaks
function netherUpdate(dt, t) {
    // the basement shows only the portal: the demon and the red eyes are not drawn
    demon.visible = false;
    eyes.visible = false;
    const visible = netherState.portalOpen && !netherActive;
    netherPortalDisc.material.opacity = visible ? 0.75 : 0;
    netherPortalRing.material.opacity = visible ? 0.6 + Math.sin(t * 3) * 0.2 : 0;
    const opening = portalOpening(dt, t, visible);
    netherPortalLight.intensity = visible ? (0.8 + Math.sin(t * 5) * 0.2) * (opening.tall + opening.wide * 1.5) : 0;
    if (visible) {
        netherPortal.rotation.y = Math.atan2(cam.position.x - 29.05, cam.position.z + 11.5);
    }
    if (netherActive) {
        const pos = ashGeometry.attributes.position.array;
        for (let i = 0; i < ASH_COUNT; i++) {
            pos[i * 3 + 1] -= dt * 0.8;
            if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 25;
        }
        ashGeometry.attributes.position.needsUpdate = true;
        // turn to face you and pulse, as the altar portal does
        returnPortal.rotation.y = Math.atan2(cam.position.x - returnPortal.position.x, cam.position.z - returnPortal.position.z);
        returnRing.material.opacity = 0.6 + Math.sin(t * 3) * 0.2;
    }
    itUpdate(dt);
    netherGhostUpdate(t);
    netherHallUpdate(dt, t);
    returnPortal.visible = netherActive; // always there once you are inside the Netherworld
    returnLight.intensity = netherActive ? (0.8 + Math.sin(t * 5) * 0.2) * 2.5 : 0;
    itChaseUpdate(dt);
    courtyardCheck();
    lilyFollowUpdate(dt);
    souls.forEach((s) => {
        const wander = Math.sin(t * 0.3 + s.phase) * 1.2;
        s.group.position.set(s.home.x + wander, 0, s.home.z + Math.cos(t * 0.25 + s.phase) * 0.8);
        if (!netherActive) {
            s.mat.opacity = 0;
            return;
        }
        const dist = Math.hypot(cam.position.x - s.group.position.x, cam.position.z - s.group.position.z);
        if (!netherState.ghostsSeen[s.id] && dist > 6) {
            s.mat.opacity = 0.55 * Math.min(1, (dist - 6) / 10 + 0.3);
        }
        if (dist < 5 && !netherState.ghostsSeen[s.id]) {
            netherState.ghostsSeen[s.id] = true;
            s.mat.opacity = 0;
            whisper(1.8);
            say("A voice from nowhere: “" + s.line + "”", 5500);
        }
        if (netherState.ghostsSeen[s.id]) s.mat.opacity = 0;
    });
}


// ===== The hall of the castle: pillars, statues, paintings, cells and a red sigil =====
const hallStone = mat(null, 0x161212, 0.95);
for (const [px, pz] of HALL_PILLARS) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.1, 24, 12), hallStone);
    pillar.position.set(px, 12, pz);
    scene.add(pillar);
}

// statues with their faces cut away, on the pillar bases
const statueList = [];
for (const [sx, sz] of [[990, -104], [1010, -104], [990, -116], [1010, -116]]) {
    const statue = holder("statue", "A statue of a robed figure. Its face has been cut away, and its hands are raised as if to hold something back.", [sx, 0, sz]);
    box(1.0, 0.6, 1.0, hallStone, 0, 0.3, 0, statue);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 2.2, 10), mat(null, 0x3a3a40, 0.8));
    body.position.y = 1.7;
    statue.add(body);
    statueList.push(statue);
}

// paintings on the side walls: a tall figure standing over a small girl in white
const paintingTex = tex(256, 320, (g, w, h) => {
    g.fillStyle = "#2a1818";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#0a0606";
    g.beginPath();
    g.ellipse(128, 130, 50, 110, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#d8d0c8";
    g.beginPath();
    g.arc(110, 240, 16, 0, 7);
    g.fill();
    g.fillRect(96, 252, 28, 40);
    noise(g, w, h, 80, 0.3);
});
for (const [px, pz, ry] of [[981.6, -106, Math.PI / 2], [1018.4, -106, -Math.PI / 2]]) {
    const frame = holder("painting", "A painting: a tall black figure with long fingers stands over a small girl in white. Her hand is in his.", [px, 12, pz], [0.2, 4.0, 3.0]);
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 4.0), new THREE.MeshStandardMaterial({ map: paintingTex, roughness: 0.9 }));
    pm.rotation.y = ry;
    frame.add(pm);
}

// the cells on the west wall: each holds a lost soul who asks to be let out
const cellSouls = [];
HALL_CELLS.forEach((c, i) => {
    const cell = holder("cell", "", [c.x - 1.1, 0, c.z], [2.2, 3.0, 2.2]);
    cell.userData.text = "A cell. A lost soul is inside, pressed against the bars.";
    const bars = [[-1.1, 0, -1.1], [1.1, 0, -1.1], [-1.1, 0, 1.1], [1.1, 0, 1.1]];
    bars.forEach(([bx, by, bz]) => box(0.1, 3.0, 0.1, hallStone, bx, 1.5, bz, cell));
    const m = new THREE.MeshBasicMaterial({ color: 0xbfc8d8, transparent: true, opacity: 0.6, depthWrite: false });
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.3, 8), m);
    body.position.set(c.x, 0.7, c.z);
    scene.add(body);
    cellSouls.push({ id: "cell" + i, body, mat: m, line: ["Do not let it see you. IT owns this castle.", "The girl is upstairs. It never lets her leave.", "The portal is the only way back. But IT will not let you take her."][i] });
});

// chains hanging from the roof, and a red sigil on the hall floor
for (const [cx, cz] of [[1000, -104], [1000, -116], [985, -110], [1008, -110]]) {
    for (let k = 0; k < 9; k++) {
        const link = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 5, 10), mat(null, 0x3a3434, 0.6));
        link.position.set(cx, 25 - k * 2.4, cz);
        link.rotation.x = k % 2 ? 0 : Math.PI / 2;
        scene.add(link);
    }
}
const hallSigil = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.0, 40), new THREE.MeshBasicMaterial({ color: 0xff2010, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
hallSigil.rotation.x = -Math.PI / 2;
hallSigil.position.set(NETHER.x, 0.05, CASTLE_Z);
scene.add(hallSigil);
const hallLight = new THREE.PointLight(0xff2010, 0.7, 40, 1.5);
hallLight.position.set(NETHER.x, 16, CASTLE_Z);
scene.add(hallLight);

// the gate opens upward when the winch is turned; the hall's sigil and lights pulse
function netherHallUpdate(dt, t) {
    if (netherGateOpen && gateLift < 1) gateLift = Math.min(1, gateLift + dt / 4);
    else if (!netherGateOpen && gateLift > 0) gateLift = Math.max(0, gateLift - dt / 3);
    netGate.position.y = 5 + gateLift * 9;
    hallSigil.material.opacity = 0.4 + Math.sin(t * 2) * 0.2;
    hallLight.intensity = 0.6 + Math.sin(t * 4) * 0.2;
    // the cell souls speak once, when you come near their bars
    cellSouls.forEach((c, i) => {
        const cellPos = HALL_CELLS[i];
        const near = Math.hypot(cam.position.x - cellPos.x, cam.position.z - cellPos.z) < 4;
        if (near && !netherState.ghostsSeen[c.id]) {
            netherState.ghostsSeen[c.id] = true;
            whisper(1.5);
            say("From the cell: “" + c.line + "”", 5500);
        }
        if (!netherActive) c.mat.opacity = 0;
    });
}

// ===== The throne room, Lily's soul, IT's full appearance, and the escape =====
let soulRescued = false;
let lilyMet = false;

// the throne: a dais at the north end of the hall, and a throne of black stone
const dais = box(12, 0.3, 6, hallStone, NETHER.x, 0.15, -120.5, scene);
const throne = box(3.0, 4.0, 2.4, hallStone, NETHER.x, 2.0, -122.5, scene);
const throneLight = new THREE.PointLight(0xff2010, 0.2, 30, 1.5);
throneLight.position.set(NETHER.x, 10, -120);
scene.add(throneLight);

// Lily's soul: a pale figure standing by the red sigil, who recognises you
const lilySoulMat = new THREE.MeshBasicMaterial({ color: 0xf4f8ff, transparent: true, opacity: 1, depthWrite: false });
const lilySoul = holder("lilysoul", "", [NETHER.x, 0, -112], [1.2, 2.2, 1.2]);
const lilySoulBody = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.1, 10), lilySoulMat);
lilySoulBody.position.y = 0.6;
const lilySoulHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), lilySoulMat);
lilySoulHead.position.y = 1.35;
lilySoul.add(lilySoulBody, lilySoulHead);
const lilySoulGlow = new THREE.PointLight(0xdfe6ee, 0.8, 7, 2);
lilySoulGlow.position.set(NETHER.x, 1.4, -112);
scene.add(lilySoulGlow);

// IT: a tall black figure with red eyes, in the throne room; it is hidden until the chase
const it = { group: new THREE.Group(), state: "throne", hideT: 0, retry: 0 };
it.group.position.set(NETHER.x, 0, -121);
const itMat = new THREE.MeshBasicMaterial({ color: 0x050303 });
const itBody = new THREE.Mesh(new THREE.ConeGeometry(1.6, 8, 12), itMat);
itBody.position.y = 4;
const itHead = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 12), itMat);
itHead.position.y = 9;
const itEyeMat = new THREE.MeshBasicMaterial({ color: 0xff2010 });
for (const ex of [-0.3, 0.3]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), itEyeMat);
    eye.position.set(ex, 9.1, 0.8);
    it.group.add(eye);
}
it.group.add(itBody, itHead);
for (const sx of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.25, 2.2, 8), itMat);
    horn.position.set(sx * 0.7, 10.4, 0);
    horn.rotation.z = -sx * 0.5;
    it.group.add(horn);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.12, 6, 8), itMat);
    arm.position.set(sx * 2.0, 4.5, 0.6);
    arm.rotation.z = sx * 0.4;
    it.group.add(arm);
    for (let c = 0; c < 3; c++) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.6, 5), itEyeMat);
        claw.position.set(sx * 2.8 + (c - 1) * 0.15, 1.5, 0.6);
        claw.rotation.z = sx * 0.2;
        it.group.add(claw);
    }
}
it.group.visible = false;
scene.add(it.group);
let itChaseActive = false;

// Lily's lines, one at a time, then IT wakes
const LILY_LINES = [
    "Lily: “You actually came for me?”",
    "Lily: “I tried to keep you away from this place.”",
    "Lily: “IT doesn’t want me to leave.”",
    "Lily: “Please, we have to get out before IT finds us.”",
];
function lilySpeak() {
    LILY_LINES.forEach((line, i) => setTimeout(() => say(line, 4800), i * 5200));
    setTimeout(() => startITWaking(), LILY_LINES.length * 5200 + 1500);
}

handlers.lilysoul = function () {
    if (!prison.open) return say("Lily: “The door. Please, open the door.”", 4000);
    say("Lily: “Stay close. If IT wakes, hide behind a pillar.”", 5000);
};
PROMPTS.lilysoul = "Speak";

// the wake-up cinematic: the floor cracks open and IT rises out of it
const rise = { active: false, t: 0, x: 0, z: 0, roared: false };
const riseFx = new THREE.Group();
riseFx.visible = false;
scene.add(riseFx);
const crackMat = new THREE.MeshBasicMaterial({ color: 0xff3010 });
const pit = new THREE.Mesh(new THREE.CircleGeometry(2.4, 24), new THREE.MeshBasicMaterial({ color: 0x120000 }));
pit.rotation.x = -Math.PI / 2;
pit.position.y = 0.04;
riseFx.add(pit);
for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2, len = 2.5 + (i % 4);
    const crack = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, len), crackMat);
    crack.position.set((Math.sin(a) * len) / 2, 0.06, (Math.cos(a) * len) / 2);
    crack.rotation.y = a + (i % 3 - 1) * 0.12;
    riseFx.add(crack);
}
const rubble = Array.from({ length: 40 }, (_, i) => {
    const size = 0.1 + (i % 5) * 0.07;
    const rock = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), mat(null, 0x3a2a28, 0.9));
    riseFx.add(rock);
    return rock;
});
const riseLight = new THREE.PointLight(0xff2000, 0, 18, 1.5);
riseLight.position.y = 1;
riseFx.add(riseLight);

const redFlash = document.createElement("div");
redFlash.style.cssText = "position:fixed;inset:0;background:#900;opacity:0;pointer-events:none;z-index:2";
document.body.appendChild(redFlash);
const claws = [-1, 1].map((side) => {
    const hand = new THREE.Group();
    hand.position.set(side * 2.6, -3.5, 0);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.35, 2.6, 8), itMat);
    arm.position.y = 1.3;
    hand.add(arm);
    for (let i = -2; i <= 2; i++) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.1, 1.2, 6), i % 2 ? itEyeMat : itMat);
        claw.position.set(i * 0.22, 3.0, 0);
        claw.rotation.z = -i * 0.28;
        hand.add(claw);
    }
    riseFx.add(hand);
    return hand;
});

function startITWaking() {
    const pz = cam.position.z;
    rise.x = NETHER.x;
    rise.z = pz > -108 ? pz - 9 : pz + 8; // always a short way in front of you
    rise.t = 0;
    rise.active = true;
    rise.roared = false;
    rise.beat = 0;
    it.group.rotation.order = "YXZ";
    netherGateOpen = false;
    itRevealing = true; // no hunting until the scene is over
    dead = true; // you can only watch
    reunionBars(true);
    riseFx.position.set(rise.x, 0, rise.z);
    riseFx.visible = true;
    it.group.position.set(rise.x, -12, rise.z);
    it.group.visible = true;
    it.state = "reveal";
    rumble(7, 0.55);
    flick();
    say("The floor splits open. Something is coming up from underneath.", 4000);
}

function riseUpdate(dt) {
    if (!rise.active) return;
    rise.t += dt;
    const t = rise.t;
    const k = Math.max(0, Math.min(1, (t - 3.5) / 5)), up = k * k * (3 - 2 * k);
    it.group.position.y = -12 * (1 - up);
    it.group.position.x = rise.x + (k < 1 ? (Math.random() - 0.5) * 0.15 : 0);
    it.group.rotation.y = Math.atan2(cam.position.x - rise.x, cam.position.z - rise.z);
    riseFx.scale.setScalar(Math.min(1, 0.2 + t / 2));
    riseLight.intensity = 3 + Math.sin(t * 22) * 1.5;
    throneLight.intensity = 0.2 + Math.random() * 2;
    quakeTarget = t < 8.5 ? 0.9 : 0.5;
    // two giant hands claw out of the floor first
    claws.forEach((c, i) => {
        const o = Math.max(0, Math.min(1, (t - 1 - i * 0.7) / 0.6));
        c.position.y = -3.5 + o * 3.5;
    });
    hallLight.intensity = Math.random() < 0.5 ? 0 : 0.8;
    prisonLight.intensity = Math.random() < 0.3 ? 0 : 1; // the lights stutter
    rise.beat -= dt;
    if (rise.beat <= 0) {
        rise.beat = Math.max(0.28, 1 - t * 0.08); // a heartbeat that speeds up
        pulse(52, 0.35);
    }
    // it leans at you and swells as it screams
    const lunge = Math.max(0, Math.min(1, (t - 9.3) / 0.4));
    it.group.rotation.x = lunge * 0.3;
    it.group.scale.setScalar(1 + lunge * 0.2);
    redFlash.style.opacity = t > 9.3 ? Math.max(0, 0.7 - (t - 9.3) * 0.6) : 0;
    rubble.forEach((r, i) => {
        const p = (t * 0.7 + i * 0.137) % 1, a = i * 2.4, d = 1.6 + p * 2;
        r.position.set(Math.sin(a) * d, Math.sin(p * Math.PI) * (1 + (i % 4)), Math.cos(a) * d);
        r.rotation.set(t * 3 + i, t * 2, 0);
    });
    // the camera follows the head as it climbs above you
    lookTowards(rise.x, Math.max(0.5, it.group.position.y + 8.5), rise.z, dt);
    if (!rise.roared && t > 9.3) {
        rise.roared = true;
        rumble(2.5, 0.8);
        growl();
        thud();
        flick();
        say("IT: “SHE. IS. MINE.”", 3500);
    }
    if (t > 12) {
        it.group.rotation.x = 0;
        it.group.scale.setScalar(1);
        redFlash.style.opacity = 0;
        prisonLight.intensity = 1;
        rise.active = false;
        riseFx.visible = false;
        itRevealing = false;
        dead = false;
        pitch = 0;
        quakeTarget = 0;
        reunionBars(false);
        itChaseActive = true;
        it.state = "stunned"; // a short head start
        it.stunT = 2.5;
        say("Lily: “Run! Hide behind a pillar, and do not let it reach you!”", 6000);
    }
}

// IT hunts you through the hall; pillars hide you; if it reaches you, it drags you back to the gate
const HIDE_RANGE = 1.6;
const holyFlash = new THREE.PointLight(0x8ac8ff, 0, 14, 1.5);
scene.add(holyFlash);
function nearPillar(x, z) {
    return HALL_PILLARS.some(([px, pz]) => Math.hypot(x - px, z - pz) < HIDE_RANGE);
}
function itChaseUpdate(dt) {
    holyFlash.intensity = Math.max(0, holyFlash.intensity - dt * 5);
    riseUpdate(dt);
    barrierUpdate(dt);
    if (itChaseActive && !barrier.triggered && cam.position.z > -96 && cam.position.z < -94) {
        barrier.triggered = true;
        barrier.down = true;
        creak();
        thud();
        flick();
        quakeTarget = 0.6;
        setTimeout(() => (quakeTarget = 0), 1500);
        say("The stone slams down behind you. Find the gap in the middle, or go around the east end.", 5000);
    }
    if (!itChaseActive || itRevealing) return;
    const px = cam.position.x, pz = cam.position.z;
    const dx = px - it.group.position.x, dz = pz - it.group.position.z, d = Math.hypot(dx, dz);
    // the holy water: IT cannot come close; it is burned, thrown back and left reeling for a while
    if (it.state === "chase" && d < 2.6 && hasItem("Holy water")) {
        it.state = "stunned";
        it.stunT = 6;
        it.hideT = 0;
        inv.splice(inv.indexOf("Holy water"), 1); // one bottle: it is used up
        renderBag();
        it.group.position.x -= (dx / Math.max(d, 0.01)) * 6;
        it.group.position.z -= (dz / Math.max(d, 0.01)) * 6;
        it.group.position.x = Math.max(NETHER.x - 16, Math.min(NETHER.x + 16, it.group.position.x));
        it.group.position.z = Math.max(-122, Math.min(-98, it.group.position.z));
        holyFlash.position.set(px, 2.2, pz);
        holyFlash.intensity = 6;
        chime();
        growl();
        if (!netherGateOpen) {
            netherGateOpen = true;
            creak();
        }
        say("The holy water flares. IT screams and loses its grip on the gate. The bottle is empty. Run!", 5000);
        return;
    }
    if (it.state === "stunned") {
        it.stunT -= dt;
        it.group.rotation.z = Math.sin(it.stunT * 14) * 0.08;
        if (it.stunT <= 0) {
            it.group.rotation.z = 0;
            it.state = "chase";
        }
    } else if (it.state === "chase") {
        const hidden = nearPillar(px, pz) && netherHeight() < 2.5;
        if (!hidden && d < 1.6 && netherHeight() < 2.5) {
            caughtByIT();
            return;
        }
        if (hidden && d < 7) {
            // you are hidden: IT searches the area around the pillar instead of going straight for you
            it.searchT = (it.searchT || 0) + dt;
            if (!it.searchPt || it.searchPt.t <= 0) {
                it.searchPt = { x: px + (Math.random() - 0.5) * 5, z: pz + (Math.random() - 0.5) * 5, t: 1.6 };
            }
            it.searchPt.t -= dt;
            const sx = it.searchPt.x - it.group.position.x, sz = it.searchPt.z - it.group.position.z, sd = Math.hypot(sx, sz);
            if (sd > 0.2) {
                it.group.position.x += (sx / sd) * 1.2 * dt;
                it.group.position.z += (sz / sd) * 1.2 * dt;
            }
            it.group.rotation.y = Math.atan2(sx, sz);
            if (it.searchT > 6) {
                // it did not find you: IT gives up and walks back to the throne
                it.state = "throne";
                it.searchT = 0;
                it.searchPt = null;
                netherGateOpen = true;
                creak();
                say("IT searches the pillars, then turns away and walks back to the throne. Lily: “The gate! It let go of the gate. Run!”", 7000);
            }
            return;
        }
        it.searchT = 0;
        it.searchPt = null;
        const speed = 1.9;
        it.group.position.x += (dx / Math.max(d, 0.01)) * speed * dt;
        it.group.position.z += (dz / Math.max(d, 0.01)) * speed * dt;
        if (netherHeight() > 0.5) it.group.position.x = Math.min(it.group.position.x, NETHER.x + 8);
        it.group.rotation.y = Math.atan2(dx, dz);
        if (Math.random() < 0.02) pulse(40, 0.2);
    } else if (it.state === "throne") {
        // walks back to the throne slowly
        const tx = NETHER.x - it.group.position.x, tz = -121 - it.group.position.z, td = Math.hypot(tx, tz);
        if (td > 0.2) {
            it.group.position.x += (tx / td) * 1.2 * dt;
            it.group.position.z += (tz / td) * 1.2 * dt;
        }
        if (netherGateOpen && d > 20) it.retry = 0;
    }
}

// caught: you are dragged back into the hall, and IT takes a moment before it hunts again
let itRevealed = false;
let itRevealing = false;
function caughtByIT() {
    if (!itRevealed) {
        // the first time IT catches you, you see its full form before you are dragged away
        itRevealed = true;
        itRevealing = true;
        it.state = "reveal";
        const dx = it.group.position.x - cam.position.x, dz = it.group.position.z - cam.position.z;
        yaw = Math.atan2(-dx, -dz);
        pitch = -0.15;
        dead = true;
        quakeTarget = 0.5;
        growl();
        flick();
        say("IT turns to face you. It is far taller than the throne, and its arms are long enough to reach the roof.", 4000);
        setTimeout(() => say("IT: “Little light. I have been counting you since the house.”", 4500), 4000);
        setTimeout(() => {
            dead = false;
            itRevealing = false;
            dragBack();
        }, 8000);
        return;
    }
    dragBack();
}

function dragBack() {
    it.state = "throne";
    it.group.position.set(NETHER.x, 0, -121);
    say("IT catches you and drags you back across the hall. The chains bite into your arms.", 5500);
    quakeTarget = 0.6;
    setTimeout(() => (quakeTarget = 0), 2500);
    cam.position.set(NETHER.x, EYE, -102); // back on the ground floor
    setTimeout(() => {
        it.state = "chase";
    }, 4000);
}

// escaping: once you are in the courtyard with the gate open, Lily's soul is free
function courtyardCheck() {
    // Lily's soul is freed when you get out through the castle gate
    if (!soulRescued && itChaseActive && cam.position.z > -94) {
        soulRescued = true;
        itChaseActive = false;
        it.group.visible = false;
        say("Lily’s soul follows you out of the castle, a pale light beside you. “Now the portal.”", 7000);
    }
}

// once rescued, Lily walks a step behind you, a little to the side
function lilyFollowUpdate(dt) {
    if (!(soulRescued || prison.open) || !netherActive) return;
    const tx = cam.position.x - Math.sin(yaw) * 1.4 + Math.cos(yaw) * 0.8;
    const tz = cam.position.z - Math.cos(yaw) * 1.4 - Math.sin(yaw) * 0.8;
    lilySoul.position.x += (tx - lilySoul.position.x) * Math.min(1, dt * 3);
    lilySoul.position.z += (tz - lilySoul.position.z) * Math.min(1, dt * 3);
    lilySoul.position.y += (netherHeight() - lilySoul.position.y) * Math.min(1, dt * 3);
    lilySoulGlow.position.set(lilySoul.position.x, lilySoul.position.y + 1.4, lilySoul.position.z);
}

// ===== Making the route visible: the stone road, the courtyard floor, lanterns, and a light on the winch =====
const roadMat = new THREE.MeshStandardMaterial({ color: 0x4a3c3c, roughness: 0.9, emissive: 0x2a0a06, emissiveIntensity: 0.4 });
const netherRoad = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 96.5), roadMat); // from the portal where you arrive to the courtyard
netherRoad.rotation.x = -Math.PI / 2;
netherRoad.position.set(NETHER.x, 0.04, -39.75);
scene.add(netherRoad);
const courtyardFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 8), roadMat);
courtyardFloor.rotation.x = -Math.PI / 2;
courtyardFloor.position.set(NETHER.x, 0.04, -91.75);
scene.add(courtyardFloor);

// lanterns along the road, so you can see where it goes
const lanternMat = new THREE.MeshBasicMaterial({ color: 0xff8a30 });
bridgeStone.material = roadMat; // the bridge carries the same road over the lava
const lanternPost = mat(null, 0x3a3030, 0.7);
for (const z of [0, -20, -40, -60, -80]) {
    for (const dx of [-1.8, 1.8]) {
        const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), lanternMat);
        lantern.position.set(NETHER.x + dx, 1.2, z);
        scene.add(lantern);
        box(0.1, 1.05, 0.1, lanternPost, NETHER.x + dx, 0.525, z, scene);
    }
}

// a warm light on the winch, so you can find it at the courtyard's side
const winchLight = new THREE.PointLight(0xffa040, 0.7, 8, 1.5);
winchLight.position.set(NETHER.x + 9, 2.2, -90);
scene.add(winchLight);

// ===== Finding the castle: a beam of light over the gate, a glowing doorway and two great torches =====
const glow = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, fog: false, depthWrite: false });
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 90, 12, 1, true), glow(0xffd080, 0.55));
beam.position.set(NETHER.x, 71, -95);
scene.add(beam);
// the frame around the gate, on the outside of the front wall
for (const [w, h, x, y] of [[0.5, 10, -3.3, 5], [0.5, 10, 3.3, 5], [7.1, 0.5, 0, 10.25]]) {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.2), glow(0xffa040, 0.95));
    edge.position.set(NETHER.x + x, y, -94.9);
    scene.add(edge);
}
for (const dx of [-6, 6]) {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.7, 2.2, 10), glow(0xffb040, 0.95));
    flame.position.set(NETHER.x + dx, 5, -94.4);
    scene.add(flame);
    const torchLight = new THREE.PointLight(0xff9030, 1.5, 22, 1.5);
    torchLight.position.set(NETHER.x + dx, 5, -93);
    scene.add(torchLight);
}

// ---- where the guide arrow points inside the Netherworld, as [x, z]
function netherWaypoint() {
    const x = cam.position.x, z = cam.position.z;
    // the way back: out through the gate, down the road, to the portal
    const exit = z < -96 ? [NETHER.x, -95] : z < -88 && Math.abs(x - NETHER.x) > 1 ? [NETHER.x, -89] : z < -15 ? [NETHER.x, -14] : [returnPortal.position.x, returnPortal.position.z];
    const foot = [NETHER.x + 14, -98.5];
    if ((itChaseActive || soulRescued) && netherHeight() > 0.5) return foot;
    if (itChaseActive) {
        if (netherGateOpen) return exit;
        // the gate is shut: lead to the nearest pillar to hide behind
        const [px, pz] = HALL_PILLARS.reduce((a, b) => (Math.hypot(x - a[0], z - a[1]) < Math.hypot(x - b[0], z - b[1]) ? a : b));
        return [px + Math.sign(NETHER.x - px) * 1.3, pz];
    }
    if (soulRescued) return exit;
    if (z > -15 && Math.abs(x - NETHER.x) > 1) return [NETHER.x, -15]; // the start of the road
    if (z > -88) return [NETHER.x, -90];
    if (z > -96.5) {
        if (!netherGateOpen) return [NETHER.x + 8.2, -90]; // the winch
        return Math.abs(x - NETHER.x) > 2 ? [NETHER.x, -94] : [NETHER.x, -98];
    }
    if (netherHeight() < 0.5) return foot;
    return z > -108.5 ? [NETHER.x + 14, -109.5] : [lilySoul.position.x, lilySoul.position.z];
}

// ===== The upper floor of the castle: stairs up the east side to a gallery, where Lily is held =====
const UPPER_Y = 5;
const onStairs = (x, z) => x >= NETHER.x + 12 && x <= NETHER.x + 16 && z >= -108 && z <= -98.5;
const onGallery = (x, z) => x >= NETHER.x + 10.3 && x <= NETHER.x + 19 && z >= -122.5 && z <= -108;
const stairY = (z) => Math.max(0, Math.min(1, (-99 - z) / 9)) * UPPER_Y;
const netherHeight = () => cam.position.y - EYE; // how high the player is standing

// true or false when the stairs or the gallery decide the step, null to use the ground floor rules
function upperCanWalk(x, z) {
    const h = netherHeight();
    if (onStairs(x, z) && Math.abs(stairY(z) - h) < 0.8) return true;
    if (h > 0.3) return onGallery(x, z) && h > 4.2 && prisonAllows(x, z); // the railings and bars
    return onStairs(x, z) ? false : null; // no walking through the side of the staircase
}
function netherLevelY(x, z) {
    const h = netherHeight();
    if (onStairs(x, z) && Math.abs(stairY(z) - h) < 1.2) return stairY(z);
    return onGallery(x, z) && h > 3.5 ? UPPER_Y : 0;
}

const upperStone = mat(null, 0x3a2a2a, 0.9);
for (let i = 0; i < 18; i++) {
    const top = ((i + 1) / 18) * UPPER_Y;
    box(4, top, 0.5, upperStone, NETHER.x + 14, top / 2, -99.25 - i * 0.5, scene);
}
box(9.5, 0.3, 14.5, upperStone, NETHER.x + 14.75, UPPER_Y - 0.15, -115.25, scene); // the gallery floor
for (const z of [-108.3, -115, -122]) box(0.4, UPPER_Y, 0.4, upperStone, NETHER.x + 10.2, UPPER_Y / 2, z, scene);
// railings: the gallery's open edges
const railMat = mat(null, 0x8a6a4a, 0.6);
box(0.12, 0.12, 14.5, railMat, NETHER.x + 10.1, UPPER_Y + 1, -115.25, scene);
for (let z = -108; z >= -122; z -= 2) box(0.1, 1, 0.1, railMat, NETHER.x + 10.1, UPPER_Y + 0.5, z, scene);
for (const [x, w] of [[11.05, 1.9], [17.75, 3.5]]) box(w, 0.12, 0.12, railMat, NETHER.x + x, UPPER_Y + 1, -108.1, scene);
for (const [x, y, z] of [[14, 2.5, -97.5], [14, 8, -110], [14, 8, -119]]) {
    const lamp = new THREE.PointLight(0xffb070, 1, 12, 1.5);
    lamp.position.set(NETHER.x + x, y, z);
    scene.add(lamp);
}

// Lily's soul waits at the far end of the gallery
lilySoul.position.set(NETHER.x + 14, UPPER_Y, -119);
lilySoulGlow.position.set(NETHER.x + 14, UPPER_Y + 1.4, -119);

// ===== Lily's prison: iron bars across the end of the gallery, with one door =====
const prison = { open: false, swing: 0, x: NETHER.x + 14, z: -116 };
function prisonAllows(x, z) {
    if (Math.abs(z - prison.z) < 0.3) return prison.open && Math.abs(x - prison.x) < 0.7;
    return prison.open || z > prison.z;
}
const barMat = new THREE.MeshStandardMaterial({ color: 0x77777f, roughness: 0.4, emissive: 0x1a1a20 });
for (let x = NETHER.x + 10.3; x <= NETHER.x + 19; x += 0.3) {
    if (Math.abs(x - prison.x) > 0.85) box(0.07, 3.2, 0.07, barMat, x, UPPER_Y + 1.6, prison.z, scene);
}
box(8.9, 0.14, 0.14, barMat, NETHER.x + 14.65, UPPER_Y + 3.2, prison.z, scene);
const prisonDoor = holder("prisondoor", "", [prison.x, UPPER_Y, prison.z], [1.6, 2.8, 0.4]);
const prisonLeaf = new THREE.Group();
prisonLeaf.position.x = -0.8; // the hinge
prisonDoor.add(prisonLeaf);
for (let x = 0.05; x <= 1.6; x += 0.25) box(0.07, 3.1, 0.07, barMat, x, 1.55, 0, prisonLeaf);
for (const y of [0.3, 1.5, 3.0]) box(1.6, 0.1, 0.1, barMat, 0.8, y, 0, prisonLeaf);
box(0.22, 0.3, 0.16, new THREE.MeshBasicMaterial({ color: 0xffc040 }), 1.35, 1.4, 0.05, prisonLeaf); // the lock
// chains and scratch marks inside the cell
for (const x of [11.2, 17.6]) {
    for (let i = 0; i < 8; i++) {
        const link = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 6, 10), barMat);
        link.position.set(NETHER.x + x, UPPER_Y + 3.1 - i * 0.18, -120.5);
        link.rotation.y = (i % 2) * Math.PI / 2;
        scene.add(link);
    }
}
const prisonLight = new THREE.PointLight(0x7090ff, 1, 9, 1.5);
prisonLight.position.set(prison.x, UPPER_Y + 2.8, -119);
scene.add(prisonLight);

handlers.prisondoor = function () {
    if (prison.open) return;
    prison.open = true;
    lilyMet = true;
    items.splice(items.indexOf(prisonDoor), 1);
    creak();
    thud();
    say("Lily: “You opened it... nobody ever opens it.”", 3500);
    setTimeout(() => say("Lily: “I will follow you. But be quiet. IT sleeps under the floor.”", 4000), 3800);
    setTimeout(() => say("Something knocks from underneath. Once. Twice.", 3000), 8000);
    setTimeout(() => startITWaking(), 10000);
};
PROMPTS.prisondoor = "Open the cell";

// ===== A castle of hard brick that does not melt, standing in a sea of lava =====
const brickTex = tex(256, 256, (g, w, h) => {
    g.fillStyle = "#120a09"; // mortar
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
        for (let x = -((y / 32) % 2) * 32; x < w; x += 64) {
            const r = 70 + Math.random() * 35;
            g.fillStyle = "rgb(" + r + "," + r * 0.42 + "," + r * 0.34 + ")";
            g.fillRect(x + 3, y + 3, 58, 26);
        }
    }
    noise(g, w, h, 160, 0.3);
});
function brickMat(w, h) {
    const t = brickTex.clone();
    t.needsUpdate = true;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(Math.max(1, w / 4), Math.max(1, h / 4));
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35, fog: false });
}
// every piece of the castle that was plain black stone becomes brick
scene.children.filter((o) => o.isMesh && o.material === castleStone).forEach((o) => {
    const p = o.geometry.parameters;
    o.material = p.radiusTop ? brickMat(p.radiusTop * 6.3, p.height) : brickMat(Math.max(p.width, p.depth), p.height > 1 ? p.height : p.depth);
});

// the lava all around the castle: [width, depth, x, z]
const moatTex = netherGroundTex.clone();
moatTex.needsUpdate = true;
moatTex.wrapS = moatTex.wrapT = THREE.RepeatWrapping;
moatTex.repeat.set(5, 3);
const moatMat = new THREE.MeshStandardMaterial({ color: 0xff5a10, emissive: 0xff4a10, emissiveMap: moatTex, emissiveIntensity: 1.6, roughness: 0.4 });
for (const [w, d, x, z] of [[120, 12, 0, -89], [40, 31, -40, -110.5], [40, 31, 40, -110.5], [120, 30, 0, -141]]) {
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(w, d), moatMat);
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(NETHER.x + x, 0.02, z);
    scene.add(sea);
}
// a thick brick footing that holds the walls out of the lava
for (const [w, d, x, z] of [[17, 1.6, -11.5, -95.3], [17, 1.6, 11.5, -95.3], [1.6, 30, -20.3, -110], [1.6, 30, 20.3, -110], [42, 1.6, 0, -124.8]]) {
    box(w, 1.2, d, brickMat(Math.max(w, d), 1.2), NETHER.x + x, 0.6, z, scene);
}

// ===== The dead, roaming: pale ghosts drifting over the lava, the courtyard and the hall =====
// [centre x, centre z, how far they roam, speed]
const ROAM = [
    [-7, -92, 3, 0.3], [6, -91, 3, -0.25], [-19, -88, 5, 0.2], [20, -89, 6, -0.18],
    [-32, -100, 7, 0.15], [31, -103, 7, -0.15], [-27, -118, 5, 0.22], [29, -120, 6, -0.2],
    [-9, -40, 4, 0.2], [10, -55, 4, -0.22], [-8, -68, 3, 0.25], [8, -80, 4, -0.2],
    [-8, -108, 4, 0.25], [2, -111, 6, -0.18], [-4, -117, 3, 0.3],
];
const roamers = ROAM.map(([x, z, radius, speed], i) => {
    const g = new THREE.Group();
    const m = new THREE.MeshBasicMaterial({ color: 0x8fb8a8, transparent: true, opacity: 0.45, depthWrite: false });
    const part = (geo, px, py, mt) => {
        const o = new THREE.Mesh(geo, mt || m);
        o.position.set(px, py, 0);
        g.add(o);
        return o;
    };
    part(new THREE.ConeGeometry(0.34, 1.35, 10), 0, 0.75); // ragged body
    part(new THREE.SphereGeometry(0.2, 10, 10), 0, 1.58); // head
    for (const s of [-1, 1]) {
        part(new THREE.CylinderGeometry(0.04, 0.02, 0.7, 6), s * 0.28, 1.0).rotation.z = s * 0.35; // arms
        part(new THREE.SphereGeometry(0.035, 6, 6), s * 0.07, 1.62, new THREE.MeshBasicMaterial({ color: 0x050505 })).position.z = 0.18; // hollow eyes
    }
    scene.add(g);
    return { g, m, x: NETHER.x + x, z, radius, speed, phase: i * 1.7 };
});
function netherGhostUpdate(t) {
    moatTex.offset.set((t * 0.012) % 1, (t * 0.008) % 1);
    moatMat.emissiveIntensity = 1.5 + Math.sin(t * 1.5) * 0.25;
    roamers.forEach((r) => {
        r.g.visible = netherActive;
        const a = t * r.speed + r.phase;
        r.g.position.set(r.x + Math.cos(a) * r.radius, 0.15 + Math.sin(t * 1.4 + r.phase) * 0.12, r.z + Math.sin(a) * r.radius * 0.6);
        r.g.rotation.y = Math.atan2(-Math.sin(a) * r.speed, Math.cos(a) * r.speed * 0.6); // face the way they drift
        // they thin away as you come close
        r.m.opacity = 0.45 * Math.min(1, Math.max(0.15, (Math.hypot(cam.position.x - r.g.position.x, cam.position.z - r.g.position.z) - 1) / 3));
    });
}
