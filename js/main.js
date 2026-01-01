import { Firework, Particle, environment, quality } from './particle.js';
import { Pool } from './pool.js';
import { soundManager } from './audio.js';
import { random, randomInt } from './utils.js';
import { FireworkTypes } from './firework_types.js';

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d', { alpha: false }); 
const intro = document.getElementById('intro');

// UI Elements
const soundToggle = document.getElementById('soundToggle');
const autoToggle = document.getElementById('autoToggle');
const toggleSettingsBtn = document.getElementById('toggleSettings');
const settingsPanel = document.getElementById('settings');
const windInput = document.getElementById('wind');
const gravityInput = document.getElementById('gravity');
const freqInput = document.getElementById('frequency');
const clearBtn = document.getElementById('clearBtn');
const fpsDisplay = document.getElementById('fps');
const pcountDisplay = document.getElementById('pcount');

// New UI Elements
// Create them dynamically or expect them in HTML (I'll update HTML next)
// For now, let's just grab them assuming I'll add them
let qualitySelect, bgmToggle, burstBtn;

// State
let fireworks = [];
let width, height;
let autoLaunchTimer = 0;
let isStarted = false;
let launchInterval = 40; 
let lastTime = 0;
let frames = 0;

// Initialize Particle Pool (increased for high quality)
const particlePool = new Pool(() => new Particle(), 5000);

function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
}
window.addEventListener('resize', resize);
resize();

// UI Event Listeners
toggleSettingsBtn.addEventListener('click', () => {
    settingsPanel.classList.toggle('visible');
});

windInput.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    environment.windX = val;
    document.getElementById('val-wind').textContent = val;
});

gravityInput.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    environment.gravity = val;
    document.getElementById('val-gravity').textContent = val;
});

freqInput.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    launchInterval = 110 - (val * 10);
    document.getElementById('val-freq').textContent = val;
});

clearBtn.addEventListener('click', () => {
    fireworks = [];
});

soundToggle.addEventListener('change', (e) => {
    soundManager.enabled = e.target.checked;
    if(!e.target.checked) soundManager.stopBGM();
});

canvas.addEventListener('click', (e) => {
    // Prevent double firing if click bubbles up from UI (though UI usually stops prop)
    // But since we want to handle ALL screen clicks, we should just let it happen 
    // unless it hit a button.
});

// Global click handler to ensure we catch clicks anywhere
document.addEventListener('click', (e) => {
    // Check if the click is inside a control element
    if (e.target.closest('#controls') || e.target.closest('#settings') || e.target.closest('#toggleSettings')) {
        return;
    }

    if (!isStarted) {
        startShow();
    }
    
    // Interactive feedback: small spark
    createSpark(e.clientX, e.clientY);
    createFirework(e.clientX, e.clientY);
});

// Touch support
document.addEventListener('touchstart', (e) => {
    // Check if the touch is inside a control element
    if (e.target.closest('#controls') || e.target.closest('#settings') || e.target.closest('#toggleSettings')) {
        return;
    }

    if (!isStarted) startShow();
    
    for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        createSpark(t.clientX, t.clientY);
        createFirework(t.clientX, t.clientY);
    }
}, {passive: false});

function createSpark(x, y) {
    // Visual feedback for click
    for(let i=0; i<5; i++) {
        particlePool.acquire(x, y, random(-2, 2), random(-2, 2), 'white', {
            decay: 0.1,
            size: 2,
            gravity: 0,
            friction: 0.9
        });
    }
}

function startShow() {
    isStarted = true;
    intro.classList.add('hidden');
    soundManager.resume(); 
    if (!soundToggle.checked) soundManager.enabled = false;
}

function createFirework(x, targetY = null) {
    if (!targetY) targetY = random(height * 0.1, height * 0.4);
    
    const types = Object.keys(FireworkTypes);
    const typeId = types[randomInt(0, types.length - 1)];
    
    fireworks.push(new Firework(x, targetY, typeId, particlePool));
}

function loop(timestamp) {
    requestAnimationFrame(loop);
    
    frames++;
    if (timestamp - lastTime >= 1000) {
        fpsDisplay.textContent = frames;
        pcountDisplay.textContent = particlePool.active.length;
        frames = 0;
        lastTime = timestamp;
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'; 
    ctx.fillRect(0, 0, width, height);

    if (isStarted && autoToggle.checked) {
        autoLaunchTimer++;
        if (autoLaunchTimer > launchInterval) {
            const count = (Math.random() > 0.9) ? randomInt(3, 5) : 1;
            
            for(let i=0; i<count; i++) {
                const x = random(width * 0.2, width * 0.8);
                createFirework(x);
            }
            autoLaunchTimer = 0;
        }
    }

    for (let i = fireworks.length - 1; i >= 0; i--) {
        if (!fireworks[i].update(ctx)) {
            fireworks.splice(i, 1);
        }
    }

    particlePool.update(ctx, width, height);
}

// Setup extra UI
setTimeout(() => {
    // Quality
    const qRow = document.createElement('div');
    qRow.className = 'setting-row';
    qRow.innerHTML = `
        <label>画质 (Quality)</label>
        <select id="qualitySelect" style="width:100%; background:#333; color:white; border:1px solid #555;">
            <option value="low">低 (Low)</option>
            <option value="medium" selected>中 (Medium)</option>
            <option value="high">高 (High)</option>
        </select>
    `;
    settingsPanel.insertBefore(qRow, clearBtn.parentNode);

    document.getElementById('qualitySelect').addEventListener('change', (e) => {
        const v = e.target.value;
        if (v === 'low') {
            quality.particleMultiplier = 0.5;
            quality.useGlow = false;
            quality.trailLengthScale = 0.5;
        } else if (v === 'medium') {
            quality.particleMultiplier = 1.0;
            quality.useGlow = true;
            quality.trailLengthScale = 1.0;
        } else {
            quality.particleMultiplier = 1.5;
            quality.useGlow = true;
            quality.trailLengthScale = 1.5;
        }
    });

    // BGM
    const bgmGroup = document.createElement('div');
    bgmGroup.className = 'control-group';
    bgmGroup.innerHTML = `<label>BGM <input type="checkbox" id="bgmToggle"></label>`;
    document.getElementById('controls').insertBefore(bgmGroup, document.getElementById('controls').firstChild);
    
    document.getElementById('bgmToggle').addEventListener('change', (e) => {
        if (e.target.checked) soundManager.playBGM();
        else soundManager.stopBGM();
    });

    // Burst Button
    const burstBtn = document.createElement('button');
    burstBtn.innerText = "🔥 连发";
    burstBtn.style.marginLeft = "10px";
    burstBtn.onclick = (e) => {
        e.stopPropagation();
        for(let i=0; i<5; i++) {
            setTimeout(() => {
                createFirework(random(width*0.2, width*0.8));
            }, i * 100);
        }
    };
    document.getElementById('controls').appendChild(burstBtn);

}, 100);

loop(0);
