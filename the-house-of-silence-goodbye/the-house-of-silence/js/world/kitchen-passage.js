// ===== The passage from the kitchen, through the pantry, to the cellar stairs =====
// Kept as the existing rooms and arches, but dressed as a hallway: a family portrait, a stopped clock,
// and a broken wall lamp that flickers as you pass.
buildFloor = 1;

// a portrait on the pantry's north wall
hang(portraitTex(kGran), 12.1, 1.5, -3.96, 0, "An old woman in the pantry. Someone has pinned a scrap of paper to her frame: “Don’t eat from the cellar.”");

// a wall clock stopped at 3:17, on the pantry's south wall
const stoppedClock = holder("stoppedclock", "A wall clock stopped at 3:17. The glass is cracked, and the pendulum is still.", [12.1, 1.5, -1.06]);
box(0.4, 0.5, 0.04, wood, 0, 0, 0, stoppedClock);
const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.02, 16), mat(null, 0xcfc4a8, 0.6));
clockFace.rotation.x = Math.PI / 2;
clockFace.position.z = -0.03;
stoppedClock.add(clockFace);
const clockHandH = box(0.01, 0.1, 0.01, mat(null, 0x111111), 0, 0.04, -0.045, stoppedClock);
clockHandH.rotation.z = -0.5;
const clockHandM = box(0.01, 0.12, 0.01, mat(null, 0x111111), 0, 0.02, -0.045, stoppedClock);
clockHandM.rotation.z = 0.2;

// a broken wall lamp by the kitchen arch
const brokenLamp = holder("brokenlamp", "A wall lamp, its glass smashed. The bulb still flickers, as if it cannot decide whether to die.", [10.6, 1.9, -3.5]);
box(0.08, 0.2, 0.12, mat(null, 0x4a3a2a, 0.6), 0, 0, 0.05, brokenLamp);
const brokenLampLight = new THREE.PointLight(0xffb070, 0.3, 4, 2);
brokenLampLight.position.set(10.6, 1.9, -3.4);
scene.add(brokenLampLight);

function passageUpdate(dt, t) {
    brokenLampLight.intensity = Math.random() < 0.08 ? 0.02 : 0.3 + Math.sin(t * 13) * 0.04;
}
