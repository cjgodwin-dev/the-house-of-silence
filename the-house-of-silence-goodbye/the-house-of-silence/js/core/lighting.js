// Ambient light, the flashlight beam and the flashlight held in hand.
const ambL = new THREE.AmbientLight(0x4a4258, 1.1);
scene.add(ambL);
const fill = new THREE.PointLight(0xffc8a0, 0.6, 9, 2);
fill.position.set(0, 2.4, 0);
scene.add(fill);
const moon = new THREE.PointLight(0x3a5a99, 0.6, 5, 2);
moon.position.set(3.2, 1.7, -1);
scene.add(moon);

// The flashlight beam (a spotlight attached to the camera).
const FLASH_ON = 2.6;
const fl = new THREE.SpotLight(0xfff1d0, FLASH_ON, 14, 0.6, 0.6, 1.3);
fl.castShadow = true;
fl.shadow.mapSize.set(1024, 1024);
fl.position.set(0.15, -0.1, 0);
cam.add(fl);
const flTarget = new THREE.Object3D();
flTarget.position.set(0, 0, -5);
cam.add(flTarget);
fl.target = flTarget;
let flOn = true;

// The flashlight in the player's hand, built from a few cylinders.
const hand = new THREE.Group();
hand.position.set(0.18, -0.19, -0.42);
cam.add(hand);
hand.scale.setScalar(0.6);
{
    const metal = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.4, metalness: 0.5 });
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 12), metal);
    handle.rotation.x = Math.PI / 2;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.026, 0.05, 14), metal);
    head.rotation.x = Math.PI / 2;
    head.position.z = -0.1;
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.03, 14), new THREE.MeshBasicMaterial({ color: 0xfff1d0 }));
    lens.rotation.y = Math.PI;
    lens.position.z = -0.126;
    hand.add(handle, head, lens);
}
const hl = new THREE.PointLight(0xfff1d0, 0.3, 1.2, 2);
hl.position.set(0, 0.08, 0.15);
hand.add(hl);

// Set the beam brightness (used by the toggle key and the flicker effect).
function setFlashlight(on) {
    flOn = on;
    fl.intensity = on ? FLASH_ON : 0;
    hand.visible = on;
}

// Make the flashlight flicker for a moment.
function flick() {
    let n = 0;
    const timer = setInterval(() => {
        fl.intensity = Math.random() < 0.5 ? 0.1 : FLASH_ON;
        if (++n > 10) {
            clearInterval(timer);
            fl.intensity = flOn ? FLASH_ON : 0;
        }
    }, 90);
}

// The house has about 25 point lights, which is more than most graphics cards can handle at once.
// Only the nearest few are switched on; the count stays constant so the shaders are not rebuilt.
const MAX_POINT_LIGHTS = 8;
const lightPos = new THREE.Vector3();
let pointLights = null;
let lightTimer = 0;

function cullLights(dt) {
    lightTimer -= dt;
    if (lightTimer > 0) return;
    lightTimer = 0.2;
    if (!pointLights) {
        pointLights = [];
        scene.traverse((o) => {
            if (o.isPointLight && o !== hl) pointLights.push(o);
        });
    }
    pointLights
        .map((light) => {
            light.getWorldPosition(lightPos);
            return { light, distance: lightPos.distanceToSquared(cam.position) };
        })
        .sort((a, b) => a.distance - b.distance)
        .forEach((entry, i) => (entry.light.visible = i < MAX_POINT_LIGHTS));
}

function lightingUpdate(dt, t) {
    moon.intensity = 0.55 + Math.sin(t * 0.7) * 0.05;
    ambL.intensity = cam.position.x > 13.3 ? 0.28 : 1.1; // the basement is much darker
    cullLights(dt);
}
