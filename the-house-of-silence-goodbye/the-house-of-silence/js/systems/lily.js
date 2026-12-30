// Lily's ghost: a pale child. She stands in front of the bedroom door until you find the brass key.
const lily = new THREE.Group();
const lilyMats = [];

function lilyMat(color) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 1, transparent: true, opacity: 0, emissive: 0x223344, emissiveIntensity: 0.6 });
    lilyMats.push(m);
    return m;
}

const lilyDress = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.85, 14), lilyMat(0xcfd6dd));
lilyDress.position.y = 0.55;
const lilyHead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), lilyMat(0xdfe3e6));
lilyHead.position.y = 1.08;
const lilyHair = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 14, 0, 6.3, 0, 1.8), lilyMat(0x0a0a0a));
lilyHair.position.set(0, 1.1, -0.015);
lily.add(lilyDress, lilyHead, lilyHair);
for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.35), lilyMat(0xdfe3e6));
    leg.position.set(side * 0.06, 0.17, 0);
    lily.add(leg);
}
scene.add(lily);

// Lily is seen on the upper floor only. Downstairs and in the basement her voice is all there is.
function lilyOpacity(o) {
    const upper = lily.position.y > -0.5;
    lilyMats.forEach((m) => (m.opacity = upper ? o : 0));
}

// "door": she blocks the door. "leaving": she fades after you take the key. "hall": she waits in the upstairs hallway.
const LILY_IN_HALL = [2.0, 0, -9];
const LILY_AT_DOOR = [2.05, 0, -2.4];
let lilyState = "door";
let lilyShown = 0;
let lilyT = 0;
let lilyWhispered = false;
lily.position.set(...LILY_AT_DOOR);
lily.userData = { id: "lilydoor", text: "A little girl stands in front of the door. She slowly shakes her head, then points at the toy chest." };
items.push(lily);

// Called when the brass key is taken.
function releaseLily() {
    if (lilyState !== "door") return;
    lilyState = "leaving";
    lilyT = 0;
    items.splice(items.indexOf(lily), 1);
    rampHum(0.05, 4);
    flick();
    say("Lily: “…Take it. Go. Before she wakes up.”", 5000);
}

function lilyUpdate(dt, t) {
    // in the house she is not shown: her ghost at the bedroom door is hidden (the altar return scene is below the house, at y -6)
    if (lily.position.y >= -0.5) {
        lilyMats.forEach((m) => (m.opacity = 0));
        return;
    }
    if (lilyState === "hall") {
        if (lily.position.y < -0.5) return; // a later scene has moved her
        lily.lookAt(cam.position.x, 0, cam.position.z);
        lilyShown = Math.min(0.8, lilyShown + dt * 0.3);
        lilyOpacity(lilyShown);
        return;
    }
    lily.lookAt(cam.position.x, 0, cam.position.z);
    if (lilyState === "door") {
        if (!started) return;
        const wasHidden = lilyShown < 0.8;
        lilyShown = Math.min(0.8, lilyShown + dt * 0.3);
        lilyOpacity(lilyShown);
        lily.position.y = Math.sin(t * 1.5) * 0.01;
        if (wasHidden && lilyShown >= 0.8) say("A little girl stands in front of the door, perfectly still.", 4500);
        return;
    }
    lilyT += dt;
    lilyOpacity(Math.max(0, 0.8 * (1 - lilyT / 4)));
    if (lilyT > 2 && !lilyWhispered) {
        lilyWhispered = true;
        say("…mommy isn’t asleep.", 3500);
    }
    if (lilyT >= 4) {
        lilyState = "hall";
        lilyShown = 0;
        lilyOpacity(0);
        lily.position.set(...LILY_IN_HALL);
        rampHum(0.012, 3);
        setTimeout(startKnockout, 1500);
    }
}
