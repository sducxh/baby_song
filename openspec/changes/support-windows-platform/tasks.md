## 1. 创建跨平台二进制查找模块

- [x] 1.1 创建 `scripts/lib/find_binary.js` 模块，实现 `findBinary(name, preferredPaths)` 函数
- [x] 1.2 在 `find_binary.js` 中实现平台感知的路径查找（支持 Windows `.exe` 后缀）
- [x] 1.3 在 `find_binary.js` 中实现 PATH 环境变量搜索逻辑

## 2. 重构脚本使用 findBinary

- [x] 2.1 修改 `verify_audio_integrity.js`：移除 `homebrewFfprobe` 常量，使用 `findBinary` 查找 `ffprobe`
- [x] 2.2 修改 `download_authorized_youtube_audio.js`：移除 `localYtDlp`、`nvmNode`、`homebrewFfmpeg` 常量，使用 `findBinary` 查找 `yt-dlp` 和 `ffmpeg`
- [x] 2.3 修改 `resolve_youtube_links.js`：移除 `ytDlp` 常量，使用 `findBinary` 查找 `yt-dlp`
- [x] 2.4 修改 `build_resource_index.js`：如有硬编码路径，改用 `findBinary`（如有需要）

## 3. 实现 Windows 封面图片规范化

- [x] 3.1 在 `prepare_point_reading.js` 中实现平台检测逻辑（`process.platform === "win32"`）
- [x] 3.2 在 Windows 上优先尝试使用 `sharp` 进行图片转换
- [x] 3.3 实现 `sharp` 未安装时的降级方案：纯 Node.js JPEG 头读取 + 警告提示
- [x] 3.4 确保 macOS 上继续使用 `sips`，行为不变

## 4. 验证与清理

- [x] 4.1 在 Windows 上运行 `node scripts/verify_audio_integrity.js`，确认 `ffprobe` 可正常找到
- [x] 4.2 在 Windows 上运行 `node scripts/prepare_point_reading.js`，确认图片处理流程正常
- [x] 4.3 在 Windows 上运行 `node scripts/resolve_youtube_links.js --limit 1`，确认 `yt-dlp` 可正常找到
- [x] 4.4 检查所有脚本中是否还有残留的硬编码 macOS 路径
- [x] 4.5 更新 CLAUDE.md 中关于跨平台注意事项的描述
