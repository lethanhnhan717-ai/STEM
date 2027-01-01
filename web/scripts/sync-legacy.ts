import { cp, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const webRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const projectRoot = path.dirname(webRoot);
const publicRoot = path.join(webRoot, 'public');
const directories = ['assets', 'simulations', 'classroom', 'mockups'];

await mkdir(publicRoot, { recursive: true });
for (const directory of directories) {
  const target = path.join(publicRoot, directory);
  await rm(target, { recursive: true, force: true });
  await cp(path.join(projectRoot, directory), target, { recursive: true });
}
console.log('Synced standalone simulations and classroom pages into Vite public/.');
