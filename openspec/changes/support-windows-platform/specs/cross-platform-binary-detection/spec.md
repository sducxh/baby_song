## ADDED Requirements

### Requirement: Binary detection module finds executables across platforms
The system SHALL provide a `findBinary(name, preferredPaths)` function that locates an executable file by name, checking preferred paths first and then the system PATH.

#### Scenario: Found in preferred path
- **WHEN** `findBinary("yt-dlp", [".venv/bin/yt-dlp"])` is called on any platform
- **THEN** it returns the absolute path to the executable if it exists and is accessible

#### Scenario: Found in PATH
- **WHEN** `findBinary("ffprobe", [])` is called and the executable exists in PATH
- **THEN** it returns the executable name (relying on PATH resolution)

#### Scenario: Not found
- **WHEN** `findBinary("nonexistent", [])` is called and the executable is not in PATH
- **THEN** it returns `null`

### Requirement: Scripts use findBinary instead of hardcoded paths
All scripts that invoke external tools SHALL use `findBinary` to locate executables instead of hardcoded absolute paths.

#### Scenario: verify_audio_integrity.js uses findBinary
- **WHEN** `verify_audio_integrity.js` runs on Windows
- **THEN** it locates `ffprobe` via `findBinary` instead of failing on `/opt/homebrew/bin/ffprobe`

#### Scenario: download_authorized_youtube_audio.js uses findBinary
- **WHEN** `download_authorized_youtube_audio.js` runs on Windows
- **THEN** it locates `yt-dlp` and `ffmpeg` via `findBinary` instead of failing on hardcoded paths

#### Scenario: resolve_youtube_links.js uses findBinary
- **WHEN** `resolve_youtube_links.js` runs on Windows
- **THEN** it locates `yt-dlp` via `findBinary` instead of failing on `.venv/bin/yt-dlp`
