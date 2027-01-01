<p align="center">
  <img src="docs/icon.png" width="120" alt="Skylark Music" />
</p>

<h1 align="center">Skylark Music · Skylark Music</h1>

<p align="center">基于 <a href="https://github.com/lyswhut/lx-music-desktop">LX Music（lx-music-desktop）</a> v2.12.7 二次开发的桌面音乐播放器，界面与交互参考网易云音乐重做，核心功能完整保留。</p>

![发现音乐](docs/screenshots/01-discover.png)

## 特性

- **网易云音乐视觉**：发现音乐首页、网易云红主题（`#C20C0C`）、浅色侧栏、圆角胶囊控件、细节统一的设置页 / 搜索页 / 歌单 / 排行榜 / 弹窗。
- **发现音乐**：推荐歌单、飙升榜 / 新歌榜 / 原创榜 / 热歌榜 Top5、热搜词、一键随机播放；支持切换音源。
- **播放列表抽屉**：拖拽调整播放顺序（主队列与稍后播放）、行内快捷操作、右键菜单（立即播放 / 下一首播放 / 置顶 / 上移 / 下移 / 移到底部 / 在列表中定位 / 移除）、清空稍后播放。
- **播放体验**：全宽播放条 + 旋转封面、歌词页旋转黑胶唱片、收藏按钮与「我喜欢的音乐」双向同步。
- **核心功能齐全**：多音源搜索（含联想）、歌单、排行榜、我的列表、下载管理、歌词与评论、桌面歌词、自定义音源、数据同步、设置项。
- **独立品牌**：Skylark Music红色黑胶徽标 Logo 与应用图标，独立应用标识与数据目录。

## 界面预览

| 发现音乐 | 播放列表抽屉 | 右键调整顺序 |
| --- | --- | --- |
| ![发现音乐](docs/screenshots/01-discover.png) | ![播放列表](docs/screenshots/09-queue-drawer.png) | ![右键菜单](docs/screenshots/11-queue-context-menu.png) |

| 拖拽排序 | 播放详情 | 排行榜 |
| --- | --- | --- |
| ![拖拽排序](docs/screenshots/10-queue-drag-sort.png) | ![播放详情](docs/screenshots/02-player-detail.png) | ![排行榜](docs/screenshots/03-leaderboard.png) |

| 歌单详情 | 我的列表 | 搜索 |
| --- | --- | --- |
| ![歌单详情](docs/screenshots/06-playlist-detail.png) | ![我的列表](docs/screenshots/05-my-love.png) | ![搜索](docs/screenshots/07-search.png) |

| 精选歌单 | 设置 | 品牌徽标 |
| --- | --- | --- |
| ![精选歌单](docs/screenshots/04-playlist-browse.png) | ![设置](docs/screenshots/08-settings.png) | ![Logo](docs/screenshots/12-brand-logo.png) |

## 下载与安装

前往 [Releases](https://github.com/zrb6666/skylark-music/releases) 下载安装包：

- `Skylark-Music-Setup-v1.1.0-x64.exe`：Windows 10/11 x64 安装版，支持自选安装目录，自动创建桌面与开始菜单快捷方式。
- 安装包未做代码签名，首次运行若被 SmartScreen 拦截，选择「更多信息 → 仍要运行」即可。

> 本软件使用独立的应用标识与数据目录（`%APPDATA%\Skylark Music`），不会读取或覆盖 LX Music 原版的配置与歌单。

## 构建

需要 Node.js 22+ 与 npm（Windows 打包所需 NSIS 工具由 electron-builder 自动准备）。

```bash
# 安装依赖
npm install

# 开发调试（热更新）
npm run dev

# 构建主进程 / 渲染进程 / 桌面歌词 / 预加载脚本产物到 dist/
npm run build

# 打包 Windows x64 安装版（输出到 build/）
node build-config/build-pack.js target=win arch=x64 type=setup
```

说明：

- 国内网络可使用镜像：`ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/`、`ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/`。
- `build-config/build-pack.js` 中已配置 `electronDist` 复用本地 Electron 运行时、关闭 `npmRebuild`（使用依赖自带的预编译 `.node`），无需 Visual Studio 编译环境。
- 应用图标可用 `electron build-config/gen-icons.js` 由内联 SVG 重新生成 PNG 与 `icon.ico`。
- 更新检查读取本仓库 `publish/version.json` 与 GitHub Releases。

## 目录结构

```
src/
  main/            主进程（窗口、托盘、列表存储、同步、更新等）
  preload/         预加载脚本
  renderer/        渲染进程（Vue 3）
    components/layout/   侧栏、播放条、播放详情、播放列表抽屉等
    views/               发现音乐、歌单、排行榜、搜索、设置等页面
  renderer-lyric/  桌面歌词
  common/          公共代码、主题生成、语言包
build-config/      构建与打包配置（webpack / electron-builder）
resources/         图标等资源
publish/           版本信息（更新检查）与更新日志
docs/              README 使用的图标与界面截图
```

## 二次开发说明

- 本项目是 LX Music 的二次开发版本：在原版代码基础上重做界面（网易云音乐风格）、新增发现音乐页与播放列表抽屉（拖拽排序 / 右键菜单 / 稍后播放管理），并更换品牌为Skylark Music（Skylark Music）。
- 与原版的主要差异集中在 `src/renderer` 的界面层、`src/common/theme`、`build-config` 打包配置与 `publish` 版本信息，播放内核、音源 SDK 等核心逻辑与上游保持一致，便于跟随上游更新。

## 说明

- 本项目仅用于学习交流；音乐数据来自各在线音乐平台公开接口，版权归原平台所有，请勿用于商业用途。
- 本项目不内置任何音乐资源或自定义音源，按需在设置中自行配置。
- 界面设计参考网易云音乐，仅为视觉与交互学习，与网易云音乐官方无关。

## 致谢与许可

- 原版：[lyswhut/lx-music-desktop](https://github.com/lyswhut/lx-music-desktop)（LX Music，作者 落雪无痕），遵循 [Apache License 2.0](LICENSE)，本项目延续该许可证并向原作者致谢。
- 二次开发与界面重做：[zrb6666](https://github.com/zrb6666)。
