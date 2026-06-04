const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const dragCoefficient = 0.993; 
const ambientGravityScale = 14; 

let bgImage = new Image();
let bgImageLoaded = false;

bgImage.src = "bg.png";
bgImage.onload = function() {
    bgImageLoaded = true;
};
bgImage.onerror = function() {
    if (bgImage.src.endsWith("bg.png")) {
        bgImage.src = "bg.jpg"; 
    }
};

const bgUploadInput = document.getElementById("bg-upload");
if (bgUploadInput) {
    bgUploadInput.addEventListener("change", function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                const img = new Image();
                img.onload = function() {
                    bgImage = img;
                    bgImageLoaded = true;
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        }
    });
}

let shootingStars = [];

const levels = [
    {
        name: "1. Gas Giant Orbital",
        desc: "A massive, ringed gas giant dominates the sector. Let gravity curve you to the wormhole.",
        start: { x: 150, y: 350, angle: 0 },
        goal: { x: 1650, y: 350, radius: 26 },
        planets: [
            { x: 900, y: 350, radius: 80, type: "ringed", color: "#34d399", border: "#059669", moonSpeed: 0.015, moonOrbit: 160, gravityScale: 14, pullRange: 240 }
        ],
        hazards: []
    },
    {
        name: "2. Binary Moon Pass",
        desc: "Dodge the gravity fields of two cratered moons. Each moon maintains its own satellite.",
        start: { x: 150, y: 200, angle: 0 },
        goal: { x: 1750, y: 800, radius: 26 },
        planets: [
            { x: 650, y: 350, radius: 65, type: "cratered", color: "#f43f5e", border: "#be123c", moonSpeed: 0.02, moonOrbit: 110, gravityScale: 15, pullRange: 260 },
            { x: 1200, y: 650, radius: 70, type: "cratered", color: "#38bdf8", border: "#0369a1", moonSpeed: -0.015, moonOrbit: 120, gravityScale: 15, pullRange: 260 }
        ],
        hazards: []
    },
    {
        name: "3. Asteroid Slalom",
        desc: "Weave through a hazardous debris field between two gas giants. Avoid central space mines.",
        start: { x: 150, y: 500, angle: -0.3 },
        goal: { x: 1800, y: 500, radius: 26 },
        planets: [
            { x: 600, y: 250, radius: 60, type: "striped", color: "#a78bfa", border: "#6d28d9", moonSpeed: 0.012, moonOrbit: 100, gravityScale: 16, pullRange: 270 },
            { x: 1300, y: 750, radius: 60, type: "striped", color: "#fb7185", border: "#e11d48", moonSpeed: -0.018, moonOrbit: 110, gravityScale: 16, pullRange: 270 }
        ],
        hazards: [
            { x: 950, y: 400, radius: 20, color: "#fca5a5", border: "#ef4444" },
            { x: 950, y: 600, radius: 20, color: "#fca5a5", border: "#ef4444" }
        ]
    },
    {
        name: "4. The Grand Tour",
        desc: "A complex corridor layout featuring 3 distinct celestial bodies. Balance speed carefully.",
        start: { x: 150, y: 800, angle: -0.6 },
        goal: { x: 2100, y: 250, radius: 26 },
        planets: [
            { x: 550, y: 700, radius: 60, type: "atmosphere", color: "#60a5fa", border: "#1d4ed8", moonSpeed: 0.022, moonOrbit: 110, gravityScale: 18, pullRange: 290 },
            { x: 1150, y: 450, radius: 85, type: "ringed", color: "#fb923c", border: "#c2410c", moonSpeed: 0.01, moonOrbit: 180, gravityScale: 18, pullRange: 290 },
            { x: 1750, y: 350, radius: 55, type: "cratered", color: "#2dd4bf", border: "#0f766e", moonSpeed: -0.025, moonOrbit: 90, gravityScale: 18, pullRange: 290 }
        ],
        hazards: [
            { x: 750, y: 300, radius: 18, color: "#fca5a5", border: "#ef4444" },
            { x: 1450, y: 700, radius: 18, color: "#fca5a5", border: "#ef4444" }
        ]
    },
    {
        name: "5. Dark Gravity Well",
        desc: "A giant supermassive planet sits directly between you and the wormhole. Slingshot close.",
        start: { x: 150, y: 500, angle: -0.2 },
        goal: { x: 2200, y: 500, radius: 26 },
        planets: [
            { x: 900, y: 500, radius: 105, type: "striped", color: "#34d399", border: "#047857", moonSpeed: 0.008, moonOrbit: 195, gravityScale: 20, pullRange: 320 }
        ],
        hazards: [
            { x: 900, y: 250, radius: 18, color: "#fca5a5", border: "#ef4444" },
            { x: 900, y: 750, radius: 18, color: "#fca5a5", border: "#ef4444" }
        ]
    },
    {
        name: "6. Interstellar Labyrinth",
        desc: "The final navigation matrix of this sector. Multiple moons and space mines stand in your way.",
        start: { x: 150, y: 250, angle: 0.2 },
        goal: { x: 2300, y: 750, radius: 26 },
        planets: [
            { x: 550, y: 200, radius: 50, type: "cratered", color: "#fb7185", border: "#be123c", moonSpeed: 0.02, moonOrbit: 100, gravityScale: 22, pullRange: 340 },
            { x: 1100, y: 500, radius: 75, type: "ringed", color: "#60a5fa", border: "#1d4ed8", moonSpeed: -0.015, moonOrbit: 150, gravityScale: 22, pullRange: 340 },
            { x: 1750, y: 800, radius: 55, type: "atmosphere", color: "#a78bfa", border: "#6d28d9", moonSpeed: 0.02, moonOrbit: 110, gravityScale: 22, pullRange: 340 }
        ],
        hazards: [
            { x: 800, y: 350, radius: 16, color: "#fca5a5", border: "#ef4444" },
            { x: 1400, y: 650, radius: 16, color: "#fca5a5", border: "#ef4444" },
            { x: 1900, y: 500, radius: 16, color: "#fca5a5", border: "#ef4444" }
        ]
    },
    {
        name: "7. Hyper-Gravity Cluster",
        desc: "A tight cluster of dense planets with increased gravity. Mind your momentum.",
        start: { x: 150, y: 450, angle: 0 },
        goal: { x: 2500, y: 450, radius: 26 },
        planets: [
            { x: 1000, y: 250, radius: 70, type: "cratered", color: "#f43f5e", border: "#be123c", moonSpeed: 0.025, moonOrbit: 115, gravityScale: 24, pullRange: 360 },
            { x: 1700, y: 650, radius: 80, type: "atmosphere", color: "#2dd4bf", border: "#0f766e", moonSpeed: -0.02, moonOrbit: 135, gravityScale: 24, pullRange: 360 }
        ],
        hazards: []
    },
    {
        name: "8. Nebula Drift",
        desc: "A wide navigation sector covered in dense cosmic dust. Planets have high gravity pulling your hull.",
        start: { x: 150, y: 600, angle: 0 },
        goal: { x: 2700, y: 600, radius: 26 },
        planets: [
            { x: 900, y: 750, radius: 65, type: "striped", color: "#a78bfa", border: "#6d28d9", moonSpeed: 0.015, moonOrbit: 125, gravityScale: 26, pullRange: 380 },
            { x: 1800, y: 450, radius: 85, type: "ringed", color: "#fb923c", border: "#c2410c", moonSpeed: 0.012, moonOrbit: 170, gravityScale: 26, pullRange: 380 }
        ],
        hazards: [
            { x: 1400, y: 300, radius: 22, color: "#fca5a5", border: "#ef4444" }
        ]
    },
    {
        name: "9. Asteroid Passage",
        desc: "Steer precisely through an active space mine field around two massive celestial objects.",
        start: { x: 150, y: 300, angle: 0.1 },
        goal: { x: 2900, y: 700, radius: 26 },
        planets: [
            { x: 1100, y: 500, radius: 75, type: "cratered", color: "#38bdf8", border: "#0369a1", moonSpeed: 0.022, moonOrbit: 130, gravityScale: 28, pullRange: 400 },
            { x: 2100, y: 400, radius: 75, type: "atmosphere", color: "#34d399", border: "#059669", moonSpeed: -0.018, moonOrbit: 140, gravityScale: 28, pullRange: 400 }
        ],
        hazards: [
            { x: 1600, y: 250, radius: 18, color: "#fca5a5", border: "#ef4444" },
            { x: 1600, y: 650, radius: 18, color: "#fca5a5", border: "#ef4444" }
        ]
    },
    {
        name: "10. Dual Singularity",
        desc: "Two enormous super-dense worlds create overlapping gravity wells. Aim for the center pocket.",
        start: { x: 150, y: 500, angle: 0 },
        goal: { x: 3100, y: 500, radius: 26 },
        planets: [
            { x: 1200, y: 300, radius: 90, type: "ringed", color: "#fb7185", border: "#e11d48", moonSpeed: 0.014, moonOrbit: 180, gravityScale: 30, pullRange: 420 },
            { x: 2000, y: 700, radius: 90, type: "striped", color: "#60a5fa", border: "#1d4ed8", moonSpeed: -0.015, moonOrbit: 180, gravityScale: 30, pullRange: 420 }
        ],
        hazards: []
    },
    {
        name: "11. Cold Orbit",
        desc: "High velocity planetoids will deflect your path. Aim carefully and maintain drag control.",
        start: { x: 150, y: 400, angle: -0.1 },
        goal: { x: 3300, y: 400, radius: 26 },
        planets: [
            { x: 1000, y: 600, radius: 70, type: "cratered", color: "#2dd4bf", border: "#0f766e", moonSpeed: 0.025, moonOrbit: 120, gravityScale: 32, pullRange: 430 },
            { x: 2200, y: 200, radius: 80, type: "atmosphere", color: "#f43f5e", border: "#be123c", moonSpeed: -0.018, moonOrbit: 150, gravityScale: 32, pullRange: 430 }
        ],
        hazards: [
            { x: 1600, y: 450, radius: 20, color: "#fca5a5", border: "#ef4444" }
        ]
    },
    {
        name: "12. Triple Axis",
        desc: "Three medium size high-mass planets require sequenced slingshots to cross this sector safely.",
        start: { x: 150, y: 800, angle: -0.5 },
        goal: { x: 3500, y: 300, radius: 26 },
        planets: [
            { x: 1000, y: 600, radius: 65, type: "striped", color: "#a78bfa", border: "#6d28d9", moonSpeed: 0.02, moonOrbit: 110, gravityScale: 34, pullRange: 440 },
            { x: 2000, y: 400, radius: 75, type: "ringed", color: "#34d399", border: "#059669", moonSpeed: -0.014, moonOrbit: 160, gravityScale: 34, pullRange: 440 },
            { x: 2800, y: 500, radius: 65, type: "cratered", color: "#38bdf8", border: "#0369a1", moonSpeed: 0.025, moonOrbit: 120, gravityScale: 34, pullRange: 440 }
        ],
        hazards: []
    },
    {
        name: "13. Magnetar Well",
        desc: "One central supermassive planetoid with an immense gravitational radius. High thruster control required.",
        start: { x: 150, y: 500, angle: 0 },
        goal: { x: 3700, y: 500, radius: 26 },
        planets: [
            { x: 1800, y: 500, radius: 110, type: "striped", color: "#fb923c", border: "#c2410c", moonSpeed: 0.008, moonOrbit: 220, gravityScale: 38, pullRange: 460 }
        ],
        hazards: [
            { x: 1800, y: 250, radius: 25, color: "#fca5a5", border: "#ef4444" },
            { x: 1800, y: 750, radius: 25, color: "#fca5a5", border: "#ef4444" }
        ]
    },
    {
        name: "14. Maze of Moons",
        desc: "Planets with dense gravitational pulls block the central pathways. Execute a sweeping arc maneuver.",
        start: { x: 150, y: 300, angle: 0.2 },
        goal: { x: 3900, y: 750, radius: 26 },
        planets: [
            { x: 1100, y: 300, radius: 70, type: "cratered", color: "#fb7185", border: "#e11d48", moonSpeed: 0.026, moonOrbit: 125, gravityScale: 40, pullRange: 480 },
            { x: 2200, y: 600, radius: 80, type: "ringed", color: "#60a5fa", border: "#1d4ed8", moonSpeed: -0.015, moonOrbit: 165, gravityScale: 40, pullRange: 480 },
            { x: 3100, y: 350, radius: 75, type: "atmosphere", color: "#2dd4bf", border: "#0f766e", moonSpeed: 0.02, moonOrbit: 140, gravityScale: 40, pullRange: 480 }
        ],
        hazards: [
            { x: 1650, y: 450, radius: 18, color: "#fca5a5", border: "#ef4444" }
        ]
    },
    {
        name: "15. Deep Space Slingshot",
        desc: "An ultra far distance run. Slingshot around these dual high-mass worlds to conserve fuel momentum.",
        start: { x: 150, y: 500, angle: -0.1 },
        goal: { x: 4100, y: 500, radius: 26 },
        planets: [
            { x: 1300, y: 200, radius: 95, type: "striped", color: "#a78bfa", border: "#6d28d9", moonSpeed: 0.012, moonOrbit: 190, gravityScale: 42, pullRange: 500 },
            { x: 2700, y: 800, radius: 95, type: "atmosphere", color: "#34d399", border: "#059669", moonSpeed: -0.015, moonOrbit: 190, gravityScale: 42, pullRange: 500 }
        ],
        hazards: [
            { x: 2000, y: 500, radius: 24, color: "#fca5a5", border: "#ef4444" }
        ]
    },
    {
        name: "16. Ringed Corridor",
        desc: "Three high gravity worlds form a narrow corridor. Thread the needle with absolute precision.",
        start: { x: 150, y: 600, angle: -0.2 },
        goal: { x: 4300, y: 300, radius: 26 },
        planets: [
            { x: 1200, y: 450, radius: 80, type: "ringed", color: "#60a5fa", border: "#1d4ed8", moonSpeed: 0.015, moonOrbit: 160, gravityScale: 45, pullRange: 520 },
            { x: 2400, y: 650, radius: 85, type: "ringed", color: "#fb923c", border: "#c2410c", moonSpeed: -0.012, moonOrbit: 175, gravityScale: 45, pullRange: 520 },
            { x: 3400, y: 350, radius: 80, type: "atmosphere", color: "#f43f5e", border: "#be123c", moonSpeed: 0.02, moonOrbit: 150, gravityScale: 45, pullRange: 520 }
        ],
        hazards: []
    },
    {
        name: "17. Black Hole Proxy",
        desc: "One giant mass sits directly in your flight corridor. It has a tremendous gravity pull range.",
        start: { x: 150, y: 500, angle: 0 },
        goal: { x: 4500, y: 500, radius: 26 },
        planets: [
            { x: 2000, y: 500, radius: 125, type: "striped", color: "#fb7185", border: "#e11d48", moonSpeed: 0.006, moonOrbit: 250, gravityScale: 50, pullRange: 550 },
            { x: 3200, y: 500, radius: 65, type: "cratered", color: "#38bdf8", border: "#0369a1", moonSpeed: 0.02, moonOrbit: 120, gravityScale: 45, pullRange: 500 }
        ],
        hazards: [
            { x: 2800, y: 250, radius: 20, color: "#fca5a5", border: "#ef4444" },
            { x: 2800, y: 750, radius: 20, color: "#fca5a5", border: "#ef4444" }
        ]
    },
    {
        name: "18. Gravity Slalom",
        desc: "Navigate sequentially around three high-gravity giants aligned in an alternating zigzag pattern.",
        start: { x: 150, y: 300, angle: 0.3 },
        goal: { x: 4700, y: 700, radius: 26 },
        planets: [
            { x: 1200, y: 400, radius: 70, type: "atmosphere", color: "#2dd4bf", border: "#0f766e", moonSpeed: 0.025, moonOrbit: 135, gravityScale: 52, pullRange: 560 },
            { x: 2400, y: 300, radius: 75, type: "ringed", color: "#a78bfa", border: "#6d28d9", moonSpeed: -0.016, moonOrbit: 155, gravityScale: 52, pullRange: 560 },
            { x: 3600, y: 600, radius: 85, type: "cratered", color: "#fb923c", border: "#c2410c", moonSpeed: 0.018, moonOrbit: 170, gravityScale: 52, pullRange: 560 }
        ],
        hazards: [
            { x: 1800, y: 650, radius: 20, color: "#fca5a5", border: "#ef4444" },
            { x: 3000, y: 200, radius: 20, color: "#fca5a5", border: "#ef4444" }
        ]
    },
    {
        name: "19. Infinite Pull",
        desc: "Two twin gravity systems pull strongly at opposing angles. Fine thrust control is required.",
        start: { x: 150, y: 500, angle: 0 },
        goal: { x: 4900, y: 500, radius: 26 },
        planets: [
            { x: 1500, y: 700, radius: 90, type: "striped", color: "#34d399", border: "#059669", moonSpeed: -0.012, moonOrbit: 190, gravityScale: 55, pullRange: 580 },
            { x: 3000, y: 300, radius: 90, type: "cratered", color: "#f43f5e", border: "#be123c", moonSpeed: 0.014, moonOrbit: 190, gravityScale: 55, pullRange: 580 }
        ],
        hazards: [
            { x: 2200, y: 500, radius: 26, color: "#fca5a5", border: "#ef4444" }
        ]
    },
    {
        name: "20. The Grand Gravity Finale",
        desc: "The ultimate pilot validation. Slingshot around three high-gravity objects with massive physical draw ranges.",
        start: { x: 150, y: 500, angle: 0 },
        goal: { x: 5200, y: 500, radius: 26 },
        planets: [
            { x: 1300, y: 300, radius: 100, type: "ringed", color: "#60a5fa", border: "#1d4ed8", moonSpeed: 0.015, moonOrbit: 200, gravityScale: 60, pullRange: 600 },
            { x: 2600, y: 700, radius: 110, type: "striped", color: "#fb7185", border: "#e11d48", moonSpeed: -0.01, moonOrbit: 215, gravityScale: 60, pullRange: 600 },
            { x: 3900, y: 300, radius: 100, type: "atmosphere", color: "#2dd4bf", border: "#0f766e", moonSpeed: 0.018, moonOrbit: 200, gravityScale: 60, pullRange: 600 }
        ],
        hazards: [
            { x: 1950, y: 650, radius: 20, color: "#fca5a5", border: "#ef4444" },
            { x: 3250, y: 350, radius: 20, color: "#fca5a5", border: "#ef4444" }
        ]
    }
];

let currentLevelIndex = 0;
let gameState = "playing"; 

let ship = { x: 0, y: 0, vx: 0, vy: 0, angle: 0, radius: 8, isSucked: false };
let particles = [];
let debris = [];          
let crashTimer = 0;       
let redFlashAlpha = 0;    
let freezeIntensity = 0;  
let failType = "crash";   
let completeTimer = 0;    
let shipScale = 1.0;       
let greenFlashAlpha = 0;  
let winTransitionTimer = 0; 

// Dynamic chase enemies array
let enemies = [];

let portalParticles = [];
let wormholeSpin = 0;

let camera = { x: 0, y: 0, zoom: 1.0 };
const keys = {};
const mobileKeys = { Left: false, Right: false, Thrust: false };

const mobileFsBtn = document.getElementById("mobile-fs-btn");
const mLeft = document.getElementById("mobile-left");
const mRight = document.getElementById("mobile-right");
const mThrust = document.getElementById("mobile-thrust");

let lives = 5;
let gold = 150;
let activeAvatar = '🚀';

// Integrated Real-Time Audio Synthesizer Inside Simulator Sandbox
let soundMuted = false;
let audioCtx = null;
function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}
function playSoundFX(type) {
    if (soundMuted) return;
    initAudio();
    if (!audioCtx || audioCtx.state === 'suspended') return;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(780, audioCtx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.08);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.08);
    } else if (type === 'win') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); 
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.08); 
        osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.16); 
        osc.frequency.setValueAtTime(1046.50, audioCtx.currentTime + 0.24); 
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.45);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.45);
    } else if (type === 'fail') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(120, audioCtx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
    }
}

function loadSyncedStats() {
    let savedStats = localStorage.getItem('cosmic_pilot_stats_final');
    if (savedStats) {
        let stats = JSON.parse(savedStats);
        lives = stats.lives ?? 5;
        gold = stats.gold ?? 150;
        activeAvatar = stats.activeAvatar ?? '🚀';
    }
}

function saveSyncedStats() {
    let savedStats = localStorage.getItem('cosmic_pilot_stats_final');
    let stats = savedStats ? JSON.parse(savedStats) : {};
    stats.lives = lives;
    stats.gold = gold;
    stats.activeAvatar = activeAvatar;
    localStorage.setItem('cosmic_pilot_stats_final', JSON.stringify(stats));
}

function isInViewport(x, y, margin = 50) {
    return x > camera.x - margin && x < camera.x + canvas.width + margin &&
           y > camera.y - margin && y < camera.y + canvas.height + margin;
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    draw();
}
window.addEventListener("resize", resizeCanvas);

if (mLeft && mRight && mThrust) {
    mLeft.addEventListener("touchstart", (e) => { e.preventDefault(); mobileKeys.Left = true; });
    mLeft.addEventListener("touchend", (e) => { e.preventDefault(); mobileKeys.Left = false; });
    mRight.addEventListener("touchstart", (e) => { e.preventDefault(); mobileKeys.Right = true; });
    mRight.addEventListener("touchend", (e) => { e.preventDefault(); mobileKeys.Right = false; });
    mThrust.addEventListener("touchstart", (e) => { e.preventDefault(); mobileKeys.Thrust = true; });
    mThrust.addEventListener("touchend", (e) => { e.preventDefault(); mobileKeys.Thrust = false; });
}

if (mobileFsBtn) {
    mobileFsBtn.addEventListener("click", () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log(`Error: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    });
}

window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        e.preventDefault();
    }
    if (e.code === "KeyR") resetLevel();
});
window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
});

let mouseHolding = false;
canvas.addEventListener("mousedown", () => mouseHolding = true);
window.addEventListener("mouseup", () => mouseHolding = false);

function loadLevel(index) {
    currentLevelIndex = index;
    gameState = "playing";
    resetLevel();
}

function resetLevel() {
    loadSyncedStats();
    if (lives <= 0) {
        alert("Battery reserves depleted! Please return to sector map for logistics recharge.");
        exitToMap();
        return;
    }
    const lvl = levels[currentLevelIndex];
    ship.x = lvl.start.x;
    ship.y = lvl.start.y;
    ship.vx = 0;
    ship.vy = 0;
    ship.angle = lvl.start.angle;
    ship.isSucked = false;
    particles = [];
    portalParticles = [];
    freezeIntensity = 0;

    // Set up chase enemies dynamically depending on current level index
    enemies = [];
    // Scaling multiplier: increases up to 8 immortal enemies on later levels [10]
    const enemyCount = Math.min(8, Math.floor(currentLevelIndex / 2.2) + 1); 
    for (let i = 0; i < enemyCount; i++) {
        let ratio = 0.35 + (i * 0.07);
        let spawnX = lvl.start.x + (lvl.goal.x - lvl.start.x) * ratio + (Math.random() - 0.5) * 80;
        let spawnY = lvl.start.y + (lvl.goal.y - lvl.start.y) * ratio + (Math.random() - 0.5) * 100;

        enemies.push({
            x: spawnX,
            y: spawnY,
            vx: 0,
            vy: 0,
            angle: 0,
            radius: 9,
            speed: 0.085 + (currentLevelIndex * 0.0045), // Restored aggressive speed bounds for rival behavior [10]
            drag: 0.985,
            color: "#f43f5e", 
            border: "#be123c",
            trailTimer: 0
        });
    }

    if (gameState !== "restarting_transition" && gameState !== "level_win_transition") {
        gameState = "playing";
        greenFlashAlpha = 0;
        shipScale = 1.0;
    }
}

function triggerComplete() {
    if (gameState === "completing" || gameState === "crashing" || gameState === "level_win_transition") return;
    gameState = "completing";
    ship.isSucked = false;
    completeTimer = 999; 
    shipScale = 1.0;

    ship.vx = 0;
    ship.vy = 0;
    playSoundFX('win');
}

function triggerFail(type = "crash") {
    if (gameState === "crashing" || gameState === "completing" || gameState === "level_win_transition") return;

    loadSyncedStats();
    if (lives > 0) {
        lives--;
        saveSyncedStats();
    }
    playSoundFX('fail');

    gameState = "crashing";
    failType = type;
    crashTimer = 110; 
    redFlashAlpha = 0;

    ship.vx = 0;
    ship.vy = 0;

    const isFreeze = (type === "freeze");

    debris = [];
    for (let i = 0; i < 7; i++) {
        let angle = (Math.PI * 2 / 7) * i + (Math.random() - 0.5) * 0.4;
        let speed = 2.0 + Math.random() * 4.0;
        let shardColor = isFreeze 
            ? (i % 2 === 0 ? "#e0f2fe" : "#bae6fd") 
            : (i % 2 === 0 ? "#94a3b8" : "#f97316");

        debris.push({
            x: ship.x,
            y: ship.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            angle: Math.random() * Math.PI * 2,
            vAngle: (Math.random() - 0.5) * 0.25,
            color: shardColor,
            points: [
                {x: (Math.random() - 0.5) * 12, y: (Math.random() - 0.5) * 12},
                {x: (Math.random() - 0.5) * 12, y: (Math.random() - 0.5) * 12},
                {x: (Math.random() - 0.5) * 12, y: (Math.random() - 0.5) * 12}
            ]
        });
    }

    for (let i = 0; i < 45; i++) {
        let pAngle = Math.random() * Math.PI * 2;
        let pSpeed = Math.random() * 7 + 2;
        let colors = isFreeze 
            ? ["#ffffff", "#e0f2fe", "#bae6fd", "#38bdf8"]
            : ["#ffedd5", "#f97316", "#ef4444", "#7f1d1d"];

        particles.push({
            x: ship.x,
            y: ship.y,
            vx: Math.cos(pAngle) * pSpeed,
            vy: Math.sin(pAngle) * pSpeed,
            life: 40 + Math.random() * 40,
            maxLife: 80,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

function createEnemyExplosion(ex, ey) {
    for (let i = 0; i < 20; i++) {
        let pAngle = Math.random() * Math.PI * 2;
        let pSpeed = Math.random() * 5 + 1;
        particles.push({
            x: ex,
            y: ey,
            vx: Math.cos(pAngle) * pSpeed,
            vy: Math.sin(pAngle) * pSpeed,
            life: 30 + Math.random() * 20,
            maxLife: 50,
            color: i % 2 === 0 ? "#ef4444" : "#f43f5e"
        });
    }
}

function drawVectorPlanet(ctx, p) {
    ctx.save();

    if (p.type === "ringed") {
        const tilt = 0.35;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(tilt);
        ctx.strokeStyle = "rgba(129, 140, 248, 0.22)"; 
        ctx.lineWidth = p.radius * 0.22;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.radius * 1.75, p.radius * 0.45, 0, Math.PI, 2 * Math.PI);
        ctx.stroke();
        ctx.restore();
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.clip(); 

    const grad = ctx.createRadialGradient(p.x - p.radius * 0.2, p.y - p.radius * 0.2, p.radius * 0.1, p.x, p.y, p.radius);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.3, p.color);
    grad.addColorStop(1, '#02040a'); 

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();

    if (p.type === "cratered") {
        const craters = [
            { dx: -p.radius * 0.35, dy: -p.radius * 0.2, rad: p.radius * 0.22 },
            { dx: p.radius * 0.3, dy: p.radius * 0.3, rad: p.radius * 0.26 },
            { dx: -p.radius * 0.1, dy: p.radius * 0.4, rad: p.radius * 0.16 },
            { dx: p.radius * 0.2, dy: -p.radius * 0.4, rad: p.radius * 0.18 }
        ];
        ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
        craters.forEach(c => {
            ctx.beginPath();
            ctx.arc(p.x + c.dx, p.y + c.dy, c.rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
            ctx.stroke();
        });

    } else if (p.type === "striped") {
        ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
        ctx.fillRect(p.x - p.radius, p.y - p.radius * 0.4, p.radius * 2, p.radius * 0.2);
        ctx.fillRect(p.x - p.radius, p.y + p.radius * 0.25, p.radius * 2, p.radius * 0.18);

        ctx.fillStyle = "rgba(0, 0, 0, 0.12)";
        ctx.fillRect(p.x - p.radius, p.y - p.radius * 0.1, p.radius * 2, p.radius * 0.22);
        ctx.fillRect(p.x - p.radius, p.y + p.radius * 0.5, p.radius * 2, p.radius * 0.1);

    } else if (p.type === "atmosphere") {
        ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
        ctx.beginPath();
        ctx.arc(p.x - p.radius * 0.3, p.y - p.radius * 0.2, p.radius * 0.45, 0, Math.PI * 2);
        ctx.arc(p.x + p.radius * 0.4, p.y + p.radius * 0.2, p.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = "rgba(3, 7, 18, 0.25)"; 
    ctx.beginPath();
    ctx.arc(p.x + p.radius * 0.4, p.y + p.radius * 0.4, p.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore(); 

    if (p.type === "ringed") {
        const tilt = 0.35;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(tilt);
        ctx.strokeStyle = "rgba(129, 140, 248, 0.22)";
        ctx.lineWidth = p.radius * 0.22;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.radius * 1.75, p.radius * 0.45, 0, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
    }

    if (p.type === "atmosphere") {
        ctx.strokeStyle = "rgba(99, 102, 241, 0.15)";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + 4, 0, Math.PI * 2);
        ctx.stroke();
    }

    ctx.strokeStyle = p.border;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.stroke();

    if (p.moonSpeed) {
        const angle = Date.now() * 0.001 * p.moonSpeed;
        const mX = p.x + Math.cos(angle) * p.moonOrbit;
        const mY = p.y + Math.sin(angle) * p.moonOrbit;

        ctx.strokeStyle = "rgba(99, 102, 241, 0.05)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.moonOrbit, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = p.border;
        ctx.beginPath();
        ctx.arc(mX, mY, p.radius * 0.18, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.beginPath();
        ctx.arc(mX, mY, p.radius * 0.18, 0, Math.PI * 2);
        ctx.clip();
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = "rgba(3, 7, 18, 0.35)";
        ctx.beginPath();
        ctx.arc(mX + p.radius * 0.07, mY + p.radius * 0.07, p.radius * 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    ctx.restore();
}

function drawWormhole(ctx, x, y, radius) {
    ctx.save();

    const accretion = ctx.createRadialGradient(x, y, 2, x, y, radius * 2.2);
    accretion.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    accretion.addColorStop(0.15, "rgba(167, 139, 250, 0.7)"); 
    accretion.addColorStop(0.4, "rgba(99, 102, 241, 0.25)");  
    accretion.addColorStop(1, "transparent");
    ctx.fillStyle = accretion;
    ctx.beginPath();
    ctx.arc(x, y, radius * 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(167, 139, 250, 0.45)";
    ctx.lineWidth = 1.8;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(wormholeSpin);
    for (let j = 0; j < 3; j++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        for (let i = 0; i < 40; i++) {
            const theta = (i / 40) * Math.PI * 2.4;
            const r = (i / 40) * radius * 1.6;
            ctx.lineTo(r * Math.cos(theta), r * Math.sin(theta));
        }
        ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = "#010208"; 
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.45, 0, Math.PI * 2);
    ctx.fill();

    portalParticles.forEach(pt => {
        const px = x + Math.cos(pt.angle) * pt.dist;
        const py = y + Math.sin(pt.angle) * pt.dist;

        ctx.fillStyle = "rgba(199, 210, 254, 0.65)";
        ctx.beginPath();
        ctx.arc(px, py, 1.2, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.45, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
}

function updatePhysics() {
    const lvl = levels[currentLevelIndex];
    const slowMoScale = (gameState === "crashing") ? 0.22 : 1.0;

    if (gameState === "playing") {
        if (keys["ArrowLeft"] || keys["KeyA"] || mobileKeys.Left) {
            ship.angle -= 0.052;
        }
        if (keys["ArrowRight"] || keys["KeyD"] || mobileKeys.Right) {
            ship.angle += 0.052;
        }

        const isBoosting = keys["ArrowUp"] || keys["KeyW"] || mouseHolding || mobileKeys.Thrust;
        if (isBoosting) {
            const thrustPower = 0.15;
            ship.vx += Math.cos(ship.angle) * thrustPower;
            ship.vy += Math.sin(ship.angle) * thrustPower;

            if (Math.random() < 0.7) {
                particles.push({
                    x: ship.x - Math.cos(ship.angle) * 12,
                    y: ship.y - Math.sin(ship.angle) * 12,
                    vx: -Math.cos(ship.angle) * 3 + (Math.random() - 0.5) * 1.5,
                    vy: -Math.sin(ship.angle) * 3 + (Math.random() - 0.5) * 1.5,
                    life: 25,
                    color: "#ffedd5" 
                });
            }
        }

        ship.vx *= dragCoefficient;
        ship.vy *= dragCoefficient;

        lvl.planets.forEach(p => {
            let dx = p.x - ship.x;
            let dy = p.y - ship.y;
            let distSq = dx*dx + dy*dy;
            let dist = Math.sqrt(distSq);
            
            let pGravityScale = p.gravityScale || ambientGravityScale;
            let pPullRange = p.pullRange || 240;

            if (dist < pPullRange) { 
                let pullForce = (pGravityScale * p.radius) / distSq;
                ship.vx += (dx / dist) * pullForce;
                ship.vy += (dy / dist) * pullForce;
            }
        });

        ship.x += ship.vx;
        ship.y += ship.vy;

        if (Math.random() < 0.15) {
            particles.push({
                x: ship.x,
                y: ship.y,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                life: 30,
                color: "rgba(129, 140, 248, 0.15)"
            });
        }

        // PHYSICS LOGICS FOR ADAPTIVE & IMMORTAL DRONE ENEMY INTERCEPTORS [10]
        for (let i = 0; i < enemies.length; i++) {
            let enemy = enemies[i];

            // 1. Core Target Seeking logic
            let targetDx = ship.x - enemy.x;
            let targetDy = ship.y - enemy.y;
            let targetDist = Math.sqrt(targetDx*targetDx + targetDy*targetDy);

            let seekX = 0;
            let seekY = 0;
            if (targetDist > 0) {
                enemy.angle = Math.atan2(targetDy, targetDx);
                seekX = (targetDx / targetDist) * enemy.speed;
                seekY = (targetDy / targetDist) * enemy.speed;
            }

            let steerX = seekX;
            let steerY = seekY;

            // 2. High-Tech Predictive Tangential Slingshot Avoidance [10]
            lvl.planets.forEach(p => {
                let pdx = enemy.x - p.x;
                let pdy = enemy.y - p.y;
                let pdist = Math.sqrt(pdx*pdx + pdy*pdy);
                let safeRadius = p.radius + 60; // Pro pad buffer

                if (pdist < safeRadius) {
                    // Calculate clockwise and counter-clockwise tangent sweeps [10]
                    let tx1 = -pdy;
                    let ty1 = pdx;
                    let tx2 = pdy;
                    let ty2 = -pdx;

                    // Choose tangent aligning closest with targeting path [10]
                    let targetDirX = ship.x - enemy.x;
                    let targetDirY = ship.y - enemy.y;
                    let targetDirDist = Math.sqrt(targetDirX*targetDirX + targetDirY*targetDirY);
                    if (targetDirDist > 0) {
                        targetDirX /= targetDirDist;
                        targetDirY /= targetDirDist;
                    }

                    let dot1 = tx1 * targetDirX + ty1 * targetDirY;
                    let dot2 = tx2 * targetDirX + ty2 * targetDirY;

                    let bestTx = dot1 > dot2 ? tx1 : tx2;
                    let bestTy = dot1 > dot2 ? ty1 : ty2;

                    let tDist = Math.sqrt(bestTx*bestTx + bestTy*bestTy);
                    if (tDist > 0) {
                        bestTx /= tDist;
                        bestTy /= tDist;
                    }

                    // Scaled outward radial push preventing surface contact [10]
                    let outwardWeight = (safeRadius - pdist) / safeRadius;
                    let outwardX = (pdx / pdist) * outwardWeight * 2.8;
                    let outwardY = (pdy / pdist) * outwardWeight * 2.8;

                    // Smooth orbital steering blend [10]
                    steerX = bestTx * enemy.speed * 2.0 + outwardX;
                    steerY = bestTy * enemy.speed * 2.0 + outwardY;
                }
            });

            // Predict and avoid Space Mines [10]
            lvl.hazards.forEach(h => {
                let hdx = enemy.x - h.x;
                let hdy = enemy.y - h.y;
                let hdist = Math.sqrt(hdx*hdx + hdy*hdy);
                let safeRadius = h.radius + 50;

                if (hdist < safeRadius) {
                    let tx1 = -hdy;
                    let ty1 = hdx;
                    let tx2 = hdy;
                    let ty2 = -hdx;

                    let targetDirX = ship.x - enemy.x;
                    let targetDirY = ship.y - enemy.y;
                    let targetDirDist = Math.sqrt(targetDirX*targetDirX + targetDirY*targetDirY);
                    if (targetDirDist > 0) {
                        targetDirX /= targetDirDist;
                        targetDirY /= targetDirDist;
                    }

                    let dot1 = tx1 * targetDirX + ty1 * targetDirY;
                    let dot2 = tx2 * targetDirX + ty2 * targetDirY;

                    let bestTx = dot1 > dot2 ? tx1 : tx2;
                    let bestTy = dot1 > dot2 ? ty1 : ty2;

                    let tDist = Math.sqrt(bestTx*bestTx + bestTy*bestTy);
                    if (tDist > 0) {
                        bestTx /= tDist;
                        bestTy /= tDist;
                    }

                    let outwardWeight = (safeRadius - hdist) / safeRadius;
                    let outwardX = (hdx / hdist) * outwardWeight * 2.5;
                    let outwardY = (hdy / hdist) * outwardWeight * 2.5;

                    steerX = bestTx * enemy.speed * 1.8 + outwardX;
                    steerY = bestTy * enemy.speed * 1.8 + outwardY;
                }
            });

            enemy.vx += steerX;
            enemy.vy += steerY;

            enemy.vx *= enemy.drag;
            enemy.vy *= enemy.drag;

            // Environmental gravity influences [10]
            lvl.planets.forEach(p => {
                let pdx = p.x - enemy.x;
                let pdy = p.y - enemy.y;
                let pdistSq = pdx*pdx + pdy*pdy;
                let pdist = Math.sqrt(pdistSq);
                
                let pGravityScale = p.gravityScale || ambientGravityScale;
                let pPullRange = p.pullRange || 240;

                if (pdist < pPullRange) { 
                    let pullForce = (pGravityScale * p.radius) / pdistSq;
                    enemy.vx += (pdx / pdist) * pullForce * 0.7; 
                    enemy.vy += (pdy / pdist) * pullForce * 0.7;
                }
            });

            enemy.x += enemy.vx;
            enemy.y += enemy.vy;

            // Exhaust sparks
            enemy.trailTimer++;
            if (enemy.trailTimer % 4 === 0 && Math.random() < 0.6) {
                particles.push({
                    x: enemy.x - Math.cos(enemy.angle) * 10,
                    y: enemy.y - Math.sin(enemy.angle) * 10,
                    vx: -Math.cos(enemy.angle) * 1.5 + (Math.random() - 0.5) * 0.8,
                    vy: -Math.sin(enemy.angle) * 1.5 + (Math.random() - 0.5) * 0.8,
                    life: 20,
                    color: "#f43f5e"
                });
            }

            // Contact with pilot spacecraft fails level [10]
            if (targetDist < enemy.radius + ship.radius) {
                triggerFail("crash");
            }

            // IMMORTAL COLLISION HANDLING: Elastic bounce safeguard [10]
            lvl.planets.forEach(p => {
                let pdx = enemy.x - p.x;
                let pdy = enemy.y - p.y;
                let pdist = Math.sqrt(pdx*pdx + pdy*pdy);
                if (pdist < p.radius + enemy.radius) {
                    let overlap = (p.radius + enemy.radius) - pdist;
                    enemy.x += (pdx / pdist) * overlap;
                    enemy.y += (pdy / pdist) * overlap;
                    enemy.vx = (pdx / pdist) * 4.5;
                    enemy.vy = (pdy / pdist) * 4.5;
                    createEnemyExplosion(enemy.x, enemy.y);
                }
            });

            lvl.hazards.forEach(h => {
                let hdx = enemy.x - h.x;
                let hdy = enemy.y - h.y;
                let hdist = Math.sqrt(hdx*hdx + hdy*hdy);
                if (hdist < h.radius + enemy.radius) {
                    let overlap = (h.radius + enemy.radius) - hdist;
                    enemy.x += (hdx / hdist) * overlap;
                    enemy.y += (hdy / hdist) * overlap;
                    enemy.vx = (hdx / hdist) * 4.5;
                    enemy.vy = (hdy / hdist) * 4.5;
                    createEnemyExplosion(enemy.x, enemy.y);
                }
            });
        }
    }

    if (gameState === "crashing") {
        crashTimer--;
        camera.zoom += (3.2 - camera.zoom) * 0.05;

        debris.forEach(shard => {
            shard.x += shard.vx * slowMoScale;
            shard.y += shard.vy * slowMoScale;
            shard.angle += shard.vAngle * slowMoScale;
        });

        camera.x += (Math.random() - 0.5) * 7;
        camera.y += (Math.random() - 0.5) * 7;

        if (crashTimer < 35) {
            redFlashAlpha = (35 - crashTimer) / 35 * 0.48;
        }

        if (crashTimer <= 0) {
            resetLevel();
            gameState = "restarting_transition";
            crashTimer = 35; 
        }
    }

    if (gameState === "restarting_transition") {
        crashTimer--;
        camera.zoom += (1.0 - camera.zoom) * 0.08;
        redFlashAlpha = (crashTimer / 35) * 0.48;

        if (crashTimer <= 0) {
            gameState = "playing";
            redFlashAlpha = 0;
            camera.zoom = 1.0;
        }
    }

    if (gameState === "playing" && Math.random() < 0.3) {
        const angle = Math.random() * Math.PI * 2;
        const startDist = lvl.goal.radius * (1.3 + Math.random() * 0.7);
        portalParticles.push({
            angle: angle,
            dist: startDist,
            speed: 1.5 + Math.random() * 2,
            radialSpeed: 0.6 + Math.random() * 0.6
        });
    }

    portalParticles.forEach(pt => {
        pt.angle += pt.speed * 0.008 * slowMoScale; 
        pt.dist -= pt.radialSpeed * slowMoScale; 
    });
    portalParticles = portalParticles.filter(pt => pt.dist > lvl.goal.radius * 0.45);

    if (gameState === "completing") {
        camera.zoom += (2.4 - camera.zoom) * 0.045;

        if (!ship.isSucked) {
            let dx = lvl.goal.x - ship.x;
            let dy = lvl.goal.y - ship.y;
            ship.angle = Math.atan2(dy, dx);

            const pullSpeed = 3.2;
            ship.x += Math.cos(ship.angle) * pullSpeed;
            ship.y += Math.sin(ship.angle) * pullSpeed;

            let noseX = ship.x + Math.cos(ship.angle) * 12;
            let noseY = ship.y + Math.sin(ship.angle) * 12;
            let noseDx = lvl.goal.x - noseX;
            let noseDy = lvl.goal.y - noseY;
            let noseDist = Math.sqrt(noseDx*noseDx + noseDy*noseDy);

            if (noseDist <= lvl.goal.radius * 0.5) {
                ship.isSucked = true;
                completeTimer = 16; 
            }
        } else {
            completeTimer--;

            ship.x = lvl.goal.x;
            ship.y = lvl.goal.y;

            shipScale = Math.max(0, completeTimer / 16);

            if (Math.random() < 0.6) {
                particles.push({
                    x: ship.x + (Math.random() - 0.5) * 8,
                    y: ship.y + (Math.random() - 0.5) * 8,
                    vx: (Math.random() - 0.5) * 4,
                    vy: (Math.random() - 0.5) * 4,
                    life: 15,
                    maxLife: 15,
                    color: "#34d399"
                });
            }

            if (completeTimer <= 0) {
                let savedLevels = localStorage.getItem('cosmic_pilot_levels_final');
                let levelsData = savedLevels ? JSON.parse(savedLevels) : [];
                
                if (levelsData.length === 0) {
                    for (let i = 1; i <= 20; i++) {
                        levelsData.push({ id: i, stars: 0, locked: (i > 1) });
                    }
                }

                levelsData[currentLevelIndex].stars = 3;
                let nextIdx = currentLevelIndex + 1;
                if (nextIdx < levels.length) {
                    levelsData[nextIdx].locked = false;
                }
                localStorage.setItem('cosmic_pilot_levels_final', JSON.stringify(levelsData));

                loadSyncedStats();
                gold += 25; 
                saveSyncedStats();

                greenFlashAlpha = 1.0;
                gameState = "level_win_transition";
                winTransitionTimer = 45; 
            }
        }
    }

    if (gameState === "level_win_transition") {
        winTransitionTimer--;
        camera.zoom += (1.0 - camera.zoom) * 0.08;
        greenFlashAlpha = Math.max(0, winTransitionTimer / 45);

        if (winTransitionTimer <= 0) {
            gameState = "playing";
            greenFlashAlpha = 0;
            shipScale = 1.0;
            camera.zoom = 1.0;

            window.location.href = `index.html?completed=${currentLevelIndex}`;
        }
    }

    if (gameState === "playing") {
        const safeXMin = 50;
        const safeXMax = Math.max(2600, lvl.goal.x + 300);
        const safeYMin = 50;
        const safeYMax = Math.max(1100, lvl.goal.y + 300);

        const hardXMin = -200;
        const hardXMax = safeXMax + 250;
        const hardYMin = -200;
        const hardYMax = safeYMax + 250;

        let outX = 0;
        if (ship.x < safeXMin) outX = safeXMin - ship.x;
        else if (ship.x > safeXMax) outX = ship.x - safeXMax;

        let outY = 0;
        if (ship.y < safeYMin) outY = safeYMin - ship.y;
        else if (ship.y > safeYMax) outY = ship.y - safeYMax;

        let maxOut = Math.max(outX, outY);
        if (maxOut > 0) {
            freezeIntensity = Math.min(1.0, maxOut / 250);
        } else {
            freezeIntensity = Math.max(0, freezeIntensity - 0.05);
        }

        if (freezeIntensity > 0.1 && Math.random() < freezeIntensity * 0.45) {
            particles.push({
                x: ship.x - Math.cos(ship.angle) * 8 + (Math.random() - 0.5) * 6,
                y: ship.y - Math.sin(ship.angle) * 8 + (Math.random() - 0.5) * 6,
                vx: -ship.vx * 0.2 + (Math.random() - 0.5) * 0.8,
                vy: -ship.vy * 0.2 + (Math.random() - 0.5) * 0.8,
                life: 15 + Math.random() * 15,
                maxLife: 30,
                color: ["#e0f2fe", "#bae6fd", "#f0f9ff"][Math.floor(Math.random() * 3)]
            });
        }

        if (ship.x < hardXMin || ship.x > hardXMax || ship.y < hardYMin || ship.y > hardYMax) {
            triggerFail("freeze");
        }

        lvl.planets.forEach(p => {
            let dx = p.x - ship.x;
            let dy = p.y - ship.y;
            let dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < p.radius + ship.radius) {
                triggerFail("crash");
            }
        });

        lvl.hazards.forEach(h => {
            let dx = h.x - ship.x;
            let dy = h.y - ship.y;
            let dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < h.radius + ship.radius) {
                triggerFail("crash");
            }
        });

        let dxGoal = lvl.goal.x - ship.x;
        let dyGoal = lvl.goal.y - ship.y;
        let distGoal = Math.sqrt(dxGoal*dxGoal + dyGoal*dyGoal);
        if (distGoal < lvl.goal.radius * 2.5) {
            triggerComplete();
        }
    } else if (gameState !== "crashing" && gameState !== "completing" && gameState !== "level_win_transition") {
        freezeIntensity = Math.max(0, freezeIntensity - 0.05);
    }

    particles.forEach(pt => {
        pt.x += pt.vx * slowMoScale;
        pt.y += pt.vy * slowMoScale;
        pt.life -= slowMoScale;
    });
    particles = particles.filter(pt => pt.life > 0);

    if (Math.random() < 0.006) {
        shootingStars.push({
            x: Math.random() * 9000 - 1500,
            y: Math.random() * 7000 - 1000,
            vx: -(4 + Math.random() * 5),
            vy: 2 + Math.random() * 3,
            length: 40 + Math.random() * 50,
            life: 25 + Math.random() * 15,
            maxLife: 40,
            color: "rgba(255, 255, 255, 0.7)"
        });
    }

    shootingStars.forEach(ss => {
        ss.x += ss.vx * slowMoScale;
        ss.y += ss.vy * slowMoScale;
        ss.life -= slowMoScale;
    });
    shootingStars = shootingStars.filter(ss => ss.life > 0);

    let targetCamX = ship.x - canvas.width / 2;
    let targetCamY = ship.y - canvas.height / 2;

    if (gameState === "completing") {
        targetCamX = lvl.goal.x - canvas.width / 2;
        targetCamY = lvl.goal.y - canvas.height / 2;
    }

    camera.x += (targetCamX - camera.x) * 0.08;
    camera.y += (targetCamY - camera.y) * 0.08;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const lvl = levels[currentLevelIndex];

    if (bgImageLoaded) {
        const bgScale = 1.35; 
        const bgW = canvas.width * bgScale;
        const bgH = canvas.height * bgScale;

        const maxWorldX = 5200; 
        const maxWorldY = 1100; 

        const normCamX = Math.min(1.0, Math.max(0.0, camera.x / maxWorldX));
        const normCamY = Math.min(1.0, Math.max(0.0, camera.y / maxWorldY));

        const offsetX = -normCamX * (bgW - canvas.width);
        const offsetY = -normCamY * (bgH - canvas.height);

        ctx.save();
        ctx.drawImage(bgImage, offsetX, offsetY, bgW, bgH);
        ctx.restore();
    } else {
        const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        skyGrad.addColorStop(0, "#010309");
        skyGrad.addColorStop(0.5, "#080c1d");
        skyGrad.addColorStop(1, "#111827");
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        ctx.fillStyle = "rgba(129, 140, 248, 0.4)";
        ctx.font = "bold 12px 'Quicksand', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("TAP 'LOAD BG' TO APPLY YOUR DEEP SPACE WALLPAPER", canvas.width / 2, canvas.height - 35);
        ctx.restore();
    }

    ctx.save();

    const screenCenterX = camera.x + canvas.width / 2;
    const screenCenterY = camera.y + canvas.height / 2;

    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-screenCenterX, -screenCenterY);

    shootingStars.forEach(ss => {
        if (isInViewport(ss.x, ss.y, ss.length)) {
            ctx.save();
            const ratio = ss.life / ss.maxLife;
            ctx.globalAlpha = Math.max(0, ratio);

            const grad = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * 2.5, ss.y - ss.vy * 2.5);
            grad.addColorStop(0, "rgba(255, 255, 255, 0.85)");
            grad.addColorStop(1, "transparent");

            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(ss.x, ss.y);
            ctx.lineTo(ss.x - ss.vx * 2.5, ss.y - ss.vy * 2.5);
            ctx.stroke();

            ctx.restore();
        }
    });

    ctx.strokeStyle = "rgba(16, 185, 129, 0.4)"; 
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(lvl.start.x, lvl.start.y, 25, 0, Math.PI * 2);
    ctx.stroke();

    lvl.hazards.forEach(h => {
        ctx.fillStyle = h.color;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = h.border;
        ctx.lineWidth = 2.5;
        ctx.stroke();
    });

    lvl.planets.forEach(p => {
        drawVectorPlanet(ctx, p);
    });

    wormholeSpin += (gameState === "crashing") ? 0.015 * 0.22 : 0.015;
    drawWormhole(ctx, lvl.goal.x, lvl.goal.y, lvl.goal.radius);

    particles.forEach(pt => {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(1, (pt.life / 80) * 8), 0, Math.PI * 2);
        ctx.fill();
    });

    if (gameState === "crashing") {
        debris.forEach(shard => {
            ctx.save();
            ctx.translate(shard.x, shard.y);
            ctx.rotate(shard.angle);
            ctx.fillStyle = shard.color;
            ctx.strokeStyle = (failType === "freeze") ? "#0284c7" : "#1e293b";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(shard.points[0].x, shard.points[0].y);
            for (let i = 1; i < shard.points.length; i++) {
                ctx.lineTo(shard.points[i].x, shard.points[i].y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        });
    }

    // DRAW INTERCEPTOR DRONE ENEMIES [10]
    enemies.forEach(enemy => {
        ctx.save();
        ctx.translate(enemy.x, enemy.y);
        ctx.rotate(enemy.angle);

        ctx.fillStyle = enemy.color;
        ctx.strokeStyle = enemy.border;
        ctx.lineWidth = 1.8;

        ctx.beginPath();
        ctx.moveTo(11, 0);
        ctx.lineTo(-7, -6);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-7, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(-1, 0, 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    });

    if (gameState !== "crashing") {
        ctx.save();
        ctx.translate(ship.x, ship.y);
        ctx.scale(shipScale, shipScale);
        ctx.rotate(ship.angle);

        const isBoosting = (keys["ArrowUp"] || keys["KeyW"] || mouseHolding || mobileKeys.Thrust) && gameState === "playing";
        if (isBoosting) {
            ctx.fillStyle = "#ffedd5"; 
            ctx.strokeStyle = "#f97316"; 
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(-6, -3);
            ctx.lineTo(-18, 0);
            ctx.lineTo(-6, 3);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        if (activeAvatar === '🚀') {
            ctx.fillStyle = "#cbd5e1"; 
            ctx.strokeStyle = "#1e293b";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(12, 0);
            ctx.lineTo(-6, -7);
            ctx.lineTo(-3, 0);
            ctx.lineTo(-6, 7);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else {
            ctx.save();
            ctx.rotate(Math.PI / 2); 
            ctx.font = "20px Arial";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(activeAvatar, 0, 0);
            ctx.restore();
        }

        if (freezeIntensity > 0) {
            ctx.fillStyle = `rgba(186, 230, 253, ${freezeIntensity * 0.7})`;
            ctx.strokeStyle = `rgba(56, 189, 248, ${freezeIntensity})`;
            ctx.lineWidth = 1.5;
            if (activeAvatar === '🚀') {
                ctx.beginPath();
                ctx.moveTo(12, 0);
                ctx.lineTo(-6, -7);
                ctx.lineTo(-3, 0);
                ctx.lineTo(-6, 7);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            } else {
                ctx.beginPath();
                ctx.arc(0, 0, 11, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            }
        }

        ctx.restore();
    }

    let dxGoal = lvl.goal.x - ship.x;
    let dyGoal = lvl.goal.y - ship.y;
    let distGoal = Math.sqrt(dxGoal*dxGoal + dyGoal*dyGoal);
    let angleToGoal = Math.atan2(dyGoal, dxGoal);

    if (distGoal > 280 && gameState === "playing") {
        ctx.save();
        ctx.translate(ship.x, ship.y);
        ctx.rotate(angleToGoal);

        ctx.fillStyle = "rgba(129, 140, 248, 0.5)"; 
        ctx.beginPath();
        ctx.moveTo(35, 0);
        ctx.lineTo(25, -6);
        ctx.lineTo(27, 0);
        ctx.lineTo(25, 6);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "rgba(129, 140, 248, 0.8)";
        ctx.font = "bold 9px monospace";
        ctx.rotate(-angleToGoal); 
        ctx.fillText(`${Math.round(distGoal)}m`, 38, -10);
        ctx.restore();
    }

    ctx.restore(); 

    if (redFlashAlpha > 0) {
        ctx.save();
        if (failType === "freeze") {
            ctx.fillStyle = `rgba(56, 189, 248, ${redFlashAlpha})`; 
        } else {
            ctx.fillStyle = `rgba(239, 68, 68, ${redFlashAlpha})`; 
        }
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    }

    if (greenFlashAlpha > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(52, 211, 153, ${greenFlashAlpha * 0.65})`; 
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    }

    if (freezeIntensity > 0) {
        ctx.save();
        const grad = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, canvas.width * 0.35, canvas.width / 2, canvas.height / 2, canvas.width * 0.75);
        grad.addColorStop(0, "transparent");
        grad.addColorStop(1, `rgba(14, 165, 233, ${freezeIntensity * 0.5})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (freezeIntensity > 0.4) {
            ctx.fillStyle = `rgba(224, 242, 254, ${Math.min(1.0, (freezeIntensity - 0.4) * 1.65)})`;
            ctx.font = "bold 14px 'Quicksand', sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("WARNING: EXTREME COLD • SYSTEM FREEZING", canvas.width / 2, 80);
        }
        ctx.restore();
    }

    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
    ctx.strokeStyle = "rgba(99, 102, 241, 0.25)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(24, 24, 224, 58, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#34d399"; 
    ctx.font = "900 16px 'Quicksand', sans-serif";
    const stageNum = currentLevelIndex + 1;
    const stageStr = stageNum < 10 ? `0${stageNum}` : `${stageNum}`;
    ctx.fillText("SYSTEM STAGE " + stageStr, 36, 47);

    ctx.fillStyle = "rgba(226, 232, 240, 0.8)";
    ctx.font = "700 11px 'Quicksand', sans-serif";
    const parsedName = lvl.name.includes('.') ? lvl.name.split('.').slice(1).join('.').trim() : lvl.name;
    ctx.fillText(parsedName, 36, 64);
    ctx.restore();
}

function mainLoop() {
    updatePhysics();
    draw();
    requestAnimationFrame(mainLoop);
}

function exitToMap() {
    window.location.href = "index.html";
}

const urlParams = new URLSearchParams(window.location.search);
const levelParam = urlParams.get('level');
currentLevelIndex = levelParam !== null ? parseInt(levelParam) : 0;

loadSyncedStats();
loadLevel(currentLevelIndex);
resizeCanvas();
mainLoop();