// The player's body: seen when you look down, and in the mirror. It only turns left and right with the camera.
const bodyUpdate = (() => {
const body = new THREE.Group();
body.scale.setScalar(PLAYER_SCALE);
scene.add(body);

const skin = mat(null, 0xb9835f, 0.8), coat = mat(null, 0x2f4a44, 0.9), shirt = mat(null, 0xbfb5a2, 0.9),
    jeans = mat(null, 0x27344e, 0.9), boots = mat(null, 0x2a1a10, 0.7), hairM = mat(null, 0x1a120c, 0.9);

function part(parent, geo, m, x, y, z) {
    const p = new THREE.Mesh(geo, m);
    p.position.set(x, y, z);
    parent.add(p);
    return p;
}
const cube = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const orb = (r) => new THREE.SphereGeometry(r, 14, 14);

// a rounded limb from point a to point b
function limb(parent, a, b, r1, r2, m) {
    const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b), dir = to.clone().sub(from);
    const p = part(parent, new THREE.CylinderGeometry(r2, r1, dir.length(), 12), m, 0, 0, 0);
    p.position.copy(from).addScaledVector(dir, 0.5);
    p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    part(parent, orb(r2), m, ...b);
    return p;
}

// coat, shirt front, belt (heights are measured from the floor; +z is behind the eyes)
part(body, cube(0.36, 0.48, 0.18), coat, 0, 1.08, 0.14);
part(body, cube(0.1, 0.46, 0.012), shirt, 0, 1.085, 0.045);
part(body, cube(0.34, 0.07, 0.17), boots, 0, 0.82, 0.14);

// legs hang from the hips, so they can swing
const legs = [-1, 1].map((s) => {
    const leg = new THREE.Group();
    leg.position.set(s * 0.095, 0.82, 0.13);
    body.add(leg);
    limb(leg, [0, 0, 0], [0, -0.74, 0], 0.085, 0.06, jeans);
    part(leg, cube(0.13, 0.09, 0.25), boots, 0, -0.775, -0.06);
    return leg;
});

// an arm hanging from the shoulder, with a hand
function arm(s) {
    const g = new THREE.Group();
    g.position.set(s * 0.222, 1.25, 0.14);
    body.add(g);
    part(g, orb(0.068), coat, 0, 0, 0); // shoulder joint
    limb(g, [0, 0, 0], [s * 0.03, -0.29, 0], 0.065, 0.048, coat);
    limb(g, [s * 0.03, -0.29, 0], [s * 0.035, -0.55, -0.03], 0.048, 0.036, coat);
    part(g, orb(0.042), skin, s * 0.035, -0.59, -0.035);
    return g;
}
const leftArm = arm(-1), rightArm = arm(1);

// the flashlight in the reflection's right hand, pointing forward when the arm is raised
const mirrorTorch = new THREE.Group();
rightArm.add(mirrorTorch);
limb(mirrorTorch, [0.035, -0.575, -0.026], [0.035, -0.696, -0.104], 0.022, 0.03, mat(null, 0x1d2740, 0.5));
part(mirrorTorch, orb(0.018), new THREE.MeshBasicMaterial({ color: 0xfff2cc }), 0.035, -0.716, -0.117);

// the arm that holds the flashlight (moves with the camera and is hidden when the light is off)
// both lights sit at the front of the flashlight, so they do not wash out the arm
fl.position.z = -0.5;
hl.position.set(0, 0.05, -0.2);
part(hand, orb(0.047), skin, 0.008, -0.012, 0.045);
limb(hand, [0.02, -0.03, 0.07], [0.12, -0.13, 0.25], 0.03, 0.04, skin);
limb(hand, [0.12, -0.13, 0.25], [0.32, -0.34, 0.5], 0.048, 0.065, coat);

// head and hair: only drawn in the mirror, so they never block your own view
const head = new THREE.Group();
head.position.set(0, 1.56, 0.1);
body.add(head);
limb(head, [0, -0.24, 0.03], [0, -0.1, 0], 0.05, 0.05, skin);
part(head, orb(0.11), skin, 0, 0, 0);
part(head, new THREE.SphereGeometry(0.12, 16, 16, 0, Math.PI * 2, 0, 1.5), hairM, 0, 0.012, 0.012).rotation.x = 0.35;
for (const s of [-1, 1]) part(head, orb(0.013), hairM, s * 0.038, 0.012, -0.105);
head.visible = false;

if (mirrorMesh && mirrorMesh.onBeforeRender) {
    const reflect = mirrorMesh.onBeforeRender;
    mirrorMesh.onBeforeRender = function (...args) {
        head.visible = true;
        rightArm.visible = true;
        mirrorTorch.visible = flOn;
        // hide your own first-person arm, so the reflection has only one right arm
        const own = [];
        hand.traverse((o) => { if (o.isMesh && o.visible) own.push(o); });
        own.forEach((o) => (o.visible = false));
        reflect.apply(this, args);
        own.forEach((o) => (o.visible = true));
        head.visible = false;
        rightArm.visible = !flOn;
    };
}

// used by world/models.js to put the 3D player model in place of these shapes
const rig = window.playerRig = { body, rightArm, mirrorTorch, skin, coat, legSwing: 0 };

const lastPos = { x: cam.position.x, z: cam.position.z };
let stride = 0, swing = 0;
return function (dt) {
    const moved = Math.hypot(cam.position.x - lastPos.x, cam.position.z - lastPos.z);
    lastPos.x = cam.position.x;
    lastPos.z = cam.position.z;
    const walking = dt > 0 && moved > 0.005 && moved < 1; // a big jump is a doorway to another world, not a step
    if (walking) stride += moved * 4;
    swing += ((walking ? 1 : 0) - swing) * Math.min(1, dt * 8);
    const a = Math.sin(stride) * 0.45 * swing;
    rig.legSwing = a;
    legs[0].rotation.x = a;
    legs[1].rotation.x = -a;
    leftArm.rotation.x = -a * 0.6;
    rightArm.rotation.x = flOn ? 1.0 : a * 0.6; // raised when holding the light
    rightArm.visible = !flOn; // your own view uses the flashlight arm instead
    body.position.set(cam.position.x, cam.position.y - EYE, cam.position.z);
    body.rotation.y = yaw;
}
})();
