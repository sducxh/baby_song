#!/usr/bin/env node
/**
 * Windows 环境检测与安装脚本
 * 用法: node scripts/check_env.js
 */

const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const isWindows = process.platform === "win32";

function run(command, args = [], options = {}) {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    shell: isWindows,
    ...options,
  });
  return {
    ok: result.status === 0,
    stdout: (result.stdout || "").trim(),
    stderr: (result.stderr || "").trim(),
  };
}

function checkNode() {
  const result = run("node", ["--version"]);
  if (result.ok) {
    console.log(`    [OK] Node.js ${result.stdout}`);
    return true;
  }
  console.log("    [X] Node.js 未安装或未加入 PATH");
  console.log("        请从 https://nodejs.org/ 下载安装");
  return false;
}

function checkYtDlp() {
  const result = run("yt-dlp", ["--version"]);
  if (result.ok) {
    console.log(`    [OK] yt-dlp ${result.stdout}`);
    return true;
  }
  console.log("    [X] yt-dlp 未安装或未加入 PATH");
  console.log("        安装方式: pip install yt-dlp");
  console.log("        或从 https://github.com/yt-dlp/yt-dlp/releases 下载");
  return false;
}

function checkFfmpeg() {
  const result = run("ffmpeg", ["-version"]);
  if (result.ok) {
    const version = result.stdout.split("\n")[0];
    console.log(`    [OK] ${version}`);
    return true;
  }
  console.log("    [X] ffmpeg 未安装或未加入 PATH");
  console.log("        请从 https://ffmpeg.org/download.html 下载并加入 PATH");
  return false;
}

function checkFfprobe() {
  const result = run("ffprobe", ["-version"]);
  if (result.ok) {
    const version = result.stdout.split("\n")[0];
    console.log(`    [OK] ${version}`);
    return true;
  }
  console.log("    [X] ffprobe 未安装或未加入 PATH");
  console.log("        ffprobe 通常与 ffmpeg 一起安装");
  return false;
}

function checkPython() {
  let result = run("python", ["--version"]);
  if (!result.ok) {
    result = run("python3", ["--version"]);
  }
  if (result.ok) {
    console.log(`    [OK] ${result.stdout}`);
    return true;
  }
  console.log("    [WARN] Python 未安装（如需通过 pip 安装 yt-dlp 需要 Python）");
  return false;
}

function checkSharp() {
  try {
    const sharpPath = require.resolve("sharp/package.json");
    const pkg = require(sharpPath);
    console.log(`    [OK] sharp ${pkg.version}`);
    return true;
  } catch {
    console.log("    [WARN] sharp 未安装");
    console.log("        安装方式: npm install sharp");
    console.log("        不安装也能运行，但 Windows 上封面图片规范化会被跳过");
    return false;
  }
}

function main() {
  console.log("============================================");
  console.log("  Baby Song - 环境检测与安装脚本");
  console.log("============================================");
  console.log();

  const checks = [
    { name: "Node.js", fn: checkNode },
    { name: "yt-dlp", fn: checkYtDlp },
    { name: "ffmpeg", fn: checkFfmpeg },
    { name: "ffprobe", fn: checkFfprobe },
    { name: "Python", fn: checkPython },
    { name: "sharp (可选)", fn: checkSharp },
  ];

  let missing = 0;
  let warn = 0;

  checks.forEach((check, index) => {
    console.log(`[${index + 1}/${checks.length}] 检测 ${check.name} ...`);
    const ok = check.fn();
    if (!ok) {
      if (check.name.includes("可选")) {
        warn += 1;
      } else {
        missing += 1;
      }
    }
    console.log();
  });

  console.log("============================================");
  if (missing > 0) {
    console.log("  检测结果: 存在缺失依赖，请按上方提示安装");
    console.log("============================================");
    process.exit(1);
  } else if (warn > 0) {
    console.log("  检测结果: 基本环境就绪，但有可选依赖缺失");
    console.log("============================================");
    process.exit(0);
  } else {
    console.log("  检测结果: 所有依赖均已就绪！");
    console.log("============================================");
    process.exit(0);
  }
}

main();
