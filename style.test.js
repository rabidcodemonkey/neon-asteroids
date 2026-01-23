import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { JSDOM } from 'jsdom';

describe('Rainbow Glow Animation', () => {
    let cssContent;
    let dom;
    let document;
    let styleSheet;

    beforeAll(() => {
        cssContent = readFileSync('./style.css', 'utf-8');

        // Create a DOM with our stylesheet
        dom = new JSDOM(`
            <!DOCTYPE html>
            <html>
            <head>
                <style>${cssContent}</style>
            </head>
            <body>
                <h1 class="title">NEON ASTEROIDS</h1>
                <span class="subtitle">OVERDRIVE</span>
            </body>
            </html>
        `);
        document = dom.window.document;
        styleSheet = document.styleSheets[0];
    });

    describe('@keyframes rainbow-glow', () => {
        it('should define rainbow-glow keyframes animation', () => {
            expect(cssContent).toContain('@keyframes rainbow-glow');
        });

        it('should include all 8 rainbow colors in the animation', () => {
            const rainbowColors = [
                '#ff3333',  // red
                '#ff9900',  // orange
                '#ffff00',  // yellow
                '#00ff66',  // green
                '#00f3ff',  // cyan
                '#0066ff',  // blue
                '#9900ff',  // purple
                '#ff00ff'   // pink
            ];

            rainbowColors.forEach(color => {
                expect(cssContent.toLowerCase()).toContain(color.toLowerCase());
            });
        });

        it('should have keyframes at correct percentage intervals', () => {
            expect(cssContent).toContain('0%, 100%');
            expect(cssContent).toContain('12.5%');
            expect(cssContent).toContain('25%');
            expect(cssContent).toContain('37.5%');
            expect(cssContent).toContain('50%');
            expect(cssContent).toContain('62.5%');
            expect(cssContent).toContain('75%');
            expect(cssContent).toContain('87.5%');
        });

        it('should include text-shadow glow effect for each color', () => {
            // Each keyframe should have multi-layered text-shadow (10px, 20px, 40px blur)
            const colorShadowPatterns = [
                /0 0 10px #ff3333.*0 0 20px #ff3333.*0 0 40px #ff3333/i,
                /0 0 10px #ff9900.*0 0 20px #ff9900.*0 0 40px #ff9900/i,
                /0 0 10px #ffff00.*0 0 20px #ffff00.*0 0 40px #ffff00/i,
                /0 0 10px #00ff66.*0 0 20px #00ff66.*0 0 40px #00ff66/i,
                /0 0 10px #00f3ff.*0 0 20px #00f3ff.*0 0 40px #00f3ff/i,
                /0 0 10px #0066ff.*0 0 20px #0066ff.*0 0 40px #0066ff/i,
                /0 0 10px #9900ff.*0 0 20px #9900ff.*0 0 40px #9900ff/i,
                /0 0 10px #ff00ff.*0 0 20px #ff00ff.*0 0 40px #ff00ff/i
            ];

            colorShadowPatterns.forEach(pattern => {
                expect(cssContent).toMatch(pattern);
            });
        });
    });

    describe('h1.title animation', () => {
        it('should apply rainbow-glow animation to h1.title', () => {
            expect(cssContent).toMatch(/h1\.title\s*\{[^}]*animation:\s*rainbow-glow/);
        });

        it('should have 6 second animation duration', () => {
            expect(cssContent).toMatch(/animation:\s*rainbow-glow\s+6s/);
        });

        it('should use ease-in-out timing function', () => {
            expect(cssContent).toMatch(/animation:\s*rainbow-glow\s+6s\s+ease-in-out/);
        });

        it('should loop infinitely', () => {
            expect(cssContent).toMatch(/animation:\s*rainbow-glow\s+6s\s+ease-in-out\s+infinite/);
        });
    });

    describe('.subtitle remains unchanged', () => {
        it('should not apply rainbow-glow animation to subtitle', () => {
            // The subtitle rule should not contain rainbow-glow animation
            const subtitleRule = cssContent.match(/\.subtitle\s*\{[^}]*\}/);
            expect(subtitleRule).not.toBeNull();
            expect(subtitleRule[0]).not.toContain('rainbow-glow');
        });

        it('should keep subtitle color as neon-pink', () => {
            const subtitleRule = cssContent.match(/\.subtitle\s*\{[^}]*\}/);
            expect(subtitleRule).not.toBeNull();
            expect(subtitleRule[0]).toContain('--neon-pink');
        });
    });

    describe('Animation loop continuity', () => {
        it('should have matching start and end states for smooth loop', () => {
            // The 0% and 100% keyframes should be in the same block for continuity
            expect(cssContent).toContain('0%, 100%');
        });
    });
});
