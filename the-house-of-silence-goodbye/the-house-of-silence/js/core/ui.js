// Messages, the bag (inventory) and journal, banners, and the ending screen.
const inv = [];
const journal = []; // completed objectives, oldest first
const clues = []; // clues you have read
let bagOpen = false;
let mt;

let allowLily = false; // set only while the return scene plays
function lilySay(t, ms) {
    allowLily = true;
    say(t, ms);
    allowLily = false;
}
function say(t, ms) {
    // Lily does not speak in the house. Her lines still show in the Netherworld.
    if (!netherActive && !allowLily && (t.startsWith("Lily: ") || t === "…mommy isn’t asleep.")) return;
    const m = $("msg");
    m.textContent = t;
    m.style.opacity = 1;
    clearTimeout(mt);
    mt = setTimeout(() => m.style.opacity = 0, ms || 3200);
}

// ---- icons for the bag, drawn with canvas (no image files)
const MEMORY_NAMES = ["Elena’s locket", "Lily’s drawing", "Family photograph"];
const ITEM_INFO = {
    "Holy water": { text: "Holy water from the kitchen. Carry it: IT cannot bear to come near.", draw: (g) => { g.fillStyle = "#7ab8e8"; g.fillRect(20, 24, 20, 30); g.fillRect(26, 10, 8, 14); g.fillStyle = "#fff"; g.fillRect(28, 30, 4, 18); g.fillRect(23, 35, 14, 4); } },
    "bedroom key": { text: "A small brass key from Lily’s toy chest. It opens the bedroom door.", draw: (g) => drawKey(g, "#c9a24a") },
    "Elena’s diary": { text: "Elena’s diary: “The key is where we ate dinner.”", draw: drawBook },
    "Music box": { text: "A cold music box that hums by itself. Its tune keeps breaking off.", draw: drawMusicBox },
    "Cellar key": { text: "A heavy iron key from under a plate in the dining room.", draw: (g) => drawKey(g, "#8a8a90") },
    "Axe": { text: "A rusty axe from the utility closet. Good for breaking boards.", draw: drawAxe },
    "Fuse": { text: "A glass fuse from the kitchen. It fits the fuse box in the foyer.", draw: drawFuse },
    "Generator handle": { text: "A heavy crank handle for the generator in the boiler room.", draw: drawCrank },
    "Cassette tape": { text: "A tape labeled ELENA – LAST. Play it on the recorder in the old cellar.", draw: drawCassette },
    "Elena’s locket": { text: "A gold locket. Inside: a tiny photo of a little girl. A memory item.", draw: drawLocket },
    "Officer’s badge": { text: "A police badge: Sgt. R. Hale. The police report never mentions him. Found in the dark, behind the crates.", draw: (g) => { g.fillStyle = "#c9a24a"; g.beginPath(); g.moveTo(30, 6); g.lineTo(50, 18); g.lineTo(44, 50); g.lineTo(30, 56); g.lineTo(16, 50); g.lineTo(10, 18); g.closePath(); g.fill(); g.fillStyle = "#1a1a2a"; g.fillRect(24, 24, 12, 16); } },
    "Teddy bear": { text: "An old teddy bear, one button eye loose. It belongs in the altar’s circle, on a pedestal.", draw: (g) => { const c = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }; c(20, 11, 7, "#8a5a2e"); c(40, 11, 7, "#8a5a2e"); c(30, 21, 13, "#8a5a2e"); c(30, 43, 15, "#8a5a2e"); c(30, 25, 6, "#c9a070"); c(25, 18, 2, "#000"); c(35, 18, 2, "#000"); c(30, 23, 2, "#000"); } },
    "Handwritten letter": { text: "A letter, its ink run. “Do not go into the circle.” It belongs on the altar.", draw: drawPaper },
    "Lily’s notebook": { text: "Lily’s notebook, full of drawings of a tall figure with long fingers. Some pages are torn out.", draw: (g) => drawBook(g) },
    "Lily’s drawing": { text: "Lily’s drawing: “Me and Mommy.” A memory item.", draw: drawPaper },
    "Family photograph": { text: "The family photograph. The mother’s face is scratched out. A memory item.", draw: drawPhoto },
};

function drawKey(g, color) {
    g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 5;
    g.beginPath(); g.arc(16, 28, 9, 0, 7); g.stroke();
    g.fillRect(25, 26, 24, 5); g.fillRect(40, 30, 5, 9); g.fillRect(48, 30, 4, 7);
}
function drawBook(g) {
    g.fillStyle = "#5a2a1c"; g.fillRect(12, 8, 32, 42);
    g.fillStyle = "#2a120c"; g.fillRect(12, 8, 5, 42);
    g.fillStyle = "#c9a24a"; g.fillRect(22, 18, 16, 3); g.fillRect(22, 26, 12, 3);
}
function drawMusicBox(g) {
    g.fillStyle = "#6a4632"; g.fillRect(8, 24, 40, 22);
    g.fillStyle = "#8a5a3a"; g.fillRect(8, 16, 40, 10);
    g.fillStyle = "#c9a24a"; g.fillRect(44, 30, 8, 4); g.fillRect(14, 34, 22, 3);
}
function drawAxe(g) {
    g.strokeStyle = "#7a5230"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(14, 50); g.lineTo(40, 10); g.stroke();
    g.fillStyle = "#9a9aa2";
    g.beginPath(); g.moveTo(34, 8); g.lineTo(52, 16); g.lineTo(42, 30); g.lineTo(36, 22); g.closePath(); g.fill();
}
function drawFuse(g) {
    g.fillStyle = "#d8d0b0"; g.fillRect(24, 10, 12, 36);
    g.fillStyle = "#c9a24a"; g.fillRect(22, 6, 16, 7); g.fillRect(22, 43, 16, 7);
    g.strokeStyle = "#555"; g.lineWidth = 2; g.beginPath(); g.moveTo(30, 16); g.lineTo(30, 40); g.stroke();
}
function drawCrank(g) {
    g.strokeStyle = "#8a8a90"; g.lineWidth = 7;
    g.beginPath(); g.moveTo(14, 44); g.lineTo(14, 18); g.lineTo(40, 18); g.stroke();
    g.fillStyle = "#6a6a70"; g.fillRect(38, 10, 6, 28);
}
function drawCassette(g) {
    g.fillStyle = "#1c1c1e"; g.fillRect(6, 14, 48, 32);
    g.fillStyle = "#d8d0c0"; g.fillRect(12, 18, 36, 12);
    g.fillStyle = "#555"; g.beginPath(); g.arc(20, 38, 5, 0, 7); g.arc(40, 38, 5, 0, 7); g.fill();
}
function drawLocket(g) {
    g.strokeStyle = "#c9a24a"; g.lineWidth = 3;
    g.beginPath(); g.arc(30, 14, 12, 3.3, 6.1); g.stroke();
    g.fillStyle = "#c9a24a"; g.beginPath(); g.arc(30, 36, 14, 0, 7); g.fill();
    g.fillStyle = "#6a4a1a"; g.beginPath(); g.arc(30, 36, 8, 0, 7); g.fill();
}
function drawPaper(g) {
    g.fillStyle = "#e8e0cc"; g.fillRect(10, 6, 40, 48);
    g.strokeStyle = "#b02020"; g.lineWidth = 2;
    for (const x of [24, 38]) {
        g.beginPath(); g.arc(x, 22, 4, 0, 7); g.moveTo(x, 26); g.lineTo(x, 40); g.moveTo(x - 6, 31); g.lineTo(x + 6, 31); g.stroke();
    }
}
function drawPhoto(g) {
    g.fillStyle = "#cbb99a"; g.fillRect(8, 8, 44, 44);
    g.fillStyle = "#3a2a1e";
    g.beginPath(); g.arc(24, 24, 6, 0, 7); g.arc(38, 30, 4, 0, 7); g.fill();
    g.fillRect(18, 30, 12, 20); g.fillRect(34, 34, 8, 16);
}

const iconCache = {};
function itemIcon(name) {
    if (iconCache[name] === undefined) {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 60;
        const g = canvas.getContext("2d");
        (ITEM_INFO[name] ? ITEM_INFO[name].draw : drawPaper)(g);
        iconCache[name] = canvas.toDataURL ? canvas.toDataURL() : "";
    }
    return iconCache[name];
}

// ---- the bag
const BAG_SLOTS = 20;

function renderBag() {
    const memory = inv.filter((n) => MEMORY_NAMES.includes(n)).length;
    $("bagcount").textContent = inv.length;
    $("bagcap").textContent = inv.length + " items · memory items " + memory + "/3";
    let html = "";
    for (let i = 0; i < BAG_SLOTS; i++) {
        const name = inv[i];
        if (!name) {
            html += '<div class="slot"></div>';
            continue;
        }
        const info = ITEM_INFO[name] || { text: "" };
        html += '<div class="slot filled' + (MEMORY_NAMES.includes(name) ? " memory" : "") + '"><img src="' + itemIcon(name) + '"><b>' + name + "</b><small>" + info.text + "</small></div>";
    }
    $("slots").innerHTML = html;
    const current = typeof currentObjective === "function" ? currentObjective() : null;
    let list = "";
    if (current) list += '<li class="now">▶ ' + (typeof current[1] === "function" ? current[1]() : current[1]) + "</li>";
    for (let i = journal.length - 1; i >= 0; i--) list += '<li class="done">✔ ' + journal[i] + "</li>";
    for (let i = clues.length - 1; i >= 0; i--) list += '<li class="clue">✉ ' + clues[i] + "</li>";
    $("journal").innerHTML = list || '<li class="clue">Nothing yet.</li>';
}

function toggleBag() {
    bagOpen = !bagOpen;
    $("bagpanel").style.display = bagOpen ? "flex" : "none";
    if (bagOpen) renderBag();
}

// An icon flies from the middle of the screen into the bag.
function flyToBag(name) {
    const src = itemIcon(name);
    if (!src) return;
    const img = document.createElement("img");
    img.className = "fly";
    img.src = src;
    document.body.appendChild(img);
    const bag = $("bag").getBoundingClientRect();
    requestAnimationFrame(() => requestAnimationFrame(() => {
        img.style.transform = "translate(" + (bag.left + bag.width / 2 - innerWidth / 2) + "px, " + (bag.top + bag.height / 2 - innerHeight / 2) + "px) scale(0.35)";
        img.style.opacity = "0.15";
    }));
    setTimeout(() => {
        img.remove();
        $("bag").classList.add("bump");
        setTimeout(() => $("bag").classList.remove("bump"), 450);
    }, 850);
}

let toastTimer;
function toast(text) {
    const el = $("toast");
    el.textContent = text;
    el.style.opacity = 1;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.style.opacity = 0), 2600);
}

// A banner at the top of the screen, for completed objectives.
let bannerTimer;
function showBanner(title, text) {
    const el = $("banner");
    el.querySelector("b").textContent = title;
    el.querySelector("span").textContent = text;
    el.style.opacity = 1;
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => (el.style.opacity = 0), 3800);
}

function addClue(text) {
    if (!clues.includes(text)) clues.push(text);
}

function addItem(name) {
    inv.push(name);
    renderBag();
    flyToBag(name);
    toast("Added to your bag: " + name);
}

function hasItem(name) {
    return inv.includes(name);
}

// Remove a picked-up object from the world and add it to the inventory.
function takeItem(o, name, sound) {
    o.visible = false;
    items.splice(items.indexOf(o), 1);
    addItem(name);
    tick(sound);
}

function showEnd(t, sub, txt) {
    dead = true;
    document.exitPointerLock && document.exitPointerLock();
    const e = $("end");
    e.querySelector("h1").textContent = t;
    e.querySelector("h2").textContent = sub;
    e.querySelector("p").textContent = txt;
    e.style.display = "flex";
}
