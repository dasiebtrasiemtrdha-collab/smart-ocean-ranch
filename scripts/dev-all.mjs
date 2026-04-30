import { spawn } from 'node:child_process';
import process from 'node:process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const processes = [
  spawn(npm, ['--prefix', 'server', 'run', 'dev'], { stdio: 'inherit', shell: false }),
  spawn(npm, ['run', 'dev'], { stdio: 'inherit', shell: false })
];

function shutdown(signal) {
  for (const child of processes) child.kill(signal);
  process.exit(signal === 'SIGINT' ? 0 : 1);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

for (const child of processes) {
  child.on('exit', (code) => {
    if (code && code !== 0) shutdown('SIGTERM');
  });
}
