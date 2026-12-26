# 项目说明与第三方声明

《放课后残响》是非官方同人项目。《孤独摇滚！》（ぼっち・ざ・ろっく！）的原作、角色设定、名称和相关标识归各自权利人所有。可参考[动画官方网站](https://bocchi.rocks/)。

## 代码许可

[MIT 许可证](LICENSE) 仅适用于项目作者有权授权的代码，包括游戏逻辑、渲染、界面、工具、构建配置与测试中的相应代码。使用这些代码时，请保留许可证中的版权和许可声明。

本项目的 MIT 授权不涵盖角色及其形象、名称与标识、美术、音频、剧情和对白、文档、会话摘录、参考资料或第三方内容。即使这些内容出现在源文件或构建产物中，授权范围也相同。第三方组件按各自许可证使用。

The MIT license applies only to code the project author has the right to license. It excludes characters, artwork, audio, narrative text, documentation, prompt excerpts, reference material and third-party content, including any embedded in source files or builds.

## 素材来源

- `public/art/`、`public/cast/`、`public/views/` 与 `public/audio/` 是游戏使用的成品。角色图像的制作使用了 GPT Image、像素量化和逐帧调整。部分配乐和音效使用了 OpenAI Sound，也保留了原工程中仍在用的声音采样。地图卡片来自游戏画面。
- 地形和街区设计参考日本国土地理院[地理院地图](https://maps.gsi.go.jp/)与[标高瓦片](https://maps.gsi.go.jp/development/ichiran.html#dem)，已按游戏空间进行取样、压缩和调整。其他资料线索见[场景校对表](docs/LOCATIONS.md)。

## 随构建分发的第三方组件

| 内容 | 来源与许可文本 |
| --- | --- |
| Three.js | [three](https://github.com/mrdoob/three.js) · [MIT](public/licenses/three.txt) |
| Archivo Black 字体 | [Archivo Black](https://github.com/Omnibus-Type/ArchivoBlack) · [SIL Open Font License 1.1](public/licenses/archivo-black.txt) |
| Barlow Condensed 字体 | [Barlow](https://github.com/jpt/barlow) · [SIL Open Font License 1.1](public/licenses/barlow-condensed.txt) |

字体通过 Fontsource 安装并由 Vite 打包。本项目的代码许可与适用范围以及上表的第三方许可文本会随构建写入 `dist/licenses/`，请在部署时保留。开发和测试依赖的准确版本见 [package-lock.json](package-lock.json)。
