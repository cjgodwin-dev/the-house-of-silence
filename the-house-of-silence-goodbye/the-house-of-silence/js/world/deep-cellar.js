// ===== The deep cellar: an extra wing to explore, east of the boiler room =====
// Loaded after player.js, because it adds to WALK_AREAS.
buildFloor = 2;

// walls: alongX runs east-west at z, alongZ runs north-south at x
const alongX = (x1, x2, z) => bw(x2 - x1, 2.6, (x1 + x2) / 2, -4.7, z, 0);
const alongZ = (z1, z2, x) => bw(z2 - z1, 2.6, x, -4.7, (z1 + z2) / 2, Math.PI / 2);
const room = (x1, x2, z1, z2) => bfl(x2 - x1, z2 - z1, (x1 + x2) / 2, (z1 + z2) / 2, 2.6);

// passage from the boiler room
room(24.6, 27, -3.7, -2.6);
alongX(24.6, 27, -3.7);
alongX(24.6, 27, -2.6);

// coal cellar (x 27..31, z -5..-1)
room(27, 31, -5, -1);
alongZ(-5, -3.7, 27);
alongZ(-2.6, -1, 27);
alongX(27, 31, -1);
alongZ(-5, -1, 31);
alongX(27, 28.5, -5);
alongX(29.6, 31, -5);

// tunnel south
room(28.5, 29.6, -8.5, -5);
alongZ(-8.5, -5, 28.5);
alongZ(-8.5, -5, 29.6);

// the tunnel ends at the sealed door of the ritual chamber (built in basement.js)

const coal = holder("coalheap", "A heap of coal. Small handprints climb up one side of it, and none come down.", [30.3, -6, -1.7]);
const coalM = mat(null, 0x0c0b0b, 0.6);
for (const [x, y, z, s] of [[0, .2, 0, .7], [-.4, .12, .1, .45], [.1, .12, -.45, .4], [0, .55, 0, .35]]) box(s, s * 0.7, s, coalM, x, y, z, coal).rotation.y = x * 3 + s;
obs(29.8, 30.8, -2.3, -1.1);

for (const [x, z] of [[29, -1.6], [29.05, -6.8]]) {
    const lamp = new THREE.PointLight(0xffb070, 0.6, 6);
    lamp.position.set(x, -3.8, z);
    scene.add(lamp);
}

WALK_AREAS.push(
    [24.1, 27.5, -3.35, -2.95, 2], // boiler room to coal cellar
    [27.35, 30.65, -4.65, -1.35, 2], // coal cellar
    [28.85, 29.25, -8.1, -4.5, 2] // tunnel
);
