// ===== Lily's bedroom: the starting room =====
// ---- walls, floor and ceiling
buildFloor = 0;

const wm = mat(wallT);
wm.side = THREE.DoubleSide;
plane(W, D, mat(floorT), 0, 0, 0, -Math.PI / 2, 0);
plane(W, D, mat(null, 0x2a2220), 0, H, 0, Math.PI / 2, 0);

function wallPiece(w, h, x, y, z, ry) {
    const t = wallT.clone();
    t.needsUpdate = true;
    t.repeat.set(3 * w / W, 1.5 * h / H);
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide, envMapIntensity: 0.5 });
    return wallSlab(w, h, m, x, y, z, 0, ry || 0);
}

// The north wall has a doorway: a left piece, a right piece and a lintel above.
wallPiece(4.95, H, -1.025, H / 2, -D / 2);
wallPiece(0.95, H, 3.025, H / 2, -D / 2);
wallPiece(1.1, 0.85, 2, 2.375, -D / 2); // doorway 1.95 m tall
wallSlab(W, H, wm, 0, H / 2, D / 2, 0, Math.PI);
wallPiece(D, H, -W / 2, H / 2, 0, Math.PI / 2); // west wall
wallSlab(D, H, wm, W / 2, H / 2, 0, 0, -Math.PI / 2);

// skirting boards
box(W, 0.15, 0.04, wood, 0, 0.075, -D / 2 + 0.02);
box(W, 0.15, 0.04, wood, 0, 0.075, D / 2 - 0.02);
box(0.04, 0.15, D, wood, -W / 2 + 0.02, 0.075, 0);
box(0.04, 0.15, D, wood, W / 2 - 0.02, 0.075, 0);

// ---- furniture
makeRug(0, 0.012, 0.2, 2.8, 3.4, "#5a1c1c");
const bed = holder("bed", "The sheets are still warm.", [-2.8, 0, 0.4]);
buildBed(bed);
obs(-3.5, -2.1, -0.7, 1.5);
const teddy = holder("teddy", "The teddy bear is missing a button eye.", [-2.8, 0.62, -0.2]);
buildTeddy(teddy);
const wardrobe = holder("ward", "Something shifts inside. Then nothing.", [-1.4, 0, -2.55]);
buildWardrobe(wardrobe);
obs(-2.1, -0.7, -3, -2.1);
const desk = holder("desk", "Crayons worn down to stubs.", [3.05, 0, 1.2]);
buildDesk(desk);
obs(2.6, 3.5, 0.4, 2);
const chair = holder("chair", "The chair has been dragged away from the desk.", [2.2, 0, 1.2]);
buildChair(chair);
chair.rotation.y = Math.PI / 2 + 0.3;
obs(2.0, 2.4, 1.0, 1.4);

// The toy chest holds the bedroom key. Its lid opens when the player searches it.
const toyChest = holder("toy", "A wooden chest.", [0.5, 0, 2.55]);
box(1, 0.5, 0.7, mat(null, 0x5a3a2a), 0, 0.25, 0, toyChest);
const lid = new THREE.Group();
lid.position.set(0, 0.5, 0.35);
toyChest.add(lid);
box(1.02, 0.06, 0.74, mat(null, 0x6a4632), 0, 0, -0.37, lid);
obs(0, 1, 2.2, 2.9);
const bedsideTable = holder("table", "A bedside table. A child’s hair ribbon lies on it.", [-3.25, 0, -1.15]);
buildBedsideTable(bedsideTable);
obs(-3.45, -3.05, -1.35, -0.95);
const lamp = holder("lamp", "The bulb flickers. It’s still warm.", [-3.25, 0.55, -1.15]);
buildLamp(lamp);
const lampLight = new THREE.PointLight(0xffa860, 0.9, 6, 2);
lampLight.position.set(-3.25, 0.93, -1.15);
scene.add(lampLight);
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffc080 }));
bulb.position.copy(lampLight.position);
scene.add(bulb);

// ---- the window on the east wall (with a faint blue glow behind it)
plane(0.9, 1.4, new THREE.MeshBasicMaterial({ color: 0x0a1830 }), W / 2 - 0.045, 1.7, -1, 0, -Math.PI / 2);
const bedroomWindow = holder("win", "The glass is broken. From the inside.", [3.45, 0.95, -1]);
buildWindow(bedroomWindow);
bedroomWindow.rotation.y = -Math.PI / 2;

// ---- the door to the hallway (locked until the key is found)
const bedroomDoor = hinged("door", 1.5, 0, -D / 2, "x", -1.7);
// lower frame and leaf to match the doorway; the frame stays in the wall instead of swinging with the door
const [bedroomFrame, bedroomLeaf] = bedroomDoor.g.children;
bedroomFrame.scale.y = bedroomLeaf.scale.y = 1.95 / 2.1;
scene.attach(bedroomFrame);

// ---- teddy bears (the altar's offering)
function doll(x, y, z, ry) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    const fur = mat(null, 0x8a5a2e, 1), pale = mat(null, 0xc9a070, 1), dark = mat(null, 0x000000);
    // ball(radius, material, x, y, z)
    const ball = (r, m, bx, by, bz) => {
        const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), m);
        p.position.set(bx, by, bz);
        p.castShadow = true;
        g.add(p);
    };
    ball(0.11, fur, 0, 0.14, 0); // body
    ball(0.06, pale, 0, 0.13, 0.065); // tummy
    ball(0.08, fur, 0, 0.3, 0); // head
    ball(0.035, pale, 0, 0.28, 0.068); // muzzle
    ball(0.012, dark, 0, 0.29, 0.102); // nose
    for (const s of [-1, 1]) {
        ball(0.033, fur, s * 0.062, 0.37, 0); // ears
        ball(0.011, dark, s * 0.028, 0.325, 0.072); // eyes
        ball(0.042, fur, s * 0.11, 0.17, 0.02); // arms
        ball(0.05, fur, s * 0.07, 0.05, 0.07); // legs
    }
    g.userData = { id: "doll", text: "A teddy bear. Its button eyes seem to follow you." };
    scene.add(g);
    items.push(g);
}
doll(3, 0.8, 0.62, -1.6);
doll(3.05, 0.8, 1.85, -1.9);
doll(0.2, 0, 2.0, 3.3);

// ---- the framed family photograph above the bed
const photo = new THREE.Group();
photo.position.set(-3.46, 1.7, 0.4);
photo.rotation.set(0, Math.PI / 2, 0.03);
photo.userData = { id: "photo", text: "A mother and her little girl. Someone has scratched the mother’s face away." };
scene.add(photo);
items.push(photo);
{
    const fw = 0.52, fh = 0.675, frame = mat(null, 0x2b1a10, 0.6);
    box(fw + 0.08, 0.04, 0.05, frame, 0, fh / 2 + 0.02, 0, photo);
    box(fw + 0.08, 0.04, 0.05, frame, 0, -fh / 2 - 0.02, 0, photo);
    box(0.04, fh, 0.05, frame, -fw / 2 - 0.02, 0, 0, photo);
    box(0.04, fh, 0.05, frame, fw / 2 + 0.02, 0, 0, photo);
    const picture = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), new THREE.MeshStandardMaterial({ map: familyPhotoTex, emissive: 0xffffff, emissiveMap: familyPhotoTex, emissiveIntensity: 0.3, roughness: 0.5 }));
    picture.position.z = 0.02;
    photo.add(picture);
}

// ---- Lily's crayon drawings on the south wall
function drawing(x, y, z, ry, scratch) {
    const t = tex(256, 256, (g, w, h) => {
        g.fillStyle = "#cbb99a";
        g.fillRect(0, 0, w, h);
        g.strokeStyle = "#a22";
        g.lineWidth = 4;
        const fig = (cx, s, sc) => {
            g.beginPath();
            g.arc(cx, 90, 22 * s, 0, 7);
            g.moveTo(cx, 90 + 22 * s);
            g.lineTo(cx, 170);
            g.moveTo(cx - 35 * s, 130);
            g.lineTo(cx + 35 * s, 130);
            g.moveTo(cx, 170);
            g.lineTo(cx - 25 * s, 230);
            g.moveTo(cx, 170);
            g.lineTo(cx + 25 * s, 230);
            g.stroke();
            if (sc) {
                g.strokeStyle = "#111";
                g.lineWidth = 7;
                for (let i = 0; i < 8; i++) {
                    g.beginPath();
                    g.moveTo(cx - 24 + Math.random() * 10, 70 + Math.random() * 50);
                    g.lineTo(cx + 24 - Math.random() * 10, 70 + Math.random() * 50);
                    g.stroke();
                }
                g.strokeStyle = "#a22";
                g.lineWidth = 4;
            }
        };
        fig(80, 1.3, false);
        fig(180, 0.8, scratch);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshStandardMaterial({ map: t, roughness: 1 }));
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.userData = { id: "draw", text: "“Me and Mommy.” Her face has been scratched out." };
    scene.add(m);
    items.push(m);
    return m;
}
const lilysDrawing = drawing(-1.2, 1.5, D / 2 - 0.045, Math.PI, true);
lilysDrawing.userData = { id: "pdraw", text: "" };
drawing(-0.5, 1.45, D / 2 - 0.045, Math.PI, false);

// ---- the bedroom key, hidden in the toy chest
let hasKey = false, toyOpen = false, keyT = -1;
const keyG = new THREE.Group();
keyG.visible = false;
scene.add(keyG);
buildKey(keyG, 0xc9a24a);

// Search the chest: the key rises out of it, then is picked up.
function takeBedroomKey() {
    toyOpen = true;
    hasKey = true;
    keyG.position.set(toyChest.position.x, 0.53, toyChest.position.z);
    keyG.visible = true;
    keyT = 0;
}

function bedroomUpdate(dt, t) {
    lampLight.intensity = 0.8 + Math.sin(t * 23) * 0.1 + (Math.random() < 0.02 ? -0.5 : 0);
    lid.rotation.x = toyOpen ? Math.min(lid.rotation.x + dt * 2, 1.9) : 0;
    if (keyT >= 0) {
        keyT += dt;
        keyG.position.y += dt * 0.25;
        keyG.rotation.y += dt * 3;
        if (keyT > 1.4) {
            keyG.visible = false;
            keyT = -1;
        }
    }
}

// ===== Lily's bedroom: the things she left behind (clues, mostly) =====


// a stack of children's books by the toy chest
const bookStack = holder("books", "", [-0.9, 0, 2.3], [0.5, 0.2, 0.4]);
[[0x4a2a22, 0.1], [0x2a3a4e, 0.1], [0x5a4630, 0.09]].forEach(([c, h], i) => {
    box(0.36, h, 0.26, mat(null, c, 0.8), 0, 0.05 + i * 0.1, 0, bookStack);
});
obs(-1.1, -0.7, 2.1, 2.5);

// a notebook on the desk (clue)
const notebook = holder("notebook", "", [3.0, 0.8, 1.0], [0.3, 0.06, 0.25]);
box(0.22, 0.03, 0.3, mat(null, 0x3a2e5a, 0.7), 0, 0, 0, notebook);

// pencil writing under the bed: only readable with the flashlight
const bedNote = holder("bednote", "", [-2.8, 0.04, 1.2], [0.6, 0.06, 0.5]);
const notePaper = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.25), new THREE.MeshStandardMaterial({ color: 0xd8d0b8, roughness: 1 }));
notePaper.rotation.x = -Math.PI / 2;
notePaper.position.y = 0.01;
bedNote.add(notePaper);

// calendar on the west wall, the day circled in red
const calTex = tex(128, 160, (g, w, h) => {
    g.fillStyle = "#e8e0cc";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#8a2020";
    g.fillRect(0, 0, w, 26);
    g.fillStyle = "#f0e6d0";
    g.font = "bold 14px serif";
    g.textAlign = "center";
    g.fillText("NOVEMBER", w / 2, 18);
    g.font = "11px serif";
    g.fillStyle = "#3a2a1e";
    for (let i = 0; i < 30; i++) {
        const col = i % 7, row = Math.floor(i / 7);
        g.fillText(String(i + 1), 10 + col * 17, 46 + row * 20);
    }
    g.strokeStyle = "#b02020";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(10 + 1 * 17, 46 + 1 * 20 - 4, 9, 0, 7);
    g.stroke();
});
const calendar = holder("calendar", "", [-W / 2 + 0.045, 1.6, 2.4]);
const calFace = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), new THREE.MeshStandardMaterial({ map: calTex, roughness: 0.9 }));
calFace.rotation.y = Math.PI / 2;
calFace.position.x = 0.02;
calendar.add(calFace);

// the drawing on the south wall with the tall black hand
const strangeDrawing = drawing(2.2, 1.5, D / 2 - 0.045, Math.PI, false);
strangeDrawing.userData = { id: "strangedraw", text: "" };

const bedroomEvt = { t: 0, still: false };
function bedroomDetailUpdate(dt, t) {
    bedroomEvt.t += dt;
    if (bedroomEvt.still) {
        return;
    }
}

// Scratches on the skirting board behind the toy chest. Only readable with the flashlight.
const wallMark = holder("wallmark", "", [0.5, 0.12, 2.95], [0.9, 0.2, 0.1]);
const markPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.12), new THREE.MeshStandardMaterial({ color: 0x2a2220, roughness: 1 }));
markPaper.position.set(0, 0, 0);
markPaper.rotation.y = Math.PI;
wallMark.add(markPaper);
