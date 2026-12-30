// ===== The study =====
buildFloor = 0;

let hasDiary = false;
const studyDoor = hinged("sdoor", HX2, 0, -5.54, "z", -1.6);

function studyWall(w, h, x, y, z, ry, rx) {
    const t = wallT.clone();
    t.needsUpdate = true;
    t.repeat.set(w / 2.3, h / 1.9);
    return wallSlab(w, h, new THREE.MeshStandardMaterial({ map: t, color: 0x7a6a5a, roughness: 0.9, side: THREE.DoubleSide, envMapIntensity: 0.5 }), x, y, z, rx || 0, ry || 0);
}
const sfT = floorT.clone();
sfT.needsUpdate = true;
sfT.repeat.set(2, 3);
plane(4, 6, new THREE.MeshStandardMaterial({ map: sfT, roughness: 0.9, envMapIntensity: 0.4 }), 5.5, 0, -6.5, -Math.PI / 2, 0);
plane(4, 6, mat(null, 0x1d1816), 5.5, H, -6.5, Math.PI / 2, 0);
studyWall(6, H, 7.5, H / 2, -6.5, -Math.PI / 2);
studyWall(4, H, 5.5, H / 2, -9.5, 0);
studyWall(4, H, 5.5, H / 2, -3.5, Math.PI);

// desk and chair
const sdesk = holder("desk", "A heavy desk covered in dust.", [7.05, 0, -6.5]);
buildDesk(sdesk);
obs(6.6, 7.5, -7.3, -5.7);
const schair = holder("chair", "The chair is pushed back, as if someone just stood up.", [6.1, 0, -6.5]);
buildChair(schair);
schair.rotation.y = Math.PI / 2;
obs(5.9, 6.3, -6.7, -6.3);

// papers on the desk
const report = holder("report", "", [7.0, 0.81, -6.95], [0.4, 0.15, 0.4]);
box(0.22, 0.012, 0.3, mat(null, 0xd8d0bc), 0, 0, 0, report);
const diary = holder("diary", "", [7.0, 0.82, -6.1], [0.4, 0.15, 0.4]);
box(0.2, 0.035, 0.28, mat(null, 0x4a2418), 0, 0, 0, diary);
box(0.02, 0.036, 0.28, mat(null, 0x2a120c), -0.09, 0, 0, diary);

// bookcase with books + locked cabinet
box(2.2, 2.2, 0.35, wood, 5.0, 1.1, -9.3);
obs(3.9, 6.1, -9.5, -9.1);
for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 14; i++) {
        const bh = 0.28 + Math.random() * 0.12;
        box(0.06, bh, 0.22, mat(null, new THREE.Color().setHSL(Math.random() * 0.08, 0.4, 0.12 + Math.random() * 0.12)), 4.05 + i * 0.14, 0.45 + r * 0.6 + bh / 2, -9.12);
    }
}
const cab = holder("cabinet", "A locked cabinet. The brass lock has no key.", [6.75, 0, -9.2]);
box(0.9, 1.8, 0.45, mat(null, 0x2a1a10), 0, 0.9, 0, cab);
box(0.04, 0.1, 0.04, mat(null, 0xa88a3a), 0.2, 0.9, 0.24, cab);
obs(6.3, 7.2, -9.5, -8.9);
const studyL = new THREE.PointLight(0xffa860, 0.5, 7, 2);
studyL.position.set(5.5, 2.3, -6.5);
scene.add(studyL);

function studyUpdate(t) {
    studyL.intensity = 0.45 + Math.sin(t * 13) * 0.05 + (Math.random() < 0.01 ? -0.3 : 0);
}
