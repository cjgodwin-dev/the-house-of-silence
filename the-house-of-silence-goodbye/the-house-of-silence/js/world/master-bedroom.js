// ===== Master bedroom, mirror scene and locket =====
buildFloor = 0;

let mirrorState = 0, mirrorT = 0;
const masterDoor = hinged("mdoor", HX1, 0, -10.54, "z", 1.6);
const mfT = floorT.clone();
mfT.needsUpdate = true;
mfT.repeat.set(2, 2);
plane(4.5, 5, new THREE.MeshStandardMaterial({ map: mfT, roughness: 0.9, envMapIntensity: 0.4 }), -1.75, 0, -11, -Math.PI / 2, 0);
plane(4.5, 5, mat(null, 0x1d1816), -1.75, H, -11, Math.PI / 2, 0);
studyWall(5, H, -4, H / 2, -11, Math.PI / 2);
studyWall(4.5, H, -1.75, H / 2, -13.5, 0);
studyWall(4.5, H, -1.75, H / 2, -8.5, Math.PI);

// bed, wardrobe, bedside table and lamp
const mbed = holder("bed", "The bed is made. The pillow is damp.", [-3.1, 0, -12.2]);
buildBed(mbed);
obs(-3.8, -2.4, -13.3, -11.1);
const mward = holder("mward", "The wardrobe is full of dresses. All of them a child’s size.", [-1.6, 0, -13.05]);
buildWardrobe(mward);
obs(-2.3, -0.9, -13.5, -12.6);
const mtable = holder("table", "A half-written letter: “Lily, forgive me.”", [-3.45, 0, -10.65]);
buildBedsideTable(mtable);
obs(-3.65, -3.25, -10.85, -10.45);
const mlamp = holder("lamp", "The bulb flickers.", [-3.45, 0.55, -10.65]);
buildLamp(mlamp);
const mLight = new THREE.PointLight(0xffa860, 0.45, 6, 2);
mLight.position.set(-3.45, 0.95, -10.65);
scene.add(mLight);

// vanity with the mirror
const vanity = holder("vanity", "An old vanity. The drawers are empty.", [-3.7, 0, -9.4]);
box(0.5, 0.8, 1.2, wood, 0, 0.4, 0, vanity);
obs(-3.95, -3.45, -10, -8.8);
const MIR = { x: -3.96, y: 1.45, z: -9.4 };
const mframe = new THREE.Group();
mframe.position.set(MIR.x + 0.02, MIR.y, MIR.z);
mframe.userData = { id: "mirror", text: "Your reflection looks back… a moment too late." };
scene.add(mframe);
items.push(mframe);
box(0.05, 1.2, 0.9, wood, 0, 0, 0, mframe);
let mirrorMesh;
if (THREE.Reflector) {
    mirrorMesh = new THREE.Reflector(new THREE.PlaneGeometry(0.78, 1.08), { color: 0x7788aa, textureWidth: 512, textureHeight: 512, clipBias: 0.003 });
} else {
    mirrorMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.08), new THREE.MeshStandardMaterial({ color: 0x10151c, roughness: 0.1, metalness: 0.9 }));
}
mirrorMesh.position.set(MIR.x + 0.06, MIR.y, MIR.z);
mirrorMesh.rotation.y = Math.PI / 2;
scene.add(mirrorMesh);

// Elena's locket on the vanity
const locket = holder("locket", "", [-3.7, 0.81, -9.75], [0.3, 0.2, 0.3]);
const gm = mat(null, 0xc9a24a, 0.3);
gm.metalness = 0.6;
locket.add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 20), gm));
const chainM = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.003, 6, 24), gm);
chainM.rotation.x = Math.PI / 2;
chainM.position.set(0.05, 0, 0);
locket.add(chainM);
const glint = new THREE.PointLight(0xffd27a, 0.3, 1.6, 2);
glint.position.set(-3.7, 0.95, -9.75);
scene.add(glint);

// mirror scene: stare into the mirror and Elena stands right behind you
const _f = new THREE.Vector3();

function mirrorUpdate(dt, t) {
    if (!masterDoor.open) {
        return;
    }
    const px = cam.position.x, pz = cam.position.z;
    if (mirrorState === 0) {
        if (chase.s !== 0 && chase.s !== 5) {
            mirrorT = 0;
            return;
        }
        const d = Math.hypot(MIR.x - px, MIR.z - pz);
        cam.getWorldDirection(_f);
        const lx = (MIR.x - px) / d, lz = (MIR.z - pz) / d;
        if (d < 2.4 && px < -1 && _f.x * lx + _f.z * lz > 0.8) {
            mirrorT += dt;
            if (mirrorT > 1.6) {
                mirrorState = 1;
                mirrorT = 0;
                const bx = (px - MIR.x) / d, bz = (pz - MIR.z) / d;
                elena.position.set(px + bx * 1.5, 0, pz + bz * 1.5);
                elena.rotation.set(0, Math.atan2(-bx, -bz), 0);
                em.forEach(m => m.opacity = 1);
                thud();
                flick();
            }
        } else {
            mirrorT = 0;
        }
    } else if (mirrorState === 1) {
        mirrorT += dt;
        if (mirrorT > 3.2) {
            mirrorState = 2;
            em.forEach(m => m.opacity = 0);
            thud();
            flick();
            say("Lily: “Don’t look at her. Take the locket.”", 5000);
        }
    }
}

function masterUpdate(dt, t) {
    mLight.intensity = 0.4 + Math.sin(t * 11) * 0.05 + (Math.random() < 0.01 ? -0.25 : 0);
    mirrorUpdate(dt, t);
}

// Elena's letter, on the study desk. It is taken as an offering for the altar.
const offeringLetter = holder("letter", "", [7.2, 0.79, -6.5], [0.4, 0.1, 0.3]);
const letterPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.3), new THREE.MeshStandardMaterial({ color: 0xe8e0cc, roughness: 1 }));
letterPaper.rotation.x = -Math.PI / 2;
letterPaper.position.y = 0.01;
offeringLetter.add(letterPaper);
