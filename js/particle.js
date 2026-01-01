import { random, randomInt, rgba } from './utils.js';
import { FireworkTypes } from './firework_types.js';
import { soundManager } from './audio.js';
import { Shapes } from './shapes.js';

// Global wind force
export const environment = {
    windX: 0,
    gravity: 0.05
};

// Quality Settings
export const quality = {
    particleMultiplier: 1.0, // Low: 0.5, High: 1.5
    useGlow: true,
    trailLengthScale: 1.0
};

// Text Data
const BLESSINGS = [
    "2026 新年快乐", "万事如意", "恭喜发财", "身体健康", "心想事成",
    "大吉大利", "步步高升", "财源广进", "阖家幸福", "前程似锦",
    "吉星高照", "五福临门", "龙马精神", "岁岁平安", "年年有余",
    "喜气洋洋", "福星高照", "鸿运当头", "花开富贵", "国泰民安"
];

// Text Data Cache (Already in shapes.js, but we call getTextPoints)
// We don't cache here.

export class Particle {
    constructor() {
        this.active = false;
        this.history = []; 
        this.MAX_HISTORY = 30; // Increased max
    }

    init(x, y, vx, vy, color, config) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.config = config;
        
        this.alpha = config.alpha || 1;
        this.active = true;
        this.life = 0;
        
        // Config copies
        this.friction = config.friction || 0.95;
        this.gravity = (config.gravity !== undefined) ? config.gravity : 0.04;
        this.decay = config.decay || 0.015;
        this.hasTrail = config.hasTrail || false;
        this.flicker = config.flicker || false;

        // Morphing Logic
        this.targetX = config.targetX || null;
        this.targetY = config.targetY || null;
        this.morphDelay = config.morphDelay || 0;
        this.morphState = 'physics'; 
        this.hoverTime = 120; 
        
        // Reset history
        this.history.length = 0;
    }

    update(width, height) {
        if (!this.active) return false;

        this.life++;

        if (this.morphState === 'physics') {
            this.vx *= this.friction;
            this.vy *= this.friction;
            this.vy += this.gravity;
            this.vx += environment.windX * 0.01;
            
            this.x += this.vx;
            this.y += this.vy;
            this.alpha -= this.decay;

            if (this.targetX !== null && this.life > this.morphDelay) {
                this.morphState = 'morphing';
                this.vx *= 0.1;
                this.vy *= 0.1;
            }

        } else if (this.morphState === 'morphing') {
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            
            this.x += dx * 0.08; 
            this.y += dy * 0.08;
            
            this.alpha = Math.min(this.alpha + 0.02, 1); 

            if (Math.abs(dx) < 1 && Math.abs(dy) < 1) {
                this.morphState = 'hover';
                this.x = this.targetX;
                this.y = this.targetY;
            }

        } else if (this.morphState === 'hover') {
            this.hoverTime--;
            if (this.hoverTime <= 0) {
                this.morphState = 'fade';
            }
        } else if (this.morphState === 'fade') {
            this.y += 0.5; 
            this.alpha -= 0.02;
        }

        // Trail history
        if (this.hasTrail && this.morphState === 'physics') {
            this.history.push({x: this.x, y: this.y});
            const limit = (this.config.trailLength || 10) * quality.trailLengthScale;
            if (this.history.length > limit) {
                this.history.shift();
            }
        } else {
            if (this.history.length > 0) this.history.shift();
        }

        if (this.flicker && Math.random() > 0.8) {
             this.alpha = Math.random() * 0.5 + 0.5;
        }

        if (this.alpha <= 0) {
            this.active = false;
            return false;
        }
        return true;
    }

    draw(ctx) {
        if (!this.active) return;

        ctx.save();
        
        if (quality.useGlow && (this.flicker || this.config.glow)) {
            ctx.globalCompositeOperation = 'lighter';
        }

        if (this.hasTrail && this.history.length > 1 && this.morphState === 'physics') {
            ctx.beginPath();
            ctx.moveTo(this.history[0].x, this.history[0].y);
            for (let i = 1; i < this.history.length; i++) {
                ctx.lineTo(this.history[i].x, this.history[i].y);
            }
            ctx.lineTo(this.x, this.y);
            
            ctx.strokeStyle = this.color;
            ctx.globalAlpha = this.alpha * 0.7;
            ctx.lineWidth = 1.5;
            ctx.stroke();
        } 
        
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        
        let radius = (this.config.size || 1.5);
        if (this.flicker && Math.random() > 0.9) radius = 3;
        
        ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

export class Firework {
    constructor(x, targetY, typeId, particlePool) {
        this.x = x;
        this.y = window.innerHeight;
        this.targetY = targetY;
        this.particlePool = particlePool;
        
        this.typeConfig = FireworkTypes[typeId.toUpperCase()] || FireworkTypes.PEONY;
        
        // 15% chance for text firework
        this.isTextFirework = (Math.random() < 0.15);
        if (this.isTextFirework) {
            this.text = BLESSINGS[randomInt(0, BLESSINGS.length - 1)];
        }

        const speed = random(12, 17);
        const angle = -Math.PI / 2 + random(-0.05, 0.05);
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        
        // Determine Color
        if (this.isTextFirework) {
            this.color = '#ff0055'; 
        } else if (this.typeConfig.color) {
            this.color = this.typeConfig.color;
        } else if (this.typeConfig.hue) {
            this.color = `hsl(${this.typeConfig.hue}, 100%, 50%)`;
        } else {
            this.color = `hsl(${randomInt(0, 360)}, 100%, 50%)`;
        }

        this.history = [];
        this.active = true;
        
        soundManager.playLaunch();
    }

    update(ctx) {
        if (!this.active) return false;

        this.vy += environment.gravity;
        this.x += this.vx;
        this.y += this.vy;

        this.history.push({x: this.x, y: this.y});
        if (this.history.length > 8) this.history.shift();

        ctx.save();
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (this.history.length > 0) {
            ctx.moveTo(this.history[0].x, this.history[0].y);
            for(let p of this.history) ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        ctx.restore();

        if (this.vy >= -1 || this.y <= this.targetY) {
            this.explode();
            return false;
        }
        return true;
    }

    explode() {
        this.active = false;
        soundManager.playExplosion(this.typeConfig);
        
        const centerX = this.x;
        const centerY = this.y;
        
        if (this.isTextFirework) {
            this.explodeAsText(centerX, centerY);
        } else {
            this.explodeShape(centerX, centerY);
        }
    }

    explodeShape(centerX, centerY) {
        // Determine particle count based on Quality
        let count = this.typeConfig.particleCount * quality.particleMultiplier;
        
        // Get Vectors based on Shape
        let vectors = [];
        const shape = this.typeConfig.shape || 'circle';
        const spread = this.typeConfig.spread;

        if (shape === 'heart') vectors = Shapes.getHeart(count, spread);
        else if (shape === 'star') vectors = Shapes.getStar(count, spread);
        else if (shape === 'ring') vectors = Shapes.getRing(count, spread);
        else if (shape === 'spiral') vectors = Shapes.getSpiral(count, spread);
        else vectors = Shapes.getCircle(count, spread); // Default

        const baseHue = this.typeConfig.hue || randomInt(0, 360);

        for (let v of vectors) {
            // Color variation
            const hueVar = this.typeConfig.hueVariance || 0;
            const hue = baseHue + randomInt(-hueVar, hueVar);
            const color = (this.typeConfig.color === 'white') ? 'white' : `hsl(${hue}, 100%, 60%)`;

            this.particlePool.acquire(centerX, centerY, v.vx, v.vy, color, {
                ...this.typeConfig,
                glow: true
            });
        }
        
        // Secondary/Ghost particles for "Multilayer" feel
        if (quality.particleMultiplier > 0.8 && !this.typeConfig.color) { // Don't add to white/fixed color
             // Add a small inner core of different color
             const coreCount = count * 0.3;
             const coreHue = (baseHue + 180) % 360; // Complementary
             const coreVectors = Shapes.getCircle(coreCount, spread * 0.4);
             
             for(let v of coreVectors) {
                 this.particlePool.acquire(centerX, centerY, v.vx, v.vy, `hsl(${coreHue}, 100%, 80%)`, {
                     ...this.typeConfig,
                     decay: this.typeConfig.decay * 1.5, // Die faster
                     hasTrail: false
                 });
             }
        }

        this.createSmoke(centerX, centerY);
    }

    explodeAsText(centerX, centerY) {
        const points = Shapes.getTextPoints(this.text, 180, 600 * quality.particleMultiplier);
        const baseHue = randomInt(0, 360);
        
        for (let i = 0; i < points.length; i++) {
            const p = points[i];
            
            const v = random(3, 8);
            const angle = random(0, Math.PI * 2);
            const vx = Math.cos(angle) * v;
            const vy = Math.sin(angle) * v;

            const color = `hsl(${baseHue}, 100%, 70%)`;
            
            const targetX = centerX + p.x;
            const targetY = centerY + p.y + 50; 

            this.particlePool.acquire(centerX, centerY, vx, vy, color, {
                friction: 0.92,
                gravity: 0.05,
                decay: 0, 
                hasTrail: true,
                trailLength: 5,
                flicker: true,
                glow: true,
                
                targetX: targetX,
                targetY: targetY,
                morphDelay: randomInt(15, 40) 
            });
        }
    }

    createSmoke(centerX, centerY) {
        if (quality.particleMultiplier < 0.5) return; // No smoke on low quality

        const smokeCount = 20 * quality.particleMultiplier;
        for (let i = 0; i < smokeCount; i++) {
            const v = random(0.5, 3);
            const angle = random(0, Math.PI * 2);
            const vx = Math.cos(angle) * v;
            const vy = Math.sin(angle) * v;
            
            this.particlePool.acquire(centerX, centerY, vx, vy, `rgba(200, 200, 200, 0.1)`, {
                friction: 0.9,
                gravity: 0, 
                decay: 0.005, 
                size: 4,
                hasTrail: false,
                flicker: false,
                glow: false
            });
        }
    }
}
