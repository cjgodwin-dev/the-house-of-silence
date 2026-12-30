// ===== IT's rage: once you escape the castle, tentacles crawl out of the gate after you =====
// The sword cuts them back. If one reaches you, you are dragged back to the courtyard.
const rage = { active: false, wait: 0, t: 0 };
const tentMat = new THREE.MeshStandardMaterial({ color: 0x14060a, roughness: 0.35, emissive: 0x2a0308 });
const tentTipMat = new THREE.MeshBasicMaterial({ color: 0xff2010 });
const tentGeo = new THREE.SphereGeometry(1, 8, 8);
const SEGMENTS = 40;
const tentacles = [-2.2, -0.8, 0.8, 2.2].map((offset, i) => {
    const parts = Array.from({ length: SEGMENTS }, (_, k) => {
        const m = new THREE.Mesh(tentGeo, k === SEGMENTS - 1 ? tentTipMat : tentMat);
        m.scale.setScalar(0.34 - (k / SEGMENTS) * 0.24);
        m.visible = false;
        scene.add(m);
        return m;
    });
    return { offset, parts, x: 0, z: 0, phase: i * 1.9 };
});

function resetTentacles(delay) {
    rage.wait = delay;
    for (const a of tentacles) {
        a.x = NETHER.x + a.offset;
        a.z = -95;
        a.parts.forEach((m) => (m.visible = false));
    }
}

function tentacleUpdate(dt) {
    if (!netherActive || !soulRescued) {
        if (rage.active) resetTentacles(2);
        rage.active = false;
        return;
    }
    if (!rage.active) {
        rage.active = true;
        resetTentacles(2.5);
        growl();
        rumble(4, 0.7);
        flick();
        say("IT: “GIVE. HER. BACK.” Something is crawling out of the gate. Run!", 5000);
    }
    if (dead || reading || bagOpen) return;
    rage.t += dt;
    if ((rage.wait -= dt) > 0) return;
    const px = cam.position.x, pz = cam.position.z;
    for (const a of tentacles) {
        const dx = px - a.x, dz = pz - a.z, d = Math.hypot(dx, dz) || 1;
        // a little slower than walking; they surge if you get far ahead
        const speed = d > 12 ? 3 : 1.55;
        a.x += (dx / d) * speed * dt;
        a.z += (dz / d) * speed * dt;
        const rootX = NETHER.x + a.offset, rootZ = -95;
        a.parts.forEach((m, k) => {
            const f = k / (SEGMENTS - 1), wave = Math.sin(f * 14 - rage.t * 7 + a.phase) * (1 - f * 0.6) * 0.7;
            m.position.set(rootX + (a.x - rootX) * f + wave, 0.25 + Math.abs(Math.sin(f * 9 - rage.t * 5 + a.phase)) * 0.5, rootZ + (a.z - rootZ) * f);
            // long tentacles would break into dots, so only the leading 14 metres are drawn
            m.visible = Math.hypot(m.position.x - a.x, m.position.z - a.z) < 14;
        });
        if (d < 0.7) {
            thud();
            flick();
            cam.position.set(NETHER.x, EYE, -91);
            say("A tentacle wraps your ankle and drags you back!", 3000);
            resetTentacles(3);
            return;
        }
    }
}

// a sword swing throws back any tentacle in front of you
const swingBeforeRage = swingSword;
swingSword = () => {
    const ready = canFight() && hasItem("Sword") && fight.swing <= 0 && !fight.block;
    swingBeforeRage();
    if (!ready || !rage.active) return;
    for (const a of tentacles) {
        const dx = a.x - cam.position.x, dz = a.z - cam.position.z, d = Math.hypot(dx, dz) || 1;
        if (d < 4 && (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / d > 0.4) {
            a.x += (dx / d) * 6;
            a.z = Math.max(-95, a.z + (dz / d) * 6);
            thud();
        }
    }
};

const armoryBeforeRage = armoryUpdate;
armoryUpdate = (dt) => {
    armoryBeforeRage(dt);
    tentacleUpdate(dt);
};
