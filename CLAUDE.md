# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

这是一个本地 Node.js 工具包，用于为幼儿制作 Super Simple Songs (SSS) 点读材料。从 SSS 官网抓取歌曲元数据，生成可打印的封面贴纸、兼容小彼恩点读笔的音频文件，以及本地 HTML 索引页面。

## 技术栈

- **运行时**: Node.js（无外部 npm 依赖，仅使用内置模块）
- **外部工具**: `yt-dlp`（通过 `.venv/bin/yt-dlp`）、`ffmpeg`/`ffprobe`、`sips`（仅 macOS，用于图片规范化）
- **输出**: 静态 HTML、CSV/JSON 目录、可打印 PDF、MP3 音频文件

## 目录结构

```
baby_song/
├── scripts/                          # 所有 Node.js 脚本
│   ├── build_resource_index.js       # 抓取 SSS 官网 → catalog/resources_full.json + index.html
│   ├── prepare_point_reading.js      # 生成点读包（音频、封面、PDF、映射表）
│   ├── sync_local_audio_status.js    # 扫描 audio/ 目录，更新 local_audio_exists
│   ├── verify_audio_integrity.js     # 使用 ffprobe 校验音频文件
│   ├── resolve_youtube_links.js      # 通过 yt-dlp 搜索 + 官网嵌入解析 YouTube URL
│   ├── enrich_youtube_metadata.js    # 重新生成 youtube_query / youtube_search_url 字段
│   ├── download_authorized_youtube_audio.js  # 使用 yt-dlp 下载已授权的 YouTube 音频
│   ├── focus_sss_youtube.js        # 移除非英语资源，仅保留 SSS
│   └── serve_static.js             # 本地静态服务器
├── catalog/                          # 生成的元数据（CSV + JSON）
├── point_reading/                    # 生成的点读包
│   ├── DIYAUDIO/                     # 重命名后的 MP3（REC1201.mp3 ~ REC1718.mp3）— gitignored
│   ├── covers/original/              # 下载的封面图片
│   ├── covers/print_jpg/             # 规范化后的打印用 JPEG
│   ├── print/                        # A4 打印 PDF（4cm 和 5cm 贴纸）
│   └── mapping/                      # point_reading_mapping.csv / .json
├── covers/                           # build_resource_index.js 生成的 SVG 封面
├── audio/                            # 本地音频文件 — gitignored
├── sources/                          # 原始抓取数据、缓存、失败日志
└── index.html                        # 生成的可浏览资源索引
```

## 常用命令

所有脚本均通过 `node scripts/<name>.js` 从仓库根目录运行。

### 构建与生成

```bash
# 完整重建：抓取 SSS 官网、生成封面、构建 index.html
node scripts/build_resource_index.js

# 仅构建 index.html（跳过抓取）
node scripts/build_resource_index.js --index-only

# 生成点读包（需要本地音频文件）
node scripts/prepare_point_reading.js

# 同步本地音频存在状态到目录
node scripts/sync_local_audio_status.js
```

### 开发服务器

```bash
# 本地启动静态服务器（默认端口 8787）
node scripts/serve_static.js 8787
# → http://127.0.0.1:8787/index.html
```

### 音频处理流程

```bash
# 为所有资源解析 YouTube URL
node scripts/resolve_youtube_links.js

# 带选项解析
node scripts/resolve_youtube_links.js --limit 10 --offset 0 --concurrency 3 --force --only-missing

# 重新生成 YouTube 元数据字段
node scripts/enrich_youtube_metadata.js

# 下载已授权的 YouTube 音频（需要 catalog/youtube_authorized_downloads.csv）
node scripts/download_authorized_youtube_audio.js
node scripts/download_authorized_youtube_audio.js --all-authorized --concurrency 3

# 使用 ffprobe 校验音频完整性
node scripts/verify_audio_integrity.js
```

### 维护

```bash
# 仅保留英语 SSS 资源（移除中文经典数据）
node scripts/focus_sss_youtube.js
```

## 架构

### 数据流

```
build_resource_index.js
    ↓  抓取 supersimple.com → catalog/resources_full.json
sync_local_audio_status.js
    ↓  扫描 audio/ 目录，更新 local_audio_exists 和 audio_status
prepare_point_reading.js
    ↓  复制音频到 DIYAUDIO/、下载封面、生成 PDF 和映射表
serve_static.js
    ↓  提供 index.html 服务，内嵌资源数据
```

### 关键设计决策

- **零 npm 依赖**：所有脚本仅使用 Node.js 内置模块（`fs`、`path`、`http`、`child_process`）。项目保持轻量，但意味着不能使用 lodash、axios、PDF 库等。
- **自包含 PDF 生成**：`prepare_point_reading.js` 直接写入原始 PDF 对象流（PDF 1.4），不依赖任何外部库。它嵌入 JPEG 图片并绘制文本/矩形作为贴纸标签。
- **SVG 封面生成**：`build_resource_index.js` 通过内联样式程序化生成 SVG 封面，不使用模板文件。
- **目录作为唯一数据源**：`catalog/resources_full.json` 是中央数据存储。大多数脚本读取它、在内存中修改、然后写回。CSV 由 JSON 重新生成。
- **Git 忽略的资源**：音频文件（`audio/`、`point_reading/DIYAUDIO/`）和大体积二进制文件被排除在 Git 之外。仓库仅包含元数据、脚本和生成的索引。

### 点读映射

- 贴纸编号：`REC1201` ~ `REC1718`（在 `prepare_point_reading.js` 中通过 `START_STICKER_NUMBER` 配置）
- 音频文件通过硬链接或复制从 `audio/english_sss/` 到 `point_reading/DIYAUDIO/REC####.mp3`
- 映射表：`point_reading/mapping/point_reading_mapping.csv` 将贴纸编号与歌曲 ID 关联

### 跨平台注意事项

- `prepare_point_reading.js` 在 macOS 上使用 `sips` 进行图片规范化；在 Windows 上优先使用 `sharp`（需 `npm install sharp`），若未安装则跳过规范化并提示用户。
- `verify_audio_integrity.js`、`download_authorized_youtube_audio.js`、`resolve_youtube_links.js` 使用 `scripts/lib/find_binary.js` 查找外部工具，不再硬编码 macOS 路径。
- 所有脚本优先检查 `.venv/bin/yt-dlp` 等虚拟环境路径，然后回退到 PATH 搜索。

## 文件约定

- **CSV 转义**：多个脚本中使用自定义 `csvEscape()`；包含逗号/引号/换行符的字段会被双引号包裹，内部引号使用 `""` 转义。
- **Slugify**：`build_resource_index.js` 中的 `slugify()` 规范化 Unicode，移除非字母数字字符，截断至 72 字符。
- **JSON 写入**：始终使用 `\n` 结尾和 `null, 2` 格式化。
