// Events in the upstairs hallway: a figure at the far end that vanishes as you approach,
// Lily standing at the end of the hall who leaves a drawing behind, and a door that opens as you pass.
const hallEvents = { watcherSeen: 0, watcherCool: 30, lilyDone: false, doorDone: false };
const WATCHER_POS = { x: 2.0, z: -24.2 };
const HALL_LILY_POS = { x: 2.0, z: -25.0 };

// The figure: tall, dark, and very still.
const watcher = new THREE.Group();
const watcherMat = new THREE.MeshBasicMaterial({ color: 0x050404, transparent: true, opacity: 0, depthWrite: false });
const watcherBody = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.6, 10), watcherMat);
watcherBody.position.y = 0.8;
const watcherHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), watcherMat);
watcherHead.position.y = 1.75;
watcher.add(watcherBody, watcherHead);
watcher.position.set(WATCHER_POS.x, 0, WATCHER_POS.z);
scene.add(watcher);
let watcherT = -1;

// Lily at the end of the hall, fading in and out.
const hallLily = new THREE.Group();
const hallLilyMat = new THREE.MeshStandardMaterial({ color: 0xcfd6dd, roughness: 1, transparent: true, opacity: 0, emissive: 0x223344, emissiveIntensity: 0.5 });
const hallLilyDress = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.85, 12), hallLilyMat);
hallLilyDress.position.y = 0.55;
const hallLilyHead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), hallLilyMat);
hallLilyHead.position.y = 1.08;
hallLily.add(hallLilyDress, hallLilyHead);
hallLily.position.set(HALL_LILY_POS.x, 0, HALL_LILY_POS.z);
scene.add(hallLily);
let hallLilyT = -1;

// The drawing she leaves where she stood.
const hallDrawingCanvas = document.createElement("canvas");
hallDrawingCanvas.width = 256;
hallDrawingCanvas.height = 192;
const hg = hallDrawingCanvas.getContext("2d");
hg.fillStyle = "#e4dccb";
hg.fillRect(0, 0, 256, 192);
hg.strokeStyle = "#7a1c1c";
hg.lineWidth = 5;
[[70, 0], [180, 1]].forEach(([x]) => {
    hg.beginPath(); hg.arc(x, 60, 22, 0, 7); hg.stroke();
    hg.beginPath(); hg.moveTo(x, 82); hg.lineTo(x, 140); hg.moveTo(x - 22, 104); hg.lineTo(x + 22, 104); hg.stroke();
});
hg.beginPath(); hg.moveTo(92, 104); hg.lineTo(158, 104); hg.stroke();
hg.fillStyle = "#3a1c1c";
hg.font = "bold 16px serif";
hg.textAlign = "center";
hg.fillText("SHE CAN'T REACH YOU HERE", 128, 178);
const hallDrawing = holder("hallrawing", "A small drawing, left on the floor: a girl and a tall figure holding hands in a house with no doors. Underneath: “SHE CAN’T REACH YOU HERE.”", [HALL_LILY_POS.x, 0, HALL_LILY_POS.z], [0.4, 0.2, 0.4]);
const hallDrawingFace = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.225), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(hallDrawingCanvas), roughness: 1 }));
hallDrawingFace.rotation.x = -Math.PI / 2;
hallDrawingFace.position.y = 0.01;
hallDrawing.add(hallDrawingFace);
hallDrawing.visible = false;

function hallEventsUpdate(dt, t) {
    const px = cam.position.x, pz = cam.position.z;
    const inHall = upstairs() && px > 0.9 && px < 3.1 && pz < -8 && pz > -26;
    hallEvents.watcherCool -= dt;

    // The watching figure: it appears when you look down the hall, and vanishes when you come close.
    if (watcherT < 0 && hallEvents.watcherSeen < 3 && hallEvents.watcherCool <= 0 && hauntSafe() && inHall && pz < -10) {
        if (lookingAt(watcher)) {
            watcherT = 0;
            hallEvents.watcherSeen++;
            hallEvents.watcherCool = 60 + Math.random() * 40;
        }
    }
    if (watcherT >= 0) {
        watcherT += dt;
        const near = Math.hypot(px - WATCHER_POS.x, pz - WATCHER_POS.z) < 3;
        const k = Math.min(1, watcherT / 1.5);
        watcherMat.opacity = 0; // only Elena is seen in the house
        if (near || watcherT > 9) {
            watcherT = -1;
            watcherMat.opacity = 0;
            if (near) {
                flick();
                tick(90);
                say("The hallway is empty. The figure was never there.", 4000);
            }
        }
    }

    // Lily at the far end: she fades in once, and leaves her drawing when you approach.
    if (!hallEvents.lilyDone && inHall && pz < -17) {
        if (hallLilyT < 0) hallLilyT = 0;
        hallLilyT += dt;
        hallLilyMat.opacity = 0; // Lily is not seen in the upstairs hallway
        hallLily.lookAt(px, 0, pz);
        if (hallLilyT > 2.5 && Math.hypot(px - HALL_LILY_POS.x, pz - HALL_LILY_POS.z) < 2.6) {
            hallEvents.lilyDone = true;
            hallLilyMat.visible = false; // she is gone
            whisper(2.2); // her voice, as an echo, where she was
            hallDrawing.visible = true;
            items.push(hallDrawing);
            thud();
            say("Lily is gone. She has left something on the floor.", 4500);
        }
    }

    // The door by the guest room opens by itself as you pass it.
    if (!hallEvents.doorDone && inHall && pz < -18.5 && pz > -21.5 && guestDoor.open === 0) {
        hallEvents.doorDone = true;
        guestDoor.open = 1;
        creak();
    }
}
