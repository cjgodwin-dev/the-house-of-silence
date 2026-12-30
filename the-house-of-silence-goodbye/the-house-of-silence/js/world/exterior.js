// ===== The outside of the mansion: stone walls, windows and a roof =====
// The front wall passes through the cellar stairwell and the basement lies outside it, so all of
// this is drawn only while you are outdoors (the opening turns it on and off).
const exterior = new THREE.Group();
exterior.visible = false;
scene.add(exterior);
{
    const X1 = -8.4, X2 = 14.1, Z1 = -27.8, Z2 = 4.2, BASE = -3, EAVES = 5.8, RIDGE = 10;
    // door: [from, to, height] in metres along the wall and above the ground; cuts a doorway
    const facade = (width, door) => {
        const c = document.createElement("canvas");
        c.width = 1024;
        c.height = 512;
        const g = c.getContext("2d");
        g.fillStyle = "#2b282e";
        g.fillRect(0, 0, 1024, 512);
        for (let y = 0; y < 512; y += 24) {
            for (let x = (y / 24) % 2 ? -30 : 0; x < 1024; x += 60) {
                const s = 34 + Math.random() * 16;
                g.fillStyle = "rgb(" + s + "," + (s - 3) + "," + (s + 4) + ")";
                g.fillRect(x + 2, y + 2, 56, 20);
            }
        }
        const count = Math.round(width / 4), step = 1024 / count;
        for (let i = 0; i < count; i++) {
            for (const y of [90, 300]) {
                const x = step * (i + 0.5) - 28;
                // no ground-floor window where the doorway would cut into it
                if (door && y === 300 && x + 64 > (door[0] * 1024) / width - 40 && x - 8 < (door[1] * 1024) / width + 40) continue;
                g.fillStyle = "#0d0b0c";
                g.fillRect(x - 8, y - 8, 72, 136);
                g.fillStyle = Math.random() < 0.2 ? "#b9853c" : "#141c2c";
                g.fillRect(x, y, 56, 120);
                g.fillStyle = "#0d0b0c";
                g.fillRect(x + 25, y, 6, 120);
                g.fillRect(x, y + 55, 56, 6);
            }
        }
        g.fillStyle = "#171416";
        g.fillRect(0, 244, 1024, 18); // the ledge between the two floors
        if (door) {
            const [from, to, height] = door, px = 1024 / width, py = 512 / (EAVES - BASE);
            // no half window beside the doorway
            g.fillStyle = "#2b282e";
            g.fillRect(from * px - 40, 512 - height * py - 20, (to - from) * px + 80, height * py + 20);
            g.fillStyle = "#0d0b0c";
            g.fillRect(from * px - 8, 512 - height * py - 8, (to - from) * px + 16, height * py + 8);
            g.clearRect(from * px, 512 - height * py, (to - from) * px, height * py);
        }
        return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), fog: false, alphaTest: 0.5 });
    };
    const face = (geometry, material) => {
        const m = new THREE.Mesh(geometry, material);
        exterior.add(m);
        return m;
    };
    const W2 = X2 - X1, D2 = Z2 - Z1, cx = (X1 + X2) / 2, cz = (Z1 + Z2) / 2, h = EAVES - BASE, y = (EAVES + BASE) / 2;
    for (const [w, x, z, ry] of [[W2, cx, Z2, 0], [W2, cx, Z1, Math.PI], [D2, X2, cz, Math.PI / 2], [D2, X1, cz, -Math.PI / 2]]) {
        // the east face has the way in, around the front door at z -13
        const door = x === X2 ? [Z2 + 11.9, Z2 + 14.1, 2.7] : null;
        const wall = face(new THREE.PlaneGeometry(w, h), facade(w, door));
        wall.position.set(x, y, z);
        wall.rotation.y = ry;
    }
    // a gabled roof with its ridge running north to south
    const roofPiece = (points, color) => {
        const g = new THREE.BufferGeometry().setFromPoints(points.map((p) => new THREE.Vector3(...p)));
        face(g, new THREE.MeshBasicMaterial({ color, fog: false }));
    };
    const a = [X1, EAVES, Z2], b = [X2, EAVES, Z2], c = [X2, EAVES, Z1], d = [X1, EAVES, Z1], s = [cx, RIDGE, Z2], n = [cx, RIDGE, Z1];
    roofPiece([b, c, n, b, n, s], 0x1d1418);
    roofPiece([d, a, s, d, s, n], 0x160f13);
    roofPiece([a, b, s], 0x241f26);
    roofPiece([c, d, n], 0x241f26);
}
