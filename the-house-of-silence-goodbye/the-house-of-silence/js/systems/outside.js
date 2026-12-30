// ===== Outside the front door, and the slow walk out into black =====
const outside = new THREE.Group();
outside.visible = false;
scene.add(outside);

const WALK_OUT_SECONDS = 2.5;
const walkOut = { active: false, t: 0, done: null, x: 0, z: 0, yaw: 0 };

const blackout = document.createElement("div");
blackout.style.cssText = "position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:5";
document.body.appendChild(blackout);

// fog: false, so the view stays clear although the house itself is very foggy
const flatMat = (color) => new THREE.MeshBasicMaterial({ color, fog: false });
function put(geometry, material, x, y, z) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    outside.add(m);
    return m;
}

function buildOutside(dawn) {
    outside.clear();
    // painted sky: a half cylinder that surrounds everything east of the door
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const g = c.getContext("2d");
    const sky = g.createLinearGradient(0, 0, 0, 300);
    (dawn ? ["#4f7fc4", "#9fb8dc", "#ffd9a0"] : ["#03050c", "#0a1022", "#232e48"])
        .forEach((col, i) => sky.addColorStop(i / 2, col));
    g.fillStyle = sky;
    g.fillRect(0, 0, 1024, 512);
    // the sun or the moon, just above the hills
    const glow = g.createRadialGradient(512, 235, 8, 512, 235, 90);
    glow.addColorStop(0, dawn ? "#fffbe6" : "#e8eefc");
    glow.addColorStop(0.2, dawn ? "#ffe9a8" : "#9fb0d0");
    glow.addColorStop(1, "rgba(255,230,170,0)");
    g.fillStyle = glow;
    g.fillRect(400, 130, 224, 220);
    if (!dawn) {
        g.fillStyle = "#cdd8f0";
        for (let i = 0; i < 160; i++) g.fillRect((i * 137) % 1024, (i * 71) % 220, 2, 2);
    }
    // two rows of hills
    [[262, dawn ? "#6f8a86" : "#111828"], [285, dawn ? "#4a6e48" : "#0a0f18"]].forEach(([top, col], row) => {
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(0, 512);
        for (let x = 0; x <= 1024; x += 16) g.lineTo(x, top + Math.sin(x / (70 + row * 40) + row * 2) * 14);
        g.lineTo(1024, 512);
        g.fill();
    });
    const skyMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.BackSide, fog: false });
    put(new THREE.CylinderGeometry(30, 30, 30, 48, 1, true, 0, Math.PI), skyMat, 11, -1.5, -13);

    // grass, porch and path
    put(new THREE.PlaneGeometry(30, 60), flatMat(dawn ? 0x4f7a3c : 0x0b120f), 26.05, -3.02, -13).rotation.x = -Math.PI / 2;
    put(new THREE.PlaneGeometry(16.3, 1.2), flatMat(dawn ? 0xcdb581 : 0x1c1d22), 22.25, -3.0, -13).rotation.x = -Math.PI / 2;

    // the porch passage from the front wall of the house back to the front door
    const porch = flatMat(dawn ? 0x6a5a4c : 0x141117);
    for (const z of [-14.15, -11.85]) put(new THREE.BoxGeometry(3.05, 2.7, 0.1), porch, 12.57, -1.65, z);
    put(new THREE.BoxGeometry(3.05, 0.1, 2.4), porch, 12.57, -0.3, -13);
    put(new THREE.BoxGeometry(3.05, 0.04, 2.2), flatMat(dawn ? 0x8a6a48 : 0x1a1410), 12.57, -3.02, -13);

    // stone around the front door, covering the indoor wallpaper on that side of the wall
    const stone = flatMat(dawn ? 0x7a6e62 : 0x1c191e);
    put(new THREE.BoxGeometry(0.04, 2.7, 0.68), stone, 11.07, -1.65, -13.81);
    put(new THREE.BoxGeometry(0.04, 2.7, 0.5), stone, 11.07, -1.65, -12.1);
    put(new THREE.BoxGeometry(0.04, 0.5, 1.12), stone, 11.07, -0.55, -12.91);

    // fence posts along the path, and trees further out
    for (let x = 13; x < 24; x += 1.3) {
        for (const z of [-14.1, -11.9]) put(new THREE.BoxGeometry(0.08, 0.6, 0.08), flatMat(dawn ? 0xe8dcc4 : 0x2a2d36), x, -2.7, z);
    }
    for (const [x, z, s] of [[15, -15.6, 1], [17, -10.2, 1.2], [20, -17, 1.4], [23, -10, 1.1], [26, -15.5, 1.6], [28, -8, 1.3]]) {
        put(new THREE.CylinderGeometry(0.1 * s, 0.16 * s, 1.4 * s, 7), flatMat(dawn ? 0x5a3c26 : 0x0c0908), x, -3 + 0.7 * s, z);
        put(new THREE.ConeGeometry(0.9 * s, 2.2 * s, 9), flatMat(dawn ? 0x2f5c34 : 0x07100c), x, -3 + 2.3 * s, z);
    }
    outside.visible = true;
}

// Open the front door onto the scenery: dawn for the good endings, night for the bad one.
function openOutside(dawn) {
    fdoor.visible = false;
    const i = items.indexOf(fdoor);
    if (i >= 0) items.splice(i, 1);
    buildOutside(dawn);
    // the tops of the basement walls would poke up through the grass, so hide them
    const bounds = new THREE.Box3();
    buried = scene.children.filter((o) => o !== outside && o.visible && bounds.setFromObject(o).min.x > 16);
    outsideLight.color.setHex(dawn ? 0xffc080 : 0x6070b0);
    outsideLight.intensity = 0.9;
}

// Walk the player slowly through the doorway while the screen turns black, then show the ending.
function startWalkOut(done) {
    if (walkOut.active) return;
    dead = true; // no more input: you can only watch
    walkOut.active = true;
    walkOut.t = 0;
    walkOut.done = done;
    walkOut.x = cam.position.x;
    walkOut.z = cam.position.z;
    walkOut.yaw = Math.atan2(Math.sin(yaw + Math.PI / 2), Math.cos(yaw + Math.PI / 2));
}

let buried = [];

function walkOutUpdate(dt) {
    // the grounds sit above the basement: never draw them while you are down there
    if (outside.visible && floorOf(cam.position.y) === 2) outside.visible = false;
    buried.forEach((o) => (o.visible = floorOf(cam.position.y) === 2)); // shown again if you go back down
    if (!walkOut.active) return;
    walkOut.t += dt;
    const k = Math.min(1, walkOut.t / WALK_OUT_SECONDS);
    const turn = Math.max(0, 1 - walkOut.t);
    yaw = -Math.PI / 2 + walkOut.yaw * turn; // face the outside
    pitch *= Math.max(0, 1 - dt * 3);
    cam.position.x = walkOut.x + (12.8 - walkOut.x) * k;
    cam.position.z = walkOut.z + (-13 - walkOut.z) * Math.min(1, walkOut.t / 1.2);
    blackout.style.opacity = Math.max(0, Math.min(1, (k - 0.25) / 0.7));
    if (k >= 1) {
        walkOut.active = false;
        quakeTarget = 0;
        walkOut.done();
    }
}
