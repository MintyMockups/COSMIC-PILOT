const starCanvas = document.getElementById('starfield');
const starCtx = starCanvas.getContext('2d');
let starBackdrop = [];
let mapShootingStars = [];

function resizeStarCanvas() {
    starCanvas.width = window.innerWidth;
    starCanvas.height = window.innerHeight;
    initializeBackdropStars();
}

function initializeBackdropStars() {
    starBackdrop = [];
    const colors = ['#ffffff', '#a5b4fc', '#818cf8', '#c7d2fe'];
    for (let i = 0; i < 60; i++) {
        starBackdrop.push({
            x: Math.random() * starCanvas.width,
            y: Math.random() * starCanvas.height,
            size: Math.random() * 1.5 + 0.4,
            speed: Math.random() * 0.08 + 0.03,
            glow: Math.random() * 0.4 + 0.4,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

function processMapShootingStars() {
    if (Math.random() < 0.004 && mapShootingStars.length < 2) {
        mapShootingStars.push({
            x: Math.random() * starCanvas.width * 0.6,
            y: 0,
            vx: Math.random() * 3 + 3,
            vy: Math.random() * 3 + 3,
            length: Math.random() * 70 + 30,
            alpha: 1
        });
    }
}

function animateStarfield() {
    starCtx.clearRect(0, 0, starCanvas.width, starCanvas.height);
    
    starCtx.fillStyle = "rgba(99, 102, 241, 0.03)";
    starCtx.beginPath();
    starCtx.arc(starCanvas.width * 0.25, starCanvas.height * 0.35, 220, 0, Math.PI * 2);
    starCtx.fill();
    
    starCtx.fillStyle = "rgba(6, 182, 212, 0.03)";
    starCtx.beginPath();
    starCtx.arc(starCanvas.width * 0.75, starCanvas.height * 0.65, 200, 0, Math.PI * 2);
    starCtx.fill();

    for (let s of starBackdrop) {
        starCtx.fillStyle = s.color;
        starCtx.globalAlpha = Math.sin(Date.now() * 0.0007 * s.glow) * 0.3 + 0.7;
        starCtx.fillRect(s.x, s.y, s.size, s.size);
        
        s.y += s.speed;
        if (s.y > starCanvas.height) {
            s.y = 0;
            s.x = Math.random() * starCanvas.width;
        }
    }

    processMapShootingStars();
    for (let i = mapShootingStars.length - 1; i >= 0; i--) {
        let ss = mapShootingStars[i];
        starCtx.strokeStyle = `rgba(251, 191, 36, ${ss.alpha})`;
        starCtx.lineWidth = 2;
        starCtx.globalAlpha = ss.alpha;
        starCtx.beginPath();
        starCtx.moveTo(ss.x, ss.y);
        starCtx.lineTo(ss.x + ss.length, ss.y + ss.length);
        starCtx.stroke();

        ss.x += ss.vx;
        ss.y += ss.vy;
        ss.alpha -= 0.02;

        if (ss.alpha <= 0 || ss.x > starCanvas.width || ss.y > starCanvas.height) {
            mapShootingStars.splice(i, 1);
        }
    }
    starCtx.globalAlpha = 1.0;
    requestAnimationFrame(animateStarfield);
}

window.addEventListener('resize', resizeStarCanvas);
resizeStarCanvas();
animateStarfield();

const eCanvas = document.getElementById('map-effects-canvas');
const eCtx = eCanvas.getContext('2d');
let activeExplosions = [];

function resizeEffectsCanvas() {
    const container = document.getElementById('map-canvas-container');
    if (container) {
        eCanvas.width = 4400; 
        eCanvas.height = container.clientHeight;
    }
}
window.addEventListener('resize', resizeEffectsCanvas);

function createParticleBurst(x, y) {
    const colors = ['#6366f1', '#06b6d4', '#fbbf24', '#10b981', '#4f46e5'];
    for (let i = 0; i < 24; i++) {
        activeExplosions.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            size: Math.random() * 6 + 3,
            alpha: 1,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

function animateMapEffects() {
    eCtx.clearRect(0, 0, eCanvas.width, eCanvas.height);

    for (let i = activeExplosions.length - 1; i >= 0; i--) {
        let p = activeExplosions[i];
        eCtx.fillStyle = p.color;
        eCtx.globalAlpha = p.alpha;
        eCtx.beginPath();
        eCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        eCtx.fill();

        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.025;

        if (p.alpha <= 0) {
            activeExplosions.splice(i, 1);
        }
    }
    eCtx.globalAlpha = 1.0;
    requestAnimationFrame(animateMapEffects);
}
animateMapEffects();

let levelsData = [];
let chestsData = [];

function generateHorizontalMapData() {
    levelsData = [];
    chestsData = [];

    for (let i = 1; i <= 20; i++) {
        let locked = (i > 1); 
        let xCoord = 200 + ((i - 1) * 200); 
        let yPercent = 55 + Math.sin((i - 1) * 1.1) * 15;

        levelsData.push({
            id: i,
            stars: 0,
            locked: locked,
            x: xCoord,
            y: yPercent
        });
    }

    const chestLevels = [4, 8, 12, 16];
    chestLevels.forEach((lvlNum, index) => {
        let chestX = 200 + ((lvlNum - 1) * 200) + 100;
        let chestY = 55 + Math.sin((lvlNum - 1 + 0.5) * 1.1) * 15;

        chestsData.push({
            id: index + 1,
            top: chestY,
            left: chestX,
            opened: false,
            requiredLevel: lvlNum
        });
    });
}

let achievementsData = [
    { id: 1, title: "Outer Rim Explorer", desc: "Unlock System Node 2", completed: false, check: () => levelsData[1] && !levelsData[1].locked },
    { id: 2, title: "Astro Captain", desc: "Acquire 15 stars", completed: false, check: () => levelsData.reduce((acc, c) => acc + c.stars, 0) >= 15 },
    { id: 3, title: "Galactic Overlord", desc: "Acquire 45 stars", completed: false, check: () => levelsData.reduce((acc, c) => acc + c.stars, 0) >= 45 },
    { id: 4, title: "System Tycoon", desc: "Hold 250 nanites", completed: false, check: () => gold >= 250 }
];

let lives = 5;
let gold = 150;
let activeAvatar = '🚀';
let lastLifeTime = Date.now();
const RECHARGE_TIME = 20000; 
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
    } else if (type === 'equip') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(700, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1300, audioCtx.currentTime + 0.18);
        gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.18);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.18);
    } else if (type === 'chest') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, audioCtx.currentTime);
        osc.frequency.setValueAtTime(554, audioCtx.currentTime + 0.1);
        osc.frequency.setValueAtTime(659, audioCtx.currentTime + 0.2);
        osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.5);
    }
}

function loadGameProgress() {
    let savedLevels = localStorage.getItem('cosmic_pilot_levels_final');
    let savedStats = localStorage.getItem('cosmic_pilot_stats_final');
    let savedChests = localStorage.getItem('cosmic_pilot_chests_final');
    
    if (savedLevels) {
        levelsData = JSON.parse(savedLevels);
    } else {
        generateHorizontalMapData();
    }
    if (savedStats) {
        let stats = JSON.parse(savedStats);
        lives = stats.lives ?? 5;
        gold = stats.gold ?? 150;
        activeAvatar = stats.activeAvatar ?? '🚀';
        lastLifeTime = stats.lastLifeTime ?? Date.now();
    }
    if (savedChests) {
        chestsData = JSON.parse(savedChests);
    }
}

function saveGameProgress() {
    localStorage.setItem('cosmic_pilot_levels_final', JSON.stringify(levelsData));
    localStorage.setItem('cosmic_pilot_stats_final', JSON.stringify({
        lives: lives,
        gold: gold,
        activeAvatar: activeAvatar,
        lastLifeTime: lastLifeTime
    }));
    localStorage.setItem('cosmic_pilot_chests_final', JSON.stringify(chestsData));
}

function resetGameProgress() {
    if (confirm("Reset current flight logs? Progress unlocks will clear.")) {
        localStorage.removeItem('cosmic_pilot_levels_final');
        localStorage.removeItem('cosmic_pilot_stats_final');
        localStorage.removeItem('cosmic_pilot_chests_final');
        location.reload();
    }
}

function claimDailyFuel() {
    gold += 50;
    playSoundFX('chest');
    saveGameProgress();
    updateGlobalHUD();
    verifyAchievements();
    renderAchievements();
    
    const btn = document.getElementById('sidebar-fuel-btn');
    btn.disabled = true;
    btn.innerText = "Dispatched! 🚀";
    setTimeout(() => {
        btn.disabled = false;
        btn.innerText = "Request 🪙 50 Nanites";
    }, 60000); 
}

function processLifeRecharge() {
    if (lives < 5) {
        let now = Date.now();
        let elapsed = now - lastLifeTime;
        
        if (elapsed >= RECHARGE_TIME) {
            let refills = Math.floor(elapsed / RECHARGE_TIME);
            lives = Math.min(5, lives + refills);
            lastLifeTime = now - (elapsed % RECHARGE_TIME);
            saveGameProgress();
            updateGlobalHUD();
        }

        if (lives < 5) {
            let secondsLeft = Math.ceil((RECHARGE_TIME - (Date.now() - lastLifeTime)) / 1000);
            document.getElementById('life-countdown').innerText = `(+1 in ${secondsLeft}s)`;
        } else {
            document.getElementById('life-countdown').innerText = '';
        }
    } else {
        document.getElementById('life-countdown').innerText = '';
    }
}

function buildLevelMap() {
    const container = document.getElementById('map-canvas-container');
    
    document.querySelectorAll('.level-node, .path-chest').forEach(n => n.remove());

    levelsData.forEach(lvl => {
        const node = document.createElement('div');
        node.className = `level-node ${lvl.locked ? 'locked' : (lvl.stars > 0 ? 'completed' : 'active')}`;
        node.style.left = `${lvl.x}px`;
        node.style.top = `${lvl.y}%`;
        node.style.transform = `translate(-50%, -50%)`;
        
        node.innerText = lvl.locked ? '' : lvl.id;
        node.dataset.level = lvl.id;

        if (lvl.locked) {
            node.innerHTML = `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.85"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            `;
        }

        const starsDiv = document.createElement('div');
        starsDiv.className = 'stars-container';
        for (let s = 1; s <= 3; s++) {
            const starSpan = document.createElement('span');
            starSpan.className = `star-mini ${lvl.stars >= s ? 'earned' : ''}`;
            starSpan.innerHTML = '★';
            starsDiv.appendChild(starSpan);
        }
        node.appendChild(starsDiv);

        node.addEventListener('click', () => handleNodeSelection(lvl));
        container.appendChild(node);
    });

    chestsData.forEach(chest => {
        const chestNode = document.createElement('div');
        chestNode.className = 'path-chest';
        chestNode.style.left = `${chest.left}px`;
        chestNode.style.top = `${chest.top}%`;
        chestNode.style.transform = `translate(-50%, -50%)`;

        const preceedingLevel = levelsData.find(l => l.id === chest.requiredLevel);
        const canUnlock = preceedingLevel && preceedingLevel.stars > 0;

        if (chest.opened) {
            chestNode.innerText = '🔓';
        } else if (canUnlock) {
            chestNode.innerText = '🎁';
            chestNode.style.animation = 'pointer-bob 0.8s ease-in-out infinite alternate';
        } else {
            chestNode.innerText = '🔒';
            chestNode.style.opacity = '0.65';
        }

        chestNode.addEventListener('click', () => claimChestReward(chest, canUnlock));
        container.appendChild(chestNode);
    });

    document.getElementById('galaxy-deco-1').style.left = `${200 + (2 * 200)}px`;
    document.getElementById('galaxy-deco-1').style.top = `15%`;

    document.getElementById('planet-deco-1').style.left = `${200 + (9 * 200)}px`;
    document.getElementById('planet-deco-1').style.top = `74%`;

    document.getElementById('sun-deco-1').style.left = `${200 + (13 * 200)}px`;
    document.getElementById('sun-deco-1').style.top = `12%`;

    document.getElementById('galaxy-deco-2').style.left = `${200 + (17 * 200)}px`;
    document.getElementById('galaxy-deco-2').style.top = `75%`;

    setTimeout(renderConnectionTraces, 100);
    updatePointerPosition();
    resizeEffectsCanvas();
}

function claimChestReward(chest, canUnlock) {
    if (chest.opened) {
        alert("This logistics crate is empty!");
        return;
    }
    if (!canUnlock) {
        playSoundFX('fail');
        alert(`Decryption locked! Finish stage ${chest.requiredLevel} to decode.`);
        return;
    }

    chest.opened = true;
    gold += 50;
    playSoundFX('chest');
    saveGameProgress();
    buildLevelMap();
    updateGlobalHUD();
    verifyAchievements();
    renderAchievements();
    
    alert("Perfect! 🪙 +50 Nanites gained!");
}

function updatePointerPosition() {
    const activeNode = levelsData.find(l => !l.locked && l.stars === 0) || levelsData[0];
    const pointer = document.getElementById('active-pointer');
    if (activeNode && pointer) {
        pointer.innerText = activeAvatar;
        pointer.style.left = `${activeNode.x}px`;
        pointer.style.top = `${activeNode.y}%`;
    }
}

function renderConnectionTraces() {
    const nodes = Array.from(document.querySelectorAll('.level-node')).sort((a,b) => parseInt(a.dataset.level) - parseInt(b.dataset.level));
    let strokeData = "";

    nodes.forEach((node, idx) => {
        const nodeX = node.offsetLeft;
        const nodeY = node.offsetTop;

        if (idx === 0) {
            strokeData += `M ${nodeX} ${nodeY}`;
        } else {
            const prevNode = nodes[idx - 1];
            const prevX = prevNode.offsetLeft;
            const prevY = prevNode.offsetTop;

            const controlX1 = prevX + (nodeX - prevX) / 2;
            const controlY1 = prevY;
            const controlX2 = prevX + (nodeX - prevX) / 2;
            const controlY2 = nodeY;
            
            strokeData += ` C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${nodeX} ${nodeY}`;
        }
    });

    document.getElementById('svg-path-glow').setAttribute('d', strokeData);
    document.getElementById('svg-path-core').setAttribute('d', strokeData);
}

function centerActivePosition() {
    const activeNode = document.querySelector('.level-node.active') || document.querySelector('.level-node.completed');
    const scrollArea = document.getElementById('map-viewport');
    
    if (activeNode && scrollArea) {
        scrollArea.scrollLeft = activeNode.offsetLeft - (scrollArea.clientWidth / 2);
    } else if (scrollArea) {
        scrollArea.scrollLeft = 0;
    }
}

function handleNodeSelection(lvl) {
    initAudio();
    
    if (lvl.locked) {
        playSoundFX('fail');
        const element = document.querySelector(`.level-node[data-level='${lvl.id}']`);
        element.classList.add('locked-shake');
        setTimeout(() => element.classList.remove('locked-shake'), 400);
        return;
    }

    if (lives <= 0) {
        playSoundFX('fail');
        alert("Battery reserves depleted! Please wait for cell recharge.");
        return;
    }

    playSoundFX('click');
    window.location.href = `game.html?level=${lvl.id - 1}`;
}

function triggerPathNodeExplosion(lvl) {
    const nodeEl = document.querySelector(`.level-node[data-level='${lvl.id}']`);
    if (nodeEl) {
        const nodeX = nodeEl.offsetLeft;
        const nodeY = nodeEl.offsetTop;
        createParticleBurst(nodeX, nodeY);
    }
}

function verifyAchievements() {
    achievementsData.forEach(ach => {
        if (!ach.completed && ach.check()) {
            ach.completed = true;
            gold += 30;
        }
    });
    saveGameProgress();
}

function renderAchievements() {
    const container = document.getElementById('achievements-container');
    container.innerHTML = '';

    achievementsData.forEach(ach => {
        const row = document.createElement('div');
        row.className = 'achievement-row';

        row.innerHTML = `
            <span class="achievement-status-icon">${ach.completed ? '✅' : '🔒'}</span>
            <div class="achievement-info">
                <div class="achievement-name">${ach.title}</div>
                <div class="achievement-desc">${ach.desc} (Gain: 🪙 30)</div>
            </div>
        `;
        container.appendChild(row);
    });
}

function toggleSidebar(open) {
    const panel = document.getElementById('sidebar-panel');
    if (open) {
        panel.classList.add('active');
        playSoundFX('click');
    } else {
        panel.classList.remove('active');
        playSoundFX('click');
    }
}

function selectActiveAvatar(avatar, el) {
    activeAvatar = avatar;
    playSoundFX('equip');
    document.querySelectorAll('.sidebar-avatar-card').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
    saveGameProgress();
    updatePointerPosition();
    updateGlobalHUD();
}

function updateGlobalHUD() {
    document.getElementById('lives-display').innerText = lives;
    document.getElementById('gold-display').innerText = gold;
    document.getElementById('sidebar-lives-val').innerText = lives;
    document.getElementById('sidebar-gold-val').innerText = gold;
    
    const totalStarsObtained = levelsData.reduce((acc, curr) => acc + curr.stars, 0);
    const totalMaxStars = levelsData.length * 3;
    document.getElementById('stars-total-display').innerText = `${totalStarsObtained}/${totalMaxStars}`;
    document.getElementById('sidebar-stars-val').innerText = `${totalStarsObtained}/${totalMaxStars}`;

    document.getElementById('sidebar-me-level').innerText = `Lvl ${levelsData.find(l => !l.locked && l.stars === 0)?.id || 20}`;
    document.getElementById('sidebar-me-avatar').innerText = activeAvatar;
}

const slider = document.getElementById('map-viewport');
let isDown = false;
let startX;
let scrollLeft;

slider.addEventListener('mousedown', (e) => {
    isDown = true;
    slider.classList.add('active-dragging');
    startX = e.pageX - slider.offsetLeft;
    scrollLeft = slider.scrollLeft;
});

slider.addEventListener('mouseleave', () => {
    isDown = false;
    slider.classList.remove('active-dragging');
});

slider.addEventListener('mouseup', () => {
    isDown = false;
    slider.classList.remove('active-dragging');
});

slider.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - slider.offsetLeft;
    const walkX = (x - startX) * 1.5; 
    slider.scrollLeft = scrollLeft - walkX;
});

slider.addEventListener('scroll', () => {
    const scrollX = slider.scrollLeft;
    let episodeNum = Math.floor(scrollX / 800) + 1;
    episodeNum = Math.min(5, Math.max(1, episodeNum));
    
    const episodeNames = [
        "SECTOR I: ORBITAL PROXIMITY",
        "SECTOR II: DUST & NEBULA CLUSTERS",
        "SECTOR III: SINGULARITY CORRIDORS",
        "SECTOR IV: DEEP SLINGSHOT SYSTEMS",
        "SECTOR V: BLACK HOLE HORIZONS"
    ];
    
    const hudEpisodeElement = document.getElementById('active-episode-hud');
    if (hudEpisodeElement) {
        hudEpisodeElement.innerText = episodeNames[episodeNum - 1];
    }
});

document.getElementById('audio-toggle').addEventListener('click', () => {
    soundMuted = !soundMuted;
    document.getElementById('audio-toggle').innerText = soundMuted ? '🔇 Sound Off' : '🔊 Sound On';
    initAudio();
});

document.addEventListener('DOMContentLoaded', () => {
    loadGameProgress();
    buildLevelMap();
    updateGlobalHUD();
    verifyAchievements();
    renderAchievements();
    
    const pickerIds = { '🚀': 'picker-rocket', '👾': 'picker-alien', '😸': 'picker-kitty', '🤖': 'picker-rover' };
    document.querySelectorAll('.sidebar-avatar-card').forEach(c => c.classList.remove('selected'));
    const selectedCard = document.getElementById(pickerIds[activeAvatar]);
    if (selectedCard) selectedCard.classList.add('selected');

    setTimeout(centerActivePosition, 400);

    const urlParams = new URLSearchParams(window.location.search);
    const completedParam = urlParams.get('completed');
    if (completedParam !== null) {
        const completedIdx = parseInt(completedParam);
        setTimeout(() => {
            if (levelsData[completedIdx]) {
                triggerPathNodeExplosion(levelsData[completedIdx]);
                playSoundFX('win');
            }
            window.history.replaceState({}, document.title, window.location.pathname);
        }, 500);
    }

    setInterval(() => {
        processLifeRecharge();
    }, 1000);
});

window.addEventListener('load', () => {
    renderConnectionTraces();
    resizeEffectsCanvas();
});