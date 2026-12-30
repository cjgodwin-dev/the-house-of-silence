// ===== Item icons under the guide arrow: what the current objective needs you to find or use =====
(function () {
    const svg = (body) => '<svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="#e8d8a8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + body + "</svg>";
    const ICONS = {
        key: '<circle cx="14" cy="24" r="8"/><path d="M22 24h20M34 24v8M41 24v6"/>',
        book: '<path d="M11 8h26v32H11zM17 8v32M23 17h8"/>',
        axe: '<path d="M10 42L32 12M26 8c8-3 16 4 14 14-4-4-8-4-12-3z"/>',
        handle: '<path d="M10 36V20h24V9"/><circle cx="10" cy="38" r="4"/><path d="M28 9h12"/>',
        teddy: '<circle cx="14" cy="11" r="5"/><circle cx="34" cy="11" r="5"/><circle cx="24" cy="18" r="10"/><ellipse cx="24" cy="36" rx="11" ry="9"/><path d="M20 17h.1M28 17h.1"/>',
        photo: '<path d="M7 9h34v30H7zM11 34l10-11 7 8 4-4 6 7"/><circle cx="31" cy="18" r="3"/>',
        music: '<path d="M18 36V11l20-4v25"/><circle cx="13" cy="36" r="5"/><circle cx="33" cy="32" r="5"/>',
        letter: '<path d="M6 12h36v26H6zM6 13l18 15 18-15"/>',
        stone: '<path d="M24 7l18 33H6z"/>',
    };
    const BY_NAME = { "Teddy bear": "teddy", "Family photograph": "photo", "Music box": "music", "Handwritten letter": "letter" };

    // one row per step in OBJECTIVES: [label, list of {icon, name, got}]
    const item = (icon, name, got) => ({ icon, name, got });
    const offerings = () => OFFERINGS.map((n) => item(BY_NAME[n], n, hasItem(n) || ritual.placed.includes(n)));
    const STEPS = {
        0: () => ["Find", [item("key", "Brass key", hasKey)]],
        1: () => hasKey && ["Use", [item("key", "Brass key")]],
        3: () => ["Find", [item("book", "Elena’s diary", hasDiary)]],
        5: () => ["Find", [item("key", "Cellar key", hasItem("Cellar key"))]],
        6: () => ["Find", [item("axe", "Axe", hasItem("Axe"))]],
        7: () => ["Use", [item("axe", "Axe")]],
        8: () => ["Use", [item("key", "Cellar key")]],
        9: () => ["Find", [item("handle", "Generator handle", hasItem("Generator handle"))]],
        10: () => ["Use", [item("handle", "Generator handle")]],
        11: () => ["Find", offerings()],
        12: () => ["Find", [item("stone", "Stone pieces " + doorPieces.found + "/4", doorPieces.found >= 4)]],
        13: () => ["Place", OFFERINGS.filter((n) => !ritual.placed.includes(n)).map((n) => item(BY_NAME[n], n))],
    };

    const panel = document.createElement("div");
    panel.id = "needed";
    document.body.appendChild(panel);
    let shown = "";

    function refresh() {
        const step = started && !dead && !hidden && !bagOpen && !reading && !netherActive
            ? STEPS[OBJECTIVES.indexOf(currentObjective())] : null;
        const need = step && step();
        const html = !need ? "" : "<b>" + need[0] + "</b>" + need[1].map((i) =>
            '<figure class="' + (i.got ? "got" : "") + '">' + svg(ICONS[i.icon]) + "<figcaption>" + (i.got ? "✓ " : "") + i.name + "</figcaption></figure>").join("");
        if (html !== shown) panel.innerHTML = shown = html;
        panel.style.display = html ? "flex" : "none";
    }
    setInterval(refresh, 300);
})();
