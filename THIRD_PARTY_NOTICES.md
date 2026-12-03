# Third-party notices

## Jewel palettes, frosted controls and joined-finger input · 2026-12-03

GitHub-first research checked [shadcn/ui](https://github.com/shadcn-ui/ui) (129,850 stars / 418 subscribers), [Liquid Glass React](https://github.com/rdev/liquid-glass-react) (6,856 / 31), and [Radix Colors](https://github.com/radix-ui/colors) (1,762 / 10), all MIT. Reviewed shadcn's [sidebar implementation](https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/ui/sidebar.tsx), Liquid Glass React's [material implementation](https://github.com/rdev/liquid-glass-react/blob/master/src/index.tsx) and Radix [dark color scales](https://github.com/radix-ui/colors/blob/main/src/dark.ts). These inform grouping, focus states, layered translucency, blur/saturation, rim lighting and restrained green/rose/gold ramps. The CSS surfaces and project palettes are authored for the existing static page; no React, displacement filter, external asset or copied component is bundled.

Checked [MediaPipe](https://github.com/google-ai-edge/mediapipe) (38,000 stars / 530 subscribers, Apache-2.0) and its official [hand landmark definition](https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/python/solutions/hands.py). The existing bundled hand model remains; joined index/middle recognition uses a project-authored normalized perpendicular-spacing gate. The meteor speed/elevation adjustment extends the existing Magic UI/Three.js adaptation documented below.

## Fixed distant meteor sky · 2026-12-03

Rechecked the official Three.js [background implementation](https://github.com/mrdoob/three.js/blob/r160/src/renderers/webgl/WebGLBackground.js) and [cube background vertex shader](https://github.com/mrdoob/three.js/blob/r160/src/renderers/shaders/ShaderLib/cube.glsl.js), MIT. GitHub API review: 120,132 stars / 2,539 subscribers. Background depth projection informs rendering a fixed distant layer beyond the foreground far plane. Meteor world coordinates, uniform distance/velocity/width scaling, whole-lifetime altitude constraints and the soft lower-viewport visibility limit are project-authored; no external code, asset or browser dependency is added. This supersedes the earlier camera-translation-following meteor layer; aurora geometry is unchanged.

## Static Pages publishing · 2026-12-03

Uses the official GitHub [static site workflow](https://github.com/actions/starter-workflows/blob/main/pages/static.yml) pattern with [checkout](https://github.com/actions/checkout), [configure-pages](https://github.com/actions/configure-pages), [upload-pages-artifact](https://github.com/actions/upload-pages-artifact) and [deploy-pages](https://github.com/actions/deploy-pages), all MIT and executed only in CI. References are pinned to reviewed release commits. This replaces the legacy Jekyll Docker build after a registry download failure; no browser dependency is added.


## Mobile particle framing and distant sky stability · 2026-12-03

Reviewed official Three.js r160 [point sizing](https://github.com/mrdoob/three.js/blob/r160/src/renderers/shaders/ShaderLib/points.glsl.js), [WebGL background](https://github.com/mrdoob/three.js/blob/r160/src/renderers/webgl/WebGLBackground.js) and [curve implementation](https://github.com/mrdoob/three.js/blob/r160/src/extras/curves/CatmullRomCurve3.js), and Drei [Bounds](https://github.com/pmndrs/drei/blob/master/src/core/Bounds.tsx), all MIT. GitHub API counts at review: Three.js 120,079 stars / 2,538 subscribers; Drei 10,224 / 50. References inform perspective size attenuation, portrait fit and camera-translation cancellation for a far background. Responsive profiles, analytic arm curves and clock separation are project-authored; no source or dependency added. Existing Magic UI meteor references and licensing remain below.

## Golden shower composition, arm curls and local aurora correction · 2026-12-03

Continues the Magic UI Meteors (MIT) adaptation documented below, using the existing Three.js instanced mesh. Opening convoy composition derives from this project's existing Christmas-star entry velocity and camera sight line. Continuous intro scheduling, gold/champagne color tuning, radial arm-height curls and the hue-preserving low-chroma aurora mask are local adaptations; no additional package or third-party asset is introduced. Existing curve/galaxy and aurora source notices remain applicable. The temporary mint-color replacement was withdrawn after user feedback.

## Straight meteor adaptation · 2026-12-03

Adapted the linear translation and fading head/tail pattern from [Magic UI Meteors](https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/meteors.tsx) and its [documented linear keyframes](https://github.com/magicuidesign/magicui/blob/main/apps/www/content/docs/components/meteors.mdx). GitHub API review: 23,821 stars / 50 subscribers; MIT. Official Three.js has 120,078 stars / 2,538 subscribers (MIT); focused meteor repositories were less popular. Magic UI's React component and CSS are not installed verbatim: the translation and gradient pattern are adapted into the existing world-space instanced shader; local horizon constraints, finite cue scheduling and intro synchronization are project integration. This is a stylized meteor effect, not an astronomical simulation.

Magic UI license (retained for the adaptation):

MIT License

Copyright (c) Magic UI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Sky flow and crown viewport composition · 2026-12-03

Reviewed official Three.js [PerspectiveCamera](https://github.com/mrdoob/three.js/blob/dev/src/cameras/PerspectiveCamera.js) and [Vector3](https://github.com/mrdoob/three.js/blob/dev/src/math/Vector3.js) (MIT) for camera projection, aspect ratio, world/view transforms and projected-coordinate verification. The project uses its bundled r160 projection matrix and world transforms; no newer camera API, copied source or dependency is added. Full-lifetime sky altitude constraints and first-round firework anchors/clearance are project-authored. Random subsequent fireworks retain the existing effect implementation and its prior notices.

## V-sign, spatial arm layout and long sky trails · 2026-12-02

Reviewed the official [Three.js instanced billboard example](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_buffergeometry_instancing_billboards.html) (MIT) and [Drei Trail source](https://github.com/pmndrs/drei/blob/master/src/core/Trail.tsx) (MIT), particularly per-instance shader attributes, world-space trail positions and attenuation. GitHub API review returned 120,067 stars / 2,538 subscribers for Three.js and 10,224 / 50 for Drei; MediaPipe returned 37,990 / 530 (Apache-2.0). Focused meteor searches returned low-star demonstrations and did not establish a popular drop-in meteor package. Project-authored changes retain the existing Three.js and MediaPipe bundles; no Drei, React, meshline, copied source or new asset is added. Balanced spatial arm coordinates and V-sign classification use the current project's geometry and landmark pipeline.

## Music-driven intro · 2026-12-02

An experimental reactivity preview reviewed the official [Three.js WebAudio visualizer](https://github.com/mrdoob/three.js/blob/dev/examples/webaudio_visualizer.html), MIT. At the user's request, visual music reactivity, its fixed-song envelope and generator, and per-frame frequency extraction were subsequently removed. Existing playback output/unlock and audio controls remain. No example source or new dependency is bundled. Background music and intro timing remain.

Reviewed [Anime.js](https://github.com/juliangarnier/anime) (MIT; timeline/time seeking), [Howler.js](https://github.com/goldfire/howler.js) (MIT; media playback, seek and autoplay unlock) and [wavesurfer.js](https://github.com/katspaugh/wavesurfer.js) (BSD-3-Clause; waveform and Regions cue marking). GitHub API counts at review: 75,317 / 25,476 / 10,488 stars and 790 / 351 / 164 watchers respectively. The implementation uses native HTMLAudioElement and the existing animation sampler. The audio-clock adapter and monotonic interpolation are project-authored; no source from these libraries is copied or distributed, and no new browser dependency is added. Cue candidates were measured from the supplied audio's onset envelope; hardware output latency and perceptual musical emphasis still require listening on the target device.

`assets/audio/mr-broken-heart.mp3` is a playback transcode of a FLAC supplied by the user: 松下優也 / Yuya Matsushita, Mr. "Broken Heart", album アイアムミー, duration 218.383673 seconds. FFmpeg/libmp3lame was used outside the repository to produce 192 kbps stereo MP3 at the original 44.1 kHz sample rate, without cutting or speed changes. The original FLAC and conversion executable are not bundled. No recording license was supplied; this audio is not licensed under the repository's MIT code license. This notice makes no claim of public redistribution rights.

After requesting a tighter opening and ascent around song second 9, the user approved the locally generated crown candidate at 16.698 seconds. Current contact and ascent cues are 6.795 and 9.121 seconds, with intermediate ascent cues at 11.747, 12.679 and 15.154 seconds. These are measured attack candidates and user-directed timing choices, not an automatic claim that a loudness peak identifies a chorus. The full animation is retimed without trimming the recording or animation phases.

## Two-hand camera controls and nebula contrast · 2026-12-01

Reviewed the official [MediaPipe HandLandmarker web implementation](https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/tasks/web/vision/hand_landmarker/hand_landmarker.ts) (Apache-2.0) for VIDEO mode, detectForVideo and numHands; this project retains its already bundled MediaPipe runtime/model. Also compared [TensorFlow.js hand-pose-detection](https://github.com/tensorflow/tfjs-models/tree/master/hand-pose-detection) (Apache-2.0); it was not added. The official [Three.js custom-attribute particles](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_buffergeometry_custom_attributes_particles.html) (MIT) informs per-particle sizing and color. Gesture classification, temporal arbitration, camera mapping and nebula tuning are project-authored; no external gesture or effect code was copied and no dependency was added.

## Frame-work reduction and softer nebula ends · 2026-12-01

GitHub references: the official Three.js [WebGLRenderer](https://github.com/mrdoob/three.js/blob/dev/src/renderers/WebGLRenderer.js) and [custom-attribute particle example](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_buffergeometry_custom_attributes_particles.html), both MIT. The repository's bundled Three.js r160 implementation was also checked for compileAsync and its material traversal behavior. Shader warmup, static versus dynamic buffer handling and GPU particle attributes inform this optimization. Snow motion uses a project-authored factorization of the existing sinusoidal CPU update, preserving its accumulated per-frame movement. The softer nebula tip envelope references the already documented threejs-galaxy-shader conceptually; no external source was copied and no dependency was added.

## Shared rising path and spatial arm tangents · 2026-12-01

The official [Three.js Curve source](https://github.com/mrdoob/three.js/blob/dev/src/extras/core/Curve.js) (MIT) informed the use of one analytic getPoint function with arc-length mapping for TubeGeometry. The project-authored spiral sampler preserves the existing star motion and is shared by the ribbon and embers. Spatial nebula tip slopes and their smooth outer blend are project implementations using the previously documented galaxy references. No new dependency or external source code was copied.

## Tangerine greeting and reference handwriting animation · 2026-12-01

`assets/fonts/Tangerine.ttf` is extracted unchanged from the embedded Tangerine font in the user-supplied `christmas-tree.html`. Tangerine is licensed under the SIL Open Font License 1.1; `assets/fonts/Tangerine-OFL.txt` contains its license and copyright, sourced from [Google Fonts Tangerine](https://github.com/google/fonts/tree/main/ofl/tangerine).

The latest `js/greeting-title.js` replaces the supplied HTML's canvas writing algorithm with project-authored HTML/CSS word animation. The local Tangerine font remains unchanged. Title appearance shares the crown boundary with the star burst: faint ink becomes focused with slight scale settling, followed by a restrained champagne reflection clipped to the live text. Late font loading starts a full reveal; replay resets it. At the user's explicit request, this title effect plays even when the system requests reduced motion. No title image, canvas texture or new animation dependency is used.

Conceptual animation references: [Anime.js](https://github.com/juliangarnier/anime), [Motion](https://github.com/motiondivision/motion), and [Codrops ScrollBlurTypography](https://github.com/codrops/ScrollBlurTypography), all MIT. Their timeline, stagger and blur-reveal concepts informed the design; no source code from these repositories is copied or bundled. The independent license uncertainty for other earlier adaptations of the supplied HTML remains unchanged.

## Spatial nebula burst and ring globe lighting · 2026-12-01

Conceptual references: [threejs-galaxy-shader](https://github.com/AmitDigga/threejs-galaxy-shader) (MIT), [SaturnWebGL](https://github.com/adelmassimo/SaturnWebGL) (MIT), [three-nebula](https://github.com/creativelifeform/three-nebula) (MIT, repository license checked via GitHub API), and the official Three.js custom-attribute particles example (MIT). These inform arm distributions, orbital motion and the radial-release/deceleration model. The shared release path, ambient-height redistribution, globe rim/directional lighting and moving ring clusters are project implementations. No code was copied from these repositories and no library was installed. Earlier notices concerning the separately supplied HTML still apply.

## Bidirectional stardust handoff · 2026-12-01

This revision keeps the solid tube at its tree coordinates and hands off to existing four-target particles in both directions. Ring particles fill separated annular bands; nebula particles emphasize irregular galactic arms. These changes are project implementations using the previously documented MIT conceptual references, threejs-galaxy-shader and the official Three.js custom-attribute particles example. No new external source was copied, no dependency was added, and the supplied HTML's separate license uncertainty remains unchanged.

## Four-shape ribbon and galactic dust · 2026-11-30

Conceptual references: [threejs-galaxy-shader](https://github.com/AmitDigga/threejs-galaxy-shader) (MIT, LICENSE checked) for geometry/shader separation, noisy spiral-arm distribution and time-based flow; [Three.js custom-attribute particles example](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_buffergeometry_custom_attributes_particles.html) (MIT). The four-way morph, ribbon/dust handoff, local ring exposure controls and near-camera ornament fading are project implementations. No source from these candidate repositories was copied and no package was added. These notices do not change the unidentified license status of the previously supplied HTML's custom scene code.

## Rising spiral trail adaptation · 2026-11-30

Final revision requested by the user: TRAIL_VERT, EMBER_VERT and POINT_FRAG are copied verbatim from the supplied HTML into js/rise-trail.js. EMBER_VERT's ground threshold is replaced only when constructing the material to match this scene's TREE_BASE_Y. Ribbon-path sampling, clock/reset integration and mobile particle counts are local integration; the original shader motion, lifetime, size, alpha and flicker are retained. The custom scene-code license remains unidentified.

`js/rise-trail.js` adapts the user-supplied `C:/Users/zjc/Downloads/christmas-tree.html` TRAIL_VERT and EMBER_VERT motion, initial flash, drag/gravity, fading and late flicker. Birth positions use this project's starPositionAt and intro clock; deterministic batched attributes, finite lifetimes and mobile counts are local integration. The supplied page's scene-code license is not identified; Three.js MIT does not establish a license for that page's custom shaders. No additional library, music or font is included.

## Incoming meteor and extended tail references

The incoming quintic Hermite path, continuous flight perturbation and extended
particle-tail lifecycle are project-local implementations; no third-party source
was copied and no dependency was added. Conceptual references (Three.js, MIT):

- Curve distance/tangent sampling: https://threejs.org/docs/pages/Curve.html
- Independent particle velocity, size and lifetime example: https://github.com/mrdoob/three.js/blob/dev/examples/webgpu_particles.html
- License: https://github.com/mrdoob/three.js/blob/dev/LICENSE

The WebGPU example is a design reference only; this project retains its existing
WebGL renderer. The entry curve uses endpoint position/velocity/acceleration
constraints to preserve the existing descent and impact timing.

## Cinematic opening camera references

`js/intro-camera.js` is an original, exact critically damped spring implementation.
No additional library is bundled. The following MIT-licensed sources informed
the design (smooth follow with velocity state, delta-time damping, path look-ahead):

- camera-controls math utilities: https://github.com/yomotsu/camera-controls/blob/dev/src/utils/math-utils.ts
- camera-controls license: https://github.com/yomotsu/camera-controls/blob/dev/LICENSE
- Three.js MathUtils.damp: https://threejs.org/docs/pages/MathUtils.html
- Three.js spline camera lookAhead example: https://github.com/mrdoob/three.js/blob/dev/examples/webgl_geometry_extrude_splines.html
- Three.js license: https://github.com/mrdoob/three.js/blob/dev/LICENSE

No source code from camera-controls was copied. Existing Three.js is reused
for view matrices and quaternion interpolation; the world-space aurora and snow
are not moved by the camera controller.

The curtain and rib shading in `js/aurora.js` is adapted from Aurora Noël,
`src/sky.js`: https://github.com/wdaaaa/aurora-noel

The fold-concentration and variable ray-height shading is adapted from Borealis,
`desktop/plugin.js`: https://github.com/Adolanium/hermes-borealis

Both are licensed under the MIT License. Geometry, world-space placement,
timeline integration and controls were adapted for this project.

## Aurora Noël

MIT License

Copyright (c) 2026 wdaaaa

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Borealis

MIT License

Copyright (c) 2026 Adolanium

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


## 用户提供的参考页面 christmas-tree.html（作者与许可未知）

2026-11-29 用户提供了一个单文件粒子圣诞树页面作为树形参考。`js/tree-form.js` 与 `js/foliage.js` 中的造树方法改编自该文件：分层下垂枝条的生成、沿枝条扁平体积散布短针叶线段、内部薄雾、沿螺旋排布小灯，以及 mulberry32 可复现随机数。坐标系、参数、配色、着色器的生长/散开动画以及与本项目碎钻粒子的衔接为本项目实现；此前没有使用该文件的音乐、字体、文字、烟花或场景代码；2026-11-30 的进一步适配见下节。

该文件内没有作者署名或许可声明。在公开发布或分发本仓库之前，需要确认该页面的来源与许可；如无法确认，应将这两个文件替换为独立实现。


## 地面粒子雪实现参考（2026-11-30）

借鉴 Three.js r160 官方示例的 Points 批处理和自定义粒子属性组织方式：
- https://github.com/mrdoob/three.js/blob/r160/examples/webgl_points_sprites.html
- https://github.com/mrdoob/three.js/blob/r160/examples/webgl_custom_attributes_points.html
- MIT license: https://github.com/mrdoob/three.js/blob/r160/LICENSE

没有引入新库、素材或复制示例的运动逻辑；雪堆采样、解析冲击/摩擦、漩涡和成树过渡 Shader 为本项目编写。Three.js 现有许可继续适用。


## 2026-11-30 · 用户提供参考页面的彩球与螺旋适配

来源为用户本机 `C:/Users/zjc/Downloads/christmas-tree.html`，用户明确要求直接使用其中的实现。该页面自写场景代码的作者和许可未标明，不能把其中 Three.js 的 MIT 声明当作整个页面的许可。

- `js/tree-ornaments.js` 的球体 Fresnel 边缘、下缘着色和镜面高光算法直接适配自该页面 BAUBLE_VERT/BAUBLE_FRAG。实例坐标改用当前枝条，支持现有树根旋转、成树/散开和重播。
- `js/scene.js` 的主螺旋着色器直接适配自 RIBBON_VERT，保留进度显露、前沿亮度和沿线微闪烁，旋转由当前 root 负责。
- `js/aurora.js` 借用原页面 GLSL_AURORA 的低位光幕分层、衰减和细射线思路，改为周期角度噪声，环绕世界天空，避免平面边界与旋转视角问题。
- 使用其 ice 色盘（银白冰蓝树、彩球、绿色极光）作为配色参考。天空沿用项目原有固定世界坐标的全周天空，不复制原页面的单方向背景平面。
- 初次适配没有引入内嵌音乐、字体、代码编辑器外观、山体、标题或烟花。随后按用户要求加入山体及烟花，见下文。

保留上文对参考页面许可未明的说明；上述自写场景代码不宣称属于 Three.js MIT 授权。现有 Three.js 依赖及官方示例仍为 MIT，无新增库。

后续适配：js/reference-effects.js直接改编用户提供HTML中的fwShader、Fireworks、RING_VERT及相应片元着色器，用于烟花与登顶双层金色粒子扩散。接入当前场景时间、树高、重播及手势触发；烟花环绕分布由本项目另行实现。主螺旋使用现有Three.js的TubeGeometry扩展为有实际厚度的轨迹。六层极光轮廓运动、交叠亮度压缩及配色控制在当前天空着色器中实现。参考页面场景代码的独立许可仍未确认，未引入其音乐、字体或编辑器UI。


2026-11-30 用户进一步明确要求包含参考页面的山体背景。`js/winter-landscape.js` 直接改编 RIDGES / ridgeHeight 的三层正弦山形轮廓与原始色盘；为兼容当前360度观看及110单位天空半径，将其映射到固定世界坐标的闭合山脊，按原高度/距离比例缩放。`js/aurora.js` 使用其天空渐变分段阈值，默认色盘改用原 ice 的 sky 与 ground。未采用参考页音乐、字体或编辑器UI。上述参考页面的场景代码仍未确认单独许可。

2026-11-30 火花拖尾补充：js/rise-trail.js 的 TRAIL_VERT、EMBER_VERT、POINT_FRAG 源于用户提供 HTML 的同名实现；当前版本已适配螺旋坐标、尺寸与亮度增益，并新增 aLag 及 LineSegments 短拖尾，不再是未修改的原样复制。该参考页的独立许可仍未确认。自然雪面噪声纹理、局部额外飞溅、世界地面高度对齐及高空落雪预铺为当前项目调整，未引入新库；现有 Three.js 依赖继续适用其 MIT 许可。

2026-11-30 星环与雪面质量补充：检索参考包括 [SaturnWebGL](https://github.com/adelmassimo/SaturnWebGL)（其LICENSE经GitHub API核实为MIT）以及粒子土星轨道案例。js/ring-motion.js 的差速轨道、各现有粒子层的连续变形、彩球保持间距及 js/snow-surface.js 的共享积雪公式由本项目实现，没有复制这些候选仓库代码或引入其依赖。Three.js 官方 bumpmap/instancing 示例作为技术方向参考，当前 Three.js 库继续适用MIT。此前用户提供 HTML 的挂饰着色及其他代码适配来源与许可未明说明保持有效。

2026-12-01 共享形态变形与沉浸星云补充：参考 [Three.js 自定义属性粒子示例](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_buffergeometry_custom_attributes_particles.html)、[TubeGeometry](https://threejs.org/docs/pages/TubeGeometry.html) 与 [Curve](https://threejs.org/docs/pages/Curve.html) 的几何和属性组织方式；Three.js 使用 MIT 许可。新增 js/shape-motion.js 及本次目标分布、局部亮度和有限时长变形为本项目实现，没有复制候选示例代码或引入新库。既有参考HTML适配代码的来源与许可说明继续有效。

## Nebula inward-arm refinement · 2026-12-01

The inward convergence, wider arm sampling and larger ambient points are original changes to the current BufferGeometry/ShaderMaterial implementation. They continue to use the previously documented MIT conceptual references; no external source code or dependency was added.

## Pending gesture and distant-sky refinements · 2026-12-02

Research checked the existing major upstream projects via GitHub API: [MediaPipe](https://github.com/google-ai-edge/mediapipe) (Apache-2.0; 37,990 Stars / 530 subscribers at lookup) and [Three.js](https://github.com/mrdoob/three.js) (MIT; 120,056 Stars / 2,538 subscribers at lookup). Popularity is contextual, not a dependency-selection requirement.

- MediaPipe [Hand Landmarker web documentation](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js) and its landmark output inform the existing hand tracking integration. The revised open-palm zoom latch, midpoint steering, fist-release guard and thumb classification are project implementations, with no new vision dependency.
- Three.js [InstancedBufferGeometry](https://github.com/mrdoob/three.js/blob/r160/src/core/InstancedBufferGeometry.js) and [custom particle attributes example](https://github.com/mrdoob/three.js/blob/r160/examples/webgl_buffergeometry_custom_attributes_particles.html) inform batched rendering. `sky-meteors.js` spherical trajectories, procedural streak shading, and the shared nebula distribution refinements are original project code. No external visual assets, effect source code or additional library were imported.
