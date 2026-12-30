// Opening story, title screen, settings and how to play.
const INTRO_LINES = [
    "A message arrived with no sender: “Lily is still in the house. Please come.”",
    "Lily vanished from an old house on Marrow Lane eleven years ago. The police never found her.",
    "The house has stood empty ever since. This morning the gate was open.",
    "You walk up the path. Behind you, the front door closes by itself.",
    "Somewhere above you, a music box begins to play.",
];

let introIndex = 0;
let introTimer = null;

// The opening story. A click begins the sound, so the music can play.
function startIntro() {
    $("intro").style.display = "flex";
    $("introbegin").addEventListener("click", () => {
        audio();
        $("introbegin").style.display = "none";
        $("introskip").style.display = "inline-block";
        $("introline").style.opacity = 1;
        showIntroLine();
    });
}

function showIntroLine() {
    if (introIndex >= INTRO_LINES.length) {
        endIntro();
        return;
    }
    const el = $("introline");
    el.style.opacity = 0;
    setTimeout(() => {
        el.textContent = INTRO_LINES[introIndex++];
        el.style.opacity = 1;
    }, 600);
    introTimer = setTimeout(showIntroLine, 5200);
}

let introEnded = false;
let introAfterStart = false;

function endIntro() {
    if (introEnded) return;
    introEnded = true;
    clearTimeout(introTimer);
    $("intro").style.display = "none";
    $("introskip").style.display = "none";
    if (introAfterStart) {
        beginPlay();
    } else {
        showMenu();
    }
}

// the game starts after the opening story
function beginPlay() {
    started = true;
    lockPointer();
    startOpening();
}

// Skip button and Space key: jump past the opening story, the truth cards or the reunion.
function skipStory() {
    if (truthActive) {
        storySkip = true;
    } else if ($("intro").style.display === "flex") {
        if ($("introbegin").style.display !== "none") {
            audio();
            $("introbegin").style.display = "none";
        }
        endIntro();
    } else if (goodRun.s === 1) {
        goodRun.t += 6;
    }
}
addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.code === "Enter") {
        skipStory();
    }
});

function showMenu() {
    $("menu").style.display = "flex";
}

// START GAME: the opening story plays, and the game begins when it ends (SKIP or Space also works)
function startGame() {
    $("menu").style.display = "none";
    audio();
    introAfterStart = true;
    introEnded = false;
    introIndex = 0;
    $("intro").style.display = "flex";
    $("introbegin").style.display = "none";
    $("introskip").style.display = "inline-block";
    $("introline").style.opacity = 1;
    showIntroLine();
}

// ---- panels: settings and how to play (opened from the title screen)
function openPanel(id) {
    $("menu").style.display = "none";
    $(id).style.display = "flex";
}

function closePanel(id) {
    $(id).style.display = "none";
    showMenu();
}

function applySettings() {
    $("sensval").textContent = settings.sens.toFixed(2);
    $("sfxval").textContent = Math.round(settings.sfx * 100) + "%";
    $("musicval").textContent = Math.round(settings.music * 100) + "%";
    renderer.setPixelRatio(settings.high ? Math.min(devicePixelRatio, 2) : 1);
    if (masterNode) masterNode.gain.value = settings.sfx;
    if (musicBusNode) musicBusNode.gain.value = settings.music;
}

function setupMenus() {
    $("introskip").addEventListener("click", skipStory);
    $("btnStart").addEventListener("click", startGame);
    $("btnSettings").addEventListener("click", () => openPanel("settings"));
    $("btnHow").addEventListener("click", () => openPanel("howto"));
    document.querySelectorAll(".panel .back").forEach((b) =>
        b.addEventListener("click", () => closePanel(b.closest(".panel").id))
    );
    $("setSens").value = settings.sens;
    $("setSfx").value = settings.sfx;
    $("setMusic").value = settings.music;
    $("setGfx").value = settings.high ? "high" : "low";
    $("setSens").addEventListener("input", (e) => { settings.sens = +e.target.value; applySettings(); });
    $("setSfx").addEventListener("input", (e) => { settings.sfx = +e.target.value; applySettings(); });
    $("setMusic").addEventListener("input", (e) => { settings.music = +e.target.value; applySettings(); });
    $("setGfx").addEventListener("change", (e) => { settings.high = e.target.value === "high"; applySettings(); });
    $("setFull").addEventListener("change", (e) => {
        if (e.target.checked) {
            document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen && document.exitFullscreen();
        }
    });
    applySettings();
    showMenu(); // the title screen comes first; START GAME plays the story
}
setupMenus();
