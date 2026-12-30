// ===== Ground-floor atmosphere: dust in the air, flickering wall lamps, and a hidden panel in the library =====
buildFloor = 1;

// ---- dust motes drifting through the ground floor
const DUST_COUNT = 260;
const dustPositions = new Float32Array(DUST_COUNT * 3);
for (let i = 0; i < DUST_COUNT; i++) {
    dustPositions[i * 3] = -8 + Math.random() * 22;
    dustPositions[i * 3 + 1] = -2.6 + Math.random() * 2.0;
    dustPositions[i * 3 + 2] = -16 + Math.random() * 21;
}
const dustGeometry = new THREE.BufferGeometry();
dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({ color: 0xd8c8a0, size: 0.03, transparent: true, opacity: 0.35, depthWrite: false }));
scene.add(dust);

// ---- wall lamps: a brass sconce, a flickering light
function wallLamp(x, y, z, facing) {
    const g = holder("walllamp", "A brass wall lamp. The glass is cracked, and the flame behind it flickers.", [x, y, z]);
    const brass = mat(null, 0x8a6a2a, 0.4);
    box(0.12, 0.24, 0.08, brass, 0, 0, 0, g);
    box(0.06, 0.1, 0.06, brass, 0, 0.12, 0.06, g);
    g.rotation.y = facing;
    const light = new THREE.PointLight(0xffb070, 0.35, 5, 2);
    light.position.set(x + Math.sin(facing) * 0.2, y, z + Math.cos(facing) * 0.2);
    scene.add(light);
    return light;
}
const groundLamps = [
    wallLamp(9.25, -1.5, -15.8, 0),
];

// ---- the hidden panel in the library: a section of wallpaper that swings open onto a small niche
const libraryNiche = new THREE.Group();
libraryNiche.position.set(-3.0, -1.8, -12.37);
scene.add(libraryNiche);
box(0.6, 0.9, 0.2, mat(null, 0x0a0606, 1), 0, 0.45, -0.1, libraryNiche);
const hiddenPanel = holder("hiddenpanel", "A section of wallpaper that does not match the rest. It is hinged, and it swings open.", [-3.0, -1.8, -12.33], [0.6, 1.0, 0.1]);
const panelFace = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.0), new THREE.MeshStandardMaterial({ color: 0x4a5a50, roughness: 1 }));
panelFace.position.set(0, 0.5, 0);
hiddenPanel.add(panelFace);
hiddenPanel.userData.panel = true;

// the newspaper inside the niche
const newspaperCanvas = document.createElement("canvas");
newspaperCanvas.width = 128;
newspaperCanvas.height = 96;
const ng = newspaperCanvas.getContext("2d");
ng.fillStyle = "#d8ceb4";
ng.fillRect(0, 0, 128, 96);
ng.fillStyle = "#2a1e14";
ng.font = "bold 10px serif";
ng.fillText("HUSBAND FOUND", 8, 16);
ng.fillText("DEAD IN HOUSE", 8, 28);
ng.font = "8px serif";
ng.fillText("Family doctor: “It was his heart,", 8, 46);
ng.fillText("she said he could not be saved.”", 8, 56);
ng.fillText("Elena will not speak to reporters.", 8, 76);
const newspaper = holder("newspaper", "", [-3.0, -1.4, -12.25], [0.5, 0.4, 0.2]);
const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.22), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(newspaperCanvas), roughness: 1 }));
paper.position.set(0, 0, 0.09);
newspaper.add(paper);
newspaper.visible = false;

// ---- creaking floorboards: a short wooden creak under some of your steps on the ground floor
function floorCreak() {
    if (floorOf(cam.position.y) === 1 && Math.random() < 0.35) {
        scrape(0.35, 0.06);
    }
}

function groundAtmosphereUpdate(t) {
    const pos = dustGeometry.attributes.position.array;
    for (let i = 0; i < DUST_COUNT; i++) {
        pos[i * 3] += Math.sin(t * 0.2 + i) * 0.0004;
        pos[i * 3 + 1] += Math.sin(t * 0.3 + i * 2) * 0.0002;
        pos[i * 3 + 2] += Math.cos(t * 0.25 + i) * 0.0004;
    }
    dustGeometry.attributes.position.needsUpdate = true;
    groundLamps.forEach((l, i) => {
        l.intensity = Math.random() < 0.02 ? 0.04 : 0.33 + Math.sin(t * (9 + i * 3)) * 0.04;
    });
}
