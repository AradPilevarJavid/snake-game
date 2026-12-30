import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, mkdirSync, rmSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const desktop = dirname(fileURLToPath(import.meta.url));
const root = resolve(desktop, '..');
const python = process.env.SNAKE_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
const host = execFileSync('rustc', ['-vV'], { encoding: 'utf8' }).match(/^host: (.+)$/m)[1];
const requestedTarget = process.env.TAURI_ENV_TARGET_TRIPLE;
if (requestedTarget && requestedTarget !== host) {
  throw new Error('Build the Python sidecar and Tauri application on the target architecture.');
}
const suffix = process.platform === 'win32' ? '.exe' : '';
const temp = mkdtempSync(join(tmpdir(), 'snake-engine-'));

try {
  execFileSync(python, [
    '-m', 'PyInstaller', '--onefile', '--console', '--noconfirm',
    '--name', 'snake-engine', '--paths', join(root, 'src'),
    '--specpath', temp, '--workpath', join(temp, 'build'), '--distpath', temp,
    join(root, 'src', 'desktop_bridge.py'),
  ], { cwd: root, stdio: 'inherit' });

  const destination = join(desktop, 'src-tauri', 'binaries', 'snake-engine-' + host + suffix);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(join(temp, 'snake-engine' + suffix), destination);
  if (!suffix) chmodSync(destination, 0o755);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
