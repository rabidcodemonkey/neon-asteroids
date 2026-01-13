export class Particle {
    constructor(x, y, color, speed, life, size) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.life = life;
        this.maxLife = life;
        this.size = size;
        const angle = Math.random() * Math.PI * 2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.dead = false;
        this.drag = 0.95;
    }

    update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.vx *= this.drag;
        this.vy *= this.drag;
        this.life -= dt;
        if (this.life <= 0) this.dead = true;
    }

    draw(gfx) {
        const alpha = this.life / this.maxLife;
        gfx.ctx.save();
        gfx.ctx.globalAlpha = alpha;
        gfx.ctx.fillStyle = this.color;
        // Simple pixel or small circle
        gfx.ctx.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
        gfx.ctx.restore();
    }
}

export class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    emit(x, y, count, color, speed = 100, life = 1, size = 2) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color, speed * (0.5 + Math.random()), life * (0.5 + Math.random()), size));
        }
    }

    update(dt) {
        this.particles.forEach(p => p.update(dt));
        this.particles = this.particles.filter(p => !p.dead);
    }

    draw(gfx) {
        this.particles.forEach(p => p.draw(gfx));
    }
}
