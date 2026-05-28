## ADDED Requirements

### Requirement: Windows cover normalization uses Sharp or degrades gracefully
The system SHALL normalize cover images on Windows using `sharp` when available, and fall back to a pure Node.js JPEG header reader when `sharp` is not installed.

#### Scenario: Sharp is installed on Windows
- **WHEN** `prepare_point_reading.js` runs on Windows and `sharp` is installed
- **THEN** it uses `sharp` to convert images to JPEG format with quality 95

#### Scenario: Sharp is not installed on Windows
- **WHEN** `prepare_point_reading.js` runs on Windows and `sharp` is not installed
- **THEN** it reads the JPEG header to verify dimensions and logs a warning that normalization is skipped

### Requirement: macOS behavior remains unchanged
The system SHALL continue to use `sips` for cover normalization on macOS, preserving existing behavior.

#### Scenario: Running on macOS
- **WHEN** `prepare_point_reading.js` runs on macOS
- **THEN** it invokes `sips` exactly as before, with no change to command arguments or behavior

### Requirement: Platform detection is reliable
The system SHALL detect the current platform using `process.platform` and branch accordingly.

#### Scenario: Detect Windows
- **WHEN** `process.platform` is `"win32"`
- **THEN** the system uses Windows-specific code paths

#### Scenario: Detect macOS
- **WHEN** `process.platform` is `"darwin"`
- **THEN** the system uses macOS-specific code paths
