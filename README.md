# Baby Song Point Reading Kit

给宝宝制作 Super Simple Songs 点读材料的本地项目。当前版本聚焦英文 SSS 资源，包含资源索引、点读贴编号映射、封面打印 PDF、HTML 浏览页和整理脚本。

## 环境准备

### macOS

确保以下工具已安装：

```bash
# Node.js（v18+）
node --version

# yt-dlp
pip install yt-dlp

# ffmpeg / ffprobe
brew install ffmpeg

# sips（macOS 自带，用于图片规范化）
```

### Windows

确保以下工具已安装并加入 **PATH**：

| 工具 | 用途 | 安装方式 |
|------|------|----------|
| **Node.js** | 运行脚本 | [官网下载](https://nodejs.org/) |
| **yt-dlp** | 下载 YouTube 音频 | `pip install yt-dlp` 或 [GitHub Releases](https://github.com/yt-dlp/yt-dlp/releases) |
| **ffmpeg** | 音频格式转换 | [官网下载](https://ffmpeg.org/download.html) |
| **ffprobe** | 音频完整性校验 | 与 ffmpeg 捆绑安装 |

**快速检测**：

```bash
# 运行环境检测脚本（推荐）
node scripts/check_env.js

# 或手动验证
yt-dlp --version
ffmpeg -version
ffprobe -version
```

**可选依赖（推荐安装）**：

```bash
npm install sharp
```

`sharp` 用于 Windows 上的封面图片规范化。如果不安装，脚本会跳过图片转换并给出警告，但其他功能正常。

## 当前内容

- 资源数量：518 首 Super Simple Songs
- 点读贴编号：`REC1201` 到 `REC1718`
- 点读映射：`point_reading/mapping/point_reading_mapping.csv`
- 打印 PDF：
  - `point_reading/print/sss_covers_4cm_a4.pdf`
  - `point_reading/print/sss_covers_5cm_a4.pdf`
- HTML 索引：`index.html`
- 打印封面：`point_reading/covers/print_jpg/`
- 原始封面：`point_reading/covers/original/`

## 不提交到 Git 的内容

本地音源文件不会同步到 Git：

- `audio/`
- `point_reading/DIYAUDIO/`
- 所有常见音频后缀：`*.mp3`、`*.m4a`、`*.wav`、`*.aac`、`*.flac`、`*.ogg`

这些文件用于本地点读笔制作，但不适合放进代码仓库。克隆仓库后如需完整本地体验，需要把自有音频放回 `audio/english_sss/`，再重新生成点读包。

## 本地查看

启动静态服务：

```bash
node scripts/serve_static.js 8787
```

打开：

```text
http://127.0.0.1:8787/index.html
```

HTML 页面可以分页查看资源、封面、点读贴编号和本地音频状态。只有本机存在音频文件时，页面里的播放器才能直接播放。

启动效果：

![Super Simple Songs Resource Index](docs/images/service-preview.jpg)

## 重新生成点读包

在本地音频已经存在的前提下运行：

```bash
node scripts/prepare_point_reading.js
node scripts/sync_local_audio_status.js
node scripts/build_resource_index.js --index-only
```

**Windows 用户注意**：`prepare_point_reading.js` 在 Windows 上会优先使用 `sharp` 进行封面图片规范化。如果未安装 `sharp`，会跳过图片转换并提示警告，但音频复制、PDF 生成等其他步骤不受影响。

生成结果包括：

- `point_reading/DIYAUDIO/REC1201.mp3` 到 `REC1718.mp3`
- `point_reading/covers/original/REC1201...REC1718.jpg`
- `point_reading/covers/print_jpg/REC1201...REC1718.jpg`
- `point_reading/print/*.pdf`
- `point_reading/mapping/*`
- 更新后的 `catalog/resources_full.json` 和 `index.html`

## 版权说明

Super Simple Songs 的音频、视频、官方封面和相关素材归其权利方所有。本项目用于个人整理和点读材料制作；音频文件不进入 Git。仓库中保留的封面和索引用于本地打印/管理，公开分发前请自行确认授权边界。
