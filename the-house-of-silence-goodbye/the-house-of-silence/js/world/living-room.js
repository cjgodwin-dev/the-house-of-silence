// ===== Living room =====
buildFloor = 1;

plane(4, 6, ffM, 5.5, -3, -9.4, -Math.PI / 2, 0);
plane(4, 6, ceM, 5.5, -0.2, -9.4, Math.PI / 2, 0);
studyWall(2.2, 2.8, 3.5, -1.6, -7.5, Math.PI / 2);
studyWall(1.6, 0.7, 3.5, -0.55, -9.4, Math.PI / 2);
studyWall(2.2, 2.8, 3.5, -1.6, -11.3, Math.PI / 2);
box(0.05, 2.1, 0.05, wood, 3.5, -1.95, -8.6);
box(0.05, 2.1, 0.05, wood, 3.5, -1.95, -10.2);
box(0.05, 0.05, 1.65, wood, 3.5, -0.925, -9.4); // wooden head across the doorway
studyWall(4, 2.8, 5.5, -1.6, -6.4, Math.PI);
makeRug(5.2, -2.99, -9.4, 2.4, 2.8, "#3a2a3a");

// old television on a low cabinet (animated screen)
const tvC = document.createElement("canvas");
tvC.width = 128;
tvC.height = 96;
const tvG = tvC.getContext("2d");
const tvTex = new THREE.CanvasTexture(tvC);
tvTex.minFilter = tvTex.magFilter = THREE.NearestFilter;
let tvMode = 0, tvT = 0;
const livEvt = { s: 0, t: 0 };
const tcab = holder("tcab", "A low cabinet. The drawers are full of unlabeled video tapes.", [3.8, -3, -11.3]);
box(0.5, 0.5, 1.2, wood, 0, 0.25, 0, tcab);
obs(3.5, 4.1, -11.9, -10.7);
const tv = holder("tv", "", [3.8, -2.5, -11.3]);
box(0.45, 0.5, 0.6, mat(null, 0x3a3028, 0.6), 0, 0.25, 0, tv);
const tvS = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.3), new THREE.MeshBasicMaterial({ map: tvTex }));
tvS.rotation.y = Math.PI / 2;
tvS.position.set(0.226, 0.27, 0);
tv.add(tvS);
for (const sd of [-1, 1]) {
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.4, 5), mat(null, 0x888888, 0.4));
    a.position.set(0, 0.7, sd * 0.1);
    a.rotation.x = sd * 0.5;
    tv.add(a);
}

// sofa facing the TV, coffee table, side table with lamp
const sofa = holder("sofa", "A sofa under a dusty sheet. The cushion is still warm.", [5.9, -3, -11.3]);
const sm = mat(null, 0x4a3a30, 0.9);
box(0.8, 0.42, 2.0, sm, 0, 0.21, 0, sofa);
box(0.2, 0.62, 2.0, sm, 0.5, 0.73, 0, sofa);
box(0.8, 0.3, 0.2, sm, 0, 0.55, -1.0, sofa);
box(0.8, 0.3, 0.2, sm, 0, 0.55, 1.0, sofa);
obs(5.4, 6.5, -12.3, -10.3);
const ctab = holder("ctab", "A coffee table. Four rings on it, as if from four cups.", [4.9, -3, -11.3]);
box(0.5, 0.04, 0.9, wood, 0, 0.4, 0, ctab);
for (const a of [-0.2, 0.2]) {
    for (const b of [-0.4, 0.4]) {
        box(0.04, 0.4, 0.04, wood, a, 0.2, b, ctab);
    }
}
obs(4.6, 5.2, -11.8, -10.8);
const stab = holder("stab", "A side table. A child’s hair ribbon is tied around the lamp.", [7.0, -3, -7.0]);
box(0.4, 0.5, 0.4, wood, 0, 0.25, 0, stab);
obs(6.8, 7.2, -7.2, -6.8);
const llamp = holder("lamp", "The lamp turns itself on and off.", [7.0, -2.5, -7.0]);
buildLamp(llamp);

// fireplace with family photographs on the mantel
const fire = holder("fire", "The fireplace is full of ash. Something small and burned lies in it: a tiny shoe.", [5.5, -3, -6.6]);
box(1.6, 1.15, 0.4, stoneM, 0, 0.575, 0, fire);
box(0.8, 0.6, 0.1, mat(null, 0x050505), 0, 0.35, -0.2, fire);
box(1.8, 0.06, 0.5, wood, 0, 1.18, 0, fire);
obs(4.7, 6.3, -6.9, -6.3);

function famTex(v) {
    return tex(128, 100, (g, w, h) => {
        g.fillStyle = "#cbb99a";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#3a2a1e";
        const f = v === 1 ? [[40, 34], [88, 30]] : [[34, 28], [64, 24], [92, 32]];
        f.forEach(([x, hh]) => {
            g.beginPath();
            g.arc(x, 28, 9, 0, 7);
            g.fill();
            g.fillRect(x - 8, 38, 16, hh + 14);
        });
        if (v === 2) {
            g.fillStyle = "#050505";
            g.fillRect(98, 10, 14, 80);
            g.beginPath();
            g.arc(105, 12, 9, 0, 7);
            g.fill();
            g.fillStyle = "#ff2010";
            g.fillRect(102, 11, 2, 2);
            g.fillRect(106, 11, 2, 2);
        }
        noise(g, w, h, 40, 0.3);
    });
}
const mantelPhotos = [
    [5.0, 0, "A family photograph: a father, a mother and little Lily. Everyone is smiling."],
    [5.5, 1, "The same family, a year later. A gap where a child should be standing."],
    [6.0, 2, "The mother alone, and behind her, in the dark, a tall shape with its head too close to the ceiling."],
];
mantelPhotos.forEach(([x, v, tx]) => {
    const ph = holder("lphoto", tx, [x, -1.8, -6.76]);
    box(0.24, 0.19, 0.02, wood, 0, 0.1, 0, ph);
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.15), new THREE.MeshStandardMaterial({ map: famTex(v), roughness: 0.8 }));
    pm.rotation.y = Math.PI;
    pm.position.set(0, 0.1, -0.012);
    ph.add(pm);
});
hang(portraitTex(kChild), 5.5, -1.1, -6.46, Math.PI, "A portrait of a little girl above the fireplace. Her eyes are wet.");

// lights
const livL = new THREE.PointLight(0xffb070, 0.35, 8, 2);
livL.position.set(5.5, -0.8, -9.4);
scene.add(livL);
const tvL = new THREE.PointLight(0x7aa0ff, 0, 6, 2);
tvL.position.set(4.3, -2.0, -11.3);
scene.add(tvL);

// TV drawing and sound
function tvDraw() {
    const g = tvG, w = 128, h = 96;
    if (tvMode === 0) {
        g.fillStyle = "#0b0d10";
        g.fillRect(0, 0, w, h);
    } else if (tvMode === 3) {
        g.fillStyle = "#6f6048";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#4a3e2e";
        g.fillRect(0, 70, w, 26);
        g.fillStyle = "#2a1e14";
        g.fillRect(96, 18, 26, 60);
        g.fillStyle = "#d8cfc0";
        g.beginPath();
        g.arc(30, 48, 7, 0, 7);
        g.fill();
        g.fillStyle = "#c9c2b8";
        g.beginPath();
        g.moveTo(30, 55);
        g.lineTo(20, 84);
        g.lineTo(40, 84);
        g.fill();
        g.fillStyle = "#d8a0a0";
        g.fillRect(52, 66, 24, 12);
        for (let i = 0; i < 3; i++) {
            g.fillStyle = "#f0e0a0";
            g.fillRect(56 + i * 7, 60, 2, 6);
            g.fillStyle = "#ffb050";
            g.fillRect(56 + i * 7, 58, 2, 2);
        }
        const k = Math.min(1, tvT / 8), fx = 112 - k * 40, fw = 6 + k * 10;
        g.fillStyle = "#050505";
        g.fillRect(fx - fw / 2, 22, fw, 56);
        g.beginPath();
        g.arc(fx, 20, fw * 0.7, 0, 7);
        g.fill();
        if (tvT > 5) {
            g.fillStyle = "#ff2010";
            g.fillRect(fx - 2, 19, 1.5, 1.5);
            g.fillRect(fx + 1, 19, 1.5, 1.5);
        }
    } else {
        const img = g.createImageData(w, h);
        for (let i = 0; i < img.data.length; i += 4) {
            const v = Math.random() * 255 | 0;
            img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
            img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        if (tvMode === 2) {
            g.fillStyle = "rgba(0,0,0,.92)";
            g.fillRect(52, 14, 24, 70);
            g.beginPath();
            g.arc(64, 14, 11, 0, 7);
            g.fill();
            g.fillStyle = "#fff";
            g.fillRect(60, 12, 3, 2);
            g.fillRect(66, 12, 3, 2);
        }
    }
    g.fillStyle = "rgba(0,0,0,.18)";
    for (let y = 0; y < h; y += 2) {
        g.fillRect(0, y, w, 1);
    }
    tvTex.needsUpdate = true;
}

function livUpdate(dt, t) {
    const px = cam.position.x, pz = cam.position.z, y = cam.position.y;
    if (livEvt.s === 0 && y < -0.5 && px > 3.85 && px < 7.15 && pz > -12.05 && pz < -6.75) {
        livEvt.s = 1;
        livEvt.t = 0;
        tvMode = 1;
        hissOn();
        flick();
        say("The television switches itself on.", 3000);
    } else if (livEvt.s === 1) {
        livEvt.t += dt;
        if (livEvt.t > 3) {
            livEvt.s = 2;
            tvMode = 2;
            thud();
            flick();
            setTimeout(() => {
                if (tvMode === 2) {
                    tvMode = 1;
                }
                say("Lily: “He’s always watching.”", 4000);
            }, 1400);
        }
    }
    if (tvMode === 3) {
        tvT += dt;
        if (tvT > 9) {
            tvMode = 1;
        }
    }
    if (tvMode > 0) {
        tvDraw();
    }
    const d = Math.hypot(px - 3.8, pz + 11.3), near = y < -0.5 ? Math.max(0, 1 - d / 9) : 0;
    setHiss(tvMode === 0 ? 0 : (tvMode === 3 ? 0.012 : 0.03) * near);
    tvL.intensity = tvMode === 0 ? 0 : 0.2 + Math.random() * 0.15;
    livL.intensity = ffk * (0.32 + Math.sin(t * 10) * 0.04 + (Math.random() < 0.012 ? -0.25 : 0));
}
