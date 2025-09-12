
import { existsSync, mkdirSync, readdirSync, statSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';

function ensureDir(path) {
  if (!existsSync(path))
    mkdirSync(path, { recursive: true });
}

function copyDirRecursive(src, dest) {
  ensureDir(dest);
  
  const entries = readdirSync(src);
  for (const entry of entries) {
    const srcPath = join(src, entry);
    const destPath = join(dest, entry);
    
    const stats = statSync(srcPath);
    if (stats.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}

async function runBuild() {
  try {
    // bundleWorker
    console.log('Bundling TypeScript worker...');
    await Bun.build({
      entrypoints: ['node_modules/monaco-editor/esm/vs/language/typescript/ts.worker.js'],
      outdir: './dist',
      format: 'iife'
    });

    // build
    console.log('Building main application...');
    await Bun.build({
      entrypoints: ['./index.ts'],
      outdir: './dist',
      target: 'browser'
    });

    // postbuild - 创建目录
    console.log('Creating output directory...');
    ensureDir('../../mods/monaco');

    // deploy - 复制文件
    console.log('Deploying files...');
    copyDirRecursive('./dist', '../../mods/monaco/');
    
    console.log('All tasks completed successfully!');
  } catch (error) {
    console.error('Build failed:', error);
    process.exit(1);
  }
}

// 执行构建
await runBuild();