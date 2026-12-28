# 开发与验证

用 Node.js 24 和 npm 在仓库根目录执行 `npm ci`。TypeScript、Vite、Three.js 和浏览器测试驱动都在锁文件中。`package.json` 的 `private` 标记用于防止误发到 npm。

## 从哪读代码

| 入口 | 职责 |
| --- | --- |
| [main.ts](../src/main.ts) · [game.ts](../src/world/game.ts) | 资源预载、默认出生点、键盘与触屏、游戏循环、存档 |
| [scenes/index.ts](../src/scenes/index.ts) · [world/types.ts](../src/world/types.ts) | 场景构造函数与地点 ID，包含 79 个固定地点和 1 个车厢 |
| [world/layout.ts](../src/world/layout.ts) · [world/seam.ts](../src/world/seam.ts) | 局部坐标、地区平面、连接端点、门槛与跨界 |
| [city/](../src/city/) · [world/stream.ts](../src/world/stream.ts) | 路面、街区、建筑、车辆、邻区预载和分块卸载 |
| [engine/](../src/engine/) | 几何、灯光、遮挡、镜头和后处理。`sight.ts` 管理可见性，`view.ts` 管理构图与绘制 |
| [world/itinerary.ts](../src/world/itinerary.ts) · [world/traffic.ts](../src/world/traffic.ts) | 五个可出站车站、换乘、行车与开关门 |
| [ui/](../src/ui/) | 整套界面，见下面的[界面](#界面) |
| [world/sound.ts](../src/world/sound.ts) · [world/gig.ts](../src/world/gig.ts) | Web Audio 混音、采样、环境声、舞台演奏与节奏判定 |

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动仅本机访问的开发服务。使用终端打印的地址 |
| `npm run check` | 执行类型检查，包含未使用的局部声明 |
| `npm test` | 运行 Node 测试，覆盖交互、行走、列车、相机、建筑、声学和资源完整性 |
| `npm run build` | 类型检查后构建静态站点，写入 `dist/` |
| `npm run preview` | 本机预览上一次生产构建 |
| `npm run lan` | 在内存中构建并监听局域网 5192 端口，方便用手机试玩。用 Ctrl+C 结束 |

局域网预览仅在主动运行 `lan` 时启用。多块网卡时，根据命令显示的名称指定接口，如 `npm run lan -- "Wi-Fi"`。仅在可信网络上使用。文件变更后会重新构建，浏览器保留上一次成功版本，直到新版本就绪。地址加 `?live=0` 可停用刷新提示。

## 浏览器检查

需要安装 Chrome，或将 `TEST_BROWSER` 设为 `msedge` 使用 Edge。`playwright-core` 不负责下载浏览器。先运行 `npm run build`，再按需选择检查。脚本会自动开启并关闭临时服务。`test:map` 和 `atlas:survey` 直接读取开发源码。

```sh
npm run test:smoke -- --media
npm run test:map
npm run test:packets
npm run test:walk -- venue
```

- `test:smoke` 从项目子目录打开生产构建，操作移动、声音、两套角色图、时段、地图和舞台。`--media` 额外逐个解码图片和音频。
- `test:map` 重新测绘全部场景，对照已提交的数据，检查多种窗口尺寸下的点击与搜索，并计算所有固定地点之间的路线。
- `test:packets` 用真实 Worker 生成场景和街区分块，再在主线程重放。可限定天气和地点，例如 `npm run test:packets -- rain "^home:land$"`。
- `test:walk` 的位置参数依次为路线、报告名、画面宽度、检查模式和画质。例子见下表。可用 `TEST_URL` 让穿行与分块检查连接到自己已启动的服务。

| 目标 | 命令 |
| --- | --- |
| 卧室、壁橱、客厅与出门 | `npm run test:walk -- homeReview house 1280 strict 1` |
| 商店街到舞台往返 | `npm run test:walk -- venue club 1280 strict 1` |
| 上学与回家 | `npm run test:walk -- commute school 1280 probe,rail 1` |
| 从片濑到岛上再返回 | `npm run test:walk -- island coast 1280 probe 1` |
| 单独检查帧时间 | `npm run test:walk -- venue timing 1280 budget 1` |

路线定义在 [routes.mjs](../scripts/routes.mjs) 和 [island-walk.mjs](../scripts/island-walk.mjs)。`rail` 额外记录车厢内的相机方向，便于区分换乘时的坐标变化和可见旋转。`strict` 的图像读回会影响帧率。报告和异常帧写在 `.qa/`，不会随代码提交。如何判断告警见[实机验收路线](PLAYTEST.md)。

更细的画面检查可在构建后单独运行。`node scripts/seam-motion.mjs` 跟踪玄关、楼梯、走廊和卧室的固定点。`node scripts/resolve-layers.mjs` 对比相同机位下不同绘制方式的颜色与深度结果。

## 界面

界面叫“街上的字”：标题、菜单和地名是立在场景里的像素立体字，其余都画在同一张粗格画布上，再放大到窗口大小。

| 入口 | 职责 |
| --- | --- |
| [hud.ts](../src/ui/hud.ts) | 界面的总入口。每帧按 `before`（镜头之后、画面之前）和 `frame`（画面之后）各走一次，按 `game.panel` 换页 |
| [pages/](../src/ui/pages/) | 一页一个文件：标题、街上、菜单、手册、拍照、对话、车票、合奏、得分、设置、载入。大地图是 [atlasPanel.ts](../src/ui/atlasPanel.ts)，沿线全图由 [region.ts](../src/ui/region.ts) 按窗口大小现画 |
| [pix.ts](../src/ui/pix.ts) · [kit.ts](../src/ui/kit.ts) | 像素画布 `Stage`、调色板、字、纸张和键帽。漫游时画面高 360 格，对话和提示 400 格，竖屏宽 300 格 |
| [hands.ts](../src/ui/hands.ts) | 画出来的每个按钮上都盖着一个透明的真按钮，键盘、读屏软件和手指都用它 |
| [stand/](../src/ui/stand/) | 场景里的立体字、菜单那条马路、海堤和换场景时的遮挡。`front.ts` 把它们画在最后，场景里的东西挡不住 |
| [marks.ts](../src/ui/marks.ts) · [minimap.ts](../src/ui/minimap.ts) · [corner.ts](../src/ui/corner.ts) | 门口的箭头、可调查的亮点、E 键提示、小地图和左下角的头像 |
| [world/ahead.ts](../src/world/ahead.ts) | 四个人沿海堤走的时候，分小步造好下一个地点 |
| [world/revive.ts](../src/world/revive.ts) | 显卡中断后重新载入，回到原来的位置 |

改界面时留意四点：

- 一页里只用一种格子大小。两种像素密度挨在一起会很显眼。
- 每种画法（渐变、裁剪、混合）在 Chrome 里第一次使用都要编译，最长约 0.1 秒。`hud.warm()` 在载入画面后面先各画一次。新增画法时一并加进去，方块坐标取整。
- 新加的字要在字体里。改过文案后运行 `python scripts/fonts.py <原始字体目录>` 重新裁剪，依赖 `fonttools` 和 `brotli`，原始字体的出处写在脚本开头。
- 改过页面后跑 `npm run test:map` 和 `npm run test:smoke`，再看一遍竖屏手机、横屏手机和 1024×768。

## 修改场景和资源

### 街区与地图

1. 在 [types.ts](../src/world/types.ts)、[scenes/index.ts](../src/scenes/index.ts) 和 [stops.ts](../src/world/stops.ts) 同步地点标识、构造函数、菜单与说明。给每个地点提供一张同名 `public/views/<id>.webp` 卡片，当前尺寸为 704×396。
2. 校准相邻空间的入口、方向、宽度、地面高度与落脚点。修改室内轮廓、交互点或卡片后，运行 `npm run atlas:survey`，检查生成的 [cartographyFloors.ts](../src/ui/cartographyFloors.ts) 差异，再运行 `npm run test:map`。地图是照着实景画的，街面或室内变了就运行 `npm run atlas:pictures`（可跟街区名，如 `-- enoshima`；加 `rooms` 只画室内）重画，新增或移动回忆后运行 `npm run atlas:memories`。两者都需要独立显卡，会改写 `public/` 里的图片和 `src/ui/` 里对应的清单。
3. [worker.ts](../src/world/worker.ts) 生成网格，[packet.ts](../src/engine/packet.ts) 在主线程校验批次和遮挡分组。重放可跳过几何生成，但必须以相同顺序注册每一个可见性分组。重新构建后跑 `test:packets` 并实走修改过的街区。
4. 走不到的地方也会进画面：街区尽头用 [outskirts.ts](../src/city/outskirts.ts) 接上道路、房屋和树林，不要让地面停在半空。房屋挡住人物时会剖开，露出 [closure.ts](../src/city/closure.ts) 画的平面；只是屋顶太靠近镜头、并没有挡住人物的，在地块上写 `yields`（人会停留的范围），由 [underLens.ts](../src/city/underLens.ts) 让它让开。

### 角色与环境

[castLayout.ts](../src/engine/castLayout.ts) 统一管理可用服装和帧映射。16 个基础角色加 25 组服装，组成 41 对图集。

| 目录 | 文件规格与用途 |
| --- | --- |
| `public/cast/<key>.png` | 默认像素图集。每格 48×48，16 列、24 行，整张 768×1152 |
| `public/cast/detail-<key>.webp` | 按需加载的原图版。无损 WebP，每格 288×288，8 列。行数和左右朝向由 `detailLayout` 决定 |
| `public/art/` | 海报、天空、店铺、树冠、室内物件、宠物及水面数据。`ripple` 与 `shoal` 按数值纹理读取 |
| `public/views/` | 游戏地图卡片。README 复用其中三张 |
| `public/maps/` | 平面地图。`<街区>-<每米格数>.webp` 的每一格存一个色号，颜色写在 [mapInk.ts](../src/ui/mapInk.ts)，四个时段各一套，改配色不用重画。`<街区>-s<每米格数>.webp` 是缩小的街区，摆在沿线全图里，海岸、河流、山林和铁路由 [region.ts](../src/ui/region.ts) 画。`in-<楼层>-<每米格数>.webp` 是室内，自带颜色。每张图的位置和尺寸记在生成的 [mapSheets.ts](../src/ui/mapSheets.ts) |
| `public/memories/` | 回忆手册的图片，每个街区一张，每格 152×100 |

[art.ts](../src/engine/art.ts) 的 `preloadTextures` 列出随游戏启动加载的纹理。`npm test` 会对照纹理、角色、地图、音频和声明文件清单检查 `public/`，避免误带试稿或漏交成品。

更新一组角色时，两种模式都要覆盖同一组动作。图集已可直接使用，原始生成画布、试稿和依赖私有输入的制图脚本不在仓库中。

### 音频

[soundFiles.ts](../src/world/soundFiles.ts) 列出 5 首配乐与 59 个音效、环境和乐器采样。`footfalls.ts` 判断落脚材质，`stepAcoustics.ts` 区分房间和室外空间。石面、木板、榻榻米、沙地和湿地各有四个脚步采样。更换文件后先跑 `npm test`，再构建并执行 `npm run test:smoke -- --media`，最后戴耳机走一遍室内外路线。
