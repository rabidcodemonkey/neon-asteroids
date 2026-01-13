import { Graphics } from './Graphics.js';
import { Input } from './Input.js';
import { Player, Asteroid, Bullet, Hunter, Shard, Powerup } from './Entities.js';
import { ParticleSystem } from './Systems.js';

export class Game {
    constructor() {
        this.gfx = new Graphics('gameCanvas');
        this.input = new Input();
        this.particles = new ParticleSystem();

        this.entities = {
            player: null,
            asteroids: [],
            bullets: [],
            enemies: [],
            shards: [],
            powerups: []
        };

        this.state = 'MENU';
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.xp = 0;
        this.nextLevelXp = 100;

        this.lastTime = 0;
        this.enemySpawnTimer = 0;

        this.ui = {
            menu: document.getElementById('main-menu'),
            hud: document.getElementById('hud'),
            upgrade: document.getElementById('upgrade-screen'),
            gameOver: document.getElementById('game-over'),
            itemStart: document.getElementById('btn-start'),
            itemRestart: document.getElementById('btn-restart'),
            score: document.getElementById('score-display'),
            level: document.getElementById('level-display'),
            finalScore: document.getElementById('final-score-display'),
            lives: document.getElementById('lives-display'),
            xpBar: document.getElementById('xp-bar-fill')
        };

        this.bindEvents();
        this.loop = this.loop.bind(this);
        requestAnimationFrame(this.loop);
    }

    bindEvents() {
        this.ui.itemStart.addEventListener('click', () => this.startGame());
        this.ui.itemRestart.addEventListener('click', () => this.startGame());
    }

    startGame() {
        this.state = 'PLAYING';
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.xp = 0;
        this.nextLevelXp = 100;
        this.ui.xpBar.style.width = '0%';

        this.entities.player = new Player(this.gfx.width / 2, this.gfx.height / 2);
        this.entities.asteroids = [];
        this.entities.bullets = [];
        this.entities.enemies = [];
        this.entities.shards = [];
        this.entities.powerups = [];
        this.particles.particles = [];

        this.spawnAsteroids(5);

        this.updateUI();
        this.ui.level.innerText = this.level;
        this.showScreen('hud');
    }

    spawnAsteroids(count) {
        for (let i = 0; i < count; i++) {
            let x, y;
            do {
                x = Math.random() * this.gfx.width;
                y = Math.random() * this.gfx.height;
            } while (this.dist(x, y, this.entities.player.x, this.entities.player.y) < 200);

            this.entities.asteroids.push(new Asteroid(x, y, 3, this.level));
        }
    }

    spawnEnemy() {
        const edge = Math.floor(Math.random() * 4);
        let x, y;
        if (edge === 0) { x = Math.random() * this.gfx.width; y = -50; }
        else if (edge === 1) { x = this.gfx.width + 50; y = Math.random() * this.gfx.height; }
        else if (edge === 2) { x = Math.random() * this.gfx.width; y = this.gfx.height + 50; }
        else { x = -50; y = Math.random() * this.gfx.height; }

        this.entities.enemies.push(new Hunter(x, y, this.level));
    }

    dist(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    }

    loop(timestamp) {
        const dt = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        if (this.state === 'PLAYING') {
            this.update(dt);
            this.draw();
        } else {
            // Pause/Menu rendering
        }

        requestAnimationFrame(this.loop);
    }

    update(dt) {
        const { width, height } = this.gfx;

        if (!this.entities.player.dead) {
            this.entities.player.update(dt, this.input, width, height);

            if (this.input.isDown('shoot') && Date.now() / 1000 > this.entities.player.lastShotTime + this.entities.player.fireRate) {
                this.fireBullet();
            }
        }

        this.entities.bullets.forEach(b => b.update(dt, width, height));
        this.entities.bullets = this.entities.bullets.filter(b => !b.dead);

        this.entities.asteroids.forEach(a => a.update(dt, width, height));

        this.entities.enemies.forEach(e => e.update(dt, this.entities.player, width, height));
        this.entities.enemies = this.entities.enemies.filter(e => !e.dead);

        this.entities.shards.forEach(s => s.update(dt, this.entities.player, width, height));
        this.entities.shards = this.entities.shards.filter(s => !s.dead);

        this.entities.powerups.forEach(p => p.update(dt));
        this.entities.powerups = this.entities.powerups.filter(p => !p.dead);

        this.particles.update(dt);

        // Enemy Spawning
        this.enemySpawnTimer += dt;
        if (this.enemySpawnTimer > Math.max(2, 10 - this.level)) {
            this.enemySpawnTimer = 0;
            if (this.entities.enemies.length < 5 + this.level) {
                this.spawnEnemy();
            }
        }

        this.checkCollisions();

        // Level End
        if (this.entities.asteroids.length === 0 && this.entities.enemies.length === 0) {
            this.level++;
            this.spawnAsteroids(5 + this.level);
            this.ui.level.innerText = this.level;
        }
    }

    fireBullet() {
        const p = this.entities.player;
        const speed = 600;
        const type = p.powerup || 'normal';

        const createBullet = (angleOffset = 0) => {
            const bx = p.x + Math.cos(p.rotation) * 20;
            const by = p.y + Math.sin(p.rotation) * 20;
            const a = p.rotation + angleOffset;
            this.entities.bullets.push(new Bullet(bx, by, a, speed, type));
        };

        if (type === 'scatter') {
            createBullet(0);
            createBullet(-0.3);
            createBullet(0.3);
        } else {
            createBullet(0);
        }

        p.lastShotTime = Date.now() / 1000;

        if (p.powerup) {
            p.powerupTime -= 0.2; // Decrement usage? Or just rely on time? 
            // In Entity Player, we don't update powerupTime. Let's rely on time in Player update if needed, but for now simple.
            // Actually, let's just let it run out.
        }
    }

    checkCollisions() {
        // Bullets vs (Asteroids, Enemies)
        for (let b of this.entities.bullets) {
            if (b.dead) continue;

            // Vs Asteroids
            for (let a of this.entities.asteroids) {
                if (a.dead) continue;
                if (this.dist(b.x, b.y, a.x, a.y) < a.radius + b.radius) {
                    if (b.type !== 'railgun') b.dead = true;
                    this.destroyAsteroid(a, b);
                    if (b.dead) break;
                }
            }

            // Vs Enemies
            for (let e of this.entities.enemies) {
                if (e.dead) continue;
                if (this.dist(b.x, b.y, e.x, e.y) < 15 + b.radius) {
                    if (b.type !== 'railgun') b.dead = true;
                    e.life--;
                    if (e.life <= 0) {
                        e.dead = true;
                        this.destroyEnemy(e);
                    } else {
                        // Flash
                        this.particles.emit(e.x, e.y, 5, '#ffffff', 50, 0.2, 1);
                    }
                    if (b.dead) break;
                }
            }
        }

        // Player vs Objects
        if (!this.entities.player.dead) {
            const p = this.entities.player;

            // Powerups
            for (let pup of this.entities.powerups) {
                if (this.dist(p.x, p.y, pup.x, pup.y) < p.radius + 10) {
                    pup.dead = true;
                    p.powerup = pup.type;
                    if (pup.type === 'rapid') p.fireRate = 0.05;
                    else p.fireRate = 0.2;

                    // Reset after 10s
                    setTimeout(() => {
                        if (p.powerup === pup.type) {
                            p.powerup = null;
                            p.fireRate = 0.2;
                        }
                    }, 10000);
                }
            }

            // Shards
            for (let s of this.entities.shards) {
                if (this.dist(p.x, p.y, s.x, s.y) < p.radius + 20) { // Magnet range handled in Shard update, this is pickup
                    s.dead = true;
                    this.gainXp(s.value);
                }
            }

            if (p.invulnerable <= 0) {
                for (let a of this.entities.asteroids) {
                    if (this.dist(p.x, p.y, a.x, a.y) < p.radius + a.radius) {
                        this.playerHit();
                        break;
                    }
                }
                for (let e of this.entities.enemies) {
                    if (this.dist(p.x, p.y, e.x, e.y) < p.radius + 15) {
                        this.playerHit();
                        e.dead = true;
                        break;
                    }
                }
            }
        }
    }

    gainXp(amount) {
        this.xp += amount;
        const pct = Math.min(100, (this.xp / this.nextLevelXp) * 100);
        this.ui.xpBar.style.width = `${pct}%`;

        if (this.xp >= this.nextLevelXp) {
            this.xp = 0;
            this.nextLevelXp *= 1.5;
            this.ui.xpBar.style.width = '0%';
            // Simple Level Up Bonus
            this.lives++;
            this.score += 1000;
            this.updateUI();
            this.particles.emit(this.entities.player.x, this.entities.player.y, 50, '#ffffff', 200);
            // TODO: Show upgrade screen logic
        }
    }

    destroyEnemy(enemy) {
        this.score += 200;
        this.ui.score.innerText = this.score;
        this.particles.emit(enemy.x, enemy.y, 20, '#ff00ff', 150);
        this.entities.shards.push(new Shard(enemy.x, enemy.y, 25));
    }

    destroyAsteroid(asteroid, bullet) {
        asteroid.dead = true;
        this.score += (4 - asteroid.size) * 100;
        this.ui.score.innerText = this.score;

        this.particles.emit(asteroid.x, asteroid.y, 10 + asteroid.size * 5, asteroid.color, 100);

        if (asteroid.hasPowerup) {
            const types = ['scatter', 'railgun', 'rapid'];
            const type = types[Math.floor(Math.random() * types.length)];
            this.entities.powerups.push(new Powerup(asteroid.x, asteroid.y, type));
        }

        this.entities.shards.push(new Shard(asteroid.x, asteroid.y, 10));

        if (asteroid.size > 1) {
            const newSize = asteroid.size - 1;
            this.entities.asteroids.push(new Asteroid(asteroid.x, asteroid.y, newSize, this.level));
            this.entities.asteroids.push(new Asteroid(asteroid.x, asteroid.y, newSize, this.level));
        }

        this.entities.asteroids = this.entities.asteroids.filter(a => !a.dead);
    }

    playerHit() {
        this.lives--;
        this.ui.lives.innerText = "❤️".repeat(this.lives);
        this.particles.emit(this.entities.player.x, this.entities.player.y, 50, '#00f3ff', 200, 2);

        if (this.lives <= 0) {
            this.gameOver();
        } else {
            this.entities.player.x = this.gfx.width / 2;
            this.entities.player.y = this.gfx.height / 2;
            this.entities.player.vx = 0;
            this.entities.player.vy = 0;
            this.entities.player.invulnerable = 3;
            // Clear enemies near spawn
            this.entities.enemies = this.entities.enemies.filter(e => this.dist(e.x, e.y, this.gfx.width / 2, this.gfx.height / 2) > 300);
            this.entities.asteroids = this.entities.asteroids.filter(a => this.dist(a.x, a.y, this.gfx.width / 2, this.gfx.height / 2) > 300);
        }
    }

    gameOver() {
        this.state = 'GAMEOVER';
        this.ui.finalScore.innerText = this.score;
        this.showScreen('game-over');
    }

    draw() {
        this.gfx.clear();

        this.entities.asteroids.forEach(a => a.draw(this.gfx));
        this.entities.enemies.forEach(e => e.draw(this.gfx));
        this.entities.powerups.forEach(p => p.draw(this.gfx));
        this.entities.shards.forEach(s => s.draw(this.gfx));
        this.entities.bullets.forEach(b => b.draw(this.gfx));
        this.particles.draw(this.gfx);

        if (!this.entities.player.dead) {
            this.entities.player.draw(this.gfx);
        }
    }

    showScreen(id) {
        ['main-menu', 'hud', 'upgrade-screen', 'game-over'].forEach(s => {
            const el = document.getElementById(s);
            if (s === id) {
                el.classList.remove('hidden');
                el.classList.add('active');
            } else {
                el.classList.add('hidden');
                el.classList.remove('active');
            }
        });
    }

    updateUI() {
        this.ui.score.innerText = this.score;
        this.ui.level.innerText = this.level;
        this.ui.lives.innerText = "❤️".repeat(Math.max(0, this.lives));
    }
}
