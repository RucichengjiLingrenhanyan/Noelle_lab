# Noelle Lab · 角色图鉴

[打开网页](https://rucichengjilingrenhanyan.github.io/Noelle_lab/)　·　[知更鸟对比](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#robin)

点击顶部头像切换角色。拖动旋转、滚轮缩放、右键平移，手机支持双指缩放和平移。选择知更鸟时，宽屏桌面可点「左右对比」，同时打开 [Robin in C](https://maracchi-konoenmuda.github.io/12-11-2026-Robin-in-C/)。两个查看器的镜头独立控制。窄屏可直接打开原站。

|角色|配布来源|进入实时模式|
|---|---|---|
|[诺艾尔](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#noelle)|[原版 ZIP](https://activity.hdslb.com/blackboard/static/20240621/d32c2bb79f59192cb072d7bf79b61c6d/ULlGITsyJm.zip)|自动加载或导入|
|[奥黛塔](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#odette)|[原神](https://www.aplaybox.com/details/model/rYV8y6Ai3yyZ)|自动加载多角度动画，导入原版 ZIP 可启用实时 3D|
|[飞霄](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#feixiao)|[崩坏：星穹铁道](https://www.aplaybox.com/details/model/nVopm9KX3HKQ)|默认外套版，自动加载或导入|
|[格莉丝](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#grace)|[绝区零](https://www.aplaybox.com/details/model/BowfeY5JQE7v)|自动加载多角度动画，导入原版 ZIP 可启用实时 3D|
|[知更鸟](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#robin)|[崩坏：星穹铁道](https://www.aplaybox.com/details/model/ZBeEOboYGD6z)|自动加载或导入|
|[知更鸟 · FBX](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#hira)|hiragara · Avatar_Female_Size02_Robin_UI|自动加载多角度动画|

选中知更鸟后，左上角的版本菜单可在星穹铁道原版与 hiragara 版之间切换。FBX 版用 Blender 提取骨骼姿势、表情与网格，使用本项目着色器渲染，省略独立的大翅膀与武器。网页只分发渲染结果。

## 文件与隐私

五个角色均有 24 角度渲染预览。实时模式需 WebGL 2、WebAssembly 和受支持的原始 ZIP。部分角色由浏览器直接访问 B 站活动资源，网络不可用时可手动选择本地文件。模之屋下载可能需要其账号。保持原包，无需解压或重新打包。一次可选择多个 ZIP。文件在浏览器内校验 SHA-256、解析和缓存，不上传。清除此站点的存储可删除本地缓存。

## 开发与部署

在仓库根目录运行 `python -m http.server 3100 --directory docs`，访问 http://localhost:3100/ 。GitHub Pages 使用 main 分支 /docs 目录。修改 C 代码后使用 Zig 0.13.0 执行 `sh build.sh` 并提交生成的 docs/view.wasm。

- docs/catalog.js 记录支持的包版本及 ZIP 条目索引。docs/parse.js 和 docs/model.js 解析 PMX、组形态键和 TGA，按模型名称映射骨骼。
- src/view.c 和 src/motion.h 实现相机、表情、蒙皮、骨骼动作、注视与简化弹簧。动作由程序生成，没有导入原站的动作库或完整布料碰撞。
- docs/app.js 实现 WebGL2 材质、描边和 PCF 阴影。软件渲染默认关闭实时阴影，可手动开启。
- docs/views 仅包含渲染图。原始 PMX、贴图与模型包不在仓库内。

项目沿用 [Robin in C](https://github.com/maracchi-konoenmuda/12-11-2026-Robin-in-C) 的部分相机及交互代码，详见 LICENSE 和 NOTICE。角色及美术作品版权归原权利人，遵守各配布包规则，禁止二次配布和商业使用。

### 多角度动画

奥黛塔和格莉丝首次访问会自动显示预渲染的待机动画。左右拖动可查看 48 个水平视角，支持缩放、平移、自动旋转、五种正面表情、挥手和行礼。动作会回到正面，旋转时切换为静态姿势。docs/motion.js 只读取 docs/motion 下的 WebP 渲染画面。完整骨骼、俯仰、注视、物理和光照调节需导入对应 ZIP，浏览器保留缓存后会优先加载实时模式。

旋转视图为 1408 × 2560，面部为 1600 × 1600，待机和动作动画为 880 × 1600。待机时放大会自动切换至更高清的静态视图。
