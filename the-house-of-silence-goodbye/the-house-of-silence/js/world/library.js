// ===== Library (first floor, west of the living room; x -4..3.5, z -12.4..-6.4) =====
// Reached through the arch in the living room's west wall. Books fall from the shelves as you walk in.
buildFloor = 1;

plane(7.5, 6, ffM, -0.25, -3, -9.4, -Math.PI / 2, 0);
plane(7.5, 6, ceM, -0.25, -0.2, -9.4, Math.PI / 2, 0);
// dark green wallpaper, the same as the upstairs hallway
const libraryWall = (w, h, x, y, z, ry) => {
    const m = hallMat(w / 3);
    if (x > 3) m.side = THREE.FrontSide;
    return wallSlab(w, h, m, x, y, z, 0, ry);
};
libraryWall(6, 2.8, -4, -1.6, -9.4, Math.PI / 2);
libraryWall(7.5, 2.8, -0.25, -1.6, -12.4, 0);
libraryWall(4.5, 2.8, -1.75, -1.6, -6.4, Math.PI);
libraryWall(1.6, 0.7, 1.3, -0.55, -6.4, Math.PI);
libraryWall(1.4, 2.8, 2.8, -1.6, -6.4, Math.PI);
// the library side of the wall shared with the living room
libraryWall(2.2, 2.8, 3.49, -1.6, -7.5, -Math.PI / 2);
libraryWall(1.6, 0.7, 3.49, -0.55, -9.4, -Math.PI / 2);
libraryWall(2.2, 2.8, 3.49, -1.6, -11.3, -Math.PI / 2);
box(0.05, 2.1, 0.05, wood, 0.5, -1.95, -6.4);
box(0.05, 2.1, 0.05, wood, 2.1, -1.95, -6.4);
box(1.65, 0.05, 0.05, wood, 1.3, -0.925, -6.4); // wooden head across the doorway

// ---- bookshelves: one canvas picture of rows of books on a wooden frame
const BOOK_COLORS = ["#4a2a22", "#2a3a2e", "#3a3250", "#5a4630", "#3a1e1e", "#2e2e38", "#5a5236"];
const shelfTex = tex(512, 256, (g, w, h) => {
    g.fillStyle = "#1c120a";
    g.fillRect(0, 0, w, h);
    const rows = 4, rowH = h / rows;
    for (let r = 0; r < rows; r++) {
        let x = 4;
        while (x < w - 10) {
            const bw = 8 + Math.random() * 14, bh = rowH * (0.62 + Math.random() * 0.3);
            g.fillStyle = BOOK_COLORS[Math.floor(Math.random() * BOOK_COLORS.length)];
            g.fillRect(x, (r + 1) * rowH - bh - 4, bw, bh);
            g.fillStyle = "rgba(200,170,90,.5)";
            g.fillRect(x + 2, (r + 1) * rowH - bh + 8, bw - 4, 2);
            x += bw + 1;
        }
        g.fillStyle = "#3a2616";
        g.fillRect(0, (r + 1) * rowH - 4, w, 4);
    }
    noise(g, w, h, 160, 0.3);
});

// A bookshelf of `length` metres. alongZ: against a west wall; otherwise against a north/south wall.
function bookshelf(x, z, length, alongZ) {
    const g = new THREE.Group();
    g.position.set(x, -3, z);
    if (alongZ) g.rotation.y = Math.PI / 2;
    scene.add(g);
    box(length, 2.4, 0.06, wood, 0, 1.2, -0.17, g);
    box(0.06, 2.4, 0.34, wood, -length / 2, 1.2, 0, g);
    box(0.06, 2.4, 0.34, wood, length / 2, 1.2, 0, g);
    for (let i = 0; i <= 4; i++) box(length, 0.04, 0.34, wood, 0, 0.04 + i * 0.58, 0, g);
    const books = new THREE.Mesh(new THREE.PlaneGeometry(length - 0.1, 2.3), new THREE.MeshStandardMaterial({ map: shelfTex, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    books.position.set(0, 1.2, -0.13);
    g.add(books);
    return g;
}
bookshelf(-3.78, -9.4, 5.6, true);
bookshelf(-0.25, -12.2, 6.4, false);
bookshelf(-1.9, -6.62, 3.2, false).rotation.y = Math.PI; // south wall: turned so the books face the room

// ---- reading table with a lamp, an open ledger and two armchairs
const readingTable = holder("ltable", "A reading table. The lamp is still warm.", [-0.5, -3, -9.4]);
box(1.6, 0.06, 0.9, wood, 0, 0.75, 0, readingTable);
for (const a of [-0.7, 0.7]) for (const b of [-0.38, 0.38]) box(0.06, 0.75, 0.06, wood, a, 0.375, b, readingTable);
obs(-1.3, 0.3, -9.85, -8.95);
const tableLamp = holder("lamp", "The lamp turns itself on and off.", [-0.9, -2.22, -9.4]);
buildLamp(tableLamp);
const ledger = holder("ledger", "The house ledger. The last entry reads: “Lily’s tutor was dismissed. She had begun speaking to someone in the walls.”", [-0.3, -2.22, -9.4]);
box(0.28, 0.04, 0.2, mat(null, 0x4a2418), 0, 0.02, 0, ledger);

function armchair(x, z, facing) {
    const c = holder("armchair", "An armchair, facing the empty fireplace. The cushion is still warm.", [x, -3, z]);
    c.rotation.y = facing;
    const fabric = mat(null, 0x4a2a2a, 0.9);
    box(0.7, 0.3, 0.7, fabric, 0, 0.3, 0, c);
    box(0.7, 0.6, 0.15, fabric, 0, 0.75, -0.3, c);
    box(0.12, 0.4, 0.7, fabric, -0.33, 0.45, 0, c);
    box(0.12, 0.4, 0.7, fabric, 0.33, 0.45, 0, c);
    obs(x - 0.4, x + 0.4, z - 0.4, z + 0.4);
}
armchair(2.7, -7.5, Math.PI);
armchair(2.7, -11.3, 0);

// ---- a globe on a stand (press E to spin it)
const globe = holder("globe", "", [-2.8, -3, -7.4]);
cylinder(globe, 0.03, 0.03, 0.8, wood, 0, 0.4, 0);
cylinder(globe, 0.18, 0.2, 0.04, wood, 0, 0.02, 0);
const globeBall = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), mat(null, 0x3a5a7a, 0.5));
globeBall.position.y = 1.0;
globe.add(globeBall);
obs(-3.05, -2.55, -7.65, -7.15);
let globeSpin = 0;

// ---- the family tree drawn on the north wall
note(-2.2, -1.4, -12.35, 0, "A family tree painted on the wall. Elena’s line leads to a small branch: Lily. The name has been scratched out and rewritten, again and again.");
note(-1.4, -1.35, -12.35, 0, "A page torn from a diary, pinned to the wall: “He keeps asking for names. I must stop giving him names.”");
note(1.2, -1.4, -12.35, 0, "A child’s height marks on the doorframe, ending at Lily’s fifth birthday. Beside the last mark: “Not a day older.”");

const libraryLight = new THREE.PointLight(0xffb070, 0.4, 7, 2);
libraryLight.position.set(-0.5, -0.8, -9.4);
scene.add(libraryLight);

// ---- books that fall from the west shelf when you walk in
const fallingBooks = [];
for (let i = 0; i < 12; i++) {
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.2), mat(null, new THREE.Color(BOOK_COLORS[i % BOOK_COLORS.length])));
    book.position.set(-3.55, -3 + 1.75 + (i % 2) * 0.58, -11.5 + i * 0.4);
    scene.add(book);
    fallingBooks.push({ mesh: book, v: 0, falling: false, delay: 0 });
}
const libEvt = { s: 0, t: 0 };

function libraryUpdate(dt, t) {
    libraryLight.intensity = 0.38 + Math.sin(t * 10) * 0.04 + (Math.random() < 0.01 ? -0.25 : 0);
    if (globeSpin > 0) {
        globeSpin -= dt;
        globeBall.rotation.y += dt * 6 * Math.min(1, globeSpin);
    }
    const px = cam.position.x, pz = cam.position.z;
    if (libEvt.s === 0 && downstairs() && px < 2.4 && px > -3.4 && pz > -12.05 && pz < -6.75) {
        libEvt.s = 1;
        libEvt.t = 0;
        say("The shelves creak.", 2500);
    }
    if (libEvt.s === 1) {
        libEvt.t += dt;
        fallingBooks.forEach((b, i) => {
            if (!b.falling && libEvt.t > 1.2 + i * 0.25) {
                b.falling = true;
                pulse(120, 0.2);
            }
            if (b.falling && b.mesh.position.y > -2.95) {
                b.v += 9.8 * dt;
                b.mesh.position.y = Math.max(-2.95, b.mesh.position.y - b.v * dt);
                b.mesh.position.x += dt * 0.5;
                b.mesh.rotation.z += dt * 3;
            }
        });
        if (libEvt.t > 5) {
            libEvt.s = 2;
            say("Lily: “Shh. She reads here when it is quiet.”", 4500);
        }
    }
}
