import { execSync } from 'node:child_process';

const git = 'C:\\Users\\moyv\\Software\\Coding\\Coding Tools\\Git\\cmd\\git.exe';
const files = execSync(`"${git}" -c core.quotepath=false ls-files dist`, { encoding: 'utf8' })
  .split('\n')
  .map(s => s.trim())
  .filter(Boolean);

console.log(`Found ${files.length} tracked files in dist`);
for (const f of files) {
  execSync(`"${git}" update-index --skip-worktree "${f}"`);
}
console.log('Successfully set skip-worktree on all dist files!');
