// ===== Upstairs hallway =====
buildFloor = 0;

const hallWallT = tex(256, 256, (g, w, h) => {
    g.fillStyle = "#34443e";
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 64) {
        g.fillStyle = "#3e4f48";
        g.fillRect(x, 0, 32, h);
    }
    noise(g, w, h, 260, 0.35);
    g.fillStyle = "#26180f";
    g.fillRect(0, h * 0.64, w, h * 0.36);
    g.fillStyle = "#150d08";
    g.fillRect(0, h * 0.64, w, 5);
}, 1, 1);

function hallMat(rx) {
    const t = hallWallT.clone();
    t.needsUpdate = true;
    t.repeat.set(rx, 1);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide, envMapIntensity: 0.5 });
}
const hallFloorT = floorT.clone();
hallFloorT.needsUpdate = true;
hallFloorT.repeat.set(1.5, 12);
plane(3, 24, new THREE.MeshStandardMaterial({ map: hallFloorT, roughness: 0.9, envMapIntensity: 0.4 }), 2, 0, -15, -Math.PI / 2, 0);
plane(1.2, 23.4, mat(null, 0x4a1c1c), 2, 0.012, -15, -Math.PI / 2, 0);
const hallCeiling = plane(3, 24, mat(null, 0x1d1816), 2, H, -15, Math.PI / 2, 0);
wallSlab(2.54, H, hallMat(0.95), HX1, H / 2, -4.27, 0, Math.PI / 2);
wallSlab(0.92, 0.7, hallMat(0.35), HX1, 2.45, -6, 0, Math.PI / 2);
wallSlab(4.08, H, hallMat(1.3), HX1, H / 2, -8.5, 0, Math.PI / 2);
wallSlab(0.92, 0.7, hallMat(0.35), HX1, 2.45, -11, 0, Math.PI / 2);
wallSlab(7.58, H, hallMat(2.5), HX1, H / 2, -15.25, 0, Math.PI / 2);
wallSlab(0.92, 0.7, hallMat(0.35), HX1, 2.45, -19.5, 0, Math.PI / 2);
// west wall, with a doorway at z -23.4..-24.8 into the nailed-up room
wallSlab(3.44, H, hallMat(1.2), HX1, H / 2, -21.68, 0, Math.PI / 2);
wallSlab(2.68, H, hallMat(0.8), HX1, H / 2, -25.66, 0, Math.PI / 2);
wallSlab(0.92, 0.7, hallMat(0.35), HX1, 2.45, -23.86, 0, Math.PI / 2);
wallSlab(2.54, H, hallMat(0.95), HX2, H / 2, -4.27, 0, -Math.PI / 2);
wallSlab(0.92, 0.7, hallMat(0.35), HX2, 2.45, -6, 0, -Math.PI / 2);
wallSlab(4.08, H, hallMat(1.3), HX2, H / 2, -8.5, 0, -Math.PI / 2);
wallSlab(0.92, 0.7, hallMat(0.35), HX2, 2.45, -11, 0, -Math.PI / 2);
wallSlab(0.94, H, hallMat(0.3), HX2, H / 2, -11.93, 0, -Math.PI / 2);
wallSlab(2.2, 0.5, hallMat(0.7), HX2, 2.55, -13.5, 0, -Math.PI / 2);
// east wall of the upper hallway, with a doorway at z -19.9..-21.5 into the guest room
wallSlab(5.3, H, hallMat(2), HX2, H / 2, -17.25, 0, -Math.PI / 2);
wallSlab(6.18, H, hallMat(2.2), HX2, H / 2, -23.91, 0, -Math.PI / 2);
wallSlab(0.92, 0.7, hallMat(0.35), HX2, 2.45, -20.36, 0, -Math.PI / 2);
box(0.1, 0.1, 2.4, wood, HX2, 2.3, -13.5);
box(0.1, 2.4, 0.1, wood, HX2, 1.2, -12.4);
box(0.1, 2.4, 0.1, wood, HX2, 1.2, -14.6);
wallSlab(3, H, hallMat(1), 2, H / 2, HZ1, 0, 0);

// hallway side of the bedroom wall (with the doorway)
wallSlab(0.95, H, hallMat(0.3), 0.975, H / 2, -D / 2 - 0.02, 0, 0);
wallSlab(0.95, H, hallMat(0.3), 3.025, H / 2, -D / 2 - 0.02, 0, 0);
wallSlab(1.1, 0.85, hallMat(0.35), 2, 2.375, -D / 2 - 0.02, 0, 0);
box(0.04, 0.15, 24, wood, HX1 + 0.02, 0.075, -15);
box(0.04, 0.15, 24, wood, HX2 - 0.02, 0.075, -15);

// locked doors: storage, study, master bedroom, bathroom

// moonlit window at the end of the hall
const endWin = holder("win", "The window is boarded from the outside.", [2, 0.95, HZ1 + 0.06]);
buildWindow(endWin);
plane(1.1, 1.5, new THREE.MeshBasicMaterial({ color: 0x14284a }), 2, 1.7, HZ1 + 0.045, 0, 0);
const moon2 = new THREE.PointLight(0x5a7fc0, 0.9, 10, 2);
moon2.position.set(2, 1.7, HZ1 + 0.9);
scene.add(moon2);

// curtains either side of the window where Elena stands, hanging in folds from a rod
const endCurtainT = tex(128, 128, (g, w, h) => {
    for (let x = 0; x < w; x++) {
        const fold = 0.5 + 0.5 * Math.sin((x / w) * Math.PI * 8);
        g.fillStyle = "rgb(" + Math.round(45 + fold * 60) + "," + Math.round(16 + fold * 22) + "," + Math.round(20 + fold * 26) + ")";
        g.fillRect(x, 0, 1, h);
    }
    noise(g, w, h, 60, 0.3);
});
const endCurtainM = new THREE.MeshStandardMaterial({ map: endCurtainT, roughness: 1, side: THREE.DoubleSide });
const endCurtains = [-1, 1].map((side) => {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 2.0), endCurtainM);
    c.position.set(2 + side * 0.7, 1.55, HZ1 + 0.12);
    scene.add(c);
    return c;
});
box(1.95, 0.04, 0.04, wood, 2, 2.56, HZ1 + 0.12);

// family portraits
function portraitTex(k) {
    return tex(200, 260, (g, w, h) => {
        g.fillStyle = "#6b5a45";
        g.fillRect(0, 0, w, h);
        const gr = g.createRadialGradient(w / 2, h * 0.4, 10, w / 2, h * 0.4, w);
        gr.addColorStop(0, "rgba(200,170,120,.35)");
        gr.addColorStop(1, "rgba(0,0,0,.7)");
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
        g.fillStyle = k.dress;
        g.beginPath();
        g.ellipse(w / 2, h * 0.95, w * 0.42, h * 0.3, 0, 0, 7);
        g.fill();
        g.fillStyle = "#cdb89a";
        g.fillRect(w / 2 - 14, h * 0.55, 28, 30);
        g.beginPath();
        g.ellipse(w / 2, h * 0.42, 36, 48, 0, 0, 7);
        g.fill();
        g.fillStyle = k.hair;
        g.beginPath();
        g.ellipse(w / 2, h * 0.34, 40, 36, 0, Math.PI, 0);
        g.fill();
        if (k.long) {
            g.fillRect(w / 2 - 42, h * 0.34, 12, 70);
            g.fillRect(w / 2 + 30, h * 0.34, 12, 70);
        }
        g.fillStyle = "#1a1210";
        g.fillRect(w / 2 - 20, h * 0.4, 10, 5);
        g.fillRect(w / 2 + 10, h * 0.4, 10, 5);
        g.fillRect(w / 2 - 8, h * 0.5 + 6, 16, 3);
        if (k.scratch) {
            for (let i = 0; i < 60; i++) {
                g.strokeStyle = Math.random() < 0.7 ? "#0b0605" : "#d2c3a0";
                g.lineWidth = 1 + Math.random() * 3;
                const x = w / 2 + (Math.random() - 0.5) * 70, y = h * 0.42 + (Math.random() - 0.5) * 95;
                g.beginPath();
                g.moveTo(x, y);
                g.lineTo(x + (Math.random() - 0.5) * 50, y + (Math.random() - 0.5) * 60);
                g.stroke();
            }
        }
        noise(g, w, h, 90, 0.3);
    });
}

function hang(t, x, y, z, ry, text) {
    const g = holder("portrait", text, [x, y, z]);
    g.rotation.y = ry;
    const fw = 0.42, fh = 0.55, fm = mat(null, 0x2a1a10, 0.6);
    box(fw + 0.07, 0.035, 0.04, fm, 0, fh / 2 + 0.017, 0, g);
    box(fw + 0.07, 0.035, 0.04, fm, 0, -fh / 2 - 0.017, 0, g);
    box(0.035, fh, 0.04, fm, -fw / 2 - 0.017, 0, 0, g);
    box(0.035, fh, 0.04, fm, fw / 2 + 0.017, 0, 0, g);
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.2, roughness: 0.6 }));
    pm.position.z = 0.02;
    g.add(pm);
}
const kMan = { dress: "#1c1c24", hair: "#2a1d12" }, kWoman = { dress: "#3a1e1e", hair: "#120a08", long: true, scratch: true }, kGran = { dress: "#2a2a2a", hair: "#b8b8b8" }, kChild = { dress: "#c9c2b8", hair: "#2a1810", long: true };
hang(portraitTex(kMan), HX1 + 0.04, 1.6, -4.3, Math.PI / 2, "A stern man in a dark suit. The eyes follow you.");
hang(portraitTex(kWoman), HX1 + 0.04, 1.6, -8.5, Math.PI / 2, "Her face has been scratched away.");
hang(portraitTex(kChild), HX1 + 0.04, 1.6, -13.2, Math.PI / 2, "A little girl. Lily?");
hang(portraitTex(kGran), HX2 - 0.04, 1.6, -4.3, -Math.PI / 2, "An old woman. The frame is covered in dust.");
hang(familyPhotoTex, HX2 - 0.04, 1.6, -8.5, -Math.PI / 2, "The same photograph as in the bedroom. The mother’s face is gone.");

// ceiling lights
const hallL = [-5.5, -10.5, -16.5, -22].map(z => {
    const l = new THREE.PointLight(0xffb070, 0.4, 7, 2);
    l.position.set(2, 2.45, z);
    scene.add(l);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }));
    b.position.copy(l.position);
    scene.add(b);
    return { l, b, off: false };
});

// Elena (faceless, long black hair) – quiet silhouette at the end of the hall
const elena = new THREE.Group();
const em = [];
const emat = (c, e) => {
    const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, transparent: true, opacity: 0, emissive: e || 0, side: THREE.DoubleSide });
    em.push(m);
    return m;
};
const eadd = (geo, m, x, y, z) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    elena.add(o);
    return o;
};
const dressM = emat(0x1d1717), skinM = emat(0xcfc4bc, 0x181614), hairM = emat(0x050404);
eadd(new THREE.ConeGeometry(0.3, 1.2, 18), dressM, 0, 0.6, 0);
eadd(new THREE.CylinderGeometry(0.14, 0.22, 0.5, 14), dressM, 0, 1.35, 0);
eadd(new THREE.CylinderGeometry(0.04, 0.05, 0.12, 10), skinM, 0, 1.64, 0);
eadd(new THREE.SphereGeometry(0.11, 16, 16), skinM, 0, 1.77, 0);
const elenaHair = [eadd(new THREE.SphereGeometry(0.13, 16, 16), hairM, 0, 1.79, 0), eadd(new THREE.CylinderGeometry(0.13, 0.17, 0.62, 16, 1, true), hairM, 0, 1.5, 0)];
for (const sd of [-1, 1]) {
    const a = eadd(new THREE.CylinderGeometry(0.04, 0.032, 0.75, 10), dressM, sd * 0.25, 1.18, 0);
    a.rotation.z = sd * 0.1;
    eadd(new THREE.SphereGeometry(0.045, 10, 10), skinM, sd * 0.29, 0.78, 0);
}
// Elena's face, only visible once she is freed from the demon (the good ending).
const eyeM = emat(0x1a1210);
const elenaFace = [];
for (const side of [-1, 1]) {
    elenaFace.push(eadd(new THREE.SphereGeometry(0.012, 8, 8), eyeM, side * 0.04, 1.79, 0.108));
}
const smile = eadd(new THREE.TorusGeometry(0.03, 0.004, 6, 12, Math.PI), eyeM, 0, 1.745, 0.108);
smile.rotation.z = Math.PI;
elenaFace.push(smile);
elenaFace.forEach((m) => (m.visible = false));

function setElenaFreed(freed) {
    elenaHair.forEach((m) => (m.visible = !freed));
    elenaFace.forEach((m) => (m.visible = freed));
    dressM.color.setHex(freed ? 0x5a6a8a : 0x1d1717);
}

elena.position.set(2, 0, HZ1 + 1.6);
scene.add(elena);
const hall = { s: 0, t: 0, power: true, said: false };

function hallUpdate(dt, t) {
    // the curtains stir a little, though the window is boarded
    endCurtains.forEach((c, i) => (c.rotation.y = Math.sin(t * 0.9 + i * 2) * 0.06));
    const z = cam.position.z;
    hallScareUpdate(dt, z);
    if (hall.s === 0 && z < -6.2) {
        hall.s = 1;
        hall.t = 0;
        hall.power = false;
        // she stands at the window with her back to you, where the next scene finds her
        elena.position.set(2, 0, HZ1 + 0.5);
        elena.rotation.set(0, Math.PI, 0);
        thud();
        flick();
        rampHum(0.05, 2);
    } else if (hall.s === 1) {
        hall.t += dt;
        if (hall.t > 1.5) {
            hall.s = 2;
            hall.t = 0;
        }
    } else if (hall.s === 2) {
        hall.t += dt;
        const f = Math.min(1, hall.t / 2.5);
        em.forEach(m => m.opacity = f);
        if (!hall.said && hall.t > 1.2) {
            hall.said = true;
            say("That’s not my mommy anymore.", 5000);
        }
        const d = Math.hypot(cam.position.x - 2, z - (HZ1 + 1.6));
        if (d < 6 || hall.t > 16) {
            hall.s = 3;
            hall.t = 0;
            thud();
            flick();
            em.forEach(m => m.opacity = 1); // she stays where she is
            rampHum(0.012, 3);
        }
    } else if (hall.s === 3) {
        hall.t += dt;
        if (hall.t > 0.6) {
            hall.power = true;
        }
        if (hall.t > 3) {
            hall.s = 4;
        }
    }
    hallL.forEach((o, i) => {
        const on = hall.power && !o.off;
        o.l.intensity = on ? 0.4 + Math.sin(t * 17 + i * 2) * 0.05 + (Math.random() < 0.015 ? -0.3 : 0) : 0;
        o.b.visible = on;
    });
    const k = Math.max(0, Math.min(1, (-z - 2.5) / 4));
    if (!netherActive) scene.fog.density = 0.14 - 0.065 * k; // the Netherworld keeps its own fog
}

// ---- the long part of the hallway (z -15..-27): portraits, locked rooms, windows and a bench
hang(portraitTex(kMan), HX1 + 0.04, 1.6, -16.8, Math.PI / 2, "A man in a dark suit. His eyes have been painted over, many times.");
hang(portraitTex(kGran), HX1 + 0.04, 1.6, -26, Math.PI / 2, "An old woman with her hand raised, as if telling you to go back.");
hang(portraitTex(kWoman), HX2 - 0.04, 1.6, -16.9, -Math.PI / 2, "Her face has been scratched away.");
hang(portraitTex(kChild), HX2 - 0.04, 1.6, -25.8, -Math.PI / 2, "A little girl. Every portrait of her is closer to the edge of the frame than the last.");
const guestDoor = hinged("gdoor", HX2, 0, -19.9, "z", -1.6);
const nailDoor = hinged("ndoor", HX1, 0, -23.4, "z", 1.6);

// A window set into the hallway wall, with a faint blue glow behind it.
function hallWindow(x, z, facing) {
    const g = holder("win", "Moonlight through broken glass. There is only fog outside.", [x, 0.95, z]);
    buildWindow(g);
    g.rotation.y = facing;
    plane(0.9, 1.3, new THREE.MeshBasicMaterial({ color: 0x14284a }), x - Math.sign(facing) * 0.015, 1.7, z, 0, facing);
}

const bench = holder("bench", "A long bench. The cushion is pressed down at one end, as if someone has been sitting here.", [3.1, 0, -23.2]);
box(0.4, 0.06, 1.3, mat(null, 0x4a2a2a, 0.9), 0, 0.45, 0, bench);
for (const z of [-0.55, 0.55]) box(0.34, 0.45, 0.06, wood, 0, 0.225, z, bench);
obs(2.9, 3.3, -23.85, -22.55);

// The lights go out one by one behind you as you walk deeper into the hallway.
const hallEvt = { s: 0, t: 0, steps: 0 };
function hallScareUpdate(dt, z) {
    if (hallEvt.s === 0 && z < -17.5) {
        hallEvt.s = 1;
        hallEvt.t = 0;
    }
    if (hallEvt.s !== 1) return;
    hallEvt.t += dt;
    hallL.forEach((o, i) => {
        if (i < 3 && hallEvt.t > 0.8 + i * 1.2 && !o.off) {
            o.off = true;
            pulse(70, 0.2);
        }
    });
    if (hallEvt.t > 1.5 + hallEvt.steps * 0.5 && hallEvt.t < 6) {
        hallEvt.steps++;
        pulse(55, 0.15);
    }
    if (hallEvt.t > 6 && hallEvt.t < 6.1) {
        thud();
        say("Lily: “Keep walking. Don’t look back.”", 4000);
    }
    if (hallEvt.t > 11) {
        hallEvt.s = 2;
        hallL.forEach((o) => (o.off = false));
    }
}
