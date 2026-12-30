// Small helpers: procedural textures, materials and scene builders.
const $ = (id) => document.getElementById(id);

// ---- procedural textures
function tex(w, h, fn, rx, ry) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    fn(g, w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx || 1, ry || 1);
    return t;
}

function noise(g, w, h, n, a) {
    for (let i = 0; i < n; i++) {
        g.fillStyle = "rgba(0,0,0," + Math.random() * a + ")";
        g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 2 + Math.random() * 30);
    }
}
const wallT = tex(256, 256, (g, w, h) => {
    g.fillStyle = "#7d4f5e";
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) {
        g.fillStyle = "#8d5c6c";
        g.fillRect(x, 0, 16, h);
        g.fillStyle = "#a8788a";
        g.beginPath();
        g.arc(x + 8, 64, 4, 0, 7);
        g.arc(x + 24, 192, 4, 0, 7);
        g.fill();
    }
    noise(g, w, h, 160, 0.25);
}, 3, 1.5);
const floorT = tex(256, 256, (g, w, h) => {
    for (let i = 0; i < 8; i++) {
        g.fillStyle = "hsl(25," + (30 + Math.random() * 10) + "%," + (16 + Math.random() * 8) + "%)";
        g.fillRect(0, i * 32, w, 31);
    }
    noise(g, w, h, 200, 0.3);
}, 3, 3);
const woodT = tex(128, 128, (g, w, h) => {
    g.fillStyle = "#3b2616";
    g.fillRect(0, 0, w, h);
    noise(g, w, h, 120, 0.35);
});

function mat(t, c, r) {
    return new THREE.MeshStandardMaterial({ map: t || null, color: c || 0xffffff, roughness: r == null ? 0.9 : r, metalness: 0, envMapIntensity: 0.5 });
}
const wood = mat(woodT);

// ---- scene builders
function plane(w, h, m, x, y, z, rx, ry) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    p.position.set(x, y, z);
    p.rotation.set(rx || 0, ry || 0, 0);
    p.receiveShadow = true;
    scene.add(p);
    return p;
}

// A wall panel with a little thickness, so walls do not look like sheets of paper.
// The two faces use `material`; the edges use a plain dark material.
const WALL_THICKNESS = 0.06;
const wallEdge = mat(null, 0x1c1614, 1);

function wallSlab(w, h, material, x, y, z, rx, ry) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, WALL_THICKNESS), [wallEdge, wallEdge, wallEdge, wallEdge, material, material]);
    m.position.set(x, y, z);
    m.rotation.set(rx || 0, ry || 0, 0);
    m.receiveShadow = true;
    scene.add(m);
    return m;
}

function box(w, h, d, m, x, y, z, parent) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z);
    b.castShadow = b.receiveShadow = true;
    (parent || scene).add(b);
    return b;
}

// Objects the player can look at and press E on.
const items = [];

// hit: optional [w, h, d] size of an invisible box that makes small objects easier to aim at.
function holder(id, text, pos, hit) {
    const g = new THREE.Group();
    if (pos) {
        g.position.set(...pos);
    }
    g.userData = { id, text };
    if (hit) {
        const box = new THREE.Mesh(new THREE.BoxGeometry(...hit), new THREE.MeshBasicMaterial({ visible: false }));
        box.position.y = hit[1] / 2;
        g.add(box);
    }
    scene.add(g);
    items.push(g);
    return g;
}

// Walls and furniture the player cannot walk through (x1, x2, z1, z2).
const obstacles = [];
// Each room file sets this to its floor (0 upstairs, 1 ground floor, 2 basement) so its furniture only blocks that floor.
let buildFloor = 0;

function obs(x1, x2, z1, z2) {
    obstacles.push({ x1: x1 - 0.2, x2: x2 + 0.2, z1: z1 - 0.2, z2: z2 + 0.2, floor: buildFloor });
}
