# Third-party notices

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

2026-11-29 用户提供了一个单文件粒子圣诞树页面作为树形参考。`js/tree-form.js` 与 `js/foliage.js` 中的造树方法改编自该文件：分层下垂枝条的生成、沿枝条扁平体积散布短针叶线段、内部薄雾、沿螺旋排布小灯，以及 mulberry32 可复现随机数。坐标系、参数、配色、着色器的生长/散开动画以及与本项目碎钻粒子的衔接为本项目实现；没有使用该文件的音乐、字体、文字、烟花或场景代码。

该文件内没有作者署名或许可声明。在公开发布或分发本仓库之前，需要确认该页面的来源与许可；如无法确认，应将这两个文件替换为独立实现。


## 地面粒子雪实现参考（2026-11-30）

借鉴 Three.js r160 官方示例的 Points 批处理和自定义粒子属性组织方式：
- https://github.com/mrdoob/three.js/blob/r160/examples/webgl_points_sprites.html
- https://github.com/mrdoob/three.js/blob/r160/examples/webgl_custom_attributes_points.html
- MIT license: https://github.com/mrdoob/three.js/blob/r160/LICENSE

没有引入新库、素材或复制示例的运动逻辑；雪堆采样、解析冲击/摩擦、漩涡和成树过渡 Shader 为本项目编写。Three.js 现有许可继续适用。
