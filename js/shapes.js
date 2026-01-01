import { random } from './utils.js';

const textCache = new Map();

export const Shapes = {
    getCircle(count, velocity) {
        const points = [];
        const angleStep = (Math.PI * 2) / count;
        for (let i = 0; i < count; i++) {
            const angle = angleStep * i;
            const v = velocity * random(0.8, 1.2); 
            points.push({
                vx: Math.cos(angle) * v,
                vy: Math.sin(angle) * v
            });
        }
        return points;
    },

    getHeart(count, velocity) {
        const points = [];
        const angleStep = (Math.PI * 2) / count;
        for (let i = 0; i < count; i++) {
            const t = angleStep * i;
            let x = 16 * Math.pow(Math.sin(t), 3);
            let y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            
            const mag = Math.sqrt(x*x + y*y);
            x = (x / mag) * velocity;
            y = (y / mag) * velocity;

            points.push({ vx: x, vy: y });
        }
        return points;
    },

    getStar(count, velocity) {
        const points = [];
        // 5-pointed star (Spikey explosion)
        const spikeAngle = (Math.PI * 2) / 5;
        
        for (let i = 0; i < count; i++) {
            // Distribute points along the 5 arms
            const armIndex = Math.floor(random(0, 5));
            const armAngle = armIndex * spikeAngle - Math.PI/2;
            const dist = Math.sqrt(Math.random()) * velocity; // Even distribution
            
            // Add some width to arms
            const spread = random(-0.2, 0.2);
            
            points.push({
                vx: Math.cos(armAngle + spread) * dist,
                vy: Math.sin(armAngle + spread) * dist
            });
        }
        return points;
    },
    
    // Better Star: Outline
    getStarOutline(count, velocity) {
        const points = [];
        const spikes = 5;
        const outerRadius = velocity;
        const innerRadius = velocity * 0.4;
        
        for (let i = 0; i < count; i++) {
            const step = i / count * Math.PI * 2;
            // We need to walk the perimeter
            // This is tricky to sample evenly.
            // Let's just do mathematical rejection or projection.
            // Or simpler:
            // Calculate vertex points
            // Interpolate between them
            
            // Parametric equation for Star
            // x = r * cos(t), y = r * sin(t)
            // r depends on t
            // This is close enough:
            const angle = (i / count) * Math.PI * 2;
            const a = angle * spikes / (Math.PI * 2); // 0 to 5
            const i_part = Math.floor(a);
            const f_part = a - i_part;
            
            // Triangle wave for radius
            // We want r to go Outer -> Inner -> Outer
            // This is hard to get right quickly without lookups.
            
            // Let's use the Superformula or just discrete lines
            // 5 lines out, 5 lines in.
            // 10 segments total.
            const segment = Math.floor(i / (count / 10));
            const t = (i % (count / 10)) / (count / 10); // 0 to 1 along segment
            
            const p1Angle = (Math.floor(segment/2) * (Math.PI*2/5)) - Math.PI/2;
            const p2Angle = p1Angle + (Math.PI*2/10);
            
            const r1 = (segment % 2 === 0) ? outerRadius : innerRadius;
            const r2 = (segment % 2 === 0) ? innerRadius : outerRadius;
            
            // Interpolate Polar? No, Cartesian.
            const x1 = Math.cos(p1Angle) * r1;
            const y1 = Math.sin(p1Angle) * r1;
            const x2 = Math.cos(p2Angle) * r2;
            const y2 = Math.sin(p2Angle) * r2; // Fixed p2Angle calculation
             
            // Linear interp
            const x = x1 + (x2 - x1) * t;
            const y = y1 + (y2 - y1) * t;
            
            points.push({vx: x, vy: y});
        }
        return points;
    },

    getRing(count, velocity) {
        // Just a circle with consistent velocity (no random)
        const points = [];
        const angleStep = (Math.PI * 2) / count;
        for (let i = 0; i < count; i++) {
            const angle = angleStep * i;
            points.push({
                vx: Math.cos(angle) * velocity,
                vy: Math.sin(angle) * velocity
            });
        }
        return points;
    },

    getSpiral(count, velocity) {
        const points = [];
        // Archimedean spiral: r = a + b*theta
        // For explosion, we want particles arranged in a spiral shape
        const loops = 3;
        const maxAngle = Math.PI * 2 * loops;
        
        for (let i = 0; i < count; i++) {
            const theta = (i / count) * maxAngle;
            const r = (theta / maxAngle) * velocity;
            
            points.push({
                vx: Math.cos(theta) * r,
                vy: Math.sin(theta) * r
            });
        }
        return points;
    },

    getTextPoints(text, fontSize = 150, maxPoints = 600) {
        // Check cache first
        const cacheKey = `${text}-${fontSize}-${maxPoints}`;
        if (textCache.has(cacheKey)) {
            return textCache.get(cacheKey);
        }

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 1200;
        canvas.height = 400;

        ctx.font = `bold ${fontSize}px "Segoe UI", "Microsoft YaHei", sans-serif`;
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        ctx.fillText(text, centerX, centerY);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        let points = [];
        const step = 4;

        for (let y = 0; y < canvas.height; y += step) {
            for (let x = 0; x < canvas.width; x += step) {
                const index = (y * canvas.width + x) * 4;
                const alpha = data[index + 3];
                
                if (alpha > 128) {
                    points.push({
                        x: (x - centerX) * 0.3, 
                        y: (y - centerY) * 0.3
                    });
                }
            }
        }

        if (points.length > maxPoints) {
            for (let i = points.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [points[i], points[j]] = [points[j], points[i]];
            }
            points = points.slice(0, maxPoints);
        }
        
        // Cache result
        textCache.set(cacheKey, points);

        return points;
    }
};
