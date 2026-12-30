// ===== 3D character models (assets/models). If a file fails to load, the old shapes stay. =====
const modelMixers = [];

// Scale to `height` metres, feet on the floor, centred. Skinned meshes are measured in their posed shape.
function fitModel(root, height) {
    const box = new THREE.Box3(), v = new THREE.Vector3();
    root.updateMatrixWorld(true);
    root.traverse((o) => {
        if (!o.isMesh) return;
        if (o.isSkinnedMesh) o.skeleton.update();
        const p = o.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
            if (o.isSkinnedMesh) o.boneTransform(i, v);
            else v.fromBufferAttribute(p, i);
            box.expandByPoint(v.applyMatrix4(o.matrixWorld));
        }
    });
    const s = height / (box.max.y - box.min.y), c = box.getCenter(new THREE.Vector3());
    const wrap = new THREE.Group();
    wrap.add(root);
    wrap.scale.setScalar(s);
    wrap.position.set(-c.x * s, -box.min.y * s, -c.z * s);
    return wrap;
}

function loadModel(file, height, ready) {
    new THREE.GLTFLoader().load("assets/models/" + file, (gltf) => {
        const mats = [];
        gltf.scene.traverse((o) => {
            if (!o.isMesh) return;
            const old = o.material;
            if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
            if (old.map) old.map.encoding = THREE.LinearEncoding; // match the rest of the game
            o.material = new THREE.MeshStandardMaterial({
                map: old.map, color: old.color, side: old.side, alphaTest: old.alphaTest, skinning: !!o.isSkinnedMesh,
                roughness: 1, emissive: 0x222222, emissiveMap: old.map, transparent: true,
            });
            o.frustumCulled = false;
            mats.push(o.material);
        });
        const model = fitModel(gltf.scene, height);
        if (gltf.animations.length) {
            const mixer = new THREE.AnimationMixer(gltf.scene);
            mixer.clipAction(gltf.animations[0]).play();
            modelMixers.push(mixer);
        }
        ready(model, mats, gltf);
    }, undefined, (err) => console.warn("Model not loaded: " + file, err));
}

// Replace a character's shapes, keeping the game's fading, turning white and dissolving.
function dressCharacter(group, list, index, model, mats) {
    const opacity = list[0].opacity;
    group.children.slice().forEach((c) => group.remove(c));
    group.add(model);
    mats.forEach((m) => {
        m.opacity = opacity;
        m.clippingPlanes = [gone[index].plane];
        list.push(m);
        whitening.push({ m, color: m.color.clone(), glow: m.emissive.clone() });
    });
}

// Elena and Lily have no skeleton, so they are moved by bending her shape: breathing, a slow sway,
// a rippling hem, floating, and a skirt that trails behind when she glides.
const ghostTime = { value: 0 };
const newGhost = (group, height) => ({ group, height, move: { value: 0 }, x: 0, z: 0 });
const ghosts = [newGhost(elena, 1.85), newGhost(lily, 1.2), newGhost(lilySoul, 1.2)];

function makeGhostly(material, to, ghost) {
    const back = to.clone().invert(); // mesh space <-> metres above her feet
    material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, { uTime: ghostTime, uMove: ghost.move, uH: { value: ghost.height }, uTo: { value: to }, uBack: { value: back } });
        shader.vertexShader = "uniform float uTime, uMove, uH;\nuniform mat4 uTo, uBack;\n" + shader.vertexShader.replace("#include <begin_vertex>", `
            vec3 p = (uTo * vec4(position, 1.0)).xyz;
            float h = clamp(p.y / uH, 0.0, 1.0), low = (1.0 - h) * (1.0 - h);
            float chest = smoothstep(0.6, 0.7, h) * (1.0 - smoothstep(0.73, 0.82, h));
            p.xz *= 1.0 + chest * 0.02 * sin(uTime * 1.7);
            float size = uH / 1.85;
            p.x += size * h * h * 0.035 * sin(uTime * 0.8);
            p.z += size * h * h * 0.02 * sin(uTime * 0.55);
            p.xz += size * low * 0.03 * sin(uTime * 2.0 + atan(p.x, p.z) * 5.0 + p.y * 6.0);
            p.z += size * uMove * (h * 0.07 - low * 0.2); // lean forward, skirt trails
            p.y += size * (0.035 + 0.02 * sin(uTime * 1.2));
            vec3 transformed = (uBack * vec4(p, 1.0)).xyz;
        `);
    };
    // the game copies Elena for some scares: the copies must move too
    material.clone = function () {
        const copy = THREE.MeshStandardMaterial.prototype.clone.call(this);
        makeGhostly(copy, to, ghost);
        return copy;
    };
}

function ghostUpdate(dt) {
    if (!dt) return;
    ghostTime.value += dt;
    ghosts.forEach((g) => {
        const p = g.group.position;
        const step = Math.hypot(p.x - g.x, p.z - g.z);
        g.x = p.x;
        g.z = p.z;
        const target = step > 0.002 && step < 0.5 ? Math.min(1, step / dt / 2) : 0; // a big jump is a teleport
        g.move.value += (target - g.move.value) * Math.min(1, dt * 4);
    });
}

// Lily's file has her arms held out: swing them down from the shoulders (metres above her feet).
function lowerArms(model) {
    const done = new Set(), v = new THREE.Vector3(), n = new THREE.Vector3();
    model.updateMatrixWorld(true);
    model.traverse((o) => {
        if (!o.isMesh || done.has(o.geometry)) return;
        done.add(o.geometry);
        const P = o.geometry.attributes.position, N = o.geometry.attributes.normal;
        const back = o.matrixWorld.clone().invert();
        const turn = new THREE.Matrix3().setFromMatrix4(o.matrixWorld), unturn = new THREE.Matrix3().setFromMatrix4(back);
        for (let i = 0; i < P.count; i++) {
            v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld);
            const side = Math.sign(v.x), u = Math.abs(v.x) - 0.11, w = v.y - 0.76;
            const k = THREE.MathUtils.smoothstep(Math.abs(v.x), 0.1, 0.17) * (1 - THREE.MathUtils.smoothstep(v.y, 0.82, 0.87))
                * THREE.MathUtils.smoothstep(v.y, 0.45, 0.5);
            if (!k) continue;
            const c = Math.cos(0.82 * k), s = Math.sin(0.82 * k);
            v.x = side * (0.11 + u * c + w * s);
            v.y = 0.76 - u * s + w * c;
            v.applyMatrix4(back);
            P.setXYZ(i, v.x, v.y, v.z);
            if (N) {
                n.fromBufferAttribute(N, i).applyMatrix3(turn);
                const nx = n.x * side, ny = n.y;
                n.x = side * (nx * c + ny * s);
                n.y = -nx * s + ny * c;
                n.applyMatrix3(unturn).normalize();
                N.setXYZ(i, n.x, n.y, n.z);
            }
        }
        P.needsUpdate = true;
        if (N) N.needsUpdate = true;
        o.geometry.computeBoundingSphere();
        o.geometry.computeBoundingBox();
    });
}

function ghostify(model, ghost) {
    model.updateMatrixWorld(true);
    model.traverse((o) => { if (o.isMesh) makeGhostly(o.material, o.matrixWorld.clone(), ghost); });
}

// Elena has a skeleton. A plain clone(true) would stay tied to the original's bones, so copies
// for the scares get bones of their own, and their own idle animation.
let elenaClips = null;

// Each Elena (the original and the scare copies) idles when still and limps when she moves.
const walkers = [];
function addWalker(group, root) {
    const mixer = new THREE.AnimationMixer(root);
    const [idle, walk] = ["idle", "walk"].map((n) => mixer.clipAction(THREE.AnimationClip.findByName(elenaClips, n)).play());
    walk.setEffectiveWeight(0);
    modelMixers.push(mixer);
    walkers.push({ group, idle, walk, x: group.position.x, z: group.position.z, k: 0 });
}
// At the front door Elena raises her right arm and waves goodbye.
const wave = { k: 0, t: 0, q: new THREE.Quaternion(), e: new THREE.Euler() };
function farewellWave(dt) {
    const on = reunion.s === 3 || (reunion.s === 2 && Math.hypot(cam.position.x - elena.position.x, cam.position.z - elena.position.z) < 6);
    wave.k += ((on ? 1 : 0) - wave.k) * Math.min(1, dt * 2.5);
    if (wave.k < 0.01) return;
    wave.t += dt;
    const pose = (name, x, z) => {
        const bone = elena.getObjectByName(name);
        if (bone) bone.quaternion.slerp(wave.q.setFromEuler(wave.e.set(x, 0, z)), wave.k);
    };
    pose("upperarm_R", -0.25, -1.15); // elbow out to the side
    pose("forearm_R", 0, -1.75 + Math.sin(wave.t * 5) * 0.38); // hand up, swinging
}

function walkerUpdate(dt) {
    if (!dt) return;
    walkers.forEach((w) => {
        const p = w.group.position;
        const step = Math.hypot(p.x - w.x, p.z - w.z);
        w.x = p.x;
        w.z = p.z;
        const moving = step > 0.002 && step < 0.5; // a big jump is a teleport
        w.k += ((moving ? 1 : 0) - w.k) * Math.min(1, dt * 5);
        w.walk.setEffectiveWeight(w.k);
        w.idle.setEffectiveWeight(1 - w.k);
        if (moving) w.walk.timeScale = THREE.MathUtils.clamp(step / dt / 1.2, 0.8, 2.2); // faster when she hunts
    });
}
function cloneElena() {
    const copy = elena.clone(true), twin = new Map();
    (function pair(a, b) {
        twin.set(a, b);
        a.children.forEach((c, i) => pair(c, b.children[i]));
    })(elena, copy);
    twin.forEach((b, a) => {
        if (!a.isSkinnedMesh) return;
        const bones = a.skeleton.bones.map((bone) => twin.get(bone));
        b.bind(new THREE.Skeleton(bones, a.skeleton.boneInverses), a.bindMatrix);
    });
    if (elenaClips) addWalker(copy, copy);
    return copy;
}

loadModel("elena.glb?v=3", 1.85, (model, mats, gltf) => {
    modelMixers.pop(); // replaced by the idle and walk pair
    elenaClips = gltf.animations;
    ghostify(model, ghosts[0]);
    dressCharacter(elena, em, 0, model, mats);
    addWalker(elena, gltf.scene);
});

loadModel("lily.glb", 1.2, (model, mats) => {
    lowerArms(model);
    // her soul in the Netherworld gets its own glowing copy
    const soul = model.clone(true);
    soul.updateMatrixWorld(true);
    soul.traverse((o) => {
        if (!o.isMesh) return;
        o.material = o.material.clone();
        makeGhostly(o.material, o.matrixWorld.clone(), ghosts[2]);
        o.material.emissive.set(0x8890a0);
        o.material.opacity = 1;
    });
    ghostify(model, ghosts[1]);
    lilySoul.remove(lilySoulBody, lilySoulHead);
    lilySoul.add(soul);
    dressCharacter(lily, lilyMats, 1, model, mats);
});

// The entity waits in the hall of the Netherworld castle, and is gone when you come close.
const watcherFigure = new THREE.Group();
watcherFigure.position.set(NETHER.x - 5, 0, -111);
watcherFigure.visible = false;
scene.add(watcherFigure);

const figures = [{ group: watcherFigure, near: 3, gone: false }];
loadModel("library-watcher.glb", 2.2, (model) => watcherFigure.add(model));

// ---- a sheeted ghost that wanders the Netherworld: grounds, road, bridge, courtyard and back
const wanderer = new THREE.Group();
const WANDER = [[7, -5], [-8, -7], [0, -17], [0, -45], [0, -72], [-9, -92], [8, -93], [0, -86], [0, -30], [-6, 2]];
let wanderNext = 1, wanderMats = [];
wanderer.position.set(NETHER.x + WANDER[0][0], 0, NETHER.z + WANDER[0][1]);
wanderer.visible = false;
scene.add(wanderer);
loadModel("wandering-ghost.glb", 1.8, (model, mats) => {
    mats.forEach((m) => m.emissive.set(0x505a68));
    wanderMats = mats;
    sheetTheDead(model, mats[0].map); // before the model joins the scene, while its own space is the world
    wanderer.add(model);
});

// Every pale figure in the Netherworld takes the wanderer's shape. The cloth is frozen into a plain
// geometry they all share. Each keeps its own material, so fading and speaking work as before.
function sheetTheDead(model, map) {
    model.updateMatrixWorld(true);
    let skin = null;
    model.traverse((o) => {
        if (o.isSkinnedMesh) skin = o;
    });
    skin.skeleton.update();
    const shape = skin.geometry.clone(), pos = shape.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
        skin.boneTransform(i, v);
        v.applyMatrix4(skin.matrixWorld);
        pos.setXYZ(i, v.x, v.y, v.z);
    }
    shape.computeBoundingSphere();
    const sheet = (parent, mt) => {
        mt.map = map;
        mt.color.set(0xd5dce6);
        mt.side = THREE.DoubleSide;
        mt.needsUpdate = true;
        const ghost = new THREE.Mesh(shape, mt);
        parent.add(ghost);
        return ghost;
    };
    const swap = (group, mt) => {
        group.children.forEach((c) => (c.visible = false)); // the old cone, head, arms and eyes
        sheet(group, mt);
    };
    souls.forEach((s) => swap(s.group, s.mat));
    roamers.forEach((r) => swap(r.g, r.m));
    cellSouls.forEach((c) => {
        c.body.visible = false;
        const ghost = sheet(scene, c.mat);
        ghost.position.set(c.body.position.x, 0, c.body.position.z);
        ghost.rotation.y = Math.PI / 2; // looking out through the bars
    });
}

function wandererUpdate(dt) {
    wanderer.visible = netherActive;
    // the lost souls turn to watch you
    souls.forEach((s) => (s.group.rotation.y = Math.atan2(cam.position.x - s.group.position.x, cam.position.z - s.group.position.z)));
    if (!netherActive || !dt) return;
    const p = wanderer.position, to = WANDER[wanderNext];
    const dx = NETHER.x + to[0] - p.x, dz = NETHER.z + to[1] - p.z, d = Math.hypot(dx, dz);
    if (d < 0.2) wanderNext = (wanderNext + 1) % WANDER.length;
    else {
        const step = Math.min(d, 1.3 * dt);
        p.x += (dx / d) * step;
        p.z += (dz / d) * step;
        const turn = Math.atan2(dx, dz) - wanderer.rotation.y; // it faces +z; turn the short way round
        wanderer.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 2);
    }
    const t = ghostTime.value;
    p.y = 0.15 + Math.sin(t * 1.4) * 0.1;
    wanderer.rotation.z = Math.sin(t * 0.9) * 0.07;
    wanderer.rotation.x = 0.06 + Math.sin(t * 0.7) * 0.04;
    // it thins out when you come close, so you can walk through it
    const near = Math.hypot(cam.position.x - p.x, cam.position.z - p.z);
    wanderMats.forEach((m) => (m.opacity = THREE.MathUtils.clamp((near - 0.8) / 4, 0.08, 0.8)));
}

// ---- the player: the detective. One copy for your own view (no head), one for the mirror (whole).
const playerModels = [];

// Turn a bone about a direction given in the body's space.
function turnBone(bone, q) {
    playerRig.body.updateMatrixWorld(true);
    const parent = playerRig.body.getWorldQuaternion(new THREE.Quaternion()).invert()
        .multiply(bone.parent.getWorldQuaternion(new THREE.Quaternion()));
    bone.quaternion.premultiply(parent.clone().invert().multiply(q).multiply(parent));
}

function loadPlayer(own) {
    loadModel("player.glb", 1.74, (model, mats) => {
        modelMixers.pop(); // the player is moved by the game, not by the file's idle animation
        mats.forEach((m) => { m.transparent = false; });
        const bone = (name) => {
            let found;
            model.traverse((o) => { if (o.isBone && o.name.replace(/[^A-Za-z0-9]/g, "").startsWith("mixamorig" + name + "_")) found = o; });
            if (!found) model.traverse((o) => { if (o.isBone && new RegExp("^mixamorig:?" + name + "_?\\d*$").test(o.name)) found = o; });
            return found;
        };
        const holderGroup = new THREE.Group();
        holderGroup.rotation.y = Math.PI; // the model faces +z, the player looks along -z
        holderGroup.position.z = own ? 0.3 : 0.12;
        holderGroup.add(model);
        holderGroup.visible = own;
        if (!playerModels.length) {
            // take away the old shapes, keeping the mirror's flashlight
            playerRig.body.children.slice().forEach((c) => { if (c !== playerRig.rightArm) playerRig.body.remove(c); });
            playerRig.rightArm.children.slice().forEach((c) => { if (c !== playerRig.mirrorTorch) playerRig.rightArm.remove(c); });
            playerRig.coat.color.set(0x3a3d42); // the flashlight arm: grey trench coat, black glove
            playerRig.skin.color.set(0x141414);
        }
        playerRig.body.add(holderGroup);
        // arms down from the model's spread pose
        const inv = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3();
        for (const side of ["Left", "Right"]) {
            const upper = bone(side + "Arm"), lower = bone(side + "ForeArm");
            playerRig.body.updateMatrixWorld(true);
            playerRig.body.getWorldQuaternion(inv).invert();
            upper.getWorldPosition(a);
            lower.getWorldPosition(b).sub(a).applyQuaternion(inv).normalize();
            turnBone(upper, new THREE.Quaternion().setFromUnitVectors(b, new THREE.Vector3(Math.sign(b.x) * 0.14, -1, 0).normalize()));
        }
        if (own) bone("Neck").scale.setScalar(0.001);
        const limbs = ["LeftUpLeg", "RightUpLeg", "LeftArm", "RightArm"].map((n) => ({ b: bone(n), rest: bone(n).quaternion.clone() }));
        playerModels.push({ group: holderGroup, limbs, own });
        if (playerModels.length === 2 && mirrorMesh && mirrorMesh.onBeforeRender) {
            const reflect = mirrorMesh.onBeforeRender;
            mirrorMesh.onBeforeRender = function (...args) {
                playerModels.forEach((p) => (p.group.visible = !p.own));
                reflect.apply(this, args);
                playerModels.forEach((p) => (p.group.visible = p.own));
            };
        }
    });
}
loadPlayer(true);
loadPlayer(false);

function playerModelUpdate() {
    const a = playerRig.legSwing, X = new THREE.Vector3(1, 0, 0);
    playerModels.forEach((p) => {
        // your own right arm is replaced by the flashlight arm while the light is on
        const angles = [a, -a, -a * 0.6, flOn ? 1.0 : a * 0.6];
        p.limbs.forEach((l, i) => {
            l.b.quaternion.copy(l.rest);
            turnBone(l.b, new THREE.Quaternion().setFromAxisAngle(X, angles[i]));
        });
        p.limbs[3].b.scale.setScalar(p.own && flOn ? 0.001 : 1);
    });
}

function modelsUpdate(dt) {
    playerModelUpdate();
    ghostUpdate(dt);
    walkerUpdate(dt);
    wandererUpdate(dt);
    // the watcher sways and keeps turning to face you, on top of its own idle animation
    const w = watcherFigure.position;
    watcherFigure.rotation.y = Math.atan2(cam.position.x - w.x, cam.position.z - w.z);
    watcherFigure.rotation.z = Math.sin(ghostTime.value * 0.9) * 0.04;
    watcherFigure.rotation.x = Math.sin(ghostTime.value * 0.6) * 0.03;
    modelMixers.forEach((m) => m.update(dt));
    farewellWave(dt); // after the mixers, so it overrides her resting arm
    figures.forEach((f) => {
        const p = f.group.position;
        if (netherActive && Math.hypot(cam.position.x - p.x, cam.position.z - p.z) < f.near) f.gone = true;
        f.group.visible = netherActive && !f.gone;
    });
}
