# Noelle Lab · 角色图鉴

[打开网页](https://rucichengjilingrenhanyan.github.io/Noelle_lab/)　·　[知更鸟对比](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#robin)

点击顶部头像切换角色。拖动旋转、滚轮缩放、右键平移，手机支持双指缩放和平移。选择知更鸟时，宽屏桌面可点「左右对比」，同时打开 [Robin in C](https://maracchi-konoenmuda.github.io/12-11-2026-Robin-in-C/)。两个查看器的镜头独立控制。窄屏可直接打开原站。

|角色|配布来源|查看方式|
|---|---|---|
|[诺艾尔](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#noelle)|[原版 ZIP](https://activity.hdslb.com/blackboard/static/20240621/d32c2bb79f59192cb072d7bf79b61c6d/ULlGITsyJm.zip)|自动加载或导入|
|[奥黛塔](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#odette)|[原神](https://www.aplaybox.com/details/model/rYV8y6Ai3yyZ)|自动加载多角度动画，导入原版 ZIP 可启用实时 3D|
|[飞霄](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#feixiao)|[崩坏：星穹铁道](https://www.aplaybox.com/details/model/nVopm9KX3HKQ)|默认外套版，自动加载或导入|
|[格莉丝](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#grace)|[绝区零](https://www.aplaybox.com/details/model/BowfeY5JQE7v)|自动加载多角度动画，导入原版 ZIP 可启用实时 3D|
|[知更鸟](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#robin)|[崩坏：星穹铁道](https://www.aplaybox.com/details/model/ZBeEOboYGD6z)|自动加载或导入|
|[知更鸟 · FBX](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#hira)|hiragara · Avatar_Female_Size02_Robin_UI|自动加载多角度动画|

选中诺艾尔或知更鸟后，可从左上角菜单切换版本。「版本对比」可并排查看正面、侧面、背面或面部，点击图片即可切换。对比图为静态渲染。各版本身高、姿势及镜头取景可能略有差异。

### 新增多角度版本

以下版本只发布渲染画面，直接打开即可操作。支持 48 个水平视角、五种表情、待机、挥手、行礼和缩放。原版 ZIP 导入功能仍只适用于原先登记的五个角色包。

- [诺艾尔 · Cyan小萌新](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#cyan) 与 [诺艾尔 · happiness](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#happy) 分别读取各自 PMX。基础贴图相同，happiness 版使用附带的头发与身体光照贴图控制明暗及高光。原模型编辑为神帝宇。
- [知更鸟 · 绝区零常服](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#zzz) 和 [知更鸟 · 绝区零皮肤](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#skin) 来自[绝区零配布包](https://www.aplaybox.com/details/model/K2q20MtF0YNd)，模型编辑为杏子酱Kyouko。
- [知更鸟 · 盐汽水的猫咪](https://rucichengjilingrenhanyan.github.io/Noelle_lab/#salt) 来自[修复版](https://www.aplaybox.com/details/model/I4OFEhRc7dKa)。交互画面使用修复版 PMX 及修订后的脸、肌肤、头发贴图，采用本站着色器。点击「Blender」查看工程全身和面部静帧。使用 Blender 4.3 EEVEE 重新布置镜头和手臂姿态，关闭 MMD 预览描边，并调整头发 UV 与高光节点以消除异常黄块。
- 模型版权归 miHoYo 所有。本项目用于非商业渲染学习，未发布原始模型或贴图。

FBX 版用 Blender 提取骨骼姿势、表情与网格，使用本项目着色器渲染，省略独立的大翅膀与武器。网页只分发渲染结果。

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
