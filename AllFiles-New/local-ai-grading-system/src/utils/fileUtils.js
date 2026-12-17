const path = require('path');

function makeJobId() {
  return `job_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function resolveOutputPath(defaultPath, providedPath) {
  if (providedPath && providedPath.trim()) {
    return path.resolve(providedPath);
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  return path.resolve(defaultPath.replace('{timestamp}', stamp));
}

module.exports = { makeJobId, resolveOutputPath };
