import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const cssContent = readFileSync(resolve(__dirname, 'style.css'), 'utf-8');

describe('Rainbow Glow Animation', () => {
    describe('@keyframes rainbow-glow', () => {
        it('should define the rainbow-glow keyframe animation', () => {
            expect(cssContent).toMatch(/@keyframes\s+rainbow-glow\s*\{/);
        });

        it('should include all rainbow color keyframes (0%, 14%, 28%, 42%, 57%, 71%, 85%, 100%)', () => {
            const keyframePercentages = ['0%', '14%', '28%', '42%', '57%', '71%', '85%', '100%'];
            keyframePercentages.forEach(percentage => {
                expect(cssContent).toContain(percentage);
            });
        });

        it('should include red color at 0% keyframe', () => {
            expect(cssContent).toMatch(/0%\s*\{[^}]*color:\s*#ff0000/);
        });

        it('should include orange color at 14% keyframe', () => {
            expect(cssContent).toMatch(/14%\s*\{[^}]*color:\s*#ff9900/);
        });

        it('should include yellow color at 28% keyframe', () => {
            expect(cssContent).toMatch(/28%\s*\{[^}]*color:\s*#ffff00/);
        });

        it('should include green color at 42% keyframe', () => {
            expect(cssContent).toMatch(/42%\s*\{[^}]*color:\s*#00ff00/);
        });

        it('should include cyan color at 57% keyframe', () => {
            expect(cssContent).toMatch(/57%\s*\{[^}]*color:\s*#00ffff/);
        });

        it('should include blue color at 71% keyframe', () => {
            expect(cssContent).toMatch(/71%\s*\{[^}]*color:\s*#0066ff/);
        });

        it('should include purple/magenta color at 85% keyframe', () => {
            expect(cssContent).toMatch(/85%\s*\{[^}]*color:\s*#ff00ff/);
        });

        it('should loop back to red at 100% keyframe', () => {
            expect(cssContent).toMatch(/100%\s*\{[^}]*color:\s*#ff0000/);
        });

        it('should include text-shadow glow effect in each keyframe', () => {
            // Check that text-shadow is present in the keyframes
            const keyframeSection = cssContent.match(/@keyframes\s+rainbow-glow\s*\{[\s\S]*?\n\}/);
            expect(keyframeSection).toBeTruthy();
            expect(keyframeSection[0]).toMatch(/text-shadow:/);
        });

        it('should have matching glow colors in text-shadow for each keyframe', () => {
            // Verify that the text-shadow uses the same color as the text color
            const colors = ['#ff0000', '#ff9900', '#ffff00', '#00ff00', '#00ffff', '#0066ff', '#ff00ff'];
            colors.forEach(color => {
                // Each color should appear in both color and text-shadow
                const colorRegex = new RegExp(`color:\\s*${color}`);
                const shadowRegex = new RegExp(`text-shadow:[^;]*${color}`);
                expect(cssContent).toMatch(colorRegex);
                expect(cssContent).toMatch(shadowRegex);
            });
        });
    });

    describe('h1.title animation property', () => {
        it('should apply rainbow-glow animation to h1.title', () => {
            expect(cssContent).toMatch(/h1\.title\s*\{[^}]*animation:\s*rainbow-glow/);
        });

        it('should have 5 second animation duration', () => {
            expect(cssContent).toMatch(/h1\.title\s*\{[^}]*animation:\s*rainbow-glow\s+5s/);
        });

        it('should use linear timing function', () => {
            expect(cssContent).toMatch(/h1\.title\s*\{[^}]*animation:\s*rainbow-glow\s+5s\s+linear/);
        });

        it('should have infinite animation iteration', () => {
            expect(cssContent).toMatch(/h1\.title\s*\{[^}]*animation:\s*rainbow-glow\s+5s\s+linear\s+infinite/);
        });

        it('should maintain fallback static color (neon-blue) for browsers without animation support', () => {
            expect(cssContent).toMatch(/h1\.title\s*\{[^}]*color:\s*var\(--neon-blue\)/);
        });

        it('should maintain fallback static text-shadow for browsers without animation support', () => {
            expect(cssContent).toMatch(/h1\.title\s*\{[^}]*text-shadow:[^;]*var\(--neon-blue\)/);
        });
    });

    describe('subtitle styling (should remain unchanged)', () => {
        it('should keep subtitle with static neon-pink color', () => {
            expect(cssContent).toMatch(/\.subtitle\s*\{[^}]*color:\s*var\(--neon-pink\)/);
        });

        it('should not apply rainbow-glow animation to subtitle', () => {
            // The subtitle selector should not contain the rainbow-glow animation
            const subtitleMatch = cssContent.match(/\.subtitle\s*\{[^}]*\}/);
            expect(subtitleMatch).toBeTruthy();
            expect(subtitleMatch[0]).not.toMatch(/animation:\s*rainbow-glow/);
        });
    });
});
