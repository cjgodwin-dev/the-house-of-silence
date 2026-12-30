// ===== Room upgrades: the study cabinet, the bathroom mirror, the laundry handprint =====
// Loaded after the rooms it changes. Handlers are added to the existing interaction table.

// ---- study: the locked cabinet opens once you have read Elena's diary
let cabinetOpened = false;
handlers.cabinet = function () {
    if (!hasDiary) {
        say("A locked cabinet. The brass lock has no key, and the wood is too thick to force.", 4500);
        tick(70);
        return;
    }
    if (cabinetOpened) {
        return say("The cabinet holds Elena’s papers. You have read them already.", 3000);
    }
    cabinetOpened = true;
    creak();
    addClue("Papers from the locked cabinet: Elena’s hospital notes, dated the week her husband died. “She asked the doctor whether the dead can be called back.”");
    say("The cabinet opens on old hospital papers. One note is underlined: “She asked whether the dead can be called back.”", 9000);
};
PROMPTS.cabinet = () => (cabinetOpened ? "Look" : hasDiary ? "Open" : "Try lock");


// ---- bathroom: the mirror changes as the story goes on, and a figure can stand behind you
const bathLines = [
    "Your reflection is slow to follow you. Most of the time it stays behind.",
    "The reflection has someone standing behind it. It is not you.",
    "The reflection shows Lily, standing very close. She is smiling, and she is not alone.",
];
let mirrorFigure = null;
handlers.bmirror = function () {
    const stage = clues.length < 4 ? 0 : clues.length < 8 ? 1 : 2;
    say(bathLines[stage], 6000);
    if (stage >= 1 && !mirrorFigure) {
        // a figure appears just behind you, then is gone
        const dirX = -Math.sin(yaw), dirZ = -Math.cos(yaw);
        mirrorFigure = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.6, 10), new THREE.MeshBasicMaterial({ color: 0x050404, transparent: true, opacity: 0.8, depthWrite: false }));
        mirrorFigure.position.set(cam.position.x + dirX * 1.2, -0.02 + 0.8, cam.position.z + dirZ * 1.2);
        scene.add(mirrorFigure);
        pulse(70, 0.2);
        setTimeout(() => {
            scene.remove(mirrorFigure);
            mirrorFigure = null;
        }, 2500);
    }
};
PROMPTS.bmirror = "Look";

// ---- laundry room: when you look away from the sheeted figure, a wet handprint appears on the east wall
const laundryHandprint = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.36), new THREE.MeshBasicMaterial({ color: 0x6a7a8a, transparent: true, opacity: 0, depthWrite: false }));
laundryHandprint.rotation.y = -Math.PI / 2;
laundryHandprint.position.set(10.94, -1.6, 2.2);
scene.add(laundryHandprint);
let handprintT = -1;

function roomUpgradesUpdate(dt) {
    if (handprintT < 0 && floorOf(cam.position.y) === 1 && linenEvt.unseenFor > 1.2 && !lookingAt(sheetFigure)) {
        handprintT = 0;
        pulse(60, 0.2);
    }
    if (handprintT >= 0 && handprintT < 9) {
        handprintT += dt;
        laundryHandprint.material.opacity = Math.min(0.55, handprintT * 0.4) * Math.max(0, 1 - Math.max(0, handprintT - 5) / 4);
    }
}

