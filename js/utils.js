export function random(min, max) {
    return Math.random() * (max - min) + min;
}

export function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min);
}

export function randomColor(minHue = 0, maxHue = 360) {
    return `hsl(${randomInt(minHue, maxHue)}, 100%, 50%)`;
}

export function dist(x1, y1, x2, y2) {
    const x = x2 - x1;
    const y = y2 - y1;
    return Math.sqrt(x * x + y * y);
}

export function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

export function rgba(r, g, b, a) {
    return `rgba(${r},${g},${b},${a})`;
}

// Convert HSL to RGB for better gradient handling if needed, 
// but for now Canvas handles HSLA well.
