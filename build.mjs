import * as esbuild from 'esbuild';
import { copyFileSync, mkdirSync, readdirSync, statSync, existsSync } from 'fs';
import { join } from 'path';

const watch = process.argv.includes('--watch');
const minify = process.argv.includes('--minify');

function copyDir(src, dest) {
  if (!existsSync(src)) return;
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src)) {
    const srcPath = join(src, entry);
    const destPath = join(dest, entry);
    if (statSync(srcPath).isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}

mkdirSync('dist', { recursive: true });
copyFileSync('index.html', 'dist/index.html');
copyDir('public', 'dist');

const buildOptions = {
  entryPoints: ['src/main.ts'],
  bundle: true,
  outdir: 'dist',
  entryNames: 'bundle',
  minify,
  sourcemap: !minify,
  target: 'es2020',
};

if (watch) {
  const ctx = await esbuild.context(buildOptions);
  await ctx.watch();
  const { host, port } = await ctx.serve({ servedir: 'dist', port: 3000 });
  console.log(`Dev server running at http://${host}:${port}`);
} else {
  await esbuild.build(buildOptions);
  console.log('Build complete → dist/');
}
