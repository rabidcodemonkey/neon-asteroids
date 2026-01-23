# PLAN.md - Rainbow Glow Animation for NEON ASTEROIDS Title

## Summary

Add an animated rainbow glow effect to the "NEON ASTEROIDS" title text on the landing page. The text will cycle through glowing rainbow colors (red, orange, yellow, green, cyan, blue, purple, pink) with a smooth transition animation. This creates a vibrant, eye-catching effect that enhances the retro arcade aesthetic of the game.

## Affected Files

- `style.css` - Add CSS keyframe animation and apply it to the title

## UI Changes

### Before State
```
+--------------------------------------------------+
|                                                  |
|              NEON ASTEROIDS                      |
|                 OVERDRIVE                        |
|                                                  |
|   [Title is static neon blue with glow effect]  |
|   [OVERDRIVE subtitle is static neon pink]      |
|                                                  |
|            [ INITIALIZE RUN ]                    |
|                                                  |
+--------------------------------------------------+
```

### After State
```
+--------------------------------------------------+
|                                                  |
|              NEON ASTEROIDS                      |
|                 OVERDRIVE                        |
|                                                  |
|   [Title cycles through rainbow colors:]        |
|   RED → ORANGE → YELLOW → GREEN → CYAN →        |
|   BLUE → PURPLE → PINK → RED (loop)             |
|                                                  |
|   [Each color includes matching glow effect]    |
|   [Smooth 6-second transition loop]             |
|   [OVERDRIVE subtitle remains static pink]      |
|                                                  |
|            [ INITIALIZE RUN ]                    |
|                                                  |
+--------------------------------------------------+
```

### Visual Description

1. **Rainbow Color Cycle**: The "NEON ASTEROIDS" text will smoothly transition through the following colors:
   - Red (#ff3333)
   - Orange (#ff9900)
   - Yellow (#ffff00)
   - Green (#00ff66)
   - Cyan (#00f3ff)
   - Blue (#0066ff)
   - Purple (#9900ff)
   - Pink (#ff00ff)

2. **Glow Effect**: Each color state includes a matching multi-layered text-shadow glow (10px, 20px, 40px blur radii) that follows the current color in the animation.

3. **Animation Speed**: The complete rainbow cycle takes 6 seconds, creating a mesmerizing but not distracting effect.

4. **Infinite Loop**: The animation runs continuously on infinite loop.

5. **Subtitle Unchanged**: The "OVERDRIVE" subtitle remains static neon pink to provide visual contrast.

## Implementation Steps

1. **Add rainbow keyframe animation** (`style.css`)
   - Create a `@keyframes rainbow-glow` animation that cycles through rainbow colors
   - Include both `color` and `text-shadow` properties in the keyframes to animate the glow effect

2. **Apply animation to title** (`style.css`)
   - Modify the `h1.title` rule to include the `animation` property
   - Use `animation: rainbow-glow 6s ease-in-out infinite` for smooth looping

## Test Plan

1. **Visual Verification**
   - Open the game in a browser
   - Verify the "NEON ASTEROIDS" title on the main menu cycles through rainbow colors
   - Confirm the glow effect changes color alongside the text
   - Verify the animation loops smoothly without jarring transitions

2. **Cross-browser Testing**
   - Test in Chrome, Firefox, Safari, and Edge
   - Ensure animation works consistently across browsers

3. **Performance Check**
   - Verify no significant performance impact from the CSS animation
   - Ensure the game canvas remains responsive while animation plays

4. **Subtitle Verification**
   - Confirm the "OVERDRIVE" subtitle remains static neon pink
   - Ensure no unintended styling changes to other UI elements

## Risks

1. **Performance Impact**: CSS animations on text with shadows can be GPU-intensive on lower-end devices. Mitigation: Use a reasonable animation duration (6s) to reduce repainting frequency.

2. **Browser Compatibility**: Some older browsers may not support CSS animations. Mitigation: The fallback is the original static blue color, which is still visually acceptable.

3. **Accessibility Concerns**: Rapid color changes could be problematic for users sensitive to flashing content. Mitigation: The 6-second cycle is slow enough to not trigger photosensitive reactions (well under the 3 flashes per second threshold).

4. **Visual Distraction**: An overly fast animation could be distracting. Mitigation: Use a smooth 6-second cycle with ease-in-out timing for a subtle, pleasant effect.
