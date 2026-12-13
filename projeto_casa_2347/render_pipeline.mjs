import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const FPS = 30;
const CHUNK_DIR = 'out/chunks';
const SFX_DIR = path.resolve(process.cwd(), '..', 'sfx');
const MUSIC_SOURCE = path.resolve(process.cwd(), '..', 'music', 'music_SaveInta.mp4');
const BGM_PATH = 'assets/bgm.wav';
const SFX_EVENTS_PATH = 'sfx_events.json';
const RAW_VIDEO = 'out/raw_render.mp4';
const FINAL_VIDEO = 'out/final_why_story_short.mp4';

const PC_8GB_MODE = process.argv.includes('--pc-8gb') || process.env.PC_8GB === '1';
const ONLY_NEXT = process.argv.includes('--only-next-chunk');
const PROBE_2S = process.argv.includes('--probe-2s');
const AUDIO_ONLY = process.argv.includes('--audio-only');
const NPX_CMD = process.platform === 'win32' ? 'npx.cmd' : 'npx';

const CPU_CORES = os.cpus().length || 1;
const TOTAL_GB = os.totalmem() / (1024 ** 3);
const FREE_GB = os.freemem() / (1024 ** 3);

// Auto-scale workers safely:
// - PC with <= 9.5 GB total RAM (e.g. 8 GB Windows PC) or --pc-8gb: ALWAYS 1 worker to prevent OOM crashes
// - Cloud (Google AI Studio 10 cores) or 16GB+ PCs: up to 8 parallel workers based on cores & free RAM
let autoWorkers = 1;
if (!PC_8GB_MODE && TOTAL_GB > 9.5) {
  autoWorkers = Math.max(1, Math.min(8, Math.min(CPU_CORES, Math.floor(FREE_GB / 1.25))));
}
const WORKERS = Number(process.env.WORKERS || autoWorkers);

const defaultChunkSec = (PC_8GB_MODE || TOTAL_GB <= 9.5) ? 6 : 12;
const CHUNK_SEC = Number(process.env.CHUNK_SEC || defaultChunkSec);

function getEnv() {
  const env = { ...process.env };
  if (process.platform === 'win32') {
    const nodeDir = path.join(process.env.ProgramFiles || 'C:\\Program Files', 'nodejs');
    env.Path = `${nodeDir};${env.Path || env.PATH || ''}`;
  }
  return env;
}

function checkCommand(cmd, args = ['-version']) {
  const res = spawnSync(cmd, args, { encoding: 'utf-8', env: getEnv(), shell: cmd.endsWith('.cmd') });
  return res.status === 0;
}

function runOrThrow(cmd, args, label) {
  console.log(`\n[pipeline] ${label}...`);
  const res = spawnSync(cmd, args, {
    stdio: 'inherit',
    env: getEnv(),
    shell: cmd.endsWith('.cmd'),
  });
  if (res.status !== 0) {
    throw new Error(`${label} failed with exit code ${res.status}`);
  }
}

function findVoiceover() {
  const candidates = [
    'assets/voiceover.mp3',
    'assets/voiceover.wav',
    'assets/voiceover.m4a',
    'assets/voiceover.ogg',
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  if (fs.existsSync('assets')) {
    const found = fs.readdirSync('assets').find((f) => /\.(mp3|wav|m4a|ogg)$/i.test(f) && f.toLowerCase() !== 'bgm.wav');
    if (found) return path.join('assets', found);
  }
  throw new Error('Arquivo de narracao nao encontrado em assets/ (ex: assets/voiceover.mp3).');
}

function probeDuration(file) {
  const res = spawnSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1', file,
  ], { encoding: 'utf-8', env: getEnv() });
  return parseFloat((res.stdout || '').trim());
}

function isChunkValid(file, expectedDur) {
  if (!fs.existsSync(file) || fs.statSync(file).size < 1024) return false;
  try {
    const dur = probeDuration(file);
    return Number.isFinite(dur) && Math.abs(dur - expectedDur) <= 0.30;
  } catch {
    return false;
  }
}

if (!checkCommand('ffmpeg') || !checkCommand('ffprobe')) {
  console.error('\n[ERRO] FFmpeg/FFprobe nao encontrado no sistema!');
  console.error('No Windows, abra o PowerShell e instale com: winget install Gyan.FFmpeg');
  console.error('Depois feche e abra o terminal novamente.');
  process.exit(1);
}

fs.mkdirSync(CHUNK_DIR, { recursive: true });
fs.mkdirSync('assets', { recursive: true });

const VOICEOVER = findVoiceover();
const modeLabel = (PC_8GB_MODE || TOTAL_GB <= 9.5) ? 'LOCAL PC SEGURO (8GB RAM)' : 'ALTA PERFORMANCE / NUVEM';
console.log(`[hardware] Modo: ${modeLabel}`);
console.log(`[hardware] CPU cores: ${CPU_CORES} | RAM total: ${TOTAL_GB.toFixed(1)} GB | RAM livre: ${FREE_GB.toFixed(1)} GB | Workers: ${WORKERS} | Chunk: ${CHUNK_SEC}s`);

const hfPrefix = ['--yes', 'hyperframes@0.10.10', 'render'];

if (PROBE_2S) {
  const t0 = Date.now();
  runOrThrow(NPX_CMD, [
    ...hfPrefix,
    '--fps', String(FPS),
    '--quality', 'high',
    '--workers', String(WORKERS),
    '--start', '0',
    '--end', '2',
    '--output', 'out/probe_2s.mp4',
  ], `2-second speed probe (${WORKERS} workers)`);
  console.log(`PROBE_ELAPSED_SEC=${((Date.now() - t0) / 1000).toFixed(2)}`);
  process.exit(0);
}

const totalDur = probeDuration(VOICEOVER);
if (!Number.isFinite(totalDur) || totalDur <= 0) {
  throw new Error(`Nao foi possivel ler a duracao do audio: ${VOICEOVER}`);
}

if (!AUDIO_ONLY) {
  const chunks = [];
  let idx = 0;
  for (let start = 0; start < totalDur - 0.02; start += CHUNK_SEC) {
    const end = Math.min(totalDur, start + CHUNK_SEC);
    chunks.push({
      idx,
      start: Number(start.toFixed(3)),
      end: Number(end.toFixed(3)),
      dur: Number((end - start).toFixed(3)),
      file: path.join(CHUNK_DIR, `chunk_${String(idx).padStart(3, '0')}.mp4`),
    });
    idx++;
  }

  console.log(`Total audio (${VOICEOVER}): ${totalDur.toFixed(2)}s | Chunks: ${chunks.length} (${CHUNK_SEC}s each) | Workers: ${WORKERS}`);

  for (const c of chunks) {
    if (isChunkValid(c.file, c.dur)) {
      console.log(`[SKIP] ${c.file} already valid.`);
      continue;
    }
    const t0 = Date.now();
    runOrThrow(NPX_CMD, [
      ...hfPrefix,
      '--fps', String(FPS),
      '--quality', 'high',
      '--workers', String(WORKERS),
      '--start', String(c.start),
      '--end', String(c.end),
      '--output', c.file,
    ], `Render ${c.file} (${c.start}s -> ${c.end}s) [${WORKERS} worker(s)]`);
    console.log(`[DONE] ${c.file} in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    if (ONLY_NEXT) process.exit(0);
  }

  const listPath = path.join(CHUNK_DIR, 'list.txt');
  fs.writeFileSync(
    listPath,
    chunks.map((c) => `file '${path.resolve(c.file).replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n')
  );

  runOrThrow('ffmpeg', [
    '-y', '-f', 'concat', '-safe', '0', '-i', listPath,
    '-c', 'copy', RAW_VIDEO,
  ], 'Lossless chunk concat');
}

// Auto-extract BGM if missing and ../music/music_SaveInta.mp4 exists
if (!fs.existsSync(BGM_PATH) && fs.existsSync(MUSIC_SOURCE)) {
  runOrThrow('ffmpeg', [
    '-y', '-i', MUSIC_SOURCE, '-vn', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', BGM_PATH,
  ], 'Auto-extract BGM from ../music/music_SaveInta.mp4');
}

const hasBgm = fs.existsSync(BGM_PATH);
const events = fs.existsSync(SFX_EVENTS_PATH)
  ? JSON.parse(fs.readFileSync(SFX_EVENTS_PATH, 'utf-8'))
  : [];
const validEvents = events.filter((e) =>
  fs.existsSync(path.join(SFX_DIR, `${e.sfx}.wav`)) && Number.isFinite(e.time) && e.time >= 0
);

const args = ['-y', '-i', RAW_VIDEO, '-i', VOICEOVER];
let nextIdx = 2;
let bgmIdx = -1;
if (hasBgm) {
  args.push('-i', BGM_PATH);
  bgmIdx = nextIdx++;
}

const filterParts = [];
const sfxLabels = [];

validEvents.forEach((ev, idx) => {
  const inIdx = nextIdx++;
  args.push('-i', path.join(SFX_DIR, `${ev.sfx}.wav`));
  const delayMs = Math.round(ev.time * 1000);
  const volDb = Math.min(-30, (ev.volumeDb ?? -22) - 12);
  filterParts.push(
    `[${inIdx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,` +
    `lowpass=f=3800,volume=${volDb}dB,adelay=${delayMs}|${delayMs}[s${idx}]`
  );
  sfxLabels.push(`[s${idx}]`);
});

const fadeOutStart = Math.max(0, totalDur - 2.5).toFixed(2);
filterParts.push(
  `[1:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,loudnorm=I=-16:TP=-1.5:LRA=11[vo]`
);

const mixInputs = ['[vo]'];
if (hasBgm) {
  filterParts.push(
    `[${bgmIdx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,` +
    `loudnorm=I=-25:TP=-2.0:LRA=11,afade=t=in:st=0:d=0.8,afade=t=out:st=${fadeOutStart}:d=2.5[bgm]`
  );
  mixInputs.push('[bgm]');
}

if (sfxLabels.length > 0) {
  filterParts.push(
    `${sfxLabels.join('')}amix=inputs=${sfxLabels.length}:duration=longest:dropout_transition=0:normalize=0,` +
    `alimiter=limit=0.0625:attack=3:release=40[sfxbus]`
  );
  mixInputs.push('[sfxbus]');
}

if (mixInputs.length > 1) {
  filterParts.push(
    `${mixInputs.join('')}amix=inputs=${mixInputs.length}:duration=first:dropout_transition=0:normalize=0,` +
    `alimiter=limit=0.95:attack=3:release=40[aout]`
  );
} else {
  filterParts.push(`[vo]alimiter=limit=0.95:attack=3:release=40[aout]`);
}

const scriptPath = path.join('out', 'audio_mix_filter.txt');
fs.writeFileSync(scriptPath, filterParts.join(';\n'), 'utf8');

args.push(
  '-/filter_complex', scriptPath,
  '-map', '0:v:0', '-map', '[aout]',
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
  '-movflags', '+faststart', '-shortest', FINAL_VIDEO
);

runOrThrow('ffmpeg', args, `Mix VO${hasBgm ? ' + BGM' : ''} + ${validEvents.length} SFX -> ${FINAL_VIDEO}`);
console.log(`\n[pipeline] PRONTO! Video salvo em: ${path.resolve(FINAL_VIDEO)}`);
