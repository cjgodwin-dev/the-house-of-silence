// Tension: a level that rises in the dark and near danger, and falls when you are safe.
// It drives a heartbeat, the darkening edges of the screen, and sudden silences followed by a whisper.
const tension = { level: 0, heartT: 0, silenceT: 180, silenced: false, lastClues: 0 };

function setSilence(on) {
    if (masterNode) masterNode.gain.value = on ? 0 : settings.sfx;
}

function tensionUpdate(dt) {
    if (!started || dead) return;
    const dark = !flOn && !hidden;
    const near = dangerDistance() < 9;
    if (near) tension.level += dt * 0.05;
    else if (dark && upstairs()) tension.level += dt * 0.012;
    else if (hauntSafe()) tension.level -= dt * 0.02;
    tension.level = Math.max(0, Math.min(1, tension.level));

    // edges of the screen close in as tension rises
    $("vignette").style.opacity = (0.6 + tension.level * 0.4).toFixed(2);

    // a heartbeat from about half way up
    if (tension.level > 0.5) {
        tension.heartT -= dt;
        if (tension.heartT <= 0) {
            tension.heartT = 1.4 - tension.level * 0.6;
            pulse(55, 0.25);
            setTimeout(() => pulse(50, 0.18), 180);
        }
    }

    // a whisper for every new clue
    if (clues.length > tension.lastClues) {
        tension.lastClues = clues.length;
        whisper(1.8);
        tension.level = Math.min(1, tension.level + 0.08);
    }

    // a sudden silence, then a whisper, a few times in a game
    if (hauntSafe() && !tension.silenced) {
        tension.silenceT -= dt;
        if (tension.silenceT <= 0) {
            tension.silenced = true;
            tension.silenceT = 170 + Math.random() * 110;
            setSilence(true);
            setTimeout(() => {
                setSilence(false);
                whisper(1.2);
                tension.level = Math.min(1, tension.level + 0.1);
                tension.silenced = false;
            }, 2800);
        }
    }
}
