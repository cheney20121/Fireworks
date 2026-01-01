export const FireworkTypes = {
    // 基础型
    PEONY: {
        id: 'peony',
        name: '牡丹',
        shape: 'circle',
        particleCount: 150,
        friction: 0.95,
        gravity: 0.04,
        spread: 12,
        decay: 0.015,
        sound: 'soft',
        hueVariance: 20
    },
    CHRYSANTHEMUM: {
        id: 'chrysanthemum',
        name: '菊花',
        shape: 'circle',
        particleCount: 180,
        friction: 0.96,
        gravity: 0.05,
        spread: 14,
        decay: 0.012,
        hasTrail: true,
        trailLength: 10,
        sound: 'heavy',
        hueVariance: 0
    },
    WILLOW: {
        id: 'willow',
        name: '金柳',
        shape: 'circle',
        particleCount: 120,
        friction: 0.92,
        gravity: 0.08,
        spread: 10,
        decay: 0.008,
        hasTrail: true,
        trailLength: 20,
        flicker: true,
        hue: 45, // Gold
        sound: 'soft'
    },
    STROBE: {
        id: 'strobe',
        name: '闪光',
        shape: 'circle',
        particleCount: 100,
        friction: 0.94,
        gravity: 0.04,
        spread: 15,
        decay: 0.01,
        flicker: true,
        strobeInterval: 5,
        color: 'white',
        sound: 'crack'
    },

    // 形状型
    HEART: {
        id: 'heart',
        name: '心形',
        shape: 'heart',
        particleCount: 100,
        friction: 0.96,
        gravity: 0.04,
        spread: 8,
        decay: 0.02,
        hue: 340, // Pink/Red
        sound: 'soft'
    },
    STAR: {
        id: 'star',
        name: '五角星',
        shape: 'star',
        particleCount: 120,
        friction: 0.95,
        gravity: 0.04,
        spread: 10,
        decay: 0.02,
        hue: 60, // Yellow
        sound: 'crack'
    },
    RING: {
        id: 'ring',
        name: '星环',
        shape: 'ring',
        particleCount: 100,
        friction: 0.97,
        gravity: 0.03,
        spread: 12,
        decay: 0.01,
        hueVariance: 50, // Rainbow ring
        sound: 'soft'
    },
    SPIRAL: {
        id: 'spiral',
        name: '螺旋',
        shape: 'spiral',
        particleCount: 150,
        friction: 0.95,
        gravity: 0.04,
        spread: 12,
        decay: 0.015,
        hueVariance: 180, // Multi-color
        sound: 'heavy'
    },

    // 复合型
    GHOST: {
        id: 'ghost',
        name: '幽灵',
        shape: 'circle',
        particleCount: 80,
        friction: 0.98,
        gravity: -0.01, // Float up!
        spread: 5,
        decay: 0.01,
        hue: 180, // Cyan
        flicker: true,
        sound: 'soft'
    },
    COMET: {
        id: 'comet',
        name: '彗星',
        shape: 'circle',
        particleCount: 50,
        friction: 0.99, // Fast
        gravity: 0.05,
        spread: 20, // Very wide
        decay: 0.03, // Short life
        hasTrail: true,
        trailLength: 15,
        hue: 200,
        sound: 'heavy'
    }
};
