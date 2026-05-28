## Why

当前项目完全在 macOS 上开发，多处脚本硬编码了 macOS 专用路径（如 `/opt/homebrew/bin/ffprobe`、`/Users/muhe/.nvm/versions/node/v20.19.4/bin/node`、`.venv/bin/yt-dlp`）和 macOS 特有工具 `sips`。为了让 Windows 用户也能完整运行整个音频处理与点读包生成流程，需要引入跨平台路径与工具检测机制。

## What Changes

- 移除脚本中所有 macOS/Linux 硬编码路径，改为跨平台的可执行文件查找逻辑
- 为 `sips` 图片规范化功能提供 Windows 降级方案（使用 `sharp` npm 包）
- 统一 `yt-dlp`、`ffmpeg`、`ffprobe`、`node` 的查找策略：先检查 `.venv/bin/yt-dlp`（保留虚拟环境支持），再回退到 PATH 搜索
- 新增 `scripts/lib/find_binary.js` 公共模块，供所有脚本复用
- **BREAKING**: `prepare_point_reading.js` 在 Windows 上默认使用 `sharp` 替代 `sips`；若未安装 `sharp` 则降级为纯 Node.js JPEG 头读取 + 提示

## Capabilities

### New Capabilities
- `cross-platform-binary-detection`: 统一的跨平台可执行文件查找模块，支持优先路径 + PATH 回退
- `windows-cover-normalization`: 在 Windows 环境下使用 Sharp 进行封面图片规范化处理

### Modified Capabilities
- `prepare-point-reading`: 图片规范化步骤不再强制依赖 macOS `sips`，增加平台检测与降级逻辑
- `download-authorized-youtube-audio`: 移除硬编码的 `nvmNode` 路径，改用查找逻辑
- `verify-audio-integrity`: 移除硬编码的 `homebrewFfprobe` 路径，改用查找逻辑
- `resolve-youtube-links`: 移除硬编码的 `ytDlp` 路径，改用查找逻辑

## Impact

- 受影响脚本：`prepare_point_reading.js`、`download_authorized_youtube_audio.js`、`verify_audio_integrity.js`、`resolve_youtube_links.js`
- 新增依赖：`sharp`（可选，仅在 Windows 上推荐安装）
- 无 API 变更，无数据格式变更
