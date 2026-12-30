// ===== The reunion: the portal fades, Elena goes to Lily, they wait at the front door and turn to light =====
// s: 0 off, 1 reunion in the chamber, 2 they wait at the door, 3 turning to dust, 4 the door is open, 5 ending
const reunion = { s: 0, t: 0, said: {} };
const WHITE = new THREE.Color(0xe8ecf4), WHITE_GLOW = new THREE.Color(0x55555e), PALE_GLOW = new THREE.Color(0xc4c8d4);
const LILY_END = [29.6, -6, -12], ELENA_FROM = [27.0, -6, -13.4], ELENA_TO = [28.9, -6, -12];
const whitening = [...em.filter((m) => m !== eyeM), ...lilyMats].map((m) => ({ m, color: m.color.clone(), glow: m.emissive.clone() }));
const showElenaAt = (o) => em.forEach((m) => (m.opacity = o));
const showLilyAt = (o) => lilyMats.forEach((m) => (m.opacity = o)); // she is visible here, unlike elsewhere downstairs
const ease01 = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const once = (key, at, fn) => { if (!reunion.said[key] && reunion.t >= at) { reunion.said[key] = true; fn(); } };

function turnWhite(k) {
    whitening.forEach((w) => {
        w.m.color.copy(w.color).lerp(WHITE, k);
        // A textured model (Elena) stays dark if only its tint changes, because the texture also shapes
        // its glow. While she is turning, the glow is flat and much stronger, so she whitens with Lily.
        const textured = !!w.m.map;
        if (textured && !!w.m.emissiveMap === k > 0) {
            w.m.emissiveMap = k > 0 ? null : w.m.map;
            w.m.needsUpdate = true;
        }
        w.m.emissive.copy(w.glow).lerp(textured ? PALE_GLOW : WHITE_GLOW, k);
    });
}

function startReunion() {
    reunion.s = 1;
    reunion.t = 0;
    reunion.said = {};
    dead = true; // the cutscene: you can only watch
    fin.s = 10;
    lilyState = "hall";
    stairEvt.s = 9; // the old foyer scare must not move Elena away from the door
    setElenaFreed(true);
    turnWhite(0);
    showElenaAt(0);
    lily.position.set(...LILY_END);
    elena.position.set(...ELENA_FROM);
    showLilyAt(0.9);
}

// ---- white dust, rising from where the two figures are dissolving
const DUST = 1400, RISE = 7; // seconds to go from toe to head
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(DUST * 3).fill(-100), 3));
dustGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(DUST * 3), 3));
const dustDot = tex(64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
});
const soulDust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: dustDot, size: 0.055, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
soulDust.frustumCulled = false;
soulDust.raycast = () => {};
scene.add(soulDust);
const motes = Array.from({ length: DUST }, () => ({ life: 0, max: 1, vx: 0, vy: 0, vz: 0 }));
// each figure is cut off below a plane that climbs from the feet to the head
const gone = [{ group: elena, mats: em, height: 1.98 }, { group: lily, mats: lilyMats, height: 1.27 }];
gone.forEach((g) => {
    g.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1000);
    g.mats.forEach((m) => { m.clippingPlanes = [g.plane]; m.needsUpdate = true; });
});
renderer.localClippingEnabled = true;

function dustUpdate(dt, k) {
    const pos = dustGeo.attributes.position, col = dustGeo.attributes.color;
    let spawn = k > 0 && k < 1 ? Math.ceil(dt * 420) : 0;
    motes.forEach((p, i) => {
        p.life -= dt;
        if (p.life <= 0 && spawn > 0) {
            spawn--;
            const g = gone[Math.random() < 0.65 ? 0 : 1], h = k * g.height;
            const a = Math.random() * Math.PI * 2, r = Math.random() * 0.3 * (1 - 0.55 * k);
            pos.setXYZ(i, g.group.position.x + Math.cos(a) * r, g.group.position.y + h, g.group.position.z + Math.sin(a) * r);
            p.max = p.life = 1.8 + Math.random() * 2;
            p.vx = (Math.random() - 0.5) * 0.2;
            p.vy = 0.12 + Math.random() * 0.3;
            p.vz = (Math.random() - 0.5) * 0.2;
        }
        if (p.life > 0) pos.setXYZ(i, pos.getX(i) + p.vx * dt, pos.getY(i) + p.vy * dt, pos.getZ(i) + p.vz * dt);
        const b = p.life > 0 ? Math.min(1, (p.life / p.max) * 1.5) : 0;
        col.setXYZ(i, b, b, b);
    });
    pos.needsUpdate = col.needsUpdate = true;
}

const reunionBars = (on) => bars.forEach((b) => (b.style.height = on ? "9vh" : "0"));
function lookTowards(x, y, z, dt) {
    const dx = x - cam.position.x, dz = z - cam.position.z;
    const turn = Math.atan2(-dx, -dz) - yaw, k = Math.min(1, dt * 2);
    yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * k;
    pitch += (Math.atan2(y - cam.position.y, Math.hypot(dx, dz)) - pitch) * k;
}

function reunionUpdate(dt) {
    if (reunion.s === 0) return;
    reunion.t += dt;
    const t = reunion.t, px = cam.position.x, pz = cam.position.z;

    if (reunion.s === 1) {
        reunionBars(true);
        lookTowards(29.05, -4.9, -12, dt);
        // 0 to 5 s: the portal slowly grows smaller and fades
        const closing = 1 - ease01(t / 5);
        if (netherState.portalOpen) {
            netherPortal.scale.set(closing + 0.001, closing + 0.001, 1);
            netherPortal.traverse((o) => { if (o.material && o.material.transparent) o.material.opacity *= closing; });
            netherPortalLight.intensity *= closing;
            if (t >= 5) {
                netherState.portalOpen = false;
                netherPortal.visible = false;
                const i = items.indexOf(netherPortal);
                if (i >= 0) items.splice(i, 1);
                netherPortalLight.intensity = 0;
            }
        }
        // 7 to 11 s (after 2 s of stillness): Elena walks to Lily and turns white
        const walk = ease01((t - 7) / 4);
        elena.position.set(ELENA_FROM[0] + (ELENA_TO[0] - ELENA_FROM[0]) * walk, -6, ELENA_FROM[2] + (ELENA_TO[2] - ELENA_FROM[2]) * walk);
        elena.rotation.set(0, Math.atan2(lily.position.x - elena.position.x, lily.position.z - elena.position.z), 0);
        lily.lookAt(elena.position.x, -6, elena.position.z);
        turnWhite(ease01((t - 8) / 4));
        reunionLight.intensity = 0.7 * ease01((t - 8) / 4);
        let show = ease01((t - 7) / 1.5);
        once("mommy", 11, () => { chime(); say("Lily: “Mommy!”", 2500); });
        once("sorry", 13.5, () => say("Elena: “Lily… my Lily. I’m here. I’m not leaving you again.”", 4500));
        once("wait", 18, () => say("Lily: “We’ll wait for you at the front door.”", 4000));
        // 19 to 23 s: they walk away together and fade into the light
        const leave = ease01((t - 19) / 4);
        if (t > 19) {
            elena.position.z = ELENA_TO[2] + leave * 1.6;
            lily.position.z = LILY_END[2] + leave * 1.6;
            elena.rotation.set(0, 0, 0);
            lily.lookAt(lily.position.x, -6, 0);
            show = 1 - leave;
            reunionLight.intensity = 0.7 * (1 - leave);
        }
        showElenaAt(show);
        showLilyAt(t > 19 ? 0.9 * (1 - leave) : 0.9);
        if (t >= 23) {
            reunion.s = 2;
            reunion.t = 0;
            dead = false;
            fin.s = 6;
            reunionBars(false);
            // now they stand in front of the door, side by side, not moving
            elena.position.set(10.15, -3, -12.55);
            elena.rotation.set(0, -Math.PI / 2, 0);
            lily.position.set(10.15, -3, -13.4);
            lily.lookAt(8, -3, -13.4);
        }
        return;
    }

    if (reunion.s === 2 || reunion.s === 3) {
        showElenaAt(1);
        showLilyAt(1);
        // both turn to face you, wherever you stand, to say goodbye
        elena.rotation.set(0, Math.atan2(cam.position.x - elena.position.x, cam.position.z - elena.position.z), 0);
        lily.lookAt(cam.position.x, lily.position.y, cam.position.z);
    }
    if (reunion.s === 2) {
        const inFoyer = floorOf(cam.position.y) === 1 && px > 7.1 && pz < -10.4 && pz > -15.8;
        if (inFoyer && Math.hypot(px - 10.2, pz + 13) < 3.2) {
            reunion.s = 3;
            reunion.t = 0;
            dead = true;
            say("They are waiting by the door, perfectly still.", 3500);
            chime();
        }
    } else if (reunion.s === 3) {
        reunionBars(true);
        lookTowards(10.2, -1.9, -13, dt);
        const k = Math.max(0, Math.min(1, (t - 2) / RISE)); // 2 s of stillness first
        gone.forEach((g) => (g.plane.constant = k > 0 ? -(g.group.position.y + k * g.height) : 1000));
        reunionLight.position.set(9.6, -1.6, -13);
        reunionLight.intensity = 0.45 * ease01(t / 2) * (1 - 0.6 * k);
        once("thanks", 5, () => say("Lily: “Thank you.”", 3500));
        if (t >= RISE + 4) {
            reunion.s = 4;
            reunion.t = 0;
            dead = false;
            reunionBars(false);
            showElenaAt(0);
            showLilyAt(0);
            openOutside(true);
            FINAL_OBJECTIVE[1] = "Walk through the front door.";
            creak();
            say("The front door swings open. Morning light pours in.", 4500);
        }
    } else if (reunion.s === 4 && atFrontDoor()) {
        reunion.s = 5;
        dead = true;
        fin.s = 9;
        finalWalk.active = false;
        startWalkOut(() => {
            if (truthShown) {
                showEnd("TRUE ENDING", "The Mother and the Girl", "Lily was never gone. You brought her out of the dark, and her mother found her way back to her. They waited to see you to the door, and then they rested. The house is finally quiet.");
            } else {
                showEnd("GOOD ENDING", "Mother and Daughter", "Elena and Lily are together again, and at rest. You walk out into the morning. Some questions stay behind in the house.");
            }
        });
    }
    dustUpdate(dt, reunion.s === 3 ? Math.max(0, Math.min(1, (reunion.t - 2) / RISE)) : 0);
}
