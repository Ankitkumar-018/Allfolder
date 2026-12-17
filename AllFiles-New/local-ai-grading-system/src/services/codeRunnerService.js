const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const config = require('../config');

async function runCodeSafely(code, timeoutMs = config.codeExecTimeoutMs) {
  if (typeof code !== 'string') {
    throw new Error('Code must be a string.');
  }

  if (code.length > config.maxCodeSizeChars) {
    return {
      success: false,
      stdout: '',
      stderr: `Code exceeds max size of ${config.maxCodeSizeChars} characters.`,
      timedOut: false,
      exitCode: null
    };
  }

  await fs.promises.mkdir(config.tempDir, { recursive: true });

  const fileName = `submission-${Date.now()}-${crypto.randomUUID()}.js`;
  const tempFilePath = path.join(config.tempDir, fileName);

  await fs.promises.writeFile(tempFilePath, code, 'utf8');

  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const child = spawn('node', [tempFilePath], {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env }
    });

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    child.on('error', async (error) => {
      clearTimeout(timer);
      await safeDelete(tempFilePath);
      resolve({
        success: false,
        stdout,
        stderr: `${stderr}\n${error.message}`.trim(),
        timedOut,
        exitCode: null
      });
    });

    child.on('close', async (exitCode) => {
      clearTimeout(timer);
      await safeDelete(tempFilePath);

      resolve({
        success: exitCode === 0 && !timedOut,
        stdout: stdout.trim(),
        stderr: stderr.trim(),
        timedOut,
        exitCode
      });
    });
  });
}

async function safeDelete(filePath) {
  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    // ignore cleanup errors
  }
}

module.exports = { runCodeSafely };
