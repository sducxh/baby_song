## Context

当前项目脚本在 macOS 上运行良好，但多处硬编码了 macOS 专用路径（`/opt/homebrew/bin/ffprobe`、`.venv/bin/yt-dlp`、`/Users/muhe/.nvm/versions/node/v20.19.4/bin/node`）和 macOS 特有工具 `sips`。Windows 用户无法直接运行音频处理、YouTube 下载和点读包生成流程。本设计旨在通过引入跨平台可执行文件查找模块和平台感知降级方案，让项目在 Windows 上也能完整运行。

## Goals / Non-Goals

**Goals:**
- 所有脚本在 Windows 上无需修改即可运行
- 移除所有 macOS/Linux 硬编码路径
- 为 `sips` 提供 Windows 降级方案
- 保持 macOS 上的现有行为不变

**Non-Goals:**
- 重写 PDF 生成逻辑
- 修改数据格式或 API
- 添加 CI/CD 自动化测试
- 支持 Linux（虽然可能顺带支持，但非本次目标）

## Decisions

### 1. 可执行文件查找策略：优先路径 + PATH 回退
- **选择**：每个脚本不再硬编码绝对路径，而是调用统一的 `findBinary(name, preferredPaths)` 函数
- **理由**：避免在每个脚本中重复路径查找逻辑，便于集中维护和扩展
- **替代方案**：在每个脚本中内联查找逻辑（ rejected：重复代码多，难以维护）

### 2. Windows 图片规范化：优先 Sharp，降级为纯 Node.js
- **选择**：在 Windows 上优先使用 `sharp` npm 包进行图片格式转换；若未安装则降级为纯 Node.js 读取 JPEG 头并提示用户
- **理由**：`sharp` 是 Node.js 生态中最成熟的跨平台图片处理库，安装简单；降级方案保证即使不安装依赖也能部分运行
- **替代方案**：使用 ImageMagick CLI（rejected：需要用户额外安装 CLI 工具，配置复杂）

### 3. 公共模块位置：`scripts/lib/find_binary.js`
- **选择**：将 `findBinary` 放在 `scripts/lib/find_binary.js`
- **理由**：项目已有 `scripts/` 目录，新增 `lib/` 子目录存放公共模块，保持目录清晰
- **替代方案**：放在项目根目录（rejected：污染根目录，与现有结构不符）

## Risks / Trade-offs

| 风险 | 缓解措施 |
|------|----------|
| `sharp` 安装失败（如网络问题、原生编译失败） | 提供纯 Node.js 降级方案，仅读取 JPEG 头并提示用户手动转换 |
| PATH 中找不到 `yt-dlp`/`ffmpeg`/`ffprobe` | 在脚本启动时检测并给出清晰错误提示，指导用户安装 |
| 不同平台 `spawnSync` 行为差异 | 统一使用 `spawnSync` 的 `encoding: "utf8"` 选项，避免缓冲区问题 |

## Migration Plan

1. 安装可选依赖：`npm install sharp`（Windows 用户推荐）
2. 确保 `yt-dlp`、`ffmpeg`、`ffprobe` 已加入 PATH
3. 运行 `node scripts/prepare_point_reading.js` 验证
4. 运行 `node scripts/verify_audio_integrity.js` 验证
5. 运行 `node scripts/download_authorized_youtube_audio.js` 验证

## Open Questions

- 是否需要为 Linux 也做专门测试？（当前非目标，但代码设计已兼容）
- `sharp` 是否作为正式依赖加入 `package.json`？（当前设计为可选依赖）
