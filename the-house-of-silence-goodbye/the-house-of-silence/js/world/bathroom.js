// ===== Bathroom (upstairs, east of the hallway; x 3.5..7.5, z -12.4..-9.5) =====
// The door opens after Elena's first appearance. Writing appears on the fogged mirror.
buildFloor = 0;

const bathDoor = hinged("bdoor", HX2, 0, -10.54, "z", -1.6);

const tileTex = tex(128, 128, (g, w, h) => {
    g.fillStyle = "#9aa3a3";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#5f6868";
    g.lineWidth = 2;
    for (let i = 0; i <= w; i += 32) {
        g.beginPath();
        g.moveTo(i, 0); g.lineTo(i, h);
        g.moveTo(0, i); g.lineTo(w, i);
        g.stroke();
    }
    noise(g, w, h, 80, 0.35);
}, 3, 2);
plane(4, 2.9, new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.6, envMapIntensity: 0.4 }), 5.5, 0, -10.95, -Math.PI / 2, 0);
plane(4, 2.9, mat(null, 0x1d1816), 5.5, H, -10.95, Math.PI / 2, 0);
studyWall(2.9, H, 7.5, H / 2, -10.95, -Math.PI / 2);

// bathtub full of black water
const tub = holder("tub", "The tub is full of black water. Small handprints on the rim.", [6.3, 0, -11.8]);
box(1.8, 0.55, 0.75, mat(null, 0xd8d8d0, 0.3), 0, 0.275, 0, tub);
box(1.6, 0.02, 0.58, mat(null, 0x050505, 0.05), 0, 0.55, 0, tub);
obs(5.4, 7.2, -12.2, -11.4);

// sink with a pedestal and a toilet
const sink = holder("sink", "The tap drips. The water in the basin is warm.", [7.15, 0, -10.5]);
cylinder(sink, 0.1, 0.14, 0.8, mat(null, 0xd8d8d0, 0.3), 0, 0.4, 0);
box(0.45, 0.12, 0.5, mat(null, 0xd8d8d0, 0.3), 0, 0.86, 0, sink);
obs(7.0, 7.4, -10.8, -10.2);
const toilet = holder("toilet", "The lid is down. You do not lift it.", [7.1, 0, -9.95]);
box(0.4, 0.4, 0.45, mat(null, 0xd8d8d0, 0.3), 0, 0.2, 0, toilet);
box(0.4, 0.45, 0.15, mat(null, 0xd8d8d0, 0.3), 0.15, 0.62, 0, toilet);

// the mirror: a canvas that fogs over and gets written on
const mirrorCanvas = document.createElement("canvas");
mirrorCanvas.width = 128;
mirrorCanvas.height = 160;
const mirrorCtx = mirrorCanvas.getContext("2d");
const mirrorTex = new THREE.CanvasTexture(mirrorCanvas);
const MIRROR_TEXT = ["SHE IS", "BEHIND", "YOU"];
function drawBathMirror(letters) {
    const g = mirrorCtx;
    g.fillStyle = "#8f9aa0";
    g.fillRect(0, 0, 128, 160);
    g.fillStyle = "rgba(210,220,225,.35)";
    for (let i = 0; i < 40; i++) g.fillRect(Math.random() * 128, Math.random() * 160, 20, 6);
    g.fillStyle = "#6a0f0f";
    g.font = "bold 24px serif";
    g.textAlign = "center";
    let left = letters;
    MIRROR_TEXT.forEach((line, i) => {
        const shown = line.slice(0, Math.max(0, left));
        left -= line.length;
        g.fillText(shown, 64, 50 + i * 34);
    });
    mirrorTex.needsUpdate = true;
}
drawBathMirror(0);
const bathMirror = holder("bmirror", "The mirror is fogged over. Something is writing on it from the other side.", [7.45, 1.55, -10.5]);
bathMirror.rotation.y = -Math.PI / 2;
box(0.62, 0.8, 0.04, wood, 0, 0, 0, bathMirror);
const mirrorFace = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.64), new THREE.MeshBasicMaterial({ map: mirrorTex }));
mirrorFace.position.z = 0.025;
bathMirror.add(mirrorFace);

const bathLight = new THREE.PointLight(0xc8e0ff, 0.35, 5, 2);
bathLight.position.set(5.5, 2.3, -10.95);
scene.add(bathLight);

const bathEvt = { s: 0, t: 0, letters: 0, drip: 0 };
const bathText = MIRROR_TEXT.join("");
function bathUpdate(dt, t) {
    bathLight.intensity = 0.32 + Math.sin(t * 15) * 0.05 + (Math.random() < 0.03 ? -0.25 : 0);
    const px = cam.position.x, pz = cam.position.z;
    const inside = upstairs() && px > 3.85 && px < 7.15 && pz > -12.05 && pz < -9.85;
    if (!inside) return;
    bathEvt.drip -= dt;
    if (bathEvt.drip <= 0) {
        bathEvt.drip = 1.2 + Math.random() * 0.6;
        pulse(1500, 0.03);
    }
    if (bathEvt.s === 0) {
        bathEvt.s = 1;
        say("The mirror is fogging over by itself…", 3500);
    } else if (bathEvt.s === 1) {
        bathEvt.t += dt;
        if (bathEvt.t > 0.35) {
            bathEvt.t = 0;
            bathEvt.letters++;
            drawBathMirror(bathEvt.letters);
            tick(900);
            if (bathEvt.letters >= bathText.length) {
                bathEvt.s = 2;
                flick();
                thud();
                say("Lily: “Don’t turn around.”", 4000);
            }
        }
    }
}
