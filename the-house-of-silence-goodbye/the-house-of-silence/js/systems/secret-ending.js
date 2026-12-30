// ===== The secret ending: the police were never outside =====
// The secret ending needs this many optional side objectives done, as well as the police clues.
const SECRET_OPTIONAL = 3;
function optionalDone() {
    return SIDE_OBJECTIVES.filter(([done]) => done()).length;
}

// Needs: the fuse installed, the clock's midnight knocking heard, you calling out through the door,
// and all three clues read. Then the front door can be opened.
const evidenceFound = new Set(); // "evpolice", "evneighbor" (foyer corkboard) and "report" (study)
let secretS = 0;
let secretT = 0;
let secretFlip = 0;

const outsideCanvas = document.createElement("canvas");
outsideCanvas.width = 220;
outsideCanvas.height = 420;
const outsideCtx = outsideCanvas.getContext("2d");
const outsideTex = new THREE.CanvasTexture(outsideCanvas);

function drawOutside(stage, flip) {
    const g = outsideCtx;
    const w = 220, h = 420;
    if (stage === 3) {
        // a calm dawn: the sun coming up over a green hill and a path
        const sky = g.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#5f8fcf");
        sky.addColorStop(0.6, "#f4c888");
        sky.addColorStop(1, "#fbe3b0");
        g.fillStyle = sky;
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#fff3c4";
        g.beginPath();
        g.arc(110, 250, 46, 0, 7);
        g.fill();
        g.fillStyle = "#3d6a3a";
        g.fillRect(0, 280, w, 140);
        g.fillStyle = "#c9b27a";
        g.beginPath();
        g.moveTo(95, 280); g.lineTo(125, 280); g.lineTo(190, 420); g.lineTo(30, 420);
        g.closePath();
        g.fill();
        g.fillStyle = "#2a4a2a";
        for (const x of [20, 55, 170, 200]) {
            g.fillRect(x, 232, 8, 50);
            g.beginPath(); g.arc(x + 4, 228, 20, 0, 7); g.fill();
        }
        outsideTex.needsUpdate = true;
        return;
    }
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#06080f");
    sky.addColorStop(1, "#1b2434");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#0b0d11";
    g.fillRect(0, 290, w, 130);
    if (stage === 1) {
        // two police cars with flashing lights and three officers who never move
        for (const x of [20, 120]) {
            g.fillStyle = "#15181d";
            g.fillRect(x, 270, 80, 28);
            g.fillRect(x + 14, 252, 50, 22);
            g.fillStyle = flip ? "#ff2030" : "#2040ff";
            g.fillRect(x + 22, 246, 14, 6);
            g.fillStyle = flip ? "#2040ff" : "#ff2030";
            g.fillRect(x + 42, 246, 14, 6);
        }
        g.fillStyle = "#050607";
        for (const x of [95, 108, 160]) {
            g.fillRect(x, 262, 9, 34);
            g.beginPath();
            g.arc(x + 4.5, 256, 6, 0, 7);
            g.fill();
        }
    } else {
        // the same mansion, over and over, all the way to the horizon
        for (let i = 0; i < 6; i++) {
            const x = -20 + i * 50, s = 1 - i * 0.07, base = 296 - i * 6;
            g.fillStyle = `rgb(${14 - i * 2},${16 - i * 2},${22 - i * 2})`;
            g.fillRect(x, base - 70 * s, 70 * s, 70 * s);
            g.beginPath();
            g.moveTo(x - 6, base - 70 * s);
            g.lineTo(x + 35 * s, base - 105 * s);
            g.lineTo(x + 76 * s, base - 70 * s);
            g.fill();
            g.fillRect(x + 52 * s, base - 120 * s, 8 * s, 30 * s);
            g.fillStyle = "#ffb050";
            g.fillRect(x + 18 * s, base - 50 * s, 8 * s, 10 * s);
        }
        g.fillStyle = "rgba(160,175,200,.12)";
        g.fillRect(0, 270, w, 50);
    }
    outsideTex.needsUpdate = true;
}
drawOutside(1, 0);

// The picture of the "street" fills the doorway once the chain is off.
const outsidePortal = plane(1.1, 2.1, new THREE.MeshBasicMaterial({ map: outsideTex }), 10.945, -1.95, -13, 0, -Math.PI / 2);
outsidePortal.visible = false;
const outsideLight = new THREE.PointLight(0x4060ff, 0, 7, 2);
outsideLight.position.set(10.3, -1.6, -13);
scene.add(outsideLight);

function startSecretEnding() {
    if (secretS > 0) return;
    secretS = 1;
    secretT = 0;
    pulse(60, 0.3);
    tick(180);
    say("You pull at the chain. It crumbles to rust in your hand.", 4000);
}

function secretUpdate(dt) {
    if (secretS === 0) return;
    secretT += dt;
    if (secretS === 1 && secretT > 3) {
        secretS = 2;
        fdoor.visible = false;
        outsidePortal.visible = true;
        creak();
        say("The door swings open. Police cars. Red and blue lights. Officers, standing perfectly still.", 6000);
    } else if (secretS === 2) {
        secretFlip = (Math.floor(secretT * 3) % 2) | 0;
        drawOutside(1, secretFlip);
        outsideLight.intensity = 0.7;
        outsideLight.color.setHex(secretFlip ? 0xff2030 : 0x2040ff);
        if (secretT > 9) {
            secretS = 3;
            thud();
            flick();
            drawOutside(2, 0);
            outsideLight.intensity = 0.15;
            outsideLight.color.setHex(0x9fb4d0);
            say("They have not moved once. The street is only the house, repeated.", 6000);
        }
    } else if (secretS === 3 && secretT > 15) {
        secretS = 4;
        say("Lily: “It shows you what you want to see. That is what it does.”", 5000);
    } else if (secretS === 4 && secretT > 21) {
        secretS = 5;
        showEnd(
            "SECRET ENDING",
            "The Investigator",
            "The police were never outside the house. Sergeant Hale was never sent. His badge was the last thing the house kept for him. The sirens, the knocking and the flashing lights were an illusion made by the thing in the basement, to keep you inside. You followed every thread Lily left behind, and that is the only reason you saw through it. You were the only one who ever came."
        );
    }
}
