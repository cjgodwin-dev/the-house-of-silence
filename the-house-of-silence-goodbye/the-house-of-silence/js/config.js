// Shared constants and test flags.
// Add ?skip to the address to unlock the upstairs doors for testing.
const TEST_MODE = location.search.includes("skip");

// Lily's bedroom (the starting room): width, depth, wall height.
const W = 7, D = 6, H = 2.8;

// Upstairs hallway: west wall x, east wall x, far-end wall z.
const HX1 = 0.5, HX2 = 3.5, HZ1 = -27;

// The player is smaller than a real person (and moves slower), so every room feels bigger.
const PLAYER_SCALE = 0.85;
const EYE = 1.6 * PLAYER_SCALE; // eye height above the floor

// Player settings, changed from the settings menu.
const settings = { sens: 1, sfx: 0.9, music: 0.7, high: true };

// The eight candle flames around the altar (filled in by basement.js).
const altarFlames = [];
