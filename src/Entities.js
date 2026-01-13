export class Entity {
    constructor(x, y, radius, color) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.radius = radius;
        this.color = color;
        this.rotation = 0;
        this.dead = false;
    }

    update(dt, width, height) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Screen wrapping
        if (this.x < 0 - this.radius) this.x = width + this.radius;
        if (this.x > width + this.radius) this.x = 0 - this.radius;
        if (this.y < 0 - this.radius) this.y = height + this.radius;
        if (this.y > height + this.radius) this.y = 0 - this.radius;
    }

    draw(gfx) {
        // Override
    }
}

export class Player extends Entity {
    constructor(x, y) {
        super(x, y, 15, '#00f3ff'); // Neon Blue
        this.friction = 0.98; // Space friction
        this.thrustPower = 300; // Pixels per second squared approx
        this.rotationSpeed = 4; // Radians per second
        this.isThrusting = false;

        // Abilities
        this.dashCooldown = 0;
        this.dashMaxCooldown = 3; // Seconds
        this.invulnerable = 0;

        // Weapon
        this.lastShotTime = 0;
        this.fireRate = 0.2; // Seconds between shots
        this.weaponLevel = 1;
        this.powerup = null; // 'scatter', 'railgun', 'rapid'
        this.powerupTime = 0;
    }

    update(dt, input, width, height) {
        // Rotation
        if (input.isDown('left')) this.rotation -= this.rotationSpeed * dt;
        if (input.isDown('right')) this.rotation += this.rotationSpeed * dt;

        // Thrust
        this.isThrusting = input.isDown('up');
        if (this.isThrusting) {
            this.vx += Math.cos(this.rotation) * this.thrustPower * dt;
            this.vy += Math.sin(this.rotation) * this.thrustPower * dt;
        }

        // Friction
        this.vx *= this.friction;
        this.vy *= this.friction;

        // Dashing
        if (this.dashCooldown > 0) this.dashCooldown -= dt;
        if (this.invulnerable > 0) this.invulnerable -= dt;

        if (input.isDown('dash') && this.dashCooldown <= 0) {
            this.dash();
        }

        super.update(dt, width, height);
    }

    dash() {
        this.vx += Math.cos(this.rotation) * 800;
        this.vy += Math.sin(this.rotation) * 800;
        this.dashCooldown = this.dashMaxCooldown;
        this.invulnerable = 0.5; // 0.5s invulnerability
        // TODO: Trigger sound/particle
    }

    draw(gfx) {
        gfx.ctx.save();
        gfx.ctx.translate(this.x, this.y);
        gfx.ctx.rotate(this.rotation);

        // Flicker if invulnerable
        if (this.invulnerable > 0 && Math.floor(Date.now() / 50) % 2 === 0) {
            gfx.ctx.globalAlpha = 0.5;
        }

        // Draw Ship (Triangle)
        gfx.ctx.beginPath();
        gfx.ctx.moveTo(15, 0);
        gfx.ctx.lineTo(-10, 10);
        gfx.ctx.lineTo(-5, 0); // Engine well
        gfx.ctx.lineTo(-10, -10);
        gfx.ctx.closePath();

        const color = (this.invulnerable > 0) ? '#ffffff' : this.color;
        gfx.drawNeonPath(color, 2, false, 15);

        // Draw Thruster
        if (this.isThrusting) {
            gfx.ctx.beginPath();
            gfx.ctx.moveTo(-8, 0);
            gfx.ctx.lineTo(-18, 5);
            gfx.ctx.lineTo(-18, -5);
            gfx.ctx.closePath();
            gfx.drawNeonPath('#ff9900', 2, true, 10);
        }

        gfx.ctx.restore();
    }
}

export class Bullet extends Entity {
    constructor(x, y, angle, speed = 500, type = 'normal') {
        super(x, y, 2, '#ff00ff'); // Neon Pink
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.life = 1.5; // Seconds
        this.type = type; // normal, scatter, railgun

        if (type === 'railgun') {
            this.color = '#00ff66';
            this.speed = 1000;
            this.life = 0.5;
            this.radius = 4;
        }
    }

    update(dt, width, height) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.life -= dt;

        if (this.life <= 0) this.dead = true;

        // Bullets also wrap? Or disappear? Classic wraps, but easy mode disappears. Let's wrap 1 time or just bound.
        // Let's wrapping for now, consistent with world.
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
    }

    draw(gfx) {
        gfx.ctx.save();
        gfx.ctx.translate(this.x, this.y);

        gfx.ctx.beginPath();
        if (this.type === 'railgun') {
            // Draw line trail
            gfx.ctx.moveTo(-20, 0);
            gfx.ctx.lineTo(0, 0);
            gfx.drawNeonPath(this.color, 4, false, 20);
        } else {
            gfx.ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
            gfx.ctx.fillStyle = this.color;
            gfx.ctx.shadowBlur = 10;
            gfx.ctx.shadowColor = this.color;
            gfx.ctx.fill();
        }

        gfx.ctx.restore();
    }
}

export class Asteroid extends Entity {
    constructor(x, y, size = 3, level = 1) {
        const radius = size === 3 ? 50 : (size === 2 ? 25 : 12);
        const color = '#ff3333'; // Neon Red
        super(x, y, radius, color);

        this.size = size; // 3=Large, 2=Med, 1=Small
        const speed = (50 + (level * 5)) * (4 - size); // Smaller = Faster
        const angle = Math.random() * Math.PI * 2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        this.rotSpeed = (Math.random() - 0.5) * 2;
        this.verticies = [];
        const numVerts = 8 + Math.floor(Math.random() * 4);
        for (let i = 0; i < numVerts; i++) {
            const a = (i / numVerts) * Math.PI * 2;
            const r = this.radius * (0.8 + Math.random() * 0.4);
            this.verticies.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
        }

        // Rare chance to contain powerup if Large
        this.hasPowerup = (size === 3 && Math.random() < 0.2);
        if (this.hasPowerup) this.color = '#ffff00'; // Yellow for loot
    }

    update(dt, width, height) {
        super.update(dt, width, height);
        this.rotation += this.rotSpeed * dt;
    }

    draw(gfx) {
        gfx.ctx.save();
        gfx.ctx.translate(this.x, this.y);
        gfx.ctx.rotate(this.rotation);

        gfx.ctx.beginPath();
        gfx.ctx.moveTo(this.verticies[0].x, this.verticies[0].y);
        for (let i = 1; i < this.verticies.length; i++) {
            gfx.ctx.lineTo(this.verticies[i].x, this.verticies[i].y);
        }
        gfx.ctx.closePath();

        gfx.drawNeonPath(this.color, 3, false, 15);

        gfx.ctx.restore();
    }
}

export class Hunter extends Entity {
    constructor(x, y, level) {
        super(x, y, 15, '#ff00ff'); // Pink/Purple
        this.speed = 100 + (level * 20);
        this.life = 2 + Math.floor(level / 3);
    }

    update(dt, player, width, height) {
        if (!player || player.dead) return;

        // Chase logic
        const angle = Math.atan2(player.y - this.y, player.x - this.x);
        this.vx = Math.cos(angle) * this.speed;
        this.vy = Math.sin(angle) * this.speed;

        // Face the player
        this.rotation = angle;

        super.update(dt, width, height);
    }

    draw(gfx) {
        gfx.ctx.save();
        gfx.ctx.translate(this.x, this.y);
        gfx.ctx.rotate(this.rotation);

        // Draw TIE-fighter-ish shape or dart
        gfx.ctx.beginPath();
        gfx.ctx.moveTo(10, 0);
        gfx.ctx.lineTo(-10, 10);
        gfx.ctx.lineTo(-5, 0);
        gfx.ctx.lineTo(-10, -10);
        gfx.ctx.closePath();

        gfx.drawNeonPath(this.color, 2, false, 10);

        gfx.ctx.restore();
    }
}

export class Powerup extends Entity {
    constructor(x, y, type) {
        super(x, y, 10, '#00ff66');
        this.type = type; // 'scatter', 'railgun', 'rapid'
        this.life = 10; // Disappears after 10s

        if (type === 'railgun') this.color = '#00ff00'; // Green
        if (type === 'scatter') this.color = '#ffff00'; // Yellow
        if (type === 'rapid') this.color = '#ff9900'; // Orange
    }

    update(dt) {
        this.life -= dt;
        if (this.life <= 0) this.dead = true;
        // Float animation?
    }

    draw(gfx) {
        gfx.ctx.save();
        gfx.ctx.translate(this.x, this.y);

        // Pulsate
        const scale = 1 + Math.sin(Date.now() / 200) * 0.2;
        gfx.ctx.scale(scale, scale);

        gfx.ctx.beginPath();
        gfx.ctx.moveTo(0, -10);
        gfx.ctx.lineTo(10, 0);
        gfx.ctx.lineTo(0, 10);
        gfx.ctx.lineTo(-10, 0);
        gfx.ctx.closePath();

        gfx.drawNeonPath(this.color, 2, true, 20);

        // Icon/Text inside
        gfx.ctx.fillStyle = '#000';
        gfx.ctx.font = '10px sans-serif';
        gfx.ctx.textAlign = 'center';
        gfx.ctx.textBaseline = 'middle';
        gfx.ctx.fillText(this.type[0].toUpperCase(), 0, 0);

        gfx.ctx.restore();
    }
}

export class Shard extends Entity {
    constructor(x, y, value) {
        super(x, y, 4, '#00f3ff');
        this.value = value;
        this.vx = (Math.random() - 0.5) * 50;
        this.vy = (Math.random() - 0.5) * 50;
        this.life = 15;
    }

    update(dt, player, width, height) {
        super.update(dt, width, height);
        this.life -= dt;
        if (this.life <= 0) this.dead = true;

        // Magnet logic
        if (player && !player.dead) {
            const dist = Math.hypot(player.x - this.x, player.y - this.y);
            if (dist < 150) {
                const angle = Math.atan2(player.y - this.y, player.x - this.x);
                this.vx += Math.cos(angle) * 500 * dt;
                this.vy += Math.sin(angle) * 500 * dt;
            }
        }

        // Drag
        this.vx *= 0.95;
        this.vy *= 0.95;
    }

    draw(gfx) {
        gfx.ctx.save();
        gfx.ctx.translate(this.x, this.y);
        gfx.ctx.beginPath();
        gfx.ctx.moveTo(0, -5);
        gfx.ctx.lineTo(3, 0);
        gfx.ctx.lineTo(0, 5);
        gfx.ctx.lineTo(-3, 0);
        gfx.ctx.closePath();
        gfx.drawNeonPath(this.color, 1, true, 5);
        gfx.ctx.restore();
    }
}
