# 开发交接（2026-12-01）

最新手势：握拳聚树，食指/中指/无名指伸出切星环，张手星云；以上均支持左右和上下移动转视角。双拳保持后拉开放大、靠拢缩小。手势模式暂停自转、轨道运动和鼠标视角输入；退出恢复之前的自转偏好。参数在 GESTURE_CONTROL，纯逻辑在 gesture-input.js，摄像头在 gestures.js。银河旋臂占比76%，环境散星24%，pointScale=1.38；其余增强参数见 NEBULA_STYLE。新流星远空入场方案仍待确认，尚未修改流星。

## 2026-12-01 保存版本

当前版本已包含11月30日至12月1日的后续调整，下文11月29日的视觉描述仅作历史背景。最新实现和参数以 MODIFICATIONS.md 顶部、js/config.js 为准。静态预览方式不变。

- 冬季全周山林背景、多层极光、自然雪面及局部撞击飞溅；螺旋上升火花、登顶金光与烟花同步。
- 主星与36颗彩球在树形、星环、银河、星云之间保留，支持双向及中途反向；实体螺旋只在树形坐标显示，转场交给粒子，避免白带。
- 星云半径30，三臂指向中心主星，内端半径3.2保留中心空隙；72%旋臂、28%环境散星，粒子尺寸倍率1.28。调参在 NEBULA_STYLE。
- 新增模块：js/reference-effects.js、ring-motion.js、rise-trail.js、shape-motion.js、shape-ribbon.js、snow-surface.js、tree-ornaments.js。均需一起保留。
- 本机验证脚本位于仓库外 ../winter-concepts：verify-rise-trail.mjs 与 verify-dust-handoff.mjs 通过；覆盖桌面/竖屏24组形态切换、36组亮部检查、12组中途反向及三臂向心/中心留白。实体手机性能未测。
- 用户提供参考HTML的部分适配代码独立许可未确认；具体来源见 THIRD_PARTY_NOTICES.md，不能把 Three.js 的 MIT 声明当作整个参考页面的许可。

## 当前版本与运行

本仓库是定制版本，基于 Caleb-Freya/diamond-starlight-tree，保留 MIT 许可。最新入口以本文件、README 和 MODIFICATIONS 顶部为准；MODIFICATIONS 后面的历史方案可能已经被替代。

静态 HTML/ES modules 项目，本地预览无需安装依赖或构建。在仓库根目录执行：

```sh
python -m http.server 8932 --bind 127.0.0.1
```

打开 http://127.0.0.1:8932/ ，Ctrl+F5 刷新，R 重播。原先 8002 端口在当前 Windows 环境遇到绑定拒绝，现用 8932。GitHub Pages 尚未启用，不要把原作者在线演示当成本仓库效果。

## 最新视觉与时间轴

2026-11-29 由 Claude 接手，分支 `claude/meteor-and-fir-tree`（本地提交，未推送）。详细说明见 MODIFICATIONS.md 顶部。

- 树身是分层枝叶的冷杉（针叶线段 + 微粒 + 薄雾），枝梢挂霜晶碎钻，一条螺旋光带和三股暖色小灯沿领航星轨迹缠绕；不再是螺旋线树。
- 金色主星是彗星式外观：白热核心、柔光、固定细十字星芒、连续光带拖尾、少量火花；入场到登顶是同一颗星。
- 1.2 秒在画外起飞，16:9 约 2.2 秒从右上角入画（竖屏约 2.9 秒从右侧上部），沿一条弧线减速，3.6 秒并入斜向下落主轨迹；3.1 秒起镜头渐进跟随。
- 约 8.777 秒接触积雪，其后飞溅、漩涡、螺旋上升、成树链路和时长不变，约 24.3 秒结束。

## 代码定位

| 文件 | 职责与调参 |
| --- | --- |
| js/config.js | 所有可调参数：TREE_FOLIAGE（枝叶/小灯）、TREE_STYLE（螺旋光带/霜晶/轻纱）、INTRO_CONFIG（轨迹、entry 入场、cameraFollow 镜头）、FALLING_STAR 与 STAR_STYLE（主星）、THEMES、AURORA、INTRO_VISUAL |
| js/tree-form.js | 枝条骨架与枝叶采样（针叶、霜晶共用） |
| js/foliage.js | 针叶线段、微粒、薄雾、小灯及其着色器和生长动画 |
| js/falling-star.js | 主星头部、光带拖尾、火花；同时导出柔光和星芒贴图给树顶星 |
| js/intro.js | 时间轴采样 sampleIntro、边界 introBoundaries、入场曲线、starPositionAt（拖尾回溯用） |
| js/intro-camera.js | 开场镜头跟随控制器 |
| js/scene.js | 组装场景、驱动时间轴、形态与主题切换 |
| js/effects.js | 上升阶段撒下的星尘、银河雨、烟花、许愿星 |
| js/veil.js | 外圈轻纱、树顶星、世界空间飘雪 |
| js/aurora.js / js/intro-snow.js | 高空极光 / 地面积雪与飞溅 |
| THIRD_PARTY_NOTICES.md | 参考来源、适配说明及许可 |

## 单文件版

`tools/build-single.mjs` 把整个项目打成一个可直接双击打开的 HTML（Three.js、样式、相框图片全部内嵌，约 3 MB）：`npx esbuild --version` 可用的环境下执行 `node tools/build-single.mjs . 圣诞树.html`（需先 `npm i esbuild`）。单文件版不含 MediaPipe 模型，手势控制和 photos 文件夹扫描不可用，其余功能相同。

## 用户明确要求

后续任何视觉、动效、交互、功能修改均先调研：按需求生成关键词，搜索 GitHub/官方示例/CodePen/文档，评估效果、可读性、license、依赖和接入成本；报告候选、借鉴点和预计修改文件，等用户确认再实现。优先小范围适配，不为用库而用库。交付列明来源/许可、改动文件和调参位置。

极光必须固定于世界高空背景，不能跟随相机、不能靠隐藏/淡出模拟离开画面；它随相机高度与构图自然移出和回到顶部。每片雪花的世界下落速度全程固定，视觉速度差来自相机运动。保留自然可见的地面积雪，不移除它来掩盖构图问题。保留手势、照片、现有许愿相关功能；本轮没有实现新的许愿系统。不要重写项目、动 node_modules 或擅自修改依赖版本。推送需用户授权。

## 验证与限制

本轮用无头 Chromium 软件渲染按固定时间步截图检查了横屏和 390×844 竖屏的完整开场、形态与主题切换、重播，控制台无错误。未验证：真实显卡下的亮度和泛光、实时帧率（粒子量明显增加，手机可能吃力）、摄像头手势、照片挂件与新树形的遮挡、连续视频观感。

已知待办：横屏下底部按钮栏仍压住树底；成树画面极光只露出顶部一条；参考页面 christmas-tree.html 的作者与许可未确认，公开发布前需要用户确认。

Codex 时期的验证脚本保存在原开发机的仓库外，不在本仓库内；其中关于入画时刻和轨迹的断言已不适用于新轨迹。
