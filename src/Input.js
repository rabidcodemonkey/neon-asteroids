export class Input {
    constructor() {
        this.keys = {
            ArrowUp: false,
            ArrowDown: false,
            ArrowLeft: false,
            ArrowRight: false,
            w: false,
            a: false,
            s: false,
            d: false,
            " ": false, // Space
            Shift: false,
            q: false
        };

        this.keysPressed = {}; // For one-time press detection (like toggle or menu)

        window.addEventListener('keydown', (e) => {
            if (this.keys.hasOwnProperty(e.key) || e.key === "Shift") {
                this.keys[e.key] = true;
            }
            this.keysPressed[e.key] = true;
        });

        window.addEventListener('keyup', (e) => {
            if (this.keys.hasOwnProperty(e.key) || e.key === "Shift") {
                this.keys[e.key] = false;
            }
            this.keysPressed[e.key] = false;
        });
    }

    isDown(key) {
        if (key === 'up') return this.keys.ArrowUp || this.keys.w;
        if (key === 'down') return this.keys.ArrowDown || this.keys.s;
        if (key === 'left') return this.keys.ArrowLeft || this.keys.a;
        if (key === 'right') return this.keys.ArrowRight || this.keys.d;
        if (key === 'shoot') return this.keys[" "];
        if (key === 'dash') return this.keys.Shift;
        if (key === 'shock') return this.keys.q;
        return false;
    }

    // Check if key was Just Pressed this frame (needs manual clearing or careful usage)
    // For now, simple state is enough for movement. 
}
