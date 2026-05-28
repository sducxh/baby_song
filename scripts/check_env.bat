@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion

echo ============================================
echo   Baby Song - Windows 环境检测与安装脚本
echo ============================================
echo.

set "MISSING=0"
set "WARN=0"

REM Check Node.js
echo [1/6] 检测 Node.js ...
node --version >nul 2>&1
if errorlevel 1 (
    echo     [X] Node.js 未安装或未加入 PATH
    echo         请从 https://nodejs.org/ 下载安装
    set "MISSING=1"
) else (
    for /f "tokens=*" %%a in ('node --version') do echo     [OK] Node.js %%a
)
echo.

REM Check yt-dlp
echo [2/6] 检测 yt-dlp ...
yt-dlp --version >nul 2>&1
if errorlevel 1 (
    echo     [X] yt-dlp 未安装或未加入 PATH
    echo         安装方式: pip install yt-dlp
    echo         或从 https://github.com/yt-dlp/yt-dlp/releases 下载
    set "MISSING=1"
) else (
    for /f "tokens=*" %%a in ('yt-dlp --version') do echo     [OK] yt-dlp %%a
)
echo.

REM Check ffmpeg
echo [3/6] 检测 ffmpeg ...
ffmpeg -version >nul 2>&1
if errorlevel 1 (
    echo     [X] ffmpeg 未安装或未加入 PATH
    echo         请从 https://ffmpeg.org/download.html 下载并加入 PATH
    set "MISSING=1"
) else (
    for /f "tokens=*" %%a in ('ffmpeg -version ^| findstr "ffmpeg version"') do echo     [OK] %%a
)
echo.

REM Check ffprobe
echo [4/6] 检测 ffprobe ...
ffprobe -version >nul 2>&1
if errorlevel 1 (
    echo     [X] ffprobe 未安装或未加入 PATH
    echo         ffprobe 通常与 ffmpeg 一起安装
    set "MISSING=1"
) else (
    for /f "tokens=*" %%a in ('ffprobe -version ^| findstr "ffprobe version"') do echo     [OK] %%a
)
echo.

REM Check Python (for yt-dlp pip install)
echo [5/6] 检测 Python ...
python --version >nul 2>&1
if errorlevel 1 (
    python3 --version >nul 2>&1
    if errorlevel 1 (
        echo     [WARN] Python 未安装（如需通过 pip 安装 yt-dlp 需要 Python）
        set "WARN=1"
    ) else (
        for /f "tokens=*" %%a in ('python3 --version') do echo     [OK] %%a
    )
) else (
    for /f "tokens=*" %%a in ('python --version') do echo     [OK] %%a
)
echo.

REM Check sharp (optional)
echo [6/6] 检测 sharp (可选依赖) ...
node -e "require('sharp')" >nul 2>&1
if errorlevel 1 (
    echo     [WARN] sharp 未安装
    echo         安装方式: npm install sharp
    echo         不安装也能运行，但 Windows 上封面图片规范化会被跳过
    set "WARN=1"
) else (
    for /f "tokens=*" %%a in ('node -e "const s=require('sharp');s.versions.v8&&console.log('sharp',require('sharp/package.json').version)"') do echo     [OK] %%a
)
echo.

REM Summary
echo ============================================
if %MISSING%==1 (
    echo   检测结果: 存在缺失依赖，请按上方提示安装
    echo ============================================
    exit /b 1
) else (
    if %WARN%==1 (
        echo   检测结果: 基本环境就绪，但有可选依赖缺失
        echo ============================================
        exit /b 0
    ) else (
        echo   检测结果: 所有依赖均已就绪！
        echo ============================================
        exit /b 0
    )
)
