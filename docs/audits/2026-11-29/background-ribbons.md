# Background ribbons matching the carousel

29 November 2026

Replaced the stretched oval heading accents with broad, tapered SVG ribbons. Their circular geometry and sine-based taper follow Kedhareswer Naidu's original carousel implementation (MIT; retained in `src/vendor/dish-orbit/`). The site's lime color is unchanged; ribbons use opacity 0.24.

The entrance morphs a short arc into the carousel's broad peak and then settles into one of three resting contours over 1450 ms. It no longer rotates or inflates an oval. Native Web Animations interpolate matching SVG path commands; no dependency or continuous animation loop was added. Section entrances remain once-only. Reviews and cards remain static.

The ribbon width is bounded independently of the heading's text width. Its vertical position scales with the SVG geometry and actual heading height, keeping the painted lower edge at the text rather than over the description. The kitchen photo is above the ribbon. Removed duplicate accents from the offer and the heading immediately above the actual carousel.

Plain-text headings now wrap only their text for the existing wipe animation, leaving the decorative SVG outside the text's clipping. This prevents the ribbon from being chopped by the heading's own reveal.

## Compatibility and accessibility

- The [CSS `d` property](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/d) has limited support. A `CSS.supports` guard selects morphing where available; other browsers fade the static final contour.
- SVGs are hidden from accessibility APIs, cannot take focus and do not intercept pointer events.
- Reduced motion cancels effects and restores the final path from its SVG attribute. There is no hidden final state. Keyboard focus still finishes a containing entrance immediately.
- Browser media emulation is unavailable in the current tool. Reduced-motion cancellation is covered by the lifecycle tests and source review; no browser preference-emulation result is claimed.

## Browser verification

- Compared the original ellipse and the actual carousel ribbon before editing, then iterated on size, contour, placement and foreground layering.
- Captured twelve native screenshot/DOM samples while entering the kitchen section. Computed SVG path coordinates changed continuously as opacity rose from 0 to 0.24, then the contour settled. Examples of the first point progressed from `(521.3, 160.8)` through `(809.313, -47.6299)` toward the resting contour. These samples confirm interpolation, not frame-rate or timing performance; early frames also contain keyboard scrolling.
- Checked the homepage at 1280, 640, 390 and 320 px, plus all three program routes, including the mass-gain page at 320 px. No horizontal page overflow in the checked states.
- Verified that descriptions remain on clean background, the kitchen photo stays in front, review cards stay visible without transforms, and plain-text heading containers have no clipping.
- Program totals for twenty days remain 165 000, 222 000 and 232 000 KZT. Browser console checks contained no errors.
- Built four routes, validated links/assets and JavaScript, and passed all seven motion lifecycle tests, including the new unsupported-morph fallback.
- Screenshots and sampled motion frames are saved outside the repository in `research/accent-refinement/`.
