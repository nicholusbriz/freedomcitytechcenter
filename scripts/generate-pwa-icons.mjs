import { copyFileSync, existsSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'public', 'selfless.png');
const outDir = join(root, 'public', 'icons');

if (!existsSync(source)) {
  console.error('Missing public/selfless.png');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });

for (const size of sizes) {
  const target = join(outDir, `icon-${size}x${size}.png`);
  copyFileSync(source, target);
  console.log(`Created ${target}`);
}

console.log('PWA icons ready. Browsers will scale selfless.png for each size entry.');
