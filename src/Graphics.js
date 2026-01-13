export class Graphics {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }

    clear() {
        this.ctx.fillStyle = '#050510'; // Matches CSS bg
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    // Helper to draw a glowing path using current context state
    drawNeonPath(color, lineWidth = 2, fill = false, glowIntensity = 20) {
        this.ctx.save();
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.shadowBlur = glowIntensity;
        this.ctx.shadowColor = color;

        if (fill) {
            this.ctx.fillStyle = color;
            this.ctx.fill();
        }

        this.ctx.stroke();
        this.ctx.restore();
    }

    drawText(text, x, y, size, color) {
        this.ctx.save();
        this.ctx.font = `${size}px 'Orbitron'`;
        this.ctx.fillStyle = color;
        this.ctx.shadowColor = color;
        this.ctx.shadowBlur = 10;
        this.ctx.fillText(text, x, y);
        this.ctx.restore();
    }
}
