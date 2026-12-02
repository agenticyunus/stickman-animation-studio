import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';

const DEFAULT_OVERRIDE_TSX = `import React from 'react';
import { AbsoluteFill } from 'remotion';
export const CustomEpisodeComposition: React.FC = () => <AbsoluteFill style={{ backgroundColor: '#000000' }} />;
`;

async function main() {
  const jobPath = process.argv[2];
  if (!jobPath || !fs.existsSync(jobPath)) {
    console.error('Usage: node render-job.mjs <job.json>');
    process.exit(1);
  }

  const job = JSON.parse(fs.readFileSync(jobPath, 'utf-8'));
  const blueprint = job.blueprint;
  const outputLocation = path.resolve(job.outputPath || './out/video.mp4');
  fs.mkdirSync(path.dirname(outputLocation), { recursive: true });

  const overridePath = path.resolve('./src/CustomOverride.tsx');
  let useCustomTsx = false;

  if (job.useCustomTsx && job.customTsx) {
    console.log('[REMOTION] Validating Admin Custom TSX Override...');
    fs.writeFileSync(overridePath, job.customTsx, 'utf-8');
    try {
      execSync('npx tsc --noEmit', { stdio: 'pipe' });
      useCustomTsx = true;
      console.log('[REMOTION] Custom TSX passed TypeScript validation.');
    } catch (err) {
      fs.writeFileSync(overridePath, DEFAULT_OVERRIDE_TSX, 'utf-8');
      console.error('[REMOTION_ERROR] Custom TSX failed TypeScript check; reverting to blueprint render.');
    }
  } else {
    fs.writeFileSync(overridePath, DEFAULT_OVERRIDE_TSX, 'utf-8');
  }

  let audioFile;
  if (job.audioPath && fs.existsSync(job.audioPath)) {
    const publicDir = path.resolve('./public');
    fs.mkdirSync(publicDir, { recursive: true });
    const name = path.basename(job.audioPath);
    fs.copyFileSync(job.audioPath, path.join(publicDir, name));
    audioFile = name;
  }

  console.log('[REMOTION] Bundling composition...');
  const entryPoint = path.resolve('./src/index.ts');
  const localModules = path.resolve('./node_modules');
  const serveUrl = await bundle({
    entryPoint,
    webpackOverride: (config) => ({
      ...config,
      resolve: {
        ...config.resolve,
        modules: [localModules, ...(config.resolve?.modules || ['node_modules'])],
      },
    }),
  });

  const inputProps = {
    blueprint,
    audioFile,
    useCustomTsx,
  };

  const composition = await selectComposition({
    serveUrl,
    id: 'DynamicStickman',
    inputProps,
  });

  console.log(`[REMOTION] Rendering ${composition.width}x${composition.height} @ ${composition.fps}fps (${composition.durationInFrames} frames)...`);

  let lastPct = -1;
  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    outputLocation,
    inputProps,
    chromiumOptions: {
      enableMultiProcessOnLinux: true,
    },
    onProgress: ({ progress }) => {
      const pct = Math.round(progress * 100);
      if (pct !== lastPct && (pct % 5 === 0 || pct === 100)) {
        lastPct = pct;
        console.log(`PROGRESS:${pct}`);
      }
    },
  });

  // Restore clean override file
  fs.writeFileSync(overridePath, DEFAULT_OVERRIDE_TSX, 'utf-8');
  console.log(`RENDERED:${outputLocation}`);
}

main().catch((err) => {
  console.error('[REMOTION_ERROR]', err);
  process.exit(1);
});
