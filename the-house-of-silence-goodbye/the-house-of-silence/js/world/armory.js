// ===== The armory: a sword and a shield for fighting IT =====
// Behind a locked door in the old cellar. The key is inside the attic's ancient book.
// Left click or R swings the sword. Hold right click or Q to raise the shield.
const IT_HEALTH = 6, SHIELD_BLOCKS = 4;
const fight = { hp: IT_HEALTH, shield: SHIELD_BLOCKS, swing: 0, block: false, slain: false, fall: 0, shieldOut: false };

// ---- a locked hallway off the old cellar, leading to the armory
buildFloor = 2;
bfl(1, 5, 20.45, -12.5, 2.6);
bw(5, 2.6, 19.95, -4.7, -12.5, Math.PI / 2);
bw(5, 2.6, 20.95, -4.7, -12.5, -Math.PI / 2);
bfl(4, 4, 20.5, -17, 2.6);
bw(1.45, 2.6, 19.225, -4.7, -15, Math.PI);
bw(1.55, 2.6, 21.725, -4.7, -15, Math.PI);
bw(4, 2.6, 20.5, -4.7, -19, 0);
bw(4, 2.6, 18.5, -4.7, -17, Math.PI / 2);
bw(4, 2.6, 22.5, -4.7, -17, -Math.PI / 2);
bw(1, 0.5, 20.45, -3.65, -10, 0); // lintel over the door
for (const [x, z] of [[20.45, -12.5], [20.5, -17]]) {
    const lamp = new THREE.PointLight(0xffa050, 1, 7, 1.5);
    lamp.position.set(x, -3.8, z);
    scene.add(lamp);
}
const armDoor = holder("armdoor", "", [19.95, -6, -10]);
armDoor.open = false;
buildDoorLeaf(armDoor, "x", "cellar");
WALK_AREAS.push(
    [20.15, 20.75, -10.5, -9.5, 2, () => armDoor.open],
    [20.15, 20.75, -15.4, -10.4, 2],
    [18.8, 22.2, -18.7, -15.3, 2]
);
handlers.armdoor = () => {
    if (armDoor.open) return;
    if (!hasItem("Armory key")) return say("Locked. A sword is carved above the keyhole.", 4000);
    armDoor.open = true;
    items.splice(items.indexOf(armDoor), 1);
    inv.splice(inv.indexOf("Armory key"), 1);
    renderBag();
    creak();
    say("The key turns. A narrow hallway leads into the dark.", 4000);
};
PROMPTS.armdoor = () => (hasItem("Armory key") ? "Unlock" : "Inspect");

// the key falls out of the ancient book in the attic once you finish reading it
ITEM_INFO["Armory key"] = { text: "From the ancient book. It opens the locked door in the old cellar.", draw: (g) => drawKey(g, "#b08a4a") };
const turnPageBeforeArmory = turnPage;
turnPage = () => {
    turnPageBeforeArmory();
    if (reading || armDoor.open || hasItem("Armory key")) return;
    addItem("Armory key");
    tick(400);
    say("An iron key slips from the back cover. It belongs to a door in the old cellar.", 6000);
};

// ---- the weapons
const steel = new THREE.MeshStandardMaterial({ color: 0xc8d0d8, roughness: 0.3, metalness: 0.7, emissive: 0x30343a });
const gold = new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.4, metalness: 0.6, emissive: 0x33260a });
const shieldRed = new THREE.MeshStandardMaterial({ color: 0x7a1818, roughness: 0.6, emissive: 0x240404 });

function makeSword() {
    const g = new THREE.Group();
    box(0.08, 0.95, 0.02, steel, 0, 0.62, 0, g);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.14, 4), steel);
    tip.position.y = 1.165;
    tip.scale.z = 0.3;
    g.add(tip);
    box(0.34, 0.06, 0.06, gold, 0, 0.12, 0, g);
    box(0.05, 0.2, 0.05, wood, 0, 0, 0, g);
    box(0.08, 0.08, 0.08, gold, 0, -0.13, 0, g);
    return g;
}
function makeShield() {
    const g = new THREE.Group();
    const disc = (r, d, m, z) => {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 24), m);
        c.rotation.x = Math.PI / 2;
        c.position.z = z;
        g.add(c);
    };
    disc(0.45, 0.06, gold, 0);
    disc(0.39, 0.08, shieldRed, 0);
    disc(0.1, 0.14, steel, 0);
    box(0.06, 0.7, 0.02, gold, 0, 0, 0.05, g);
    box(0.7, 0.06, 0.02, gold, 0, 0, 0.05, g);
    return g;
}

// the weapons rest against the far wall
const swordStand = holder("sword", "An old sword.", [19.5, -5.3, -18.8]);
swordStand.add(makeSword());
box(0.5, 1.6, 0.3, new THREE.MeshBasicMaterial({ visible: false }), 0, 0.5, 0, swordStand);
const shieldStand = holder("shield", "A round shield.", [21.4, -4.8, -18.85]);
shieldStand.add(makeShield());

ITEM_INFO["Sword"] = { text: "Left click or R to swing. Six good hits will bring IT down.", draw: (g) => { g.fillStyle = "#c8d0d8"; g.fillRect(27, 4, 7, 36); g.fillStyle = "#c9a24a"; g.fillRect(18, 40, 25, 5); g.fillRect(27, 45, 7, 11); } };
ITEM_INFO["Shield"] = { text: "Hold right click or Q to block. It breaks after four blows.", draw: (g) => { const c = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(30, 30, r, 0, 7); g.fill(); }; c(24, "#c9a24a"); c(20, "#7a1818"); c(6, "#c8d0d8"); } };

handlers.sword = (o) => {
    takeItem(o, "Sword", 500);
    say("You take the sword. Left click or R to swing.", 5000);
};
handlers.shield = (o) => {
    takeItem(o, "Shield", 300);
    say("You take the shield. Hold right click or Q to block.", 5000);
};
PROMPTS.sword = PROMPTS.shield = "Take";

// ---- the weapons in your hands
const heldSword = makeSword();
heldSword.scale.setScalar(0.42);
const heldShield = makeShield();
heldShield.scale.setScalar(0.42);
heldSword.visible = heldShield.visible = false;
cam.add(heldSword, heldShield);

const canFight = () => netherActive && started && !dead && !reading && !bagOpen;
// is IT in front of you?
function facingIT(minDot) {
    const dx = it.group.position.x - cam.position.x, dz = it.group.position.z - cam.position.z, d = Math.hypot(dx, dz) || 1;
    return (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / d > minDot;
}

function swingSword() {
    if (!canFight() || !hasItem("Sword") || fight.swing > 0 || fight.block) return;
    fight.swing = 0.6;
    tick(600);
    const d = Math.hypot(it.group.position.x - cam.position.x, it.group.position.z - cam.position.z);
    if (!itChaseActive || itRevealing || fight.slain || !it.group.visible || netherHeight() > 2.5 || d > 4 || !facingIT(0.6)) return;
    fight.hp--;
    thud();
    growl();
    holyFlash.position.set((cam.position.x + it.group.position.x) / 2, 2, (cam.position.z + it.group.position.z) / 2);
    holyFlash.intensity = 4;
    if (fight.hp <= 0) return slayIT();
    it.state = "stunned";
    it.stunT = 1.2;
    say("Your blade cuts into IT. " + fight.hp + (fight.hp === 1 ? " more hit!" : " more hits!"), 2000);
}

function slayIT() {
    fight.slain = true;
    fight.fall = 3;
    it.state = "dead";
    netherGateOpen = true;
    creak();
    rumble(3, 0.7);
    say("IT screams and folds into the floor. The gate is open. Get Lily out.", 6000);
}

// the shield turns a grab aside and throws IT back
const grabBeforeArmory = caughtByIT;
caughtByIT = () => {
    if (!fight.block || !facingIT(0.3)) return grabBeforeArmory();
    fight.shield--;
    thud();
    flick();
    const dx = it.group.position.x - cam.position.x, dz = it.group.position.z - cam.position.z, d = Math.hypot(dx, dz) || 1;
    it.group.position.x = Math.max(NETHER.x - 16, Math.min(NETHER.x + 16, it.group.position.x + (dx / d) * 2.5));
    it.group.position.z = Math.max(-122, Math.min(-98, it.group.position.z + (dz / d) * 2.5));
    it.state = "stunned";
    it.stunT = 1.5;
    if (fight.shield > 0) return say("The shield holds. Strike now!", 2000);
    fight.block = false;
    inv.splice(inv.indexOf("Shield"), 1);
    renderBag();
    say("The shield splits in two. It saved you one last time.", 3000);
};

const objectiveBeforeArmory = netherObjectiveText;
netherObjectiveText = () => (fight.slain && !soulRescued ? "IT has fallen. Lead Lily out through the castle gate." : objectiveBeforeArmory());

addEventListener("keydown", (e) => {
    if (e.code === "KeyR" && !e.repeat) swingSword();
});
addEventListener("mousedown", (e) => {
    if (e.target !== renderer.domElement) return;
    if (e.button === 0) swingSword();
    if (e.button === 2) keys.MouseRight = true;
});
addEventListener("mouseup", (e) => {
    if (e.button === 2) keys.MouseRight = false;
});
addEventListener("contextmenu", (e) => e.preventDefault());

function armoryUpdate(dt) {
    if (prison.open) prisonLeaf.rotation.y = Math.min(1.7, prisonLeaf.rotation.y + dt * 1.2); // the cell door swings inwards
    if (armDoor.open) armDoor.rotation.y = Math.min(1.5, armDoor.rotation.y + dt * 1.2); // swings into the hallway
    fight.block = canFight() && hasItem("Shield") && !!(keys.KeyQ || keys.MouseRight);
    fight.swing = Math.max(0, fight.swing - dt);
    const armed = netherActive && !itRevealing;
    heldSword.visible = armed && hasItem("Sword");
    heldShield.visible = armed && hasItem("Shield");
    if (heldSword.visible) hand.visible = false; // the sword takes your right hand; the beam stays on
    const s = Math.sin((1 - fight.swing / 0.6) * Math.PI) * (fight.swing > 0 ? 1 : 0);
    heldSword.position.set(0.32 - s * 0.3, -0.3 - s * 0.05, -0.55 - s * 0.15);
    heldSword.rotation.set(-0.3 - s * 1.1, 0, -0.15 + s * 0.9);
    const k = Math.min(1, dt * 14), b = fight.block;
    heldShield.position.x += ((b ? -0.08 : -0.42) - heldShield.position.x) * k;
    heldShield.position.y += ((b ? -0.14 : -0.32) - heldShield.position.y) * k;
    heldShield.position.z = -0.55;
    heldShield.rotation.y = b ? 0 : 0.6;
    if (fight.fall > 0) {
        fight.fall -= dt;
        it.group.position.y -= dt * 4;
        it.group.rotation.z += dt * 0.3;
        if (fight.fall <= 0) it.group.visible = false;
    }
}
