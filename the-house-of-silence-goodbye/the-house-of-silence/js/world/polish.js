// ===== Visual polish: aged wallpaper, true-to-size textures, wall trim, softer darkness =====
// Loaded after every room has been built.
{
    // damask wallpaper with stains and cracks; one tile covers 2 x 2 metres
    const c = document.createElement("canvas");
    c.width = c.height = 1024;
    const g = c.getContext("2d");
    const blob = (x, y, r, color) => {
        const s = g.createRadialGradient(x, y, 0, x, y, r);
        s.addColorStop(0, color);
        s.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = s;
        g.fillRect(x - r, y - r, r * 2, r * 2);
    };
    g.fillStyle = "#7d505c";
    g.fillRect(0, 0, 1024, 1024);
    g.fillStyle = "#86596544";
    for (let x = 0; x < 1024; x += 128) g.fillRect(x, 0, 56, 1024);
    g.fillStyle = "rgba(205,165,140,0.22)";
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const x = col * 128 + (row % 2) * 64 + 28, y = row * 128 + 64;
            for (let p = 0; p < 6; p++) {
                g.beginPath();
                g.ellipse(x + Math.cos(p * 1.047) * 15, y + Math.sin(p * 1.047) * 22, 7, 15, p * 1.047 + 1.57, 0, 7);
                g.fill();
            }
        }
    }
    for (let i = 0; i < 9000; i++) {
        g.fillStyle = i % 2 ? "rgba(0,0,0,0.09)" : "rgba(255,230,210,0.05)";
        g.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2 + Math.random() * 5);
    }
    for (let i = 0; i < 16; i++) blob(100 + Math.random() * 824, 100 + Math.random() * 824, 40 + Math.random() * 90, "rgba(40,20,5,0.28)");
    g.strokeStyle = "rgba(20,8,8,0.55)";
    g.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
        let x = 100 + Math.random() * 824, y = 100 + Math.random() * 700;
        g.beginPath();
        g.moveTo(x, y);
        for (let s = 0; s < 14; s++) g.lineTo((x += Math.random() * 16 - 8), (y += 4 + Math.random() * 10));
        g.stroke();
    }

    const wallImage = wallT.image, floorImage = floorT.image;
    const trimMat = mat(woodT, 0xb09080, 0.7);
    const meshes = [];
    scene.updateMatrixWorld(true);
    scene.traverse((o) => o.isMesh && meshes.push(o));
    const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
    for (const o of meshes) {
        const maps = [].concat(o.material).map((m) => m.map).filter(Boolean);
        // walls that share a material already carry the new image by the time we reach them
        const wall = maps.find((m) => m.image === wallImage || m.image === c);
        const map = wall || maps.find((m) => m.image === floorImage);
        if (!map) continue;
        const size = wall ? 2 : 2.4; // metres per tile, the same on every surface
        const p = o.geometry.parameters || {};
        const geo = o.geometry.clone(), pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv;
        nm.getNormalMatrix(o.matrixWorld);
        for (let i = 0; i < pos.count; i++) {
            v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
            n.fromBufferAttribute(nor, i).applyMatrix3(nm);
            if (Math.abs(n.y) > 0.7) uv.setXY(i, v.x / size, v.z / size);
            else uv.setXY(i, (Math.abs(n.x) > Math.abs(n.z) ? v.z : v.x) / size, v.y / size);
        }
        o.geometry = geo;
        map.repeat.set(1, 1);
        if (wall) {
            map.image = c;
            map.anisotropy = renderer.capabilities.getMaxAnisotropy();
            map.needsUpdate = true;
            // skirting board on full-height panels, crown moulding on those and on the pieces above doorways
            if (p.depth === WALL_THICKNESS && p.width >= 0.4 && !o.rotation.x) {
                if (p.height >= 2) box(p.width, 0.14, 0.09, trimMat, 0, -p.height / 2 + 0.07, 0, o);
                box(p.width, 0.1, 0.11, trimMat, 0, p.height / 2 - 0.05, 0, o);
            }
        }
    }

    // see further: thinner fog, a wider and softer flashlight, a little more fill light
    scene.fog.density = 0.075;
    fl.angle = 0.75;
    fl.penumbra = 0.85;
    fl.distance = 18;
    const lightingBefore = lightingUpdate;
    lightingUpdate = (dt, t) => {
        lightingBefore(dt, t);
        if (!netherActive) ambL.intensity *= 1.3;
    };
}
