export class Pool {
    constructor(createFn, initialSize = 1000) {
        this.createFn = createFn;
        this.pool = [];
        this.active = [];
        
        for (let i = 0; i < initialSize; i++) {
            this.pool.push(this.createFn());
        }
    }

    acquire(...args) {
        let obj;
        if (this.pool.length > 0) {
            obj = this.pool.pop();
        } else {
            obj = this.createFn();
        }
        
        // Reset/Initialize object
        if (obj.init) {
            obj.init(...args);
        }
        
        this.active.push(obj);
        return obj;
    }

    release(obj) {
        const index = this.active.indexOf(obj);
        if (index > -1) {
            this.active.splice(index, 1);
            this.pool.push(obj);
        }
    }

    // Process all active objects
    update(ctx, width, height) {
        // Reverse loop to allow safe removal
        for (let i = this.active.length - 1; i >= 0; i--) {
            const obj = this.active[i];
            if (!obj.update(width, height)) {
                this.release(obj);
            } else {
                obj.draw(ctx);
            }
        }
    }
}
