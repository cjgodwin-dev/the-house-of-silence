// Sound effects, all generated with the Web Audio API (no audio files).
let AC, humG;
let hiss = null;

function audio() {
    if (AC) {
        return;
    }
    try {
        AC = new (window.AudioContext || window.webkitAudioContext)();
        humG = AC.createGain();
        humG.gain.value = 0.012;
        humG.connect(musicBus());
        [196, 233.1].forEach((f, i) => {
            const o = AC.createOscillator();
            o.type = "sine";
            o.frequency.value = f;
            const g = AC.createGain();
            g.gain.value = i ? 0.5 : 1;
            o.connect(g);
            g.connect(humG);
            o.start();
            const lfo = AC.createOscillator();
            lfo.frequency.value = 0.3 + i * 0.2;
            const lg = AC.createGain();
            lg.gain.value = 4;
            lfo.connect(lg);
            lg.connect(o.frequency);
            lfo.start();
        });
        setInterval(siren, 11000);
        siren();
    }
    catch (e) {
    }
}

function siren() {
    if (!AC) {
        return;
    }
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = "sine";
    o.connect(g);
    g.connect(outNode());
    const t = AC.currentTime;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.006, t + 2);
    g.gain.linearRampToValueAtTime(0, t + 6);
    for (let i = 0; i < 6; i++) {
        o.frequency.setValueAtTime(i % 2 ? 620 : 880, t + i);
    }
    o.start(t);
    o.stop(t + 6);
}

function creak() {
    if (!AC) {
        return;
    }
    const o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
    o.type = "sawtooth";
    f.type = "bandpass";
    f.frequency.value = 500;
    f.Q.value = 8;
    o.connect(f);
    f.connect(g);
    g.connect(outNode());
    const t = AC.currentTime;
    o.frequency.setValueAtTime(70, t);
    o.frequency.linearRampToValueAtTime(150, t + 1.4);
    o.frequency.linearRampToValueAtTime(90, t + 2.2);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.06, t + 0.3);
    g.gain.linearRampToValueAtTime(0, t + 2.2);
    o.start(t);
    o.stop(t + 2.3);
}

function tick(v) {
    if (!AC) {
        return;
    }
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = "triangle";
    o.frequency.value = v || 110;
    o.connect(g);
    g.connect(outNode());
    const t = AC.currentTime;
    g.gain.setValueAtTime(0.05, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    o.start(t);
    o.stop(t + 0.13);
}

function pulse(f, v) {
    if (!AC || v <= 0) {
        return;
    }
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = "sine";
    o.frequency.value = f;
    o.connect(g);
    g.connect(outNode());
    g.gain.setValueAtTime(v, AC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + 0.18);
    o.start();
    o.stop(AC.currentTime + 0.2);
}

function thud() {
    if (!AC) {
        return;
    }
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(60, AC.currentTime);
    o.frequency.exponentialRampToValueAtTime(30, AC.currentTime + 0.8);
    o.connect(g);
    g.connect(outNode());
    g.gain.setValueAtTime(0.35, AC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + 0.9);
    o.start();
    o.stop(AC.currentTime + 1);
}

function growl() {
    if (!AC) {
        return;
    }
    const o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(42, AC.currentTime);
    o.frequency.exponentialRampToValueAtTime(26, AC.currentTime + 1.6);
    f.type = "lowpass";
    f.frequency.value = 160;
    o.connect(f);
    f.connect(g);
    g.connect(outNode());
    g.gain.setValueAtTime(0.001, AC.currentTime);
    g.gain.linearRampToValueAtTime(0.3, AC.currentTime + 0.3);
    g.gain.linearRampToValueAtTime(0, AC.currentTime + 1.6);
    o.start();
    o.stop(AC.currentTime + 1.7);
}

function hissOn() {
    if (!AC || hiss) {
        return;
    }
    const b = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
        d[i] = Math.random() * 2 - 1;
    }
    const src = AC.createBufferSource();
    src.buffer = b;
    src.loop = true;
    const f = AC.createBiquadFilter();
    f.type = "highpass";
    f.frequency.value = 1500;
    const g = AC.createGain();
    g.gain.value = 0;
    src.connect(f);
    f.connect(g);
    g.connect(outNode());
    src.start();
    hiss = { g };
}

// Fade the background hum to a new level over a number of seconds.
function rampHum(level, seconds) {
    if (humG) {
        humG.gain.linearRampToValueAtTime(level, AC.currentTime + seconds);
    }
}

// Volume of the television static (0 = silent).
function setHiss(level) {
    if (hiss) {
        hiss.g.gain.value = level;
    }
}

// A music box lullaby that stops in the middle of the tune.
let lullabyPlaying = false;
function lullaby() {
    if (!AC || lullabyPlaying) return;
    lullabyPlaying = true;
    const notes = [[330, 0.5], [330, 0.5], [392, 1], [330, 0.5], [330, 0.5], [392, 1], [330, 0.5], [392, 0.5], [523, 0.9], [494, 0.9]];
    let when = AC.currentTime + 0.1;
    for (const [freq, length] of notes) {
        const o = AC.createOscillator(), g = AC.createGain();
        o.type = "triangle";
        o.frequency.value = freq * 2;
        o.connect(g);
        g.connect(outNode());
        g.gain.setValueAtTime(0.0001, when);
        g.gain.exponentialRampToValueAtTime(0.08, when + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, when + length * 0.9);
        o.start(when);
        o.stop(when + length);
        when += length * 0.9;
    }
    setTimeout(() => {
        lullabyPlaying = false;
        thud();
    }, (when - AC.currentTime) * 1000);
}

// A piano that plays the first bars of a familiar tune, a little out of tune.
let pianoPlaying = false;
function pianoTune() {
    if (!AC || pianoPlaying) return;
    pianoPlaying = true;
    const notes = [[659, 0.3], [622, 0.3], [659, 0.3], [622, 0.3], [659, 0.3], [494, 0.3], [587, 0.3], [523, 0.3], [440, 0.8], [0, 0.3], [262, 0.3], [330, 0.3], [440, 0.3], [494, 0.8], [0, 0.3], [330, 0.3], [415, 0.3], [494, 0.3], [523, 1.0]];
    let when = AC.currentTime + 0.2;
    for (const [freq, length] of notes) {
        if (freq) {
            const o = AC.createOscillator(), g = AC.createGain();
            o.type = "triangle";
            o.frequency.value = freq * (1 + (Math.random() - 0.5) * 0.01);
            o.connect(g);
            g.connect(outNode());
            g.gain.setValueAtTime(0.0001, when);
            g.gain.exponentialRampToValueAtTime(0.09, when + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, when + length * 1.3);
            o.start(when);
            o.stop(when + length * 1.3);
        }
        when += length * 1.1;
    }
    setTimeout(() => (pianoPlaying = false), (when - AC.currentTime) * 1000);
}

// A deep rumble, like an earthquake. `level` is the loudness (0 to 1).
function rumble(seconds, level = 0.25) {
    if (!AC) return;
    const buffer = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = AC.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = AC.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 90;
    const gain = AC.createGain();
    const now = AC.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(level, now + 0.4);
    gain.gain.setValueAtTime(level, now + Math.max(0.5, seconds - 0.6));
    gain.gain.linearRampToValueAtTime(0.0001, now + seconds);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(outNode());
    src.start();
    src.stop(now + seconds);
}

// A short rising two-note chime when an objective is completed.
function chime() {
    if (!AC) return;
    [[660, 0], [990, 0.14]].forEach(([freq, delay]) => {
        const o = AC.createOscillator(), g = AC.createGain();
        o.type = "sine";
        o.frequency.value = freq;
        o.connect(g);
        g.connect(outNode());
        const start = AC.currentTime + delay;
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
        o.start(start);
        o.stop(start + 0.55);
    });
}

// Sound effects go through one master gain, so the sound volume setting applies to all of them.
let masterNode = null, musicBusNode = null;
function outNode() {
    if (!masterNode) {
        masterNode = AC.createGain();
        masterNode.connect(AC.destination);
    }
    masterNode.gain.value = settings.sfx;
    return masterNode;
}

// The background hum and drone go through their own gain, so the music volume setting applies to them.
function musicBus() {
    outNode();
    if (!musicBusNode) {
        musicBusNode = AC.createGain();
        musicBusNode.connect(masterNode);
    }
    musicBusNode.gain.value = settings.music;
    return musicBusNode;
}

// A short scraping sound from somewhere in the house.
function scrape(seconds = 1.4, level = 0.07) {
    if (!AC) return;
    const buffer = AC.createBuffer(1, AC.sampleRate * seconds, AC.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = AC.createBufferSource();
    src.buffer = buffer;
    const filter = AC.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1800;
    filter.Q.value = 6;
    const gain = AC.createGain();
    const now = AC.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(level, now + seconds * 0.3);
    gain.gain.linearRampToValueAtTime(0.0001, now + seconds);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(outNode());
    src.start();
    src.stop(now + seconds);
}

// A whisper: filtered noise that sweeps like breath, from somewhere in the room.
function whisper(seconds = 2.4) {
    if (!AC) return;
    const buffer = AC.createBuffer(1, AC.sampleRate * seconds, AC.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = AC.createBufferSource();
    src.buffer = buffer;
    const filter = AC.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 5;
    filter.frequency.setValueAtTime(700 + Math.random() * 300, AC.currentTime);
    filter.frequency.linearRampToValueAtTime(1400 + Math.random() * 400, AC.currentTime + seconds);
    const gain = AC.createGain();
    const now = AC.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.05, now + seconds * 0.4);
    gain.gain.linearRampToValueAtTime(0.0001, now + seconds);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(outNode());
    src.start();
    src.stop(now + seconds);
}