## 2026-12-03 · Jewel themes, frosted controls and gentler sky motion

- Revision `jewel-glass-sky-20261203c`: adds pine green, muted rose and champagne gold alongside default glacier blue. Foliage, sand, veil, ring core, orbital trail and galactic dust share the active palette; tinted highlights replace forced white/blue. Keeps the gold star and cool falling snow independent.
- Unifies menu, control dock and bottom toolbar with translucent gradients, inner rim highlights, static blur/saturation and restrained shadows. Adds theme swatches, responsive layouts, focus/pressed/expanded states, and fallback/reduced-transparency surfaces without another runtime dependency.
- Slows all sky meteor velocity components by 10%, extending lifetime and tail time inversely to retain path and physical tail length. Lowers the world elevation floor by about 1.15 degrees and the screen floor by 2% of viewport height, retaining fixed world coordinates, full-path altitude bounds and foreground depth occlusion. Uses a separate deterministic crown seed so earlier respawns cannot alter the finite crown shower's distribution.
- Replaces the V-sign ring gesture with extended, joined index/middle fingers. Normalized lateral tip and DIP spacing distinguish the poses while allowing different finger lengths. Two-palm zoom, dual-fist exit and gesture isolation remain.
- GitHub references and licenses are recorded in THIRD_PARTY_NOTICES.md; no imported UI framework, asset or runtime package is added.
- Validation passes: 30 module syntax checks, gesture input/controller and music synchronization suites, six responsive UI sizes, and four sky viewports including finite crown visibility, independent cue randomness, unchanged spatial path/tail, fixed world transform and pause/replay. Physical camera recognition and handset performance are not measured.

## 2026-12-03 · Fixed distant meteors restricted to middle/high sky

- Revision `fixed-distant-sky-20261203b`: removes per-frame camera-follow translation. The sky mesh keeps an identity world transform; meteor positions, velocities and widths are scaled together by 64 about a fixed sky anchor, preserving angular streak size/speed with substantially less translation parallax.
- Uses far-background clip depth without expanding the foreground far plane. Camera yaw/pitch continue to reveal the fixed sky naturally, rather than holding meteors at screen coordinates.
- Applies the altitude guard to opening convoy trajectories as well as ordinary sky flights. Both endpoints guarantee the whole straight path remains at least .24 radians above the fixed sky anchor's horizon. Soft fragment visibility limits keep streaks out of the lower viewport without moving their positions.
- Four-viewport browser checks pass: identity world matrix during descent, 64-fold parallax reduction, natural rotation, full-lifetime altitude, actual shader upper/lower pixel coverage, original-rate clock, pause/resume/replay and finite crown shower. Screenshots inspected; physical phones untested.
- Preserves approved main-star/music cues, meteor count, gold/cool mix, opening tail length, mobile particles, spatial galaxy arms and aurora.

## 2026-12-03 · Mobile framing, fine snow, spatial arms and stable sky motion

- Publishes the static directory through the official GitHub Pages artifact workflow. The previous legacy job failed before checkout while pulling its unneeded Jekyll Docker image from GHCR; the static workflow removes that dependency and pins reviewed official action revisions.

- Revision `mobile-space-sky-20261203a`: adds a shared mobile viewport profile, portrait tree dolly blended through the intro, smaller/dimmer tree and veil points, reduced white mixing, and smaller landscape snow caps. Recomputes on rotation; desktop profile remains unchanged.
- Makes the middle nebula arm visibly nonplanar with a shared vertical arc and upward sweep. Keeps 120-degree spacing, equal vertical intervals, smooth middle/tails and central clearance; upper outer arm descends and lower outer arm rises.
- Separates meteor physics from the main star's retimed intro clock; uses raw audio seconds, preserves pause/replay and finite crown cues, and compensates camera translation like a far sky background. Opening tails alone gain 14%.
- Verified four viewports including DPR3 phone portrait/landscape, orientation round-trip, intro/ready continuity, constant meteor speed through retiming, translated-camera projection invariance, and numerical/visual top/side arm layout. No physical phone test.

## 2026-12-03 · Golden opening shower, curved arm bodies and hue-preserving aurora correction (local)

- Updates the user's timing requirement: meteors continue from opening until crown, followed by a finite crown cue, then stop. An opening convoy uses the existing star's entry direction and a distant center on its initial sight line, without changing the approved star/camera/music trajectory. Other slots keep the surrounding sky populated.
- Adds a 42% gold mix (65% in the opening convoy), warm heads, tapered tails and a slightly longer 0.18–0.30-second trail. Keeps brief linear flights, synchronized freeze/replay and manual eight-second rain.
- Curves the full nebula arm height profile through the middle into the tail. Upper body bends down, lower body bends up; a shared gentle lift keeps the middle arm flowing. Preserves 120-degree horizontal spacing, equal vertical separation at each radius, inward tips, central gap and ambient stars.
- Withdraws the overly green local aurora tint. Reuses the existing blue/violet/pink palette along the affected lower curtain, with smooth transitions and luminance normalization to match the other curtains. Retains the masked low-chroma correction; upper and unmasked regions remain unchanged.
- Revision: `pink-aurora-shower-20261202g`. External browser/numeric checks cover convoy direction, gold mix, intro lifetime, quiet intervals, replay/freeze, four viewport sizes, curved middle/tails and all prior arm spacing invariants. Diagnostic top/side and aurora comparison screenshots generated; no physical phone validation.

## 2026-12-03 · Straight shooting stars with finite intro/crown cues (local)

- Adapts Magic UI Meteors' linear travel and fading head/tail pattern to the existing world-space instanced mesh. Replaces angular paths with origin + velocity * time and camera-facing width. Reduces the strip from 32 subdivisions to one; retains existing instance budgets and sky/horizon constraints.
- Flights last 0.75–1.30 seconds with 0.10–0.19-second tails. No automatic continuous respawn: one finite cue accompanies the opening aurora, another accompanies the crown burst. Manual rain still runs for its requested duration. Meteor time follows the synchronized reference clock and resets on replay.
- Unified entry/29-module revision `straight-meteors-20261203d`. Browser checks cover opening/crown presence and subsequent quiet intervals, straight projected paths, distant placement, lifetime altitude, four-azimuth/three-pitch coverage and first-round fireworks at four viewport sizes. Physical phones remain untested.

## 2026-12-03 · Full-sky meteor height coverage (local)

- Replaces the narrow 0.40–0.56 elevation band with low/middle/high bands spanning 0.40–1.24 radians, weighted 50/30/20. Each band independently distributes longitudes with golden-angle slots around the full sky.
- Keeps the same instance budgets, short tails, coherent direction, lifetime altitude limits, opening music cues and crown fireworks. Entry and all 29 module revisions: `wide-sky-20261203c`.
- Extended browser projection checks cover four azimuths and three pitches on desktop and simulated mobile, with at least two lifetime paths visible in each view. Existing four-viewport crown/altitude checks also pass; no runtime errors. Physical phones are untested.

## 2026-12-03 · Coherent sky flow and visible first-round crown fireworks (local)

- Replaces descending great-circle flights with same-direction high-altitude sweeps. Spawn elevations account for full lifetime; every flight ends above 0.35 radians, with a separate 0.30–0.35 horizon fade. Keeps short tails, distant world placement and density budgets.
- Places the first three synchronized crown fireworks at fixed viewport anchors using the current crown-frame camera. Frustum clearance limits expansion scale for portrait and landscape; positions remain fixed in world space after launch. Later automatic/manual fireworks retain random world distribution.
- Moves crown dispatch after camera update, preserving the original crown timestamp and music cue. Unified entry/import-map revision: `sky-flow-crown-20261203b`.
- `../winter-concepts/verify-sky-crown.mjs` passes at 1440×900, 390×844, 320×640 and 844×390: fixed projected centers, all live sampled first-round sparks in view through 5.8 seconds, later independent bursts, same-direction sky paths and minimum full-lifetime altitude. Browser errors: none. Physical-device validation is not claimed.

## 2026-12-02 · Victory ring, evenly spaced arms and longer sky meteors (local)

- Replaces thumb-up ring selection with index/middle V-sign without thumb-position thresholds. V-sign no longer launches fireworks; right swipe and button retain that action. Two-open-palm zoom, steering, fist exit and input isolation remain.
- Uses a common arm heading plus exact 120-degree offsets, a common inner horizontal radius and equally spaced vertical levels at every sampled radius. Tip tangents still point inward and ambient stars remain.
- After visual feedback, shortens sky tails from 1.1–1.9 to 0.45–0.8 seconds while retaining full 3.6–5.4 second flights. Head and tail share one great-circle sampler instead of separate longitude/latitude advances. Lowers spawn elevations to the visible sky above the mountains. Increases ambient slots to 60/38 and event slots to 144/88 for desktop/mobile; keeps one instanced sky mesh.
- Entry/import-map revision: `balanced-sky-victory-20261202b`. Music timing and removal of audio-driven visual motion remain.
- Verified synthetic gestures and controller lifecycle, exact arm heading/height intervals across radii, inward tangents, central gap and ambient stars. Captured top/side orthographic views with test-only colored centerlines and desktop/390px sky previews using `../winter-concepts/verify-balanced-sky.mjs`. Native music playback, pause/resume/replay, full intro cues and four shapes also pass. No physical camera/phone validation is claimed.

## 2026-12-02 · Complete pending gesture, sky meteor and nebula requests (local preview)

- Final cache revision: `gestures-sky-arms-20261202b` for all 29 local modules and entry. Gesture input/controller checks, inward arm/gap/ambient-star invariants, desktop/portrait sky geometry and shape transitions, original music cue regression, and cache-enabled actual-MP3 pause/resume screenshot checks pass. No real camera or physical phone validation is claimed. The latest screenshots and reports are in `../winter-concepts/`.

- Replaces obsolete two-fist zoom with latched two-open-palm zoom and centroid yaw/pitch steering. Stable double fists exit, freeze the current view and require fist release before shape actions resume. Other poses, photos, swipes and hand loss cannot trigger shape/effect actions during zoom; reacquisition rebases the movement anchors. A raised thumb replaces the awkward three-finger ring pose. Existing gesture-mode auto-spin suppression remains.
- Replaces near-tree falling meteor rain with `sky-meteors.js`: fixed world-space streaks at radius103, continuous thin fading tails, one instanced draw and ambient/dense desktop/mobile budgets. The rain button/swipe now intensifies the distant sky. Removes the old near-tree spawner and ground impacts; the opening lead star is unchanged.
- Refines shared nebula arm headings, tip elevations and inner gaps, opening the upper-arm spacing and relocating the lower arm. Smooth taper, a narrower particulate core and diffuse outer sampling improve boundaries without solid morph ribbons. Preserves ambient stars and bidirectional shape transitions. Parameters live in `GESTURE_CONTROL`, `SKY_METEORS`, `NEBULA_STYLE`.
- GitHub research rechecked MediaPipe and Three.js repository popularity, licenses and official handedness/landmark documentation. Uses existing dependencies; new state/trajectory/distribution logic is original. See `THIRD_PARTY_NOTICES.md`. Changes remain local and unpublished.

## 2026-12-02 · Local preview: remove music reactivity at user request

- Versions the entry and all 28 local modules together in the import map (`no-audio-visual-20261202`), so a fresh page URL cannot silently reuse old unversioned scene/shader modules. Cache in the user's existing tab remains a suspected cause, not a directly confirmed diagnosis. A cache-enabled Edge regression uses the real MP3 and both playback controls: fixed-scene screenshots before/after pause/resume show no visual response (mobile pixels match; desktop permits sparse one-level GPU rounding), no spectrum reads, unit tree scale and normal music rate. Phone coverage is viewport/DPR emulation.

- Removes audio-driven tree/ornament/spiral scaling, star pulsing and tree shader gain. Removes music-driven displacement, size and whitening from the ground galaxy; its authored time-based ripple and rotation remain.
- Removes the fixed-song envelope, generator and per-frame spectrum work. The earlier removal of the playback graph and external audio buttons exceeded the user's requested scope and has been reverted: existing AudioContext output/unlock and audio controls remain, with no music signal driving the visual shaders. The approved intro clock, pause, replay and autoplay-block handling remain.
- Fixes indefinite disabled loading when the native play promise or buffering never completes. After 8 seconds, playback pauses into a retryable `stalled` state; retry reloads the source while preserving the captured playhead. Separates scene preparation from music loading in the UI and offers reload on scene initialization failure. Regression checks cover actual MP3 playback, pause/resume/replay, blocked autoplay, deterministic intro cues, unit tree scale during playback, and an injected never-resolving first play followed by successful user retry. The specific cause inside the user's existing Edge tab was not directly inspected.
- The reactivity sections below describe superseded experiments. This preview remains local and unpublished.

## 2026-12-02 · Superseded experiment: varying music pulse and coherent tree motion

- Fixes the remaining desktop symptom: the previous raw loudness sum frequently saturated at beat=1.1, producing sustained gain rather than musical variation. Nonzero analyser output alone was an insufficient acceptance check.
- Adds a compact 20Hz bass/mid/treble/attack envelope derived from the existing analysis of the supplied recording. `js/music-envelope.js` samples actual HTMLAudioElement.currentTime, so the fixed song responds on its first playback even while WebAudio activation is deferred. Pause, buffering and seeking decay toward rest; looping uses the media's wrapped playhead. This detects energy attacks, not semantic musical beats or choruses. `tools/build-music-envelope.mjs` regenerates the module from the existing external analysis JSON; replacing the song requires replacing this data too. Runtime sampling allocates no per-frame arrays and adds no library or audio decoding workload.
- Keeps tree brightness gain at 0.2 and adds coherent, base-anchored breathing to the tree, ornaments, spiral and main star: up to 3.5% radial / 1.2% vertical motion. It fades in over 0.8 seconds after the intro and fades out with tree-to-other-shape blends. Intro trajectories retain unit scale. Settings: `MUSIC_VISUAL.treeBeatGain`, `treePulseRadius`, `treePulseHeight` in `js/config.js`.
- Native Edge automatic playback checks now sample changing rhythm and actual tree scale over several seconds after the opening, plus pause/rest/resume and deferred WebAudio activation. Desktop and 390px/DPR3 simulated portrait show beat ranges of approximately 0.95 and radial variation of approximately 3.3%; paused scale returns to 1. Timeline, blocked playback and shape regressions pass. No physical-phone validation is claimed. These edits remain local and unpublished.

## 2026-12-02 · Local preview: first-play music response and quieter snowfall

- Initializes the audio context on the initial soundtrack attempt and attaches its analyser whenever the context is running. If context activation is deferred, native playback continues and the next pointer/key activation connects analysis without restarting the song or intro. Only a suspended context that already carries the media source pauses playback. The media element keeps a single source and analyser through pause, replay and subsequent activation.
- Adds `MUSIC_VISUAL.treeBeatGain = 0.2`, applied to tree sand, foliage and the star's existing beat response. Baseline exposure, bloom and intro cues remain unchanged. Other audio bands retain their original range for the surrounding galaxy sea.
- Reduces middle-distance flake size by 25% and near size by 35%; opacity becomes 0.51 / 0.75 / 0.40 for far / middle / near layers. Snow size limits are 14 / 20 CSS pixels on desktop and 10 / 14 below 768px, scaled once by pixel ratio. World fall speed, spatial distribution and impact snow remain unchanged.
- Validation: numerical timeline checks and desktop/portrait browser playback, blocked-autoplay, pause, replay and full-animation checks. Additional real-media tests verify analyser connection and nonzero beat on the first automatic playback and after the complete opening. References remain the native audio/Howler unlock concepts already listed in THIRD_PARTY_NOTICES.md (MIT); no dependency is added. These changes remain a local preview.

## 2026-12-02 · Local preview: shorter sky opening and distinct ground-vortex cues

- Updates `INTRO_MUSIC` to entry 1.800 s, contact 7.727 s, ground-vortex start 8.189 s, ground-vortex build 8.810 s, ascent 9.121 s, crown 17.620 s and ready 19.420 s. These replace the music timings in the earlier section below. The recording remains at normal speed and every authored animation phase remains present.
- Adds `vortexStart` and `vortexBuild` to the shared intro boundaries. Music cues map to the existing contact-relative vortex motion, preserving the continuous splash-to-spiral transition. The build marker advances 64% from vortex start toward ascent; it does not claim the vortex has finished at that moment. Ascent, camera, particles and crown effects retain their shared clock. This revision is a local preview pending user review.

## 2026-12-02 · Music-driven intro with variable animation speed

- Adds the user-provided 松下優也 / Yuya Matsushita recording of Mr. “Broken Heart” as a 192 kbps MP3 playback copy (218.383673 seconds, approximately 5.24 MB). The song starts at zero and stays at playbackRate=1. The complete authored animation is preserved from time zero, including the aurora/snow opening and the offscreen meteor entry.
- Adds `js/music-sync.js`: monotonic cubic Hermite mapping from musical cues to existing intro boundaries. The user requested a tighter opening with ascent beginning around song second 9 and approved the 16.698-second crown candidate. Current `INTRO_MUSIC`: entry 2.776 s, contact 6.795 s, rise 9.121 s, ascent progress 0.25 / 0.41 / 0.74 at 11.747 / 12.679 / 15.154 s, crown 16.698 s and ready 18.498 s. Every authored phase remains present; ascent progresses through intermediate attacks and accelerates into the crown. Animation speed varies smoothly, approximately 0.351–2.345 times authored time including the post-intro handoff; the song is never stretched.
- `scene.js` accepts an optional intro clock and exposes shader warmup readiness. The star, camera follow, snow impact, rise embers, crown ring/fireworks and title share mapped time. Crown effects freeze with a paused opening; ambient snowfall retains its world-space speed. After the opening, the scene resumes independent interactive time.
- Attempts playback after GPU warmup. Rejected autoplay, pause, buffering, playback failure and suspended audio output keep the intro fixed. A compact start/resume button handles user activation. Replaying resets both clocks, and hiding the page pauses an active opening. Adds a bottom playback control; removes music-box synthesis and local audio import while retaining microphone and tab capture.
- Reference research: Anime.js (75,317 stars / 790 watchers, MIT), Howler.js (25,476 / 351, MIT), wavesurfer.js (10,488 / 164, BSD-3-Clause), checked on 2026-12-02. These informed the approach; no runtime dependency or external source was copied. Audio is a separate copyrighted recording and is not covered by the code license.
- Verification: external numerical checks cover exact cue matches, monotonic speed and continuous cue velocities; fake-media tests cover blocked start, pause, buffering, recovery, rewind and errors. Headless Edge verifies native MP3 playback/unlock, unchanged playback rate, pause/resume/replay, and the complete sampled opening with a synchronized crown ring, fireworks and title. Actual speaker/headphone latency and perceptual musical emphasis still need listening on the target device.

## 2026-12-01 · Full-direction gestures, two-hand zoom and clearer nebula arms

- Adds a pure gesture input module with elapsed-time pose confirmation, one-shot held actions, relative palm movement in yaw and pitch, deadzones, exponential smoothing, velocity limits and hand-reacquisition protection. Fist gathers the tree, three extended fingers (index/middle/ring) select rings, open palm selects nebula. Pinch photos, victory fireworks and index swipes remain separate.
- Two fists held for 220 ms zoom by relative palm separation. Two visible hands suppress single-hand actions; returning to one hand has a 450 ms grace period. Photo viewing blocks steering, zoom and shape actions except closing the photo. Intro and text entry pause gesture processing.
- Enables two-hand MediaPipe detection with a 24 Hz cap and no repeated inference on the same video frame. Guards concurrent starts, stops camera tracks and animation callbacks on exit/error, and restores previous automatic-spin preference.
- Gesture mode disables mouse orbit/zoom, scene spin and shader orbital rotation. A shared paused orbital clock keeps particles, ornaments and orbit trails aligned without a jump when manual mode ends; shimmer, snowfall and shape transitions continue.
- Nebula arm fraction rises from 72% to 76%, leaving 24% ambient particles. Point scale 1.28 to 1.38, arm dust gain 1.16 to 1.42, dust size 1.12 and width 1.18. Blue-violet dust tint adds contrast while preserving the three elevated inward tips and central gap. Solid morph ribbons remain disabled.
- Parameters: js/config.js GESTURE_CONTROL, ORBIT_CAMERA and NEBULA_STYLE. Input logic: js/gesture-input.js; camera lifecycle: js/gestures.js; scene wiring: js/interact.js. Sources and licenses: THIRD_PARTY_NOTICES.md. No new runtime dependency.
- Verification: external synthetic-landmark checks cover all six action poses, held-action deduplication, both camera axes, stationary hand, reacquisition, two-way zoom, single/two-hand arbitration, photo gating, pinch rearming and both swipes. Mocked controller checks cover numHands=2, concurrent starts, inference throttling, same-frame suppression, pause and resource cleanup on failures. Headless Edge passes 24 directed transitions, 36 exposure checks and 12 interrupted reversals without runtime/HTTP errors; the shared orbit clock stays exactly frozen in gesture mode and advances by one frame on release. Camera recognition accuracy and real-device FPS require physical-device testing.

## 2026-12-01 · Reduce frame work and soften nebula arm ends

- Moves 14,400 world-space snowflakes to a static position/speed buffer and vertex-shader motion. Four accumulated scalar motion terms preserve the old per-frame fall, wind and sinusoidal sway integration; world bounds, wrapping, layer speeds, density and top feathering remain in place. The snow no longer loops over every flake or uploads positions each frame.
- Removes the stationary tree's redundant 108,000-coordinate interpolation and position upload. Shape targets already morph in the vertex shaders. Replay still restores and uploads the base buffer explicitly. The cached intro boundaries are reused by the frame sampler and camera substeps; the DOM phase marker changes only at phase boundaries.
- Skips orbital calculations for shapes whose blend is zero and hides the reference fireworks geometry when no burst is alive. Compiles materials and performs one hidden render into the composer's render target before starting the intro clock, moving first-use program/buffer setup into initial loading. The hidden render restores all prior visibility flags and does not advance the animation timeline.
- Nebula arms now widen sooner near their inner ends and fade gradually into the central gap instead of becoming long, needle-like tips. The high/middle/low paths and inward directions remain shared by dust and particles. Controls: js/config.js NEBULA_STYLE.armTipLength and armTipFade; geometry/shader helpers: js/shape-motion.js nebulaArmWidth / nebulaTipFade, consumed by foliage.js, veil.js, shaders.js and shape-ribbon.js.
- Reduces only the rising meteor's optical layers over a smooth 0.65-second transition: core 94%, glow 76%, halo 60%, flare 80%, tail 86%. Incoming flight, trajectory, crown burst, fireworks synchronization and settled central star are preserved. Controls: js/config.js FALLING_STAR.riseLight; application: js/falling-star.js.
- Controlled headless Edge checks at 960x540: steady scene bufferSubData traffic falls from 604,800 bytes/frame to zero in the sampled tree/ring/nebula phases; transient intro particles still upload when active. Tree main-thread frame-work p95 falls from about 1.3 ms to 0.4 ms in this run. These synthetic CPU measurements exclude full GPU/display timing and do not establish actual device FPS.
- Regression checks: original versus new snow integration agrees within 7.4e-12 in a double-precision motion check over 1,800 mixed 30/60 Hz steps and 53 wraps. Distribution remains uniform after 122 simulated seconds; sampled fall-speed error stays below 0.000011. Desktop/portrait checks pass 24 directed shape transitions, 36 exposure checks, synchronized crown fireworks, natural terrain, replay and all four title layouts; no runtime/HTTP errors. Previously verified shared rise alignment and 12 interrupted reversals also pass.
- Files: js/scene.js, js/veil.js, js/intro.js, js/intro-camera.js, js/reference-effects.js, js/shape-motion.js, js/config.js, js/falling-star.js, js/foliage.js, js/shaders.js, js/shape-ribbon.js, MODIFICATIONS.md and THIRD_PARTY_NOTICES.md. GitHub references remain the official Three.js sources and the previously documented galaxy shader; no library added.

## 2026-12-01 · Shared rising-star path, spatial nebula tips and gold title

- Fixes the rising star diverging from its white spiral: starPositionAt, sampleIntro, the tube and falling embers now sample one analytic path in js/spiral-path.js. The star keeps its original opening, acceleration, crown position and timing. Three.js Curve supplies arc-length mapping for the tube while its reveal attributes retain the same growth parameter as the star. Shape handoffs retain the existing dissolve behavior.
- Nebula arm tips now occupy high, low and middle elevations, with radial inner tangents aimed at the central star. Their planar inner radius remains 3.2 and all three keep a clear gap. Particles and galactic dust continue to share nebulaArmPoint. Adjust NEBULA_STYLE.armTipElevations in js/config.js (radians, ordered by arm); armHeight controls the outer vertical waves.
- Title ink is champagne gold (#d9b86e), with gold reflections (#edcf8d / #f2d79c), including the sheen highlight. Font, top placement and crown-synchronized focus animation are retained. Color controls: style.css .christmas-title and .title-word.
- Shared rise controls: js/config.js TREE_STYLE.turns / spiralRadius and INTRO_CONFIG.spiralOpen; path implementation: js/spiral-path.js. The previous independent ribbon base-lift/inset/variation settings no longer define the main spiral.
- Verified 1,001 rise samples with zero star/curve or tail/curve error; rendered tube center error below 0.000003 world units and ember birth-position error below 0.000016. Three distinct tip heights and inward tangent alignment pass. All 12 interrupted shape reversals retain the 36 ornaments and avoid a solid morph band. Headless Edge title checks pass crown synchronization, replay, late readiness and desktop bounds; inspected rise, nebula and gold-title screenshots. These checks do not establish real-phone performance.
- Reference: official Three.js Curve implementation (MIT), analytic sampling and arc-length mapping concepts; no new dependency or copied source.

## 2026-12-01 · Crown-synchronized cinematic title

- Replaces the left-to-right canvas wipe with live Tangerine HTML words. At the crown boundary, both words appear as faint pearl ink, then focus and settle with 90 ms stagger. A subtle champagne reflection crosses the glyphs at 1.45–2.1 seconds. Top-centre placement is retained with mobile menu clearance.
- References: Anime.js, Motion, Codrops ScrollBlurTypography (MIT), concepts only. No animation library added. The previous supplied canvas title algorithm is removed; the supplied Tangerine font is retained under SIL OFL 1.1.
- Motion parameters: js/greeting-title.js TITLE_STYLE (duration, wordStagger, ghostDuration, focusDuration, initialOpacity, initialScale, initialBlur, initialLift, sheenStart, sheenDuration). Ink/reflection colors and heading size/position: style.css .christmas-title/.top-header.
- Checked integrated first visibility at crown time 22.5 seconds, nine appearance stages, late-font handling, replay clearing, font load and bounds/menu clearance at 1600x900, 390x844, 320x640 and 844x390. No runtime exceptions in headless Edge; these checks do not establish real-phone performance.

## 2026-12-01 · Fix greeting reveal and refine ink color

- Removed the reduced-motion shortcut that displayed the complete title in a single frame; the user explicitly requested the writing animation. Writing now lasts 3.2 seconds and always starts from zero even when the font loads late. Replay resets both the reveal start and its drawing buffers.
- Changed ink to pearl white (#e2e5e9), reduced the cool glow, and softened the moving glint. Top placement stays unchanged. Parameters remain in js/greeting-title.js TITLE_STYLE.
- Checked progressive reveal with reduced motion enabled, late font readiness, integrated replay, title bounds and menu clearance in desktop, portrait, small portrait and landscape layouts.

## 2026-12-01 · Supplied Tangerine title and handwriting animation

- Supersedes the Cormorant heading below. Extracts the original embedded Tangerine font from the supplied christmas-tree.html and copies renderLine/Overlay.draw, including the soft left-to-right reveal and ink-following glint.
- Keeps the heading at the top centre, as requested; does not copy the reference's bottom position or second line. Existing scene clock drives writing and replay; reveal starts 1.532 seconds after crowning and takes 2.268 seconds, matching reference-relative timing.
- Adjust text/color/glow/delay/duration in js/greeting-title.js TITLE_STYLE. Adjust top position and desktop/mobile sizing in style.css .top-header. Font and SIL OFL 1.1 license: assets/fonts/Tangerine.ttf and Tangerine-OFL.txt. The supplied custom animation code's license remains unidentified (see THIRD_PARTY_NOTICES.md).
- Checked font loading, progressive ink coverage, reset, bounds and menu separation at 1600x900, 390x844, 320x640, 844x390 in headless Edge; no runtime exceptions. Visually reviewed desktop/mobile renders. No real-phone performance claim.

- Replaced the curved SVG heading with a semantic HTML h1 and local Cormorant Garamond regular/italic fonts (SIL OFL 1.1).
- Smaller champagne italic Merry accompanies an ivory Christmas; large title glow is removed. Existing intro visibility phases are preserved with a 1.8-second fade and a six-pixel rise. Reduced-motion preference disables title motion.
- Title controls in style.css: --heading-ivory, --heading-champagne, --heading-size, .title-merry, .title-christmas, and mobile/landscape media queries. Font preloads are in index.html. Removed obsolete SVG-gradient theme hook from js/scene.js.
- Checked local font loading, title bounds and menu separation at 1600x900, 390x844, 320x640 and 844x390 in headless Edge; no runtime exceptions. These checks do not establish real-phone performance.

## 2026-12-01 · 星云中心留白

三条星云旋臂不再贴到中心主星：内端半径由 0.65 调整为 3.2，尖端仍保持近乎完全向心，主星周围形成清晰留白圈；远端继续恢复银河的高度起伏和宽度。星尘、轻纱与散星层保持不变。

关键参数：`NEBULA_STYLE.armInnerRadius=3.2`、`armTaperRadius=11`。改动集中在 `js/config.js` 与 `js/shape-motion.js`；验证脚本同步检查尖端距离 3.0–3.5、向心夹角、散星比例和中途反向。

## 2026-12-01 · 星云三臂向心、银河加宽与散星放大

星云三条旋臂现在使用同一套 `nebulaArmPoint`/`nebulaArmTaper`：内端半径收至 `0.65`、高度和横向扰动同步收窄，三个尖端都朝 `NEBULA_STYLE.centerY` 的中心主星；远端才恢复 5.6 的高度起伏。旋臂比例调整为 72%，臂外仍保留 28% 环境散星。

银河臂宽由 `armSpread/armThickness` 控制，星云中的树身碎钻、枝叶点和轻纱粒子按 `pointScale=1.28` 放大，普通环境粒子也保留，不会只剩三条亮带。相关改动在 `js/shape-motion.js`、`js/shape-ribbon.js`、`js/config.js`、`js/shaders.js`、`js/foliage.js`、`js/veil.js`。

验证：`node verify-rise-trail.mjs` 与 `node verify-dust-handoff.mjs` 均通过；后者额外检查三个尖端的向心夹角、环境散星比例、半径/高度范围、12 组中途反向和彩球保留。

## 2026-12-01 · 星云爆散、中心球体层次与星环流动光点

本轮按已确认的 Three.js 粒子形态参考思路继续在现有 ShaderMaterial/BufferGeometry 上实现，没有新增依赖。星云半径由 21.2 扩展到 30，旋臂高度由 2.2 提升到 5.6，并将旋臂比例调整为 70%；其余 30% 保留为近、中、远层的环境散星，底部用柔性 floorY=-3.8 约束，不裁成平面。36 颗彩色玻璃球与中心主星继续保留。

树切到星云时使用共享 uNebulaRelease：首 0.15 秒先释放，随后快速爆散，最后减速落入星云目标；同一套树/环/星云/银河目标仍由 shapeWeights 计算，中途反向时保留当前权重，返回不会跳位。爆散只作用于粒子位置，不添加实体白带；树形 TubeGeometry 仍只在原树坐标显示。

星环的中心粒子球与环带分别计算亮度：中心增加冰蓝边缘、朝向光和细微表面纹理，环带加入低对比度的局部流动簇与稀疏 glint，避免全局曝光抬高后过曝。RING_STYLE.tilt 改为 0.12 以减少正面横向压扁；环间空隙、36 颗挂饰和中心金色主星保持。

改动文件：`js/config.js`、`js/shape-motion.js`、`js/shape-ribbon.js`、`js/scene.js`、`js/shaders.js`、`js/foliage.js`、`js/veil.js`、`js/tree-ornaments.js`。关键参数集中在 `NEBULA_STYLE.radius/armFraction/armHeight/floorY`、`SHAPE_TRANSITION.nebulaReleasePower/nebulaBurstDistance`、`RING_STYLE.coreLightGain/coreRimGain/clusterContrast/clusterSpeed`。

验证：`node verify-rise-trail.mjs` 通过（桌面/竖屏、24 组形态切换、曝光检查）；`node verify-dust-handoff.mjs` 通过（12 组中途反向、实体细线仅树形、36 彩球、星云分布、爆散关键帧）。截图输出在 `C:/Users/zjc/Desktop/GestureChristmasTree/winter-concepts/nebula-burst-3.png`、`nebula-burst-13.png`、`nebula-burst-32.png`、`dust-handoff-ring.png`、`dust-handoff-nebula.png`。

## 2026-12-01 · 双向星尘接力、取消白带与银河结构加强

本节替代下节“星环轨道弧”和 SHAPE_RIBBON.ringOpacity 的做法。实体 TubeGeometry 仅在树形原位显示，完全取消实体线向星环/银河/星云的几何变形；离开树形的早段按路径分段拆散，由同一批带四形态目标的星尘接续，返回时先收拢光点，再在原位恢复树形细线。星环与转场中段没有连续实体白带，避免管线被拉伸或交叉成宽面。

星尘在星环目标处分布到内外环带的实际宽度，不再挤在两条轨道中心线上；保留层间空隙，短暂变形时增加独立横向散落，避免堆成窄白带。粒子亮度和闪烁独立调节，密集针叶保持低亮，侧视及转场中段的叠亮控制保留。星云的旋臂聚集比例从58%提高到82%，减小臂的高度厚度，保留背景游离星点；镜头仍在星云内部，主星居中，36颗彩球保留。

本轮修改 js/config.js、js/shape-ribbon.js、js/shape-motion.js、js/shaders.js、js/scene.js，更新本文件和 THIRD_PARTY_NOTICES.md；没有新增运行文件或依赖。开场下落、落地点、相机、雪地、极光、手势、照片与许愿代码未作本轮修改。

参数集中在 js/config.js：SHAPE_RIBBON.dissolveStart/dissolveEnd/dissolveScatter 控制双向细线与星尘交接；scatterRange 控制变形散落范围；dustOpacity/ringDustGain/glintGain/glintFraction 控制光点亮度；pointSize/maxPixels 限制粒子尺寸。RING_STYLE.particleLightGain=1.18、sandOpacity=0.65、pointOpacity=0.58 控制星环主体粒子。NEBULA_STYLE.armFraction=0.82、winding=0.19、armSpread=0.22、armThickness=1.15、armHeight=2.2 控制银河旋臂比例、卷曲、宽度和高度；SHAPE_RIBBON.winding 与其同步为0.19。

继续借鉴此前检索确认的 threejs-galaxy-shader 与 Three.js 官方自定义属性粒子示例的组织思路（MIT），没有复制新的外部源码或加入库。独立实现细线分段拆散、四目标星尘和双向接力。

验证：node verify-rise-trail.mjs 通过，覆盖桌面/竖屏共24组形态切换与36组亮部检查；node verify-dust-handoff.mjs 通过，另外覆盖12组中途反向、实体线仅在树形显示/不参与变形、返回细线恢复、36颗彩球保持与银河旋臂分布。无脚本、着色器或资源错误。已检查星环、返树中间帧和银河星尘截图；窗口模拟不是实体手机性能测试。未提交或推送GitHub。

## 2026-11-30 · 四形态光丝衔接与星环亮度平衡

新增 js/shape-ribbon.js，保留树形实体细光丝，底端渐细并沿原路径生长；星环时成为两段轨道弧，银河与星云时连续转成三臂星尘。js/shape-motion.js 统一 tree/ring/nebula/galaxy 四权重、目标分布和转场弧线，支持四种形态之间的12种有向切换。js/scene.js、js/shaders.js、js/foliage.js、js/veil.js 和 js/tree-ornaments.js 接入共享权重，保留原有粒子、中央金星与36颗彩球。

星环过曝修正仅作用于星环及其变形过程：提前压低密集针叶，限制碎钻像素尺寸，按侧视压缩程度减弱叠加，并降低转场聚集时的亮度。收到“太淡”反馈后，适度恢复独立光点、轻纱与轨道弧，保留环间空隙与侧视防叠亮。光丝按截面中心计算差速轨道，再叠加细小截面偏移，避免轨道角速度差把同一截面撕成宽白带。没有调整全局曝光或环境亮度。星云近镜头彩球按中心距离柔化，避免穿过镜头时覆盖整屏，仍使用同一批36颗实例。

调参位置：js/config.js 的 RING_STYLE 中 pointOpacity=0.52、sandOpacity=0.55、needleOpacity=0.06 分别控制光点、细粒和针叶；particleGain=0.95、edgeGain=0.36、transitionGain=0.68 控制基础亮度、侧视与转场中段；innerBrightness=0.74 保留内外环差异；pointScale=0.9、glintGain=0.7 控制尺寸和闪烁。中央金星由 starCoreGain/starFlareGain/starGlowGain 控制。SHAPE_RIBBON.ringOpacity=0.85 控制轨道弧，dustOpacity 控制星尘。SHAPE_TRANSITION 控制2.4秒变形时长和错峰。GALAXY_STYLE、NEBULA_STYLE 控制旋臂、范围和空间厚度；NEBULA_STYLE.ornamentNearFade 控制彩球近镜头过渡。

概念参考：https://github.com/AmitDigga/threejs-galaxy-shader（MIT），借鉴其几何/着色器分工及旋臂随机分布思路；Three.js官方自定义属性粒子示例（MIT）。本轮实现为项目代码，没有复制候选仓库源码，没有新运行依赖。现有用户HTML来源与许可未明的说明保持有效。当前为本地修改，未提交或推送。

浏览器回归通过：桌面1600×880与竖屏390×844共24组形态切换；3种视角、6个转场时点、2种窗口尺寸共36组亮部检查；开场、登顶烟花同步、重播、36颗彩球和粒子数量保留均通过。脚本、着色器和资源无错误。另通过星云近镜头彩球截图检查。此验证不代表真实移动设备60fps测试。

# 当前版本：枝叶圣诞树、右上角流星入场、彗星式主星（2026-11-29，Claude 接手）

本节取代下方所有关于“螺旋线树身”“右侧边缘入场”“针芒主星”的说明。分支 `claude/meteor-and-fir-tree`，已本地提交，未推送。

## 改了什么

- **树身**：不再由几条螺旋线和圆锥面白点构成。新增分层下垂的枝条骨架，22 万根细针叶线段 + 4.6 万针尖微粒 + 内部薄雾构成有体积的冷杉；原 36000 颗碎钻改为落在枝梢的霜晶（亮度压低），只保留 4.5% 排成一条螺旋光带，与领航星画出的一根细光丝重合；沿同一螺旋加了 3 股暖金/暖白/少量冷色小灯。星环、银河、星云形态不变，切换时枝叶散开淡出。
- **流星入场**：下落主轨迹改为从右上方斜向落到树底（`startX 13→30`、`curve 3→-4`）；入场段起点由入场速度反推，整段是一条不打弯的弧线。16:9 约 2.2 秒从右上角入画，390×844 竖屏约 2.9 秒从右侧上部入画，随后镜头跟随。接触积雪时刻 8.774→8.777 秒，其后时间轴不变。
- **主星外观**：去掉会伸缩旋转的 16 道针芒贴图和绕核粒子团。现在是白热核心 + 金色柔光 + 一横一竖两道固定长度的细星芒 + 沿真实轨迹回溯生成的连续光带拖尾 + 少量脱落火花。入场、下落、螺旋上升是同一颗星同一套外观；树顶星换成同款柔光和星芒，不再左右摆动。
- **连带调整**（为上面三项服务，可单独还原）：脚下星海整体亮度降到 50%（`VISUAL_CONFIG.seaAlpha`，改回 1 即原样）；雪域向右加宽 1.4 倍、雪花数同比增加到 6720，密度和每片雪花的固定下落速度不变（`INTRO_VISUAL.snow.centerX / widthScale`）；外圈轻纱亮度降低（`TREE_STYLE.veilAlpha`）；入场抖动默认关闭。

未改：极光、地面积雪与飞溅、手势、照片、许愿、音乐、依赖版本。

## 文件

新增 `js/tree-form.js`（枝条骨架与采样）、`js/foliage.js`（针叶/微粒/小灯及着色器）。重写 `js/falling-star.js`。修改 `js/config.js`、`js/intro.js`、`js/intro-camera.js`、`js/scene.js`、`js/shaders.js`、`js/veil.js`、`js/effects.js`、本记录、`HANDOFF.md`、`README.md`、`THIRD_PARTY_NOTICES.md`。没有新增运行依赖。

## 调参（均在 js/config.js）

| 位置 | 作用 |
| --- | --- |
| `TREE_FOLIAGE.tiers / droop / spread / contrast` | 枝条层数、下垂程度、枝叶蓬松度、明暗对比 |
| `TREE_FOLIAGE.needles / needleAlpha / dots / dotAlpha / haze` | 针叶与微粒的数量和亮度（数量改后需刷新；低配设备可先减 needles） |
| `TREE_FOLIAGE.bulbStrands / bulbsPerStrand / bulbCoolShare / bulbGain` | 小灯股数、每股数量、冷色占比、亮度；不想要暖色灯把 bulbGain 设为 0 |
| `TREE_STYLE.spiralFraction / spiralRadius / ribbonOpacity` | 螺旋光带的碎钻占比、半径倍数、细光丝亮度；`auxiliaryRibbonOpacity` 大于 0 可恢复第二条光丝 |
| `TREE_STYLE.sandAlpha / veilAlpha` | 枝梢霜晶、外圈轻纱亮度 |
| `THEMES.*.needleDeep / needle / needleTip / bulb / bulbCool` | 各主题的针叶三段色与灯色 |
| `INTRO_CONFIG.startX / curve` | 下落轨迹的倾斜程度与弯曲 |
| `INTRO_CONFIG.entry.start / join / startVelocity` | 起飞时刻、并轨时刻、入场速度（越大越快越远） |
| `INTRO_CONFIG.cameraFollow.entryAnchor / entryAnchorPortrait / screenAnchor` | 入场定格画面里流星划到的位置（横屏/竖屏）、跟随时主星在画面中的位置 |
| `FALLING_STAR.*` | 头部各层大小与亮度、星芒、拖尾时长/宽度、火花数量与寿命 |
| `STAR_STYLE.hot / core / halo / ember` | 主星白热核心、金色柔光、尾端余烬颜色 |

## 来源

树的造法（分层下垂枝条、沿枝散布短针叶线段、内部薄雾、沿螺旋排灯）和可复现随机数改编自用户提供的参考页面 `christmas-tree.html`，该文件未标明作者与许可，见 `THIRD_PARTY_NOTICES.md`。流星光带、星芒贴图、入场曲线为本项目实现。

## 验证与限制

用无头 Chromium（SwiftShader 软件渲染）按固定时间步截图检查：1280×720 与 390×844 下的入场、下落、落地、上升、成树；星云/星环形态切换与切回；冷白月光、浅蓝冰晶主题；烟花与银河雨触发；按 R 重播。浏览器控制台无脚本或着色器错误。数值检查了入画时刻与屏幕轨迹，以及拖尾采样函数与时间轴主星位置完全一致。

没有验证的：真实显卡上的亮度与泛光观感（软件渲染可能有出入）、实时帧率（新增约 44 万个线段顶点和 2000 多颗雪花，手机上可能吃力）、摄像头手势、照片挂件与新树形的遮挡关系、另外两个主题和银河形态。镜头跟随参数只做了数值与截图检查，没有看连续视频。

# 当前版本：极光铺场、画外流星飞入与加长拖尾（2026-11-29）

本节取代下方上一版“仅镜头、边缘显现”的说明。现在真正改变短段入场轨迹，后续下落主段、碰撞时刻和地面链路保持原样。

- 开始先展示流动极光与飘雪；主星位于右上画外。1.25 秒开始画外飞行并提前建立亮度和拖尾。修正原先穿过上边缘、像从极光显现的问题：画外起点改为 `[36,49,1]`，初速度改为 `[-14,-3,-0.6]`，从靠近右上角的右侧边缘斜向左下划入。
- 数值检查：16:9 横屏约 2.33 秒入画、距顶约 10%；1.44 横屏约 2.43 秒入画、距顶约 12%；390×844 竖屏约 2.91 秒入画、距顶约 24%。入画时亮度已经完整建立，没有在边界淡入。3.1 秒镜头才开始用 1.1 秒渐进接管。
- 入场曲线采用五次 Hermite，保留穿过边缘时的飞行速度，之后转弯接入下坠。3.75 秒接回原轨迹，匹配位置、速度和加速度；接触仍约 8.773526 秒，开场仍在 24.3 秒结束。
- 主星短段入场带小幅多频连续扰动，端点平滑归零；镜头使用不含扰动的主轨迹，避免将星星颤动变成画面抖动。
- 拖尾容量 2800 → 5400，基础发射率 850 → 1500/秒，基础寿命 1.05 → 1.8 秒；发射量响应实际速度，粒子保留不同寿命、反向散开速度、随机侧向漂移和亮度衰减，形成紧芯、疏松长尾与外散火花。
- 镜头加入构图活动区/柔性区及朝向速度限制。极光和雪花世界坐标、运动保持原样；未改手势、许愿、照片或落地特效。

参数：`js/config.js` 的 `INTRO_CONFIG.entry` 调整飞入起始时间 `start`、接轨时间 `join`、画外起点 `startPosition`、初速度 `startVelocity`、扰动 `jitterAmplitude/jitterHz`；`INTRO_CONFIG.cameraFollow` 的 `trackingStart/trackingDuration` 控制跟随接管，`deadZone/softZone` 调整构图活动区，`maxRotationSpeed` 限制朝向响应（弧度/秒）；`FALLING_STAR` 的 `trailCapacity/emissionRate/trailLife` 调数量/长度，`velocityStretch/ribbonSpread/scatterRange/scatterFraction/driftStrength` 调拖尾拉伸、散落和漂移。

本次修改 `js/config.js`、`js/intro.js`、`js/intro-camera.js`、`js/falling-star.js`、`js/scene.js` 及本记录、`THIRD_PARTY_NOTICES.md`。镜头模块为前一轮新增，本轮继续修改，没有新增运行依赖。

参考 Three.js Curve 路径采样与官方粒子生命周期示例（MIT），仅借鉴思路，入场曲线和粒子代码在当前实现上完成；未引入 WebGPU，也没有复制外部源码。

验证：横竖屏、30/60/120 帧右侧边缘穿越检查通过，确认先入画再跟随、入画亮度完整且没有停住；飞入段与原下坠交接速度连续。实际浏览器连续入画截图及手机尺寸模拟、重播、固定极光、原雪花速度、即时落地飞溅和后续成树检查通过。运行/着色器无错误。屏幕外阶段属于预期，入画后主星保持可见。未做实体手机帧率测试；视觉检查基于连续截图，未声称完成实时视频评审。本次纠正仅修改本记录和 `js/config.js`，没有增加依赖。

预览 `http://127.0.0.1:8932/`，Ctrl+F5 强制刷新后按 R 重播。启动命令 `python -m http.server 8932 --bind 127.0.0.1`。本次未提交/推送 GitHub。

# 上一版：开场惯性镜头跟随（2026-11-29）

- 仅修改接触地面前的镜头：右上边缘取景显现 → 小幅跟随 → 1.1 秒渐入正式跟随。
- 位置与观察目标分别使用保留速度状态的临界阻尼弹簧，朝向使用四元数平滑；目标加入经过平滑且限幅的主星速度提前量，主星允许在画面中自然偏移。
- 通过镜头的小幅纵深位移产生真实视差。极光、远近雪、主星的世界运动不变；没有为背景添加跟随位移。
- 实际接触前 0.95 秒用端点一阶、二阶导数为零的五次曲线收敛到原镜头；从接触时刻起，镜头位置和朝向使用原有时间轴，保留后续飞溅、漩涡、上升与成树构图。
- 原星星运动与粒子特效未改。原主星在显现阶段没有额外横向飞入路径，本次通过边缘构图和轻微引导增强进入感，不声称新增了屏幕外飞入轨迹。

文件：新增 `js/intro-camera.js`；修改 `js/config.js`、`js/scene.js` 及本记录、`THIRD_PARTY_NOTICES.md`。`js/intro.js` 保持原样，通过既有 `sampleIntro` 读取主星和落地时间轴即可。

调参集中在 `INTRO_CONFIG.cameraFollow`：

| 参数 | 当前值 | 用途 |
| --- | --- | --- |
| entryFollowStrength | 0.15 | 飞入阶段位置跟随幅度 |
| followBlendDuration | 1.1 | 下落起步后渐入正式跟随的秒数 |
| positionSmoothTime / targetSmoothTime | 0.45 / 0.30 | 位置/目标惯性响应，越大越滞后 |
| velocitySmoothTime / rotationSmoothTime | 0.16 / 0.12 | 速度估计/朝向响应 |
| maxPositionSpeed / maxTargetSpeed | 16 / 20 | 弹簧追赶距离的速度约束尺度 |
| leadTime / maxLeadDistance | 0.25 / 2 | 提前时间（秒）/最大提前距离（世界单位） |
| screenAnchor | [0.66, 0.30] | 取景参考点：距左/距顶比例；阻尼和提前量会产生自然偏移 |
| entryAnchor | [0.86, 0.29] | 显现时右上边缘构图 |
| dollyAmount | 0.8 | 下落中段轻微推近（世界单位） |
| landingBlendDuration | 0.95 | 接触前回归原落地镜头的窗口（秒） |

参考：camera-controls 的速度状态平滑、Three.js MathUtils.damp、官方样条镜头的 lookAhead 思路，均为 MIT。弹簧使用自行实现的精确临界阻尼步进，没有复制 camera-controls 源码、没有新增依赖；来源在 `THIRD_PARTY_NOTICES.md`。

验证：30/60/120 帧数值模拟、横屏/竖屏主星不出框、接触处位置和目标速度连续、接触后原镜头逐帧一致、重播状态清零；实际浏览器桌面和 390×844 模拟通过，原雪速、碰撞、极光世界坐标及结束后拖拽回归检查通过，没有运行或着色器错误。未做实体手机性能测试。

预览：项目根目录执行 `python -m http.server 8932 --bind 127.0.0.1`，打开 `http://127.0.0.1:8932/`，Ctrl+F5 刷新，按 R 重播。本次尚未提交或推送 GitHub。

# 白蓝星钻定制：阶段一、二

## 当前版本：雪花保持固定世界下落速度（2026-11-29）

本节取代旧文档中“开场雪花加速、成树后减速”的说明。没有按登顶时间做雪花减速动画。

- `js/config.js` 的 `INTRO_VISUAL.snow.speed=1 / wind=-0.08 / sway=0.25` 沿用此前结束画面的慢速参数，现用于全程。
- `js/veil.js` 的 `createFallingDiamonds().update(dt, elapsed)` 不再接收 opening 阶段参数。每片雪花的基础下落速度只在创建时随机一次，之后保持不变；近、中、远景保留原有细微差异。横向漂移继续使用同一套轻风与摆动公式，不在登顶或开场结束时切换。
- `js/scene.js` 调用天空飘雪更新时不再传入 `introFrame.active`，阶段与雪花运动彻底解耦。视觉中的相对快慢来自真实相机的下坠、上升、拉远与透视。检查相机在登顶和可交互阶段交接时已连续并平滑停稳，因此未修改镜头路径。
- 4800 颗圆润天空雪花、7% 近景分层、自然地面积雪、飞溅、金色主星、蓝白树身、极光及其他功能保持当前版本。雪花循环到高空时不重设速度。

本轮修改文件：`js/config.js`、`js/veil.js`、`js/scene.js`、本文档。没有新增运行库或源码文件。沿用 Three.js 官方 PerspectiveCamera 和 Points 雪花示例的世界空间与透视投影思路（MIT），没有复制第三方代码。

参考：
- https://threejs.org/docs/pages/PerspectiveCamera.html
- https://github.com/mrdoob/three.js/blob/dev/examples/webgl_points_sprites.html
- https://github.com/mrdoob/three.js/blob/dev/LICENSE

验证：在实际浏览器中逐片测量下坠、上升、登顶前后与开场结束前后的位移，下落速度始终保持一致（浮点误差范围内）；横向运动符合原结束画面的轻风公式。桌面、390×844 竖屏、拖动视角、重播及碰撞衔接检查通过，无脚本或着色器错误。真机手机帧率未测试。


## 当前版本：三层空间飘雪与近镜头雪花（2026-11-29）

本轮仅修改 `js/config.js`、`js/veil.js` 和本文档。地面积雪、主星、树身、相机、极光、手势、照片和许愿代码保留当前版本。

- 继续使用原有 4800 颗天空雪花，不增加粒子总数或绘制批次。远景占 62%、中景 31%、近景 7%（336 颗，部分处于视野外）。三层是同一个 Points 系统内的空间分布。
- 雪花直接位于世界坐标，近景分布在世界 z=14～28；从最终镜头看，大雪花会自然靠近镜头。转动视角后，视差和屏幕大小由实际相机投影产生，不把雪花贴在镜头上。
- 远景尺寸小、稍暗、速度慢；中景保留圆润雪花；近景尺寸较大、速度稍快、边缘柔和且亮度较低。过近雪花在距相机 0.8～3.5 世界单位之间柔和淡出，防止穿过镜头时突然变成巨大白圆；近景最大尺寸为 34 CSS 像素，内部仍有大小差异。
- 不同雪花使用独立相位、速度和横向摆动；深度轻摆围绕固定世界位置进行，不随相机平移。雪花落到范围底部后从高空循环，横向风吹出边界后从另一侧循环。

参数均在 `INTRO_VISUAL.snow.depth`：

| 参数 | 作用 |
| --- | --- |
| `nearFraction / farFraction` | 近景、远景比例，其余为中景 |
| `nearZ / middleZ / farZ` | 三层的世界深度范围 |
| `nearSize / middleSize / farSize` | 三层的粒子基础尺寸范围 |
| `nearOpacity / middleOpacity / farOpacity` | 各层亮度透明度权重 |
| `nearSpeed / farSpeed` | 近景、远景速度倍率 |
| `nearMaxPixels` | 靠近镜头时的尺寸上限 |
| `fadeStart / fadeEnd` | 过近雪花淡出的距离范围 |
| `softness` | 近景圆形雪花的柔化程度 |

`INTRO_VISUAL.snow.flakeSize / roundness` 仍控制整体大小与圆润形状。实现位于 `veil.js` 的 `createFallingDiamonds()`，没有新增运行依赖或源码文件。

参考沿用已确认的 Three.js 官方 Points 雪花与透视缩放思路，MIT 许可，仅借鉴思路并修改当前项目实现：

- https://github.com/mrdoob/three.js/blob/dev/examples/webgl_points_sprites.html
- https://github.com/mrdoob/three.js/blob/dev/LICENSE

已验证：桌面及 390×844 竖屏预览、开场到成树的动画、相机拖动、重播、4800 粒子分层、近景可见性和 30 秒雪花循环。没有脚本或着色器错误；实际手机帧率未在真机测试。


## 当前试版：自然地面积雪、减少螺旋、放大圆润天空雪花

- `js/intro-snow.js`：保留清楚可见的地面积雪。用多片重叠雪堆与稀疏外围分布替代完整圆盘，增加连续的厚薄起伏；82% 粒子预先沉积，剩余雪晶逐渐落入雪层。20% 粒子形成柔和底层，其余为独立闪光雪晶。撞击后仍由同一批 12000 粒子飞溅、回落、进入漩涡与成树，没有额外生成一套爆炸。
- `js/config.js`：`INTRO_VISUAL.groundSnow` 集中控制雪层亮度 `baseBrightness=0.76`、范围 `spread=1.3`、边缘起伏 `edgeVariation=0.23`、厚薄 `relief=0.2`、沉积时间 `depositionTime=5.5`、预先积雪比例 `settledFraction=0.82`、底层比例 `softFraction=0.2` 及底层粒子大小 `softSize=15`。地面粒子大小保留此前版本。
- `TREE_STYLE.turns` 从 5 减到 4.25，`auxiliaryTurns` 从 3.45 减到 3；树身与领航星共享圈数，保持上升衔接。
- `js/veil.js` 的 `createFallingDiamonds()`：主要调整天上飘落的雪花，尺寸扩大到原来的 1.4 倍，六角/十字外形改为柔边圆形，保留大小、速度、独立微闪差异。参数在 `INTRO_VISUAL.snow.flakeSize / roundness`，目前为 `1.4 / 28`；roundness 越小，圆形光点越饱满。未改金色主星与固定高空极光。

参考沿用 Three.js 官方 `webgl_points_sprites` 与 `ImprovedNoise` 的粒子分层、连续起伏思路（MIT）；仅借鉴概念，自行实现雪堆分布和衔接，没有引入新库、复制 ImprovedNoise 源码或增加依赖。

- https://github.com/mrdoob/three.js/blob/dev/examples/webgl_points_sprites.html
- https://github.com/mrdoob/three.js/blob/dev/examples/jsm/math/ImprovedNoise.js


## 当前版本：金色主星、加强冰蓝树身与自然落地（2026-11-29）

本节取代下方旧版本的下落速度、最终构图与配色参数说明。

- `js/config.js`：`STAR_STYLE` 集中控制金色核心、光晕、碎屑和高光；`THEMES.*.treeColors` 控制蓝白树身，默认 silver 增强冰蓝比例；`TREE_STYLE.veilWhite / veilBlue` 控制外层冰蓝碎钻，`ribbonColor` 控制螺旋光线。星雪、照片及许愿颜色没有改为金色。
- `js/intro.js`：`sampleDescent()` 对原轨迹建立 256 段弧长表，`INTRO_CONFIG.departure=0.75` 秒柔和起步，之后按路径稳定速度滑落，不在撞击前减速。接触检测与相机跟随使用同一采样函数，相机收尾仍单独平滑减速。
- `js/intro-snow.js`：同一批 12000 粒子保留碰撞、飞溅、漩涡和成树路径；初始分布改为不规则外沿、中心密外围疏、分批沉积、微地形和低亮度雪层，避免完整圆盘预先显露。`INTRO_VISUAL.groundSnow` 中 `edgeVariation / spread / baseBrightness / depositionTime / relief` 分别调边缘起伏、范围、地面亮度、沉积时间和厚薄起伏。撞击瞬间位置开始响应，亮度在 35ms 内增强。
- `js/scene.js`：最终视角统一读取配置，`cameraFinalTarget=[0,4.7,0]`，开场结束与可交互视角一致；最终绿色极光在顶部更多进入画面。极光代码没有改动，始终固定高空、持续发光，镜头下降后自然看不到，上升后重新可见。
- `js/falling-star.js / js/effects.js / js/veil.js`：下落星核心、绕核粒子、拖尾、上升领航星和最终树顶星统一读取金色配置；不修改共用星形纹理以免影响白蓝雪花。

参考为 Three.js `Curve.getPointAt/getUtoTmapping` 弧长映射与 `webgl_points_sprites` 随机粒子思路，以及 Tween.js Easing 起步曲线思路，均为 MIT；仅借鉴概念，采用本项目实现，没有复制源码或增加依赖。

来源：
- https://github.com/mrdoob/three.js/blob/dev/src/extras/core/Curve.js
- https://github.com/mrdoob/three.js/blob/dev/examples/webgl_points_sprites.html
- https://github.com/tweenjs/tween.js/blob/main/src/Easing.ts

启动：在本目录运行 `python -m http.server 8002 --bind 127.0.0.1`，浏览器访问 http://localhost:8002/ ，强制刷新或点击重播观看完整开场。


## 当前版本：固定高空极光，由真实镜头进出视野（2026-11-29）

本节取代下方所有“按时间淡出、隐藏、恢复极光”的历史说明。已移除上一轮淡入淡出时间参数和着色器亮度权重，极光从首帧起持续发光。`auroraReveal()` 保留为诊断兼容接口，始终返回 1；实际着色器没有 reveal uniform，不根据阶段或镜头改变亮度。天空固定在世界原点，整体光幕边界也不随时间横移或上下摆动，光丝内部仍缓慢流动。

### 空间与镜头

- 光幕基准高度提高到 35，最低空间边界 32.5，低垂弧深度归零。光柱、蓝紫弧带和环境晕光均限制在同一片高空范围，空间边缘柔化 0.8 世界单位。这是固定空间边界，与开场时间无关。
- 星星初始高度 30 → 44，树底地面仍为 -5.4，垂直坠落距离 35.4 → 49.4；下落时长 5.2 → 6 秒。约 8.7866 秒触雪、8.8 秒到达中心，仍带速度撞击。
- 下落相机跟随到 85% 进度再以 Hermite 曲线单独减速，匹配进入速度，避免星星因镜头提前减速而冲到上沿。水平目标跟随系数 0.9，保证竖屏主星也可见。
- 落地后先拉到低处地面构图，再随 `smooth(grow)` 连续升高并后退；原先约 13 秒就固定在最终位置的镜头改为持续随成树进度推进。地面镜头位置 [0,1,24]，目标 [0,-4,0]；最终位置 [0,7.2,30.2]，目标 [0,2.45,0]。
- 极光在高空开头占画面约 2/3，下降后从上方离开视野；落地、飞溅、漩涡和上升前段拍不到高空光幕，后段相机升高、拉远后自然重新进入画面顶端。不存在基于秒数的极光出场开关。

### 修改和参数

本轮仅修改 `js/aurora.js`、`js/config.js`、`js/intro.js` 和本文档。`config.js` 的 `AURORA.baseHeight / floorHeight / floorFeather / height` 控制固定光幕空间，`lowArcDepth` 控制低弧，`sway` 控制固定边缘起伏。`INTRO_CONFIG.startHeight / fall` 控制坠落高度与时长，`cameraBrakeStart / cameraHorizontalFollow` 控制跟随，`cameraGroundPosition / cameraGroundTarget / cameraFinalPosition / cameraFinalTarget` 控制两端构图。相机连续路径在 `intro.js` 的 `sampleIntro()`；极光固定空间边界在 `aurora.js` 的 `highSky`。未改粒子树、手势、照片、许愿或碰撞粒子实现，未新增依赖。

### 来源与验证

参考 Three.js 官方天空示例（https://github.com/mrdoob/three.js/blob/dev/examples/webgl_shaders_sky.html）及 PerspectiveCamera 源码（https://github.com/mrdoob/three.js/blob/dev/src/cameras/PerspectiveCamera.js），均为 MIT。采用现有库和自写空间/相机计算，无新增代码引用；原极光改编来源与完整许可保留在 `THIRD_PARTY_NOTICES.md`。

父目录 `verify-fixed-high-sky.mjs` / `fixed-high-sky-verification.json` 检查逐帧坐标、相机连续性、持续发光、固定世界矩阵、真实透视视野、触雪同步、重播、鼠标拖拽及 390×844 竖屏。截图 `fixed-high-sky-*.png`。镜头采样验证：落地视野最高天空高度约 15.44，漩涡约 24.88，上升前段约 28.97，均低于 32.5 的固定光幕底边；最终全景可拍到约 38.14 的高空，因而能看到顶部极光。主星整个下落阶段竖屏投影最大绝对坐标 x≈0.40、y≈0.51，保持在视野内。未使用真实手机和摄像头硬件验收。

自然播放另由父目录 `verify-fixed-high-natural.mjs` / `fixed-high-natural-verification.json` 检查通过，包括完整播放、真实横纵拖动、天空固定、缩放、散开/聚合、流星、主题与重播。两份报告无 JavaScript / 着色器错误，仅原有 favicon.ico 404。哈希对比确认本轮运行代码仅修改上述三个 JS 文件。

预览 http://localhost:8002/ 。在本项目目录执行 `python -m http.server 8002 --bind 127.0.0.1` 可重启。未提交、未推送。

## 当前版本：落地中段极光完全退场（2026-11-29）

本节覆盖历史版本中“极光全程显示、仅依靠镜头移出”的描述。本轮只修改 `js/aurora.js`、`js/config.js` 与本文档，未改相机、星星下落、碰撞飞溅、螺旋、树、手势、许愿或照片逻辑。

极光依然固定在场景天空，不跟随镜头。新增统一的发光权重：光柱、青绿边缘、蓝紫弧带、环境晕光一起淡出。6.5～19 秒该权重严格为零，背景深蓝渐变继续绘制，不隐藏整个天空球。19～21.7 秒恢复同一片固定天空中的极光，成树后保持可见。重播会重新走完整包络。

集中参数位于 `js/config.js` 的 `AURORA`：`fadeIn: 0.6`（首次显现），`fadeOutStart: 5`、`fadeOutEnd: 6.5`（退场），`returnStart: 19`、`returnEnd: 21.7`（回归），单位均为开场秒数。淡入淡出由 `js/aurora.js` 的 `auroraReveal()` 计算，使用两端速度为零的三次缓动。中段隐藏以时间轴为准，与窗口尺寸和相机角度无关。

本轮采用现有代码自行实现时间包络，没有引入新库或复制新增外部实现。调研参考 Three.js 官方天空示例（https://github.com/mrdoob/three.js/blob/dev/examples/webgl_shaders_sky.html ，MIT）和视锥文档（https://threejs.org/docs/pages/Frustum.html）；既有极光来源和许可继续保留在 `THIRD_PARTY_NOTICES.md`。

验证脚本与报告在父目录 `verify-aurora-gap.mjs`、`aurora-gap-verification.json`，实际截图为 `aurora-gap-*.png`。桌面与 390×844 竖屏浏览器逐帧检查通过：临近落地、碰撞、飞溅、地面漩涡和上升中段没有残留极光，开头和登顶后保留原效果。退场与回归单调平滑、中段权重严格为零，重播重置通过；实际拖拽后相机移动，天空世界矩阵不变。无 JavaScript / 着色器错误，只有原有 favicon.ico 404。本轮前后文件哈希确认仅上述两个 JS 文件变化；相机、星星和其他功能代码保持不变。未使用真实手机或摄像头硬件验收。

预览 http://localhost:8002/ ，无需安装或构建。未提交、未推送。

## 当前版本：大幅天空开场、五圈主螺旋与加速触雪（2026-11-29）

本节覆盖后续历史版本中关于极光范围、低弧横移、下落缓动和螺旋圈数的说明。

本轮修改 `js/config.js`、`js/intro.js`、`js/aurora.js`、`js/scene.js` 与本文档。未新增运行模块或依赖。手势、照片、许愿、星星分层粒子和飞溅粒子实现未改。

- 极光仍为固定在场景原点的天空球，与相机无父子关系，更新函数不读取相机位置或旋转，不改变天空世界矩阵。开头通过更低的观察位置看向星星和真实天空，极光覆盖画面大部；下降过程中连续转向地面，因此光幕从画面上方退出。拉远和上升后重新看到远处天空。覆盖比例随屏幕宽高比变化，桌面测试约上方 2/3～3/4。
- 保留青绿束状光柱、冰蓝上缘和局部淡蓝紫弧带。扩大光柱向上延展范围，停止低弧独立横移。纹理仍有缓慢流动，但不跟随相机。
- 极光只使用 `frame.time`，与开场同一时钟；低帧率和重播不会发生两套时钟漂移。
- 下落改为幂函数加速，默认二次加速。触雪求解也使用同一函数。相机独立平滑减速，星星不随相机减速。默认约 7.9838 秒触及雪面、8 秒到达中心；接触前 0.6 / 0.2 / 0.01 秒，向下速度约 12.00 / 13.05 / 13.55 世界单位/秒。飞溅仍在接触时立刻响应，参数及粒子数保持原值。
- 主螺旋 5.5 → 5 圈，保留三股；主星上升、树身螺旋及主光带共用 `TREE_STYLE.turns`。辅助光带 3.8 → 3.45 圈，以 `auxiliaryTurns` 集中配置。

### 集中调参：js/config.js

| 配置 | 当前值及作用 |
| --- | --- |
| INTRO_CONFIG.fall / fallPower | 5.2 秒 / 2，下落时长和加速曲线指数，指数须大于等于 1 |
| INTRO_CONFIG.cameraOpeningDrop | 9，开场相机下移量，决定初始仰视天空的范围，末端平滑归零 |
| INTRO_CONFIG.cameraBrakeStart | 0.65，下落进度达到此值后，相机逐渐独立减速 |
| INTRO_VISUAL.impact.contactHeight | 0.22，积雪接触高度，改变后接触时刻自动重算 |
| AURORA.height / decay | 80 / 3.5，光柱向上展开范围与衰减 |
| AURORA.lowArcDepth / lowArcWidth / lowArcSpeed | 12 / 0.65 / 0，低弧深度、角宽和横移速度 |
| AURORA.baseHeight / radius | 23 / 110，远处光幕高度与天空球半径 |
| AURORA.mint / blue / violet / violetMix | #58d7b1 / #548ac9 / #8f86c5 / 0.12，青绿、冰蓝、局部淡蓝紫 |
| TREE_STYLE.turns / auxiliaryTurns / strands | 5 / 3.45 / 3，主螺旋圈数、辅助光带圈数、主股数 |

`js/intro.js` 的 `sampleDescent()` 定义星星下落曲线，`introBoundaries()` 求接触时刻，`sampleIntro()` 连续生成相机路径和上升路径。落地后约 2.5 秒开始上升，21.7 秒登顶，23.5 秒结束开场。

### 参考与验证

本轮借鉴 Three.js 官方世界天空示例的场景接入方式（https://github.com/mrdoob/three.js/blob/dev/examples/webgl_shaders_sky.html ，MIT），对照官方 MathUtils 的 smootherstep（https://github.com/mrdoob/three.js/blob/dev/src/math/MathUtils.js ，MIT）定位末端减速原因，参考 Tween.js 的 Quadratic.In 思路（https://github.com/tweenjs/tween.js/blob/main/src/Easing.ts ，MIT）自行实现加速曲线；没有引入 Tween.js。极光原有 Aurora Noël / Hermes Borealis 的 MIT 许可继续保留在 `THIRD_PARTY_NOTICES.md`。

父目录 `verify-impact-contact.mjs` 及 `impact-contact-verification.json` 记录接触高度、持续加速、接触后首个 16.7 毫秒雪花向上向外响应、逐帧截图、极光时钟与重播检查；`verify-impact-sky.mjs` 检查完整自然播放、真实相机拖拽、天空世界矩阵固定和常用交互。截图在父目录 `impact-contact-*.png` 和 `impact-sky-*.png`。未用真实手机或摄像头硬件验收。

预览 http://localhost:8002/ 。如需重启，在本项目目录运行 `python -m http.server 8002 --bind 127.0.0.1`。未提交、未推送。

## 当前版本：青绿束状天空极光与真实观察方向（2026-11-29）

本节覆盖下文的“登顶后才出现”“固定弯曲面”等旧说明。按最终确认，保留之前的青绿、冰蓝配色和束状光丝，仅略微收敛强烈明暗反差；不使用柔化丝带方案，不使用大面积蓝紫配色。少量蓝紫色局限于上方局部弧带。

本次修改 `js/aurora.js`、`js/config.js`、`js/scene.js` 和本文档。没有新增运行依赖或项目模块；原有 `THIRD_PARTY_NOTICES.md` 中的 MIT 版权保留。其他星星、下落、碰撞飞溅、成树、手势判定、许愿与照片代码未改。

### 空间与开场

- 深蓝渐变背景和极光合并在同一个固定的天空球内侧，以真实投影绘制。天空球不跟随相机位置、旋转，不随树自动旋转，没有叠加画布或全屏发光面。
- 极光开场 0～0.6 秒淡入，早于主星的渐显。局部较低的弧段在主星初始位置后方形成背景，之后自然流动到旁侧。镜头跟随星星下降时，极光退向上缘；落地阶段主要离开视野，边缘可能仍有少量光幕。上升与镜头拉远时重新露出天空；默认最终构图主要位于树冠后上方。
- 保留原开场镜头路径与时长，`js/intro.js` 未改。不再以“登顶时刻”开关极光，也不逐帧把天空位置对齐主星或镜头。
- 原拖拽只旋转树组，导致天空看起来贴在屏幕上。现在保留原输入数值与方向，但将其用于围绕树中心的实际相机观察；树自身自动旋转用独立的 `treeSpin`。照片朝向和射线选取仍使用同一相机。

### 集中参数：js/config.js → AURORA

| 参数 | 当前值 / 作用 |
| --- | --- |
| radius / baseHeight | 110 / 23，天空半径与主光幕高度 |
| layers / layerRise / height | 3 / 1.4 / 34，光幕层数、层间高度及向上展开尺度 |
| mint / blue | #58d7b1 / #548ac9，恢复之前青绿与冰蓝 |
| violet / violetMix | #8f86c5 / 0.12，局部淡蓝紫弧带颜色与强度 |
| intensity / beamContrast | 0.65 / 0.78，总体亮度与束状明暗；对比度设为 1 接近原始纹理反差 |
| folds / fine | 75 / 220，主光丝、细光丝密度 |
| rim / decay | 0.42 / 7.5，下缘亮度与向上衰减 |
| speed / flowSpeed / sway | 0.6 / 0.012 / 6.5，纹理速度、横向流动与起伏 |
| lowArcDepth / lowArcAngle / lowArcWidth / lowArcSpeed | 19 / 0.3 / 0.23 / 0.05，开场较低弧段的深度、方向、角宽与流动速度 |
| fadeIn / atmosphere | 0.6 秒 / 0.008，首次淡入与微弱环境晕光 |

局部蓝紫弧带的位置在 `js/aurora.js` 的 `violetArc` 计算处。背景颜色仍由现有主题的 `bgTop/bgMid/bgBot` 驱动。修改配置后刷新页面。

### 来源与验证

研究了 Three.js 官方背景/天空球说明：https://threejs.org/manual/en/backgrounds.html 。天空球接入采用现有 Three.js（MIT），没有引入新库。束状光幕仍适配 Aurora Noël（https://github.com/wdaaaa/aurora-noel ，MIT）的光幕/光丝及 Hermes Borealis（https://github.com/Adolanium/hermes-borealis ，MIT）的褶皱聚光/变化光柱高度；完整许可继续保留在 `THIRD_PARTY_NOTICES.md`。搜索过的天气系统和其他极光项目没有引入。

Chrome 完整自动播放、开头/下降/飞溅/漩涡/上升/成树实际截图检查通过。真实鼠标横拖、纵拖测试确认相机移动、天空世界矩阵不变；关闭自动旋转后，拖动不改变树的自身旋转。检查了滚轮缩放、散开/聚合、流星、主题切换、重播和时间轴连续性，未发现 JavaScript/着色器错误。10 个边界外文件 SHA256 与本次修改前一致。只有原有 favicon.ico 404。未用真实手机或摄像头硬件验收。

最终验证脚本在父目录 `verify-aurora-sky-final.mjs`，报告 `aurora-sky-final-verification.json`，实际截图 `aurora-sky-final-*.png`。无需安装或构建，预览 http://localhost:8002/ 。如需重新启动，在项目目录运行 `python -m http.server 8002 --bind 127.0.0.1`。未提交、未推送。


## 最新修正：场景天空极光，主星登顶后出现（2026-11-29）

本节覆盖下文旧版的“全屏几何面、下降时移动、0 秒极光淡入”等说明。当前开场的显星与下降保持原样，但极光在主星登顶前完全隐藏，不再包围下落主星。

本次只修改 `js/aurora.js`、`js/config.js`、`js/scene.js`、本文档，并新增 `THIRD_PARTY_NOTICES.md`。没有新增运行依赖，没有修改其他开场粒子、手势、许愿或照片模块，没有提交或推送。

- 极光是直接挂在场景下的独立组，与旋转的树为同级；使用真实投影和深度测试，固定在树后上方。三层有弯曲深度的光幕提供空间层次，不再使用屏幕空间全屏面。相机移动时会有正常透视变化，但不更新极光位置去追随相机。
- 光幕含不规则下缘、细光丝、褶皱处聚光、变化的光柱高度和向上渐淡的青蓝色；限制高亮以保留纹理。
- 当前 `introBoundaries().crowned=21.7` 秒；此前 reveal 为零、对象隐藏。随后用 smoothstep 在 2 秒内淡入。`auroraReveal()` 从实时边界计算，不另写一份固定时间。重播调用 `aurora.reset()`。

### 参数

参数集中在 `js/config.js` 的 `AURORA`：

| 参数 | 当前值 / 用途 |
| --- | --- |
| position | [0, 10, -58]，天空世界坐标 |
| width / height / curveDepth | 148 / 34 / 18，光幕尺寸及弯曲深度 |
| layers / layerSpacing / layerRise / layerOffset | 3 / 6 / 1.4 / 5，光幕数量与层间错位 |
| mint / blue / tip | #58d7b1 / #548ac9 / #8f86c5，青绿、冰蓝与少量偏紫高处色调 |
| intensity / rim | 1.1 / 0.55，整体亮度与下缘亮度 |
| speed / sway | 0.6 / 1，流动速度与下缘起伏 |
| folds / fine | 75 / 220，主光丝与细光丝密度 |
| decay | 7.5，光柱向上衰减速度，减小可延长 |
| delay / fadeIn | 0 / 2 秒，相对主星登顶的延迟与淡入时长 |

数量及几何参数在创建时读取，修改后刷新页面。逐帧着色器与 `auroraReveal()` 在 `js/aurora.js`；接入和重播重置在 `js/scene.js`。

### 来源与许可证

- Aurora Noël：https://github.com/wdaaaa/aurora-noel ，MIT，借鉴并适配 `src/sky.js` 的光幕下缘、光丝与分层色彩。
- Hermes Borealis：https://github.com/Adolanium/hermes-borealis ，MIT，借鉴并适配 `desktop/plugin.js` 的褶皱聚光和变化光柱高度。
- AuroraRendererUnity：https://github.com/olawlor/AuroraRendererUnity ，Unlicense，仅评估体积渲染方案，未使用代码；为控制接入成本未移植 Unity 体积方案。

实际适配的两份 MIT 版权及完整许可已收录 `THIRD_PARTY_NOTICES.md`。没有引入上述项目的应用框架或依赖。本效果是多层曲面着色器，不是完整体积光物理模拟。

### 本次验证

Chrome 本地完整播放、JavaScript/着色器错误监测通过；登顶前、登顶后 0.5 秒、1 秒、2.1 秒的实际渲染分别验证 reveal=0、0.15625、0.5、1。树旋转和相机缩放前后，三层极光的世界变换矩阵一致。重播恢复隐藏。散开/聚合、流星按钮与缩放检查通过，开场路径连续性与即时雪花飞溅检查通过。10 个边界外文件的 SHA256 与修改前一致。只有原有 favicon.ico 404，未测真实手机性能和摄像头。

预览仍在 http://localhost:8002/；无需安装或构建，在本项目目录执行 `python -m http.server 8002 --bind 127.0.0.1`。检查报告与截图位于工作区父目录的 `world-aurora-verification.json` 和 `world-aurora-*.png`。


## 最新：参考视频的极光显星、星丝树形与绕树上升

参考本地视频 `b66258914a1115bec98916e26e465b73.mp4` 的细碎螺旋树形、亮星旋绕和顶部青绿极光。视频仅作为视觉参考，未嵌入视频、复制画面或抄录其中代码。树身继续使用雪白与浅蓝，极光采用低饱和青绿和冰蓝。

新增 `js/aurora.js`；修改 `js/config.js`、`js/intro.js`、`js/falling-star.js`、`js/effects.js`、`js/shaders.js`、`js/scene.js`、`style.css` 和本文档。CSS 仅将显星阶段纳入现有开场标题隐藏与工具栏淡化规则，避免进入下落时界面闪变。本次未修改手势、许愿、照片模块、node_modules 或依赖版本，未提交或推送。Git 中其他差异来自历史阶段。

### 实现与来源

- 极光在现有 Three.js 场景中以一张全屏几何面和自定义 GLSL 绘制，三层曲面轮廓、细密光纹、项目自写的 value noise 与四层噪声叠加生成动态褶皱。开场覆盖范围较低，下降时平滑移向顶部，最终持续保留。没有额外画布、React 或新渲染库。
- 查阅 https://github.com/DavidHDev/react-bits/tree/main/src/content/Backgrounds/Aurora 的渐显、多层流动结构。当前 LICENSE.md 为 MIT + Commons Clause，带附加限制；本次仅作思路参考，未复制组件或着色器代码。
- 评估 https://github.com/ashima/webgl-noise （MIT），最终采用自写 value noise，没有使用其代码，因此未增加该依赖或许可文件。
- https://github.com/noliaki/aurora-webgl 的 GitHub API 未标明许可证，本次未采用其代码。
- 原有 Three.js 及本项目 MIT 许可保留。

### 时间轴（本节覆盖旧文档的绝对时间）

新增显星阶段 `INTRO_CONFIG.emerge=2.8` 秒，原下降轨迹整体顺延，下降仍用 5.2 秒。`introBoundaries()` 统一导出边界；`starReveal` 控制星核渐显，绕核粒子按各自延迟显现并逐渐收拢。显星完成后，保持同一位置和视角开始下降。

| 事件 | 开场秒数 |
| --- | --- |
| 极光淡入 | 0～1.2 |
| 分散星粒渐显、收拢至主星 | 约 0.35～2.8 |
| 主星下降 | 2.8～8.0 |
| 接触积雪，即时触发飞溅 | 约 7.5353 |
| 主星启动螺旋上升 | 约 10.0353 |
| 星顶落定 | 21.7 |
| 开场完成 | 23.5 |

即时飞溅的 12000 颗粒子与运动参数保留；接触后的第一帧仍向上、向外运动，没有新增爆发等待。

### 关键参数

集中在 `js/config.js`：

- `AURORA.mint/blue`：极光青绿与冰蓝；`intensity=0.8` 控制亮度。
- `AURORA.speed=0.65`：流动速度；`folds=23`：光纹密度；`height=6.5`：光幕向上的衰减；`fadeIn=1.2`：初始淡入时长。
- 极光最终下缘与开场覆盖范围目前在 `js/aurora.js` 的 `edge=mix(.85,.56,uOpening)` 调整（屏幕归一化高度）；`uOpening` 随下降前 3.5 秒平滑衰减。曲线随时间运动，实际边缘不固定在单一高度。
- `INTRO_CONFIG.emerge`：极光显星阶段时长；`intro.js` 的 `starReveal`：星核渐显曲线。
- `TREE_STYLE.spiralFraction=0.28`：星丝粒子占比；`turns=5.5`：主星与主星丝圈数；`strands=3`：细粒螺旋股数；`tierDepth=0.075`：树身层次起伏。
- `INTRO_VISUAL.trail.rate=520/life=1.25/spread=0.48`：上升拖尾密度、寿命、散落速度。
- `js/shaders.js` 的 `reveal/gather`：粒子跟随主星高度的汇聚与点亮区间。

### 验证与限制

完整浏览器播放检查显星、下降、飞溅、旋流、上升、成树；边界数值检查主星与相机连续、成树进度单调、坐标有限。另检查开场后的散开/聚合、流星按钮、滚轮缩放与重播，以及接触后 16.7/100/300/800 毫秒截图。极光为屏幕空间背景，不是体积光物理模拟；未测试手机性能或真实摄像头。

## 最新修正：接触积雪即飞溅、12000 颗雪粒（参数以本节为准）

本次只修改 `js/config.js`、`js/intro.js`、`js/intro-snow.js`、`js/scene.js` 和本文档。下落路径、下落主星特效与镜头路径保持原样；未修改手势、许愿、照片模块，未新增依赖、提交或推送。

飞溅不再等到 5.2 秒的下降终点后再等待 0.12 秒。`intro.js` 的 `introBoundaries()` 根据现有下降曲线与积雪表面高度求交，目前约在 4.7353 秒接触积雪。该时刻作为 `impactAge=0`，中心粒子立即向外、向上响应；外围只保留极短的收缩感。这里是路径与高度阈值求交，不是刚体物理碰撞。

集中参数在 `js/config.js`：

| 配置位置 | 当前值 | 作用 |
| --- | --- | --- |
| `INTRO_VISUAL.impact.count` | 12000 | 积雪与飞溅共用粒子数，原为 4800 |
| `impact.radius` | 9 | 初始积雪与最终地面旋流半径；爆炸实际可扩散更远 |
| `impact.contactHeight` | 0.22 | 相对树底的接触高度，决定触发时刻 |
| `impact.horizontalSpeed / kick` | 21 / 14.5 | 水平爆散速度、基础向上力度 |
| `impact.gravity / drag` | 10.5 / 0.9 | 回落重力、水平速度衰减 |
| `impact.highFraction / highVortexDelay` | 0.26 / 0.65 秒 | 高抛雪粒比例及其延后进入旋流的时间 |
| `INTRO_CONFIG.transition.compress / burst` | 0.08 / 0 秒 | 外围收缩时长、释放等待时间 |
| `transition.vortexStart / vortexReady` | 0.85 / 2.7 秒 | 相对接触时刻的旋流捕获区间，高抛层额外延后 |
| `transition.lift` | 2.5 秒 | 相对接触时刻启动主星螺旋上升 |

`transition.crown/finish` 仍相对原下降结束时刻计算，分别在开场 18.9/20.7 秒完成。相机拉远起点仍为 6.5 秒。同一批粒子通过 `intro-snow.js` 的 `sampleImpactMotion()` 从爆散、回落过渡到旋流；高抛层延后捕获，避免刚喷出就被吸回。

验证：完整浏览器自动播放、重播及开场后的散开/聚合、流星按钮、滚轮缩放通过；主星/相机边界连续性与聚合进度检查通过。另使用固定时间渲染接触前、接触后 16.7/100/300/800 毫秒截图，检查首帧向上和向外位移均为正。浏览器未记录 JavaScript 或 WebGL 错误；存在原有 favicon.ico 404。未测试实际摄像头或手机性能，12000 颗飞溅粒子增加了渲染负担。

本轮参考 three-nebula（MIT）的 `src/emitter/Emitter.ts` 与 `src/initializer/Rate.ts` 中发射更新与发射量组织方式，未复制代码或引入库：

- https://github.com/creativelifeform/three-nebula/blob/master/src/emitter/Emitter.ts
- https://github.com/creativelifeform/three-nebula/blob/master/src/initializer/Rate.ts

## 上一轮记录：五层下落主星、强飞溅与连续旋流

本轮新增 `js/falling-star.js`，修改 `js/config.js`、`js/intro.js`、`js/intro-snow.js`、`js/shaders.js`、`js/scene.js` 及本文档。其他文件没有在本轮修改；Git 中其他未提交差异来自之前阶段。

### 来源与接入方式

没有安装新库，没有复制第三方实现代码。参考机制后使用项目现有 Three.js r160、BufferGeometry 和 ShaderMaterial 自行实现：

- Three.js 官方独立粒子属性示例（MIT）：https://github.com/mrdoob/three.js/blob/r160/examples/webgl_buffergeometry_custom_attributes_particles.html 。借鉴独立尺寸、相位和着色器属性的组织方式。
- three-nebula（MIT）：https://github.com/creativelifeform/three-nebula 。参考 `src/behaviour/Vortex.ts`、`CurlNoise.ts` 中的涡流与扰动思路。本项目采用简化切向插值和多频正弦扰动，并非导入 CurlNoise 算法。
- three.quarks（MIT）：https://github.com/Alchemist0823/three.quarks 。参考多发射层、生命周期和随寿命衰减的结构；未安装、未升级 Three.js。

### 主星参数

`js/config.js` 的 `FALLING_STAR` 只控制下落主星：

- `innerCount/outerCount/trailCapacity`：内外层粒子数与拖尾池容量。
- `coreSize/coreOpacity/pulseHz/pulseAmount`：星核尺寸、亮度、呼吸频率与幅度。
- `rotationSpeed/wobble`：主星星芒转速、摆动幅度。
- `orbitSpeed/drift/innerRadius/outerRadius`：独立绕核速度、漂移和分层范围。
- `particleSize/haloStrength/twinkleHz`：颗粒尺寸、外围光晕亮度、颗粒闪烁频率。
- `emissionRate/trailLife/scatterRange/scatterFraction`：每秒发射量、尾迹寿命、散落范围、随机散落粒子比例。

内外层粒子各自有随机轨道、倾角、速度、相位与大小，独立闪烁；尾迹从实际路径采样并施加速度差、侧向扰动及寿命衰减。下落主体在落地后 0.35 秒内与原领航星交接，尾迹自然衰减。重播清空池状态。Bloom 沿用 `VISUAL_CONFIG.bloom`，未整体加亮场景。

### 碰撞与统一时间轴

时间集中在 `INTRO_CONFIG.transition`，全部相对落地时刻（下落仍为 5.2 秒）：

| 配置 | 秒 | 作用 |
| --- | --- | --- |
| `compress` | 0.18 | 积雪收缩完成；接触当帧开始响应 |
| `burst` | 0.12 | 开始释放，和收缩末段重叠 |
| `vortexStart` | 0.65 | 飞溅开始向贴地旋流过渡 |
| `vortexReady` | 2.4 | 地面旋流成形 |
| `lift` | 2.2 | 同一主星启动螺旋上升 |
| `crown` | 13.7 | 主星到达树顶 |
| `finish` | 15.5 | 收尾结束，整段约 20.7 秒 |

镜头仍使用原有跟随与连续拉远路径。`INTRO_CONFIG.landing/pullback` 控制镜头拉远的延迟/时长；旧 `rise/settle` 不再决定主星上升时刻，以 `transition` 为准。

`INTRO_VISUAL.impact` 调地面积雪与飞溅：`count`（4800）、`radius`、`kick`、`gravity`、`drag`、`contraction`、`arms`（4）、`turns`（1.8）、`rotation`。`intro-snow.js` 中同一批雪粒从积雪收缩、爆开、回落、旋流连续过渡到树形；末段在主树粒子已汇聚时淡出。主树着色器从对应四臂地面分布提取粒子，沿主星上升进度聚合。

地面主树粒子的螺旋形态通过 `uGround` 读取同一组 `impact.radius/arms/turns`，旋转通过 `uTurn` 读取同一组时间与转速，不需修改着色器中的数字。数量参数修改后刷新生效。

### 本轮验证

浏览器完整播放并检查 JavaScript 与 WebGL 错误、重播、开场后散开/聚合、流星按钮与缩放；数值检查时间轴边界的主星、相机连续性及聚合进度。实际摄像头和手机硬件尚未测试。只修改开场，未修改手势、许愿、照片模块，无新增依赖、无推送。

## 本轮：开场主星与积雪碰撞

本轮仅修改开场视觉；照片、许愿、手势模块未修改。

- `js/effects.js`：主星持续脉动、独立星芒旋转、浅蓝光晕和环绕碎钻；尾迹按秒发射并沿运动路径采样，带随机散落和寿命衰减。修正循环粒子池因初始包围球造成的尾迹裁剪。
- `js/intro.js`：弧形下降至 `[0, TREE_BASE_Y, 0]`，相机跟随中保留画面内的斜向运动；螺旋半径从零连续展开，再收至树顶。
- 新增 `js/intro-snow.js`：开场积雪的沉积、接触波、弹起、重力回落与向心旋聚。使用同一批粒子进行状态过渡，不依赖物理引擎。
- `js/veil.js`：开场雪花增加下落速度、横向风及深度漂移；开场结束后恢复日常速度。
- `js/shaders.js`：星海在 reveal 为零时完全隐藏；开场树形星尘从地面附近起步。
- `js/scene.js`：接入积雪状态、中心落地事件、主星动画时间；上升前隐藏树身薄纱，保留原有后续交互。

集中参数在 `js/config.js` 的 `INTRO_VISUAL`：

| 参数组 | 可调项目 |
| --- | --- |
| `star` | `size` 大小、`pulseHz` 脉动频率、`pulseAmount` 脉动幅度、`rotation` 星芒旋转速度、`halo` 外围光晕亮度、`satellites` 环绕碎钻数量 |
| `trail` | `rate` 每秒发射数、`life` 寿命/拖尾长度、`spread` 散落速度、`twinkleHz` 微闪频率 |
| `snow` | `speed` 开场下落速度倍率、`wind` 横向风速、`sway` 摆动幅度 |
| `impact` | `count` 地面雪粒数、`radius` 积雪范围、`kick` 飞溅力度、`gravity` 重力、`drag` 横向阻力、`gatherDelay` 向心聚集延迟 |

`INTRO_CONFIG.startX/startHeight/curve` 调下降路径；`spiralOpen` 调中心螺旋展开进度区间。镜头跟随与拉远控制在 `js/intro.js` 的 `follow`、`followTarget`、`cameraPosition` 和 `cameraTarget`。Bloom 参数仍为 `VISUAL_CONFIG.bloom`。粒子数量在加载时分配，修改后需刷新页面。

本副本基于 diamond-starlight-tree，保留原项目许可证、手势框架和粒子视觉。原始项目位于相邻的 diamond-starlight-tree 文件夹。

## 本地预览

无需 npm 安装或构建。在本目录执行：

```powershell
python -m http.server 8002 --bind 127.0.0.1
```

浏览器打开 http://localhost:8002/。页面自动播放开场，可使用页面重播按钮再次观看。修改后若浏览器仍显示旧内容，使用 Ctrl+F5。

## 阶段一：雪白与浅蓝

- `js/config.js`：`THEMES` 中的 `treeColors`、`bgTop/bgMid/bgBot`、`accent`、`seaCrest/seaMid/seaDeep`、`ribbonColor`、`starTint` 统一白蓝；保留原主题键，四个入口改为不同白蓝配比。
- `js/config.js`：`VISUAL_CONFIG.exposure` 和 `VISUAL_CONFIG.bloom` 控制曝光与 Bloom 强度、半径和阈值。
- `js/scene.js`：WebGL 场景渐变背景、主题与 Bloom 应用。
- `js/shaders.js`：保留原钻石星芒，调整独立微闪节奏。
- `js/effects.js`、`js/veil.js`：流星、烟花、雪花和星星统一冷白蓝。
- `style.css`、`index.html`、`js/interact.js`、`js/gestures.js`：界面配色与主题提示文字同步；手势判定算法保留。

## 阶段二：同一颗主星贯穿开场

新增 `js/intro.js`，使用 `sampleIntro()` 统一采样主星、相机、星海和聚合进度；`introBoundaries()` 计算阶段边界。

所有时长在 `js/config.js` 的 `INTRO_CONFIG` 中，单位为秒：

| 配置 | 时长 | 效果 |
| --- | --- | --- |
| fall | 5.2 | 背景雪花飘落，相机跟随主星下降 |
| landing | 1.3 | 主星落地停留、唤醒星海 |
| pullback | 3.6 | 相机拉远，显露星海与散落星尘 |
| rise | 8.8 | 同一颗星沿原版螺旋上升，粒子渐进聚合成树 |
| settle | 1.8 | 主星衔接树顶星，光晕收尾 |

总计约 20.7 秒。`startHeight` 控制起始高度。相机与主星路径在 `js/intro.js`，原有领航星的材质和尾迹在 `js/effects.js`。

- `js/scene.js`：驱动时间轴、星海、树顶星、相机和重播。
- `js/shaders.js`：`aScatter` 与 `uPresence` 配合 `uGrow`，让分散星尘实际插值汇聚为树形。
- `js/veil.js`：背景雪花的密度、远近层次与六角晶体形态。
- `js/interact.js`、`style.css`：开场期间暂缓手势与镜头拖拽、调整标题显示，结束后恢复交互。

## 验证与范围

已检查时间轴各阶段边界的位置连续性、聚合进度范围及单调性；使用本地 Chrome 完整播放并检查重播、聚合/散开、流星按钮与开场后的缩放，未发现 JavaScript 运行错误或着色器编译错误。尚未用真实摄像头手势或手机硬件验收。原有 favicon 请求返回 404，不影响动画。

本次不包含阶段三的照片替换/许愿持久化，也不包含阶段四的移动端性能档位及 Bloom 降级开关。现有照片与原许愿功能保留，等待下一阶段确认。

改动未提交、未推送。自定义分支：`codex/white-blue-star-intro`；origin 指向本地原始仓库。
# 雪地与环形松林预览（2026-11-30）

新增 `js/winter-landscape.js` 生成冷蓝雪坡与一整圈远景松树剪影；`js/scene.js` 将地形和松林挂到世界场景，绕树转动时能看到不同方向。没有月亮。中央地面压低，给现有落地积雪、飞溅和粒子漩涡留出空间。

在 `js/config.js` 的 `WINTER_LANDSCAPE` 调整：`forestInnerRadius` / `forestOuterRadius` 控制松林离中心的距离，`forestCount` / `pineHeight` 控制密度和轮廓，`hillHeight` / `snowShadow` / `snowLight` 调整雪坡起伏与明暗。

只借鉴 [Three.js 实例化渲染](https://threejs.org/docs/pages/InstancedMesh.html)（MIT）的批量绘制方式。雪地和松形由项目程序生成，未引入地形库、外部素材或新依赖。

极光交界用更宽的空间渐变（`AURORA.floorFeather`），并压低亮边（`AURORA.rim`）；极光仍固定在高空。林线后增加独立的冷蓝空气层（`WINTER_LANDSCAPE.horizonHaze / horizonHazeStrength`），并微抬雪坡亮度。落地前镜头沿用 Three.js 四元数插值（MIT），只把 `INTRO_CONFIG.cameraFollow.landingBlendDuration` 从 0.95 秒拉长到 1.6 秒；触地时刻不变。

触地跟随复修：`js/intro-camera.js` 将地面镜头交接移到触地之后并让跟随弹簧持续更新。`js/scene.js` 使用跟随位置与目标计算旋转，最终画面只混合一次两组镜头的位置和旋转。交接时长仍在 `INTRO_CONFIG.cameraFollow.landingBlendDuration`。


雪地改用冷蓝阴影和银蓝坡面，树脚留较暗的底色。雪坡颜色由 `WINTER_LANDSCAPE.snowShadow / snowLight / clearingLight` 控制。保留 `distantForest` 生成后排黑松，撤掉山脊和额外的远层极光。


2026-11-30：按用户要求撤回本次树脚星尘漩涡试验，恢复原来的粒子螺旋星海。保留之前的雪地、黑松、极光及镜头调整。


## 2026-11-30 · 满地粒子雪与局部冲击

新增 `js/ground-snow.js`：整片粒子雪合并为一个 BufferGeometry/Points，桌面 72000 颗、窄屏或触摸设备 28000 颗。地形高度共享 `winter-landscape.js` 的 heightAt，叠加厚度、细小起伏和深浅雪粒；按同一片连续密度场采样；落点附近与周围密度接近，仅远处平滑变稀，不再单独加密中心。雪粒位置和随机种子初始化一次，每帧仅更新 uniform，不逐帧回传整片顶点。

碰撞使用 intro.js 的 impactAge，同帧给落点半径内的实际雪粒施加不同的径向与向上初速度。Shader 解析计算线性空气阻力、重力和落地摩擦，再按高度错开接入原有螺旋/成树时间轴。外围积雪持续存在；参与成树的粒子淡出后，落点雪床逐渐补回。重播沿用原时钟复位，不分配新粒子池。

底层 Mesh 改为 MeshStandardMaterial，metalness=0、roughness=0.98，通过独立 layer 1 的 HemisphereLight 补光，不影响其他对象。保留原树脚银河星海、主星飞行特效、相机、极光、远景松林、手势、照片和许愿。

参数集中于 `js/config.js` 的 GROUND_SNOW：desktopCount/mobileCount、nearRadius/distantDensity、thickness/relief/grainDepth、white/blue/opacity/brightness、size/maxPixels、twinkleHz/twinkleStrength/breatheAmplitude、impactRadius/radialSpeed/kick/gravity/airDrag/groundFriction/craterDepth/vortexBlend。共同时间轴仍在 INTRO_CONFIG.transition；漩涡 arms/turns/rotation 仍读取 INTRO_VISUAL.impact。旧 groundSnow 与 impact.count 为兼容保留，不再控制本次地面渲染。

js/intro-snow.js 保留原采样函数及入口名称，场景入口改为委托 GPU 雪地。js/intro.js 仅将碰撞高度改为 thickness-groundDrop（默认仍为 0.22），未修改下落路径或相机算法。

参考 Three.js r160 官方 webgl_points_sprites、webgl_custom_attributes_points（MIT）的批处理与逐粒子属性组织方法；新的雪堆分布、冲击和衔接 Shader 在本项目独立编写，无新增依赖。浏览器验证使用软件渲染，不作为真实设备 60fps 证明。

预览：http://127.0.0.1:6933/?v=particle-snow-1 ，按 R 重播。

用户复查修正：撤掉中心额外加密层。impactRadius 只筛选受冲击粒子，不参与雪地生成密度；nearRadius 控制大范围均匀雪域的尺度、distantDensity 控制远景保底密度。避免落点区域出现明显的密集圆盘。

## 2026-11-30 · 回退到地面雪粒放大版本

按用户要求，恢复 before-tree-finale-20261130 的配置、开场、螺旋线、枝叶与效果代码，并恢复立体星修改前的 veil.js。仅保留地面雪粒放大：GROUND_SNOW.size=[0.08,0.21]、maxPixels=14；原连续雪域密度、冲击飞溅、极光、镜头、松林等此前实现保留。撤回之后的树体放大、变速上升、光带改造、彩色挂饰、树身配色与登顶新星爆、立体树顶星。后加的 tree-ornaments.js、crown-burst.js 已移出活动项目；回退前完整项目文件备份（不含 .git/node_modules）位于项目外的 winter-concepts/saved-before-rollback-20261130-213338。回退未改 Git 历史；随后按用户要求提交此版本至其 GitHub 仓库。


## 2026-11-30 · 改为直接复制参考螺旋火花

用户明确要求直接使用参考原代码。js/rise-trail.js替换上一版近似算法：TRAIL_VERT、EMBER_VERT、POINT_FRAG三段Shader从用户christmas-tree.html逐字提取，不添加自制线段拖尾；接入处仅将EMBER_VERT地面高度0.04替换为当前TREE_BASE_Y+0.04。原漂移、下落初速度、阻力1.6、重力1.4、0.9至2.3秒火花寿命、闪烁及透明度算法均保留。桌面采用原solo数量9000星尘+7000火花，手机3200+2500。

出生位置改用当前白色TubeGeometry使用的ribbonCurve.getPointAt，并按当前grow匹配进度，避免粒子与白线不重合。重播和形态隐藏仍接入现有时钟。RISE_TRAIL只保留有效的数量与color配置；运动/透明度参数位于rise-trail.js原Shader内。GROUND_SNOW.brightness从0.8降至0.6，粒子大小密度、天空飘雪、冲击运动与树亮度不变。来源许可说明见THIRD_PARTY_NOTICES.md，无新增库，尚未推送。

## 2026-11-30 · 参考上升拖尾、扩大登顶爆发与低机位

新增js/rise-trail.js，适配用户HTML的TRAIL_VERT/EMBER_VERT。GPU按出生时间计算星尘漂移、掉落火花阻力重力、亮度衰减和末段闪烁。位置由当前starPositionAt采样，读取同一开场时钟；只在螺旋上升及其短暂余辉阶段显示，重播自动复位，切换其他形态隐藏。不修改下落拖尾或连续螺旋。桌面6000星尘+1800火花，手机2200+650，用一个BufferGeometry和一次Points绘制。

配置集中于RISE_TRAIL：count/mobileCount、emberCount/mobileEmberCount、life、drift/fallSpeed、opacity、size/maxPixels、emberGravity/emberDrag、color/emberColor。js/scene.js接入update。

REFERENCE_FX.crownRadius从15增至20，crownParticles从7000增至9600，手机2800增至3600，继续使用世界水平双层扩散。ORBIT_CAMERA.groundClearance从1.8降至0.6，groundBlend从0.9降至0.45，沿地面滑动方案及原拖动范围保留。来源见THIRD_PARTY_NOTICES.md，未新增依赖。尚未提交或推送。

## 2026-11-30 · 自由观察改为沿地面滑动

按用户确认撤回新增的俯仰范围收紧，ORBIT_CAMERA.minPitch恢复原值-0.42，maxPitch仍为原值0.55。取消保持球面半径的抬升修正；自由相机先完整计算原始轨道位置，只对接近地面时的Y坐标作软碰撞修正，XZ坐标及输入俯仰值不受碰撞影响，因此继续拖动时可沿地面移动。接触区采用连续一阶导数的分段二次过渡，groundBlend=0.9控制提前过渡距离，groundClearance=1.8控制雪面以上安全距离，离开接触区立即恢复原轨道，无额外碰撞惯性或弹回。开场镜头不变。仅修改js/config.js、js/scene.js及本文档，无新增依赖。

## 2026-11-30 · 自由观察防止穿地

按用户确认，在js/config.js新增ORBIT_CAMERA配置：minPitch=-0.18、maxPitch=0.55、minZoom=15、maxZoom=40、groundClearance=1.8。js/interact.js拖动与滚轮读取同一范围；js/scene.js在缓动前再次约束目标，防止其他输入绕过边界。开场结束后的自由观察对相机当前位置采样heightAt，加雪层厚度与安全间距，必要时保持观察半径沿球面上提相机，并复核新位置地形高度。左右360度环绕与现有缓动保留，开场镜头不变。无新增依赖或第三方代码，尚未推送GitHub。

## 2026-11-30 · 极光紫粉色与交叠层次

按用户确认，仅修改js/config.js和js/aurora.js的极光表现：绿色主体保留，紫色改为#9674ff、violetMix=0.48，新增粉色#ef87c5、pinkMix=0.34。颜色沿各层不同相位的褶皱与高度带混入光幕本身，取代独立叠加的紫色亮斑，避免整片天空泛白。

六层光幕从后向前合成，在前层下缘与主体覆盖区适度衰减后层贡献（layerSeparation=0.38），并略微区分各层亮度；rim=0.2加强柔和边缘。参数集中于AURORA的violet/pink、violetMix/pinkMix、layerSeparation和rim。层数、布局、运动速度、天空世界坐标、山体、相机、树和烟花保持原配置。沿用现有着色器独立调整，未引入新库或新第三方代码。

## 2026-11-30 · 参考样式与环绕天空补充

本轮最终参数：树高17.6、底部半径7.2；主螺旋采用TubeGeometry而非依赖WebGL线宽，TREE_STYLE.ribbonThickness=0.028，透明度0.45，保持清晰连续轨迹。彩色球体与枝条随树半径一起展开。地面雪粒size=[0.08,0.21]、maxPixels=14保持原值。

远山使用带前后坡面与顶点明暗的闭合网格，降低山脊频率和亮度；三层高度16.1/20.7/25.3，比上一版提高15%。参数在WINTER_LANDSCAPE.ridges。山体在固定天空球内，遮挡极光下沿。

极光改为共用同一套亮度计算的六层光幕，取消独立低层强度。不同倾斜、相位和速度驱动光幕轮廓交错飘动，内部保留束状光纹；绿色主色，青蓝过渡、局部紫色。交叠亮度按覆盖量压缩。参数在AURORA：layers（当前Shader上限8）、baseHeight/layerRise/height、sway/ribbonTilt/ribbonDrift、intensity/overlapCompression、blueMix/violetMix。天空保持世界坐标固定，不跟随相机。

js/reference-effects.js适配用户提供HTML的烟花拖尾、粒子运动与登顶双层金色扩散。烟花爆心改为世界坐标中围绕树的360度分布，用错开的方位角与小随机扰动减少连续重复方向；保留调用方传入的指定爆心。REFERENCE_FX.distributionRadius/heightRange/angleStep/angleJitter控制分布；automaticDelay/automaticInterval控制自动节奏；crownRadius/crownParticles控制登顶爆发。未新增库，未修改下落相机、碰撞时间轴、手势、照片或许愿逻辑。当前改动尚未提交或推送。

## 2026-11-30 · 按用户提供 HTML 适配树与背景

基于地面雪粒放大后的已保存版本，直接适配 christmas-tree.html 的彩色玻璃球高光算法、连续细螺旋进度着色器。新增 js/tree-ornaments.js，以一个 InstancedMesh 渲染36颗球，随现有 grow 出现、随树形切换淡出，继承 root 的旋转与视角。

树身降低外圈轻纱和内部雾的占比，增强细针叶，保留冰蓝暗部与银白针尖。螺旋取消额外堆积的粒子，采用0.45透明度的细连续轨迹，前端亮度和沿线微闪烁独立可调。背景加强绿色主色、压低蓝紫占比和远林灰雾，继续使用固定世界坐标的全周极光，未改下落/相机/碰撞和地面雪参数。

参数位于 js/config.js：TREE_ORNAMENTS（数量/半径/间距/色盘/高光/透明度）、TREE_STYLE（螺旋透明度/头部亮度/微闪烁/半径扰动，碎钻与轻纱透明度）、TREE_FOLIAGE（针叶/内部微粒/小灯）、AURORA与WINTER_LANDSCAPE（背景）。保留树顶星、照片、许愿和手势。

原版备份：项目外 winter-concepts/before-reference-style-20261130。预览 http://127.0.0.1:6933/?v=reference-style-1 ，R 重播。


用户补充：背景按参考HTML加入三层远山，恢复其午夜蓝天空和深蓝地面底色。山体固定在世界坐标，以360度闭合轮廓适配环绕视角；半径及高度按参考比例缩放以位于当前天空内部。山体参数在 WINTER_LANDSCAPE.ridges（radius/height/frequency/phase/color），背景颜色在 THEMES.silver.bgTop/bgMid/bgBot 及 WINTER_LANDSCAPE.snowShadow/snowLight/clearingLight。保持树、挂饰、开场相机与已接受的地面粒子雪不变。


## 2026-11-30 · 光晕硬边、水平登顶爆发与极光保色

按用户纠正，落地割裂针对主星光晕而非雪。falling-star.js仅让halo/glow/flare关闭深度测试，避免光学辉光被地面深度截出水平硬边；核心保留遮挡。未修改雪、落点、碰撞或镜头时间轴。

reference-effects.js将登顶爆发放入scene世界坐标，中心由root.localToWorld跟随树顶，方向不继承树身倾斜；移除沿方位的高度斜率与下坠，保留crownThickness=0.06的薄随机厚度。

极光总强度仍0.42，新增AURORA.saturation=1.12、highlightCompression=0.7：合成后轻微提饱和度，使用同一峰值系数压缩全部颜色通道，替代逐通道指数映射，减少高光趋白。没有新增库或外部代码。桌面/手机开场、重播、形态切换与固定天空检查通过；另外捕捉落地前后帧核对光晕，无脚本/着色器/资源错误。尚未推送。

## 2026-12-01 · 光丝底端、连续返树与沉浸星云

新增 js/shape-motion.js，为主碎钻、轻纱、枝叶、彩球和光丝提供共享变形权重、旋绕弧线和星云目标生成。SHAPE_TRANSITION.duration=2.4 秒，以五次缓动控制统一进度，低处粒子稍早归位；在变形中再次切换会从当前权重继续，不重置位置。js/scene.js 的金星和取景也使用相同进度。返树时白色光丝从下往上揭示，避免立即显示整条线。原有下落镜头、手势、许愿和照片逻辑沿用。

js/shaders.js 的光丝底端抬高0.5单位、向树内收拢18%，在最初14%的路径平滑衔接回既有路径，起端透明度渐入。TubeGeometry 的路径参数从弧长还原为实际曲线参数，js/rise-trail.js 采用同一参数采样，避免火花与光丝揭示错位。光丝在星云中舒展为弧形轨迹，保留原几何体和管径。

RING_STYLE.innerBrightness=0.67，按轨道半径对主粒子、轻纱和枝叶共同降低内环透明度，边界平滑过渡；金星和彩球不受该系数影响。内外圈彩球各18颗的分布保持。

NEBULA_STYLE.radius=[4.9,21.2]，最大范围相对原13单位约扩大63%；centerY=4.8、heightScale=0.4，使星尘位于雪面上方。散落星云复用原有36000颗主碎钻、24000颗轻纱、全部枝叶与36颗彩球，不再隐藏这些层。金星移到中心。cameraDistance=14.5，镜头处于星云内部，近、中、远景与镜头后方均有星尘，不为展示完整外轮廓而拉远。保留手动旋转和缩放。

本轮修改 js/config.js、js/shaders.js、js/scene.js、js/foliage.js、js/veil.js、js/tree-ornaments.js、js/rise-trail.js，新增 js/shape-motion.js。新变形代码由本项目实现，无新增运行依赖；参考Three.js自定义属性粒子示例及此前SaturnWebGL的组织思路，未复制其场景代码。既有用户提供HTML的独立许可未确认说明不变。

桌面1600×880与手机390×844浏览器检查通过：完整开场、返树逐帧可见性、彩球数量保持36、两圈各18、星云金星中心、粒子数量一致、变形中途切换无位置重置、近远景分布和镜头位于星云内部。已检查树、星环、返树中间帧和星云截图，无脚本/着色器/资源错误。此结果不等同于真实手机60fps测试。未提交或推送GitHub。

## 2026-12-01 · 彩球分布到内外星环

保留原有36颗玻璃彩球，按交替索引分配到内外两圈，各18颗。两圈等角度分布并错开半个间距，内圈半径由 RING_STYLE.innerOrnamentRadius=[6.2,6.8] 控制，外圈继续使用 ornamentRadius=[10,10.25]。各圈用独立参考半径归一化角速度，同圈保持间距，内圈比外圈转得稍快。树形位置、材质和已有变形过程沿用现有实现。修改 js/config.js、js/tree-ornaments.js；无新依赖、无外部代码复制，继续沿用此前SaturnWebGL（MIT）的轨道组织参考。未提交或推送。

## 2026-11-30 · 雪面细节与完整星环变形

新增 js/snow-surface.js：CPU地形与GPU地面特效共用相同的积雪起伏公式，中心增量为0，保留原碰撞时间和落点。js/winter-landscape.js 增加宽缓雪堆、512像素多尺度雪纹/细颗粒凹凸及粗糙度贴图，保留非金属材质；用低强度定向补光表现起伏。桌面220段、手机128段，手机纹理降为256像素。雪面颜色和主体亮度关系沿用此前确认值。地面螺旋及飞溅转漩涡同步采样新雪面，未修改下落镜头和主星粒子。

新增 js/ring-motion.js：统一轨道目标生成、CPU采样及GLSL轨道运动。内环稍快、外环稍慢，带微小偏心和高度起伏；针叶线段成对映射，避免变成长线。js/shaders.js 的主粒子、js/veil.js 的外围细粒、js/foliage.js 的针叶和灯点均复用原有几何体参与变形。js/tree-ornaments.js 的同一批36颗玻璃球移至外环外缘，统一角速度保持间距；不重新创建或淡出挂饰。少量环粒子带短拖尾。

js/scene.js 统一平滑变形进度；金色树顶星持续可见并移动至星球中心，切回树形后归位。星环默认反向轻倾，避免与当前视线重合成一条亮带。取景随形态平滑调整，竖屏完整展示星环；保留用户旋转和缩放，开场镜头不变。重播重置变形状态。其他形态沿用既有行为。

关键参数均在 js/config.js：WINTER_LANDSCAPE.snowDriftAmplitude/snowDriftScale/snowBumpScale/snowTextureRepeat/snowTextureSize/snowDetailLight 控制雪面；RING_STYLE 的 centerY、tilt、innerBand、outerBand、orbitSpeed、speedPower、waveHeight、waveSpeed、transitionRate 控制星环。ornamentRadius/ornamentScale 控制彩球轨道与尺寸，needleOpacity/pointOpacity/sandOpacity 控制密集细节亮度；trailFraction/trailSeconds 控制少量短拖尾；framePadding 控制取景留白。

参考方向：SaturnWebGL 的GPU轨道组织和粒子土星案例的差速轨道思路。当前轨道/变形/雪纹代码为本项目实现，未复制候选仓库代码，无新运行库。已通过GitHub许可API核实 SaturnWebGL 与 Three.js 均标注MIT；既有用户提供HTML适配代码的许可说明不变。

检查包括桌面与手机尺寸的完整开场、树形到星环及切回的逐帧可见性、星星中心位置、36颗彩球数量、旋转观察、重播、雪面顶点与碰撞高度一致性；已检查实际截图及脚本/着色器/资源错误。地面保护回归覆盖两个缩放距离和四个方位。性能检查不代表真实手机60fps承诺。未提交或推送GitHub。

## 2026-11-30 · 自然雪面、开场落雪与落地飞溅补充

### 后续确认：均匀飘雪与登顶同步烟花

js/veil.js 将不同宽度的随机雪层统一为同一世界雪域，按三维分区生成带随机偏移的粒子。默认14400颗，每列拥有固定世界下落速度；同列高度间距保持自然差异，底部循环保留横坐标，不重新随机扎堆。近景大雪花仍限制占比，保留透视、轻摆和顶部柔化，雪域不跟随镜头。参数集中在 INTRO_VISUAL.snow.distribution（seed、baseCount、width、jitter），范围由 centerX、widthScale、minHeight、maxHeight、depth.farZ/nearZ 控制。

js/scene.js 将登顶的绝对时间传给 js/reference-effects.js：星顶扩散与3朵环绕烟花共享同一时间戳，烟花使用独立的短淡入，不等待原自动烟花延迟。REFERENCE_FX.crownFireworkCount=3、crownFireworkFade=0.07；automaticDelay 仅用于随后的自动烟花。重播清除烟花和登顶状态。

桌面及手机尺寸浏览器检查通过，无脚本、着色器或资源错误。默认雪域64个空间分箱的数量变异系数：初始约0.023，连续运动120秒后约0.027；世界速度检查只有浮点舍入误差。两种尺寸均验证3朵烟花起始时间等于登顶扩散时间。已检查登顶截图、重播及形态切换。新增实现无外部代码复制或新依赖，继续使用现有Three.js MIT依赖。未推送GitHub。

雪面使用粗糙非金属材质和程序化细颗粒凹凸，静止粒子降低透明度和尺寸；碰撞时才显现主要飞溅。雪面高度与中央碰撞高度一致。WINTER_LANDSCAPE 的 snowShadow、snowLight、clearingLight 与 GROUND_SNOW.baseLight 小幅降低，突出树身，未改变树顶星或全局曝光。

新增 GROUND_SNOW.impactExtraCount=2000、mobileImpactExtraCount=800，只在落点周围补充碰撞粒子，平时隐藏；桌面参与飞溅数量由3868增至5868。仍由原碰撞时间触发，保留原重力、阻力及速度差。

地面旋转螺旋改为独立世界地面层，SEA_VERT 按当前世界横坐标采样与雪地相同的地形公式，保留原旋转、揭示和波动；VISUAL_CONFIG.seaSurfaceClearance=0.24，最低距雪面0.04，避免被实体雪面盖住。飞溅过渡漩涡高度也对齐雪面，保持正常深度遮挡。

RISE_TRAIL 的 sizeGain、lightGain、streakTime、streakOpacity 控制增强后的下落火花及短线拖尾。INTRO_VISUAL.snow 的 minHeight=-6、maxHeight=110、topFeather=16 控制预铺高空落雪范围和顶端柔化，世界下落速度未变。

修改涉及 js/config.js、js/winter-landscape.js、js/ground-snow.js、js/scene.js、js/shaders.js、js/rise-trail.js、js/veil.js；无新增依赖。桌面与手机模拟开场、落地、成树、重播和形态切换检查通过，无脚本、着色器或资源错误；已检查首帧、碰撞和最终画面截图。不代表真实设备60fps保证。未推送GitHub。
