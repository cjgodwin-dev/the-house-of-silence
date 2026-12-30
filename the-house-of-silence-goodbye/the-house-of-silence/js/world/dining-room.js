// ===== Dining room details =====
buildFloor = 1;

let dinDark = false, dinLit = 0;
const dinEvt = { a: 0, t: 0 };

// rug under the table
makeRug(10.75, -2.99, -7.5, 2.4, 3.4, "#4a1c24");

// head-of-table chair (Lily’s mother’s seat)
const headChair = holder("chair", "The chair at the head of the table. The seat cushion is still dented.", [10.75, -3, -9.05]);
buildChair(headChair);
dChairs.push(headChair);

// chandelier
const chand = new THREE.Group();
chand.position.set(10.75, -0.8, -7.5);
scene.add(chand);
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.02, 6, 20), mat(null, 0x3a3028, 0.4));
ring.rotation.x = Math.PI / 2;
chand.add(ring);
const chn = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.6, 6), mat(null, 0x3a3028));
chn.position.y = 0.3;
chand.add(chn);
const cFlames = [];
for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3, c = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.1, 6), mat(null, 0xcfc4a8));
    c.position.set(Math.cos(a) * 0.35, 0.05, Math.sin(a) * 0.35);
    chand.add(c);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffb050 }));
    f.position.set(c.position.x, 0.12, c.position.z);
    chand.add(f);
    cFlames.push(f);
}

// table candles (they light themselves when you walk in)
const dFlames = [];
for (const z of [-7.9, -7.4, -6.9]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8), mat(null, 0xcfc4a8));
    c.position.set(10.75, -2.1, z);
    scene.add(c);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffb050 }));
    f.position.set(10.75, -1.97, z);
    f.visible = false;
    scene.add(f);
    dFlames.push(f);
}

// Elena’s handbag at the head of the table
const bag = holder("bag", "Elena’s handbag. Inside: a hospital wristband for a newborn, and one small child’s shoe.", [10.75, -2.21, -8.4]);
box(0.3, 0.2, 0.14, mat(null, 0x4a2a1a, 0.6), 0, 0.1, 0, bag);
box(0.06, 0.04, 0.02, mat(null, 0xa88a3a, 0.3), 0, 0.15, 0.08, bag);

// china cabinet on the west wall
const side = holder("sideboard", "A china cabinet. Every plate inside is cracked straight down the middle.", [7.75, -3, -7.5]);
box(0.4, 0.95, 1.9, wood, 0, 0.475, 0, side);
box(0.3, 0.95, 1.7, wood, 0.05, 1.45, 0, side);
for (let i = 0; i < 5; i++) {
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 16), mat(null, 0xc9c2b4, 0.5));
    pl.rotation.z = Math.PI / 2;
    pl.position.set(0.21, 1.3 + (i % 2) * 0.4, -0.6 + i * 0.3);
    side.add(pl);
}
const dphotoT = tex(128, 100, (g, w, h) => {
    g.fillStyle = "#cbb99a";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#3a2a1e";
    [[34, 26], [64, 22], [92, 32]].forEach(([x, hh], i) => {
        g.beginPath();
        g.arc(x, 28, 9, 0, 7);
        g.fill();
        g.fillRect(x - 8, 38, 16, hh + 14);
    });
    g.fillStyle = "#111";
    g.fillRect(24, 16, 20, 26);
    noise(g, w, h, 40, 0.3);
});
const dphoto = holder("dphoto", "A family dinner: a father, a mother and little Lily. The father’s face has been cut out with a knife.", [7.85, -2.02, -7.9]);
const dpm = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.2), new THREE.MeshStandardMaterial({ map: dphotoT, roughness: 0.8 }));
dpm.rotation.y = Math.PI / 2;
dpm.position.set(0.02, 0.12, 0);
dphoto.add(dpm);
box(0.02, 0.24, 0.3, wood, 0, 0.12, 0, dphoto);

// window with curtains on the east wall
const dwin = holder("win", "Moonlight through broken glass. The curtains have been torn down.", [13.94, -2.05, -7.5]);
buildWindow(dwin);
dwin.rotation.y = -Math.PI / 2;
plane(0.9, 1.2, new THREE.MeshBasicMaterial({ color: 0x14284a }), 13.955, -1.4, -7.5, 0, -Math.PI / 2);
box(0.06, 1.8, 0.35, mat(null, 0x4a1c1c, 0.9), 13.94, -1.6, -8.25);
box(0.06, 1.8, 0.35, mat(null, 0x4a1c1c, 0.9), 13.94, -1.6, -6.75);

// portraits
hang(portraitTex(kMan), 8.05, -1.4, -9.96, 0, "The master of the house. His eyes have been gouged out.");
hang(portraitTex(kChild), 10.45, -1.4, -5.04, Math.PI, "A little girl in a white dress. The glass is cracked.");
hang(portraitTex(kGran), 13.96, -1.4, -9.0, -Math.PI / 2, "An old woman. She is the only one still smiling.");
hang(portraitTex(kWoman), 13.96, -1.4, -6.0, -Math.PI / 2, "Her face has been scratched away.");

// scares: candles ignite by themselves; later every chair turns to face you
function dinEvtB() {
    dinDark = true;
    flick();
    thud();
    dFlames.forEach(f => f.visible = false);
    cFlames.forEach(f => f.visible = false);
    setTimeout(() => {
        dChairs.forEach(c => c.userData.turn = 1);
        dinDark = false;
        pulse(70, 0.3);
        say("Chairs scrape across the floor. Every one of them turns to face you.", 4500);
    }, 1200);
}

function dinUpdate(dt) {
    const px = cam.position.x, pz = cam.position.z;
    if (dinEvt.a === 0 && px > 7.85 && px < 13.7 && pz > -9.6 && pz < -5.4) {
        dinEvt.a = 1;
        dinEvt.t = 0;
    }
    if (dinEvt.a === 1) {
        dinEvt.t += dt;
        dFlames.forEach((f, i) => {
            if (dinEvt.t > 0.6 * (i + 1) && !f.visible) {
                f.visible = true;
                tick(260);
            }
        });
        if (dinEvt.t > 2.6) {
            dinEvt.a = 2;
            dinLit = 0.15;
            say("Lily: “Mommy always sat there.”", 4000);
        }
    }
    dChairs.forEach(c => {
        if (c.userData.turn) {
            const tg = Math.atan2(px - c.position.x, pz - c.position.z);
            let d = tg - c.rotation.y;
            while (d > Math.PI) {
                d -= 2 * Math.PI;
            }
            while (d < -Math.PI) {
                d += 2 * Math.PI;
            }
            c.rotation.y += d * Math.min(1, dt * 3);
        }
    });
}
