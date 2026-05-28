const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

function isWindows() {
  return process.platform === "win32";
}

function hasAccess(filePath) {
  try {
    fs.accessSync(filePath, fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function findInPath(name) {
  const pathEnv = process.env.PATH || process.env.Path || "";
  const separators = isWindows() ? pathEnv.split(";") : pathEnv.split(":");

  for (const dir of separators) {
    if (!dir) continue;
    const candidate = path.join(dir, isWindows() ? `${name}.exe` : name);
    if (fs.existsSync(candidate) && hasAccess(candidate)) {
      return candidate;
    }
  }

  return null;
}

function findBinary(name, preferredPaths = []) {
  const candidates = [...preferredPaths];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && hasAccess(candidate)) {
      return candidate;
    }
  }

  const inPath = findInPath(name);
  if (inPath) {
    return inPath;
  }

  return null;
}

module.exports = { findBinary };
