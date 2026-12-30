// The guide arrow: points along the walkable route (through doors and up/down stairs) to the current objective.
// Press H to hide or show it.
let guideOn = true;
let guideSide = false; // true: the arrow follows the optional objective
let guideTimer = 0;
let guideWaypoint = null; // [x, z] of the next point to walk to
let guideDistance = 0;
let guideFloor = 0;
let guideLinks = null;

const touching = (a, b) => Math.min(a[1], b[1]) - Math.max(a[0], b[0]) > 0.04 && Math.min(a[3], b[3]) - Math.max(a[2], b[2]) > 0.04;
const sameFloor = (a, b) => a[4] === null || b[4] === null || a[4] === b[4];

// Which walkable areas touch each other, and the point where they meet (the doorway).
function buildGuideLinks() {
    guideLinks = WALK_AREAS.map(() => []);
    WALK_AREAS.forEach((a, i) => {
        WALK_AREAS.forEach((b, j) => {
            if (i === j || !sameFloor(a, b) || !touching(a, b)) return;
            const x = (Math.max(a[0], b[0]) + Math.min(a[1], b[1])) / 2;
            const z = (Math.max(a[2], b[2]) + Math.min(a[3], b[3])) / 2;
            guideLinks[i].push({ to: j, at: [x, z] });
        });
    });
}

// The walkable area containing a point on a floor (or the nearest one).
function areaAt(x, z, floor) {
    let best = -1, bestDistance = Infinity;
    WALK_AREAS.forEach((r, i) => {
        if (r[4] !== null && r[4] !== floor) return;
        const d = Math.hypot(Math.max(r[0] - x, 0, x - r[1]), Math.max(r[2] - z, 0, z - r[3]));
        if (d < bestDistance) {
            bestDistance = d;
            best = i;
        }
    });
    return best;
}

// Breadth-first search: the doorways to pass through, in order, or null if there is no route.
function routeBetween(from, to) {
    const cameFrom = new Map([[from, null]]);
    const queue = [from];
    while (queue.length) {
        const i = queue.shift();
        if (i === to) break;
        for (const link of guideLinks[i]) {
            if (!cameFrom.has(link.to)) {
                cameFrom.set(link.to, { from: i, at: link.at });
                queue.push(link.to);
            }
        }
    }
    if (!cameFrom.has(to)) return null;
    const doorways = [];
    for (let i = to; cameFrom.get(i); i = cameFrom.get(i).from) doorways.unshift(cameFrom.get(i).at);
    return doorways;
}

function guideTargets() {
    const side = guideSide ? currentSideObjective() : undefined;
    const entry = side || currentObjective();
    if (!entry || !entry[2]) return [];
    const t = typeof entry[2] === "function" ? entry[2]() : entry[2];
    return Array.isArray(t) ? t : [t];
}

// Every walkable area the point is inside (areas overlap in doorways), or the nearest one.
function areasAt(x, z, floor) {
    const inside = [];
    WALK_AREAS.forEach((r, i) => {
        if ((r[4] === null || r[4] === floor) && x >= r[0] && x <= r[1] && z >= r[2] && z <= r[3]) inside.push(i);
    });
    return inside.length ? inside : [areaAt(x, z, floor)];
}

// The shortest route from the player to a target: the points to walk through (doorways, then the target) and its length.
function bestRoute(px, pz, floor, target) {
    let best = null;
    for (const start of areasAt(px, pz, floor)) {
        for (const goal of areasAt(target.x, target.z, target.floor)) {
            const doorways = routeBetween(start, goal);
            if (!doorways) continue;
            const points = doorways.concat([[target.x, target.z]]);
            let length = 0, from = [px, pz];
            for (const p of points) {
                length += Math.hypot(p[0] - from[0], p[1] - from[1]);
                from = p;
            }
            if (!best || length < best.length) best = { length, points };
        }
    }
    return best;
}

function guideRecalculate() {
    if (netherActive) {
        guideWaypoint = netherWaypoint();
        guideDistance = Math.hypot(guideWaypoint[0] - cam.position.x, guideWaypoint[1] - cam.position.z);
        return;
    }
    if (!guideLinks) buildGuideLinks();
    const px = cam.position.x, pz = cam.position.z, floor = floorOf(cam.position.y);
    let best = null;
    let bestFloor = 0;
    for (const target of guideTargets()) {
        const route = bestRoute(px, pz, floor, target);
        if (route && (!best || route.length < best.length)) {
            best = route;
            bestFloor = target.floor;
        }
    }
    if (!best) {
        guideWaypoint = null;
        return;
    }
    guideDistance = best.length;
    guideFloor = bestFloor;
    guideWaypoint = best.points.find((p) => Math.hypot(p[0] - px, p[1] - pz) > 1.0) || best.points[best.points.length - 1];
}

function guideUpdate(dt) {
    const el = $("guide");
    guideTimer -= dt;
    if (guideTimer <= 0) {
        guideTimer = 0.25;
        guideRecalculate();
    }
    if (!guideOn || !started || hidden || dead || !guideWaypoint) {
        el.style.display = "none";
        return;
    }
    el.style.display = "flex";
    $("arrow").style.borderBottomColor = guideSide && currentSideObjective() ? "#a8d8e8" : "#e8d8a8";
    // angle between where you look and where you should go (clockwise, 0 = straight ahead)
    const dx = guideWaypoint[0] - cam.position.x, dz = guideWaypoint[1] - cam.position.z;
    const ahead = dx * -Math.sin(yaw) + dz * -Math.cos(yaw);
    const right = dx * Math.cos(yaw) + dz * -Math.sin(yaw);
    $("arrow").style.transform = "rotate(" + Math.atan2(right, ahead) + "rad)";
    $("guidetext").textContent = Math.round(guideDistance) + " m · " + (netherActive ? "Netherworld" : ["upstairs", "ground floor", "basement", "attic"][guideFloor]);
}
