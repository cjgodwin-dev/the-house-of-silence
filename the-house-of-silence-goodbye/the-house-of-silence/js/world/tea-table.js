// ===== The tea table in the ground-floor kitchen =====
buildFloor = 1;

const teaTable = holder("teatable", "A small table set for a tea party. Four places, four cups.", [1.4, -3, -4.6]);
box(0.8, 0.03, 0.8, wood, 0, 0.35, 0, teaTable);
for (const a of [-0.35, 0.35]) for (const b of [-0.35, 0.35]) box(0.04, 0.35, 0.04, wood, a, 0.175, b, teaTable);
obs(1.0, 1.8, -5.0, -4.2);
buildFloor = 0;
const teaCup = holder("teacup", "One cup is full of tea. It is steaming.", [1.4, -2.63, -4.6]);
cylinder(teaCup, 0.035, 0.025, 0.05, mat(null, 0xe8e0d0, 0.4), 0, 0.025, 0);

buildFloor = 0;
