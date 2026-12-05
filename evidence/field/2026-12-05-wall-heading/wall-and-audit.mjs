// Field probe, 2026-12-05: does the wall/heading artifact explain parts of the 2026-09-10 Living World Interest Audit?
// Uses the frozen V1 Simulation class verbatim (archive/v1/gloopipelago_single.html). Variants are text patches applied
// to the class at load time, at the four boundary lines of updateBlob; nothing in the repository is changed.
//
//   frozen   the class as it is
//   reflect  a blob pushed against a wall also reflects its wander heading b.a (V1 reflects only the velocity)
//   random   at wall contact b.a becomes a random angle, drawn from a private generator (the world's RNG is not consumed)
//   centre   at wall contact b.a points at the centre of the world
//
// "random" and "centre" were added by an independent checker to test whether the result depends on the exact rescue.
//
// Usage: node wall-and-audit.mjs [file | -] [seeds] [seconds] [variants] [niches]
//   seeds     12 (= 1..12) | 101-112 | 1,0x12345678,956866913      default 12
//   seconds   default 1800
//   variants  comma list of frozen,reflect,random,centre           default frozen,reflect
//   niches    stable | moving | both                               default both
import fs from 'node:fs';

const arg = i => (process.argv[i] && process.argv[i] !== '-') ? process.argv[i] : null;
const file = arg(2) || new URL('../../../archive/v1/gloopipelago_single.html', import.meta.url);
const SECONDS = Number(arg(4) || 1800);
const VARIANTS = (arg(5) || 'frozen,reflect').split(',');
const NICHES = arg(6) || 'both';
function seedList(s) {
  if (!s) s = '12';
  if (/^\d+$/.test(s)) return Array.from({ length: Number(s) }, (_, i) => i + 1);
  if (/^\d+-\d+$/.test(s)) { const [a, b] = s.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); }
  return s.split(',').map(x => Number(x) >>> 0);
}
const SEEDS = seedList(arg(3));

const html = fs.readFileSync(file, 'utf8');
const base = html.slice(html.indexOf('function mulberry32'), html.indexOf('const canvas'));
const LINES = [
  'if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx); }',
  'if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy); }',
  'if (b.x > this.width) { b.x = this.width; b.vx = -Math.abs(b.vx); }',
  'if (b.y > this.height) { b.y = this.height; b.vy = -Math.abs(b.vy); }',
];
const EXTRA = {
  frozen: null,
  reflect: ['b.a = Math.PI - b.a;', 'b.a = -b.a;', 'b.a = Math.PI - b.a;', 'b.a = -b.a;'],
  random: Array(4).fill('b.a = __angle();'),
  centre: Array(4).fill('b.a = Math.atan2(this.height / 2 - b.y, this.width / 2 - b.x);'),
};
// private generator for the "random" variant: a plain LCG, reseeded per world, never touching Simulation.rng
const PRIVATE = 'let __state = 1; function __angle() { __state = (Math.imul(__state, 1664525) + 1013904223) >>> 0; return __state / 4294967296 * Math.PI * 2; }\n';

function load(variant) {
  if (!(variant in EXTRA)) throw new Error('unknown variant: ' + variant);
  let src = PRIVATE + base;
  LINES.forEach((line, i) => {
    if (src.split(line).length !== 2) throw new Error('boundary line not found: ' + line);
    if (EXTRA[variant]) src = src.replace(line, line.replace(/ \}$/, ' ' + EXTRA[variant][i] + ' }'));
  });
  const m = new Function(src + '\nreturn { Simulation, reseed: v => { __state = v >>> 0; } };')();
  // founder tag: copied parent -> child without consuming RNG, so trajectories are unchanged
  const make = m.Simulation.prototype.makeGenome;
  let next = 0;
  m.Simulation.prototype.makeGenome = function (parent) { const g = make.call(this, parent); g.root = parent ? parent.root : ++next; return g; };
  m.resetRoots = () => { next = 0; };
  return m;
}
const median = a => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const PAGE = { digestExponent: 3, minDigestion: .4, foodRate: 10, foodLifetime: 75, dietJumpRate: .02 };
const MARKS = [...new Set([Math.min(600, SECONDS), SECONDS])];

function run(m, stableNiches, seed) {
  m.resetRoots(); m.reseed(987654321 ^ seed);
  const sim = new m.Simulation({ seed, ...PAGE, stableNiches });
  const marks = {}, held = [false, false], dead = [false, false];
  let wallTime = 0, blobTime = 0, popSum = 0, popN = 0, lostANiche = 0;
  for (let k = 0; k <= SECONDS * 60; k++) {
    if (k % 60 === 0) {
      for (const b of sim.blobs) { blobTime++; if (b.x < 3 || b.y < 3 || b.x > sim.width - 3 || b.y > sim.height - 3) wallTime++; }
      popSum += sim.blobs.length; popN++;
      // a niche is "held" from the moment it has 8 specialists; a loss is held -> 0 (same rule as niche-loss.mjs)
      const n = [sim.blobs.filter(b => b.g.diet < -.5).length, sim.blobs.filter(b => b.g.diet > .5).length];
      for (const i of [0, 1]) {
        if (n[i] >= 8) { held[i] = true; dead[i] = false; }
        if (held[i] && !dead[i] && n[i] === 0) { dead[i] = true; held[i] = false; lostANiche = 1; }
      }
    }
    if (MARKS.includes(k / 60)) {
      const cells = new Set(sim.blobs.map(b => Math.min(11, Math.floor(b.x / sim.width * 12)) + 12 * Math.min(8, Math.floor(b.y / sim.height * 9))));
      const A = sim.blobs.filter(b => b.g.diet < -.5).length, B = sim.blobs.filter(b => b.g.diet > .5).length;
      marks[k / 60] = { pop: sim.blobs.length, occupied: cells.size / 108, roots: new Set(sim.blobs.map(b => b.g.root)).size, oneNiche: (A === 0 || B === 0) ? 1 : 0,
        sense: sim.avg('sense'), speed: sim.avg('speed'), wander: sim.avg('wander'), extinct: sim.extinctions > 0 ? 1 : 0 };
    }
    sim.step(1 / 60);
  }
  return { marks, wallShare: wallTime / Math.max(1, blobTime), meanPop: popSum / popN, lostANiche };
}

const N = SEEDS.length;
console.log(`seeds ${SEEDS.length > 14 ? SEEDS[0] + '..' + SEEDS[N - 1] : SEEDS.join(',')} (${N}), ${SECONDS} s, world 900x700, page settings; medians over seeds unless stated`);
console.log('niches  boundary | t      pop  occupied12x9  roots  one niche empty  total extinction  sense  speed  wander | mean pop  time at wall  lost a held niche (any time)');
for (const stable of (NICHES === 'both' ? [true, false] : [NICHES === 'stable'])) for (const variant of VARIANTS) {
  const m = load(variant);
  const runs = SEEDS.map(seed => run(m, stable, seed));
  for (const t of MARKS) {
    const x = runs.map(r => r.marks[t]);
    const col = k => median(x.map(y => y[k]));
    console.log(`${stable ? 'stable' : 'moving'}  ${variant.padEnd(8)} | ${String(t).padEnd(5)} ${String(col('pop')).padStart(5)}  ${(col('occupied') * 100).toFixed(1).padStart(10)}%  ${String(col('roots')).padStart(5)}  ${(x.reduce((s, y) => s + y.oneNiche, 0) + ' of ' + N).padStart(15)}  ${(x.reduce((s, y) => s + y.extinct, 0) + ' of ' + N).padStart(16)}  ${col('sense').toFixed(0).padStart(5)}  ${col('speed').toFixed(2).padStart(5)}  ${col('wander').toFixed(2).padStart(6)} | ${median(runs.map(r => r.meanPop)).toFixed(1).padStart(8)}  ${(median(runs.map(r => r.wallShare)) * 100).toFixed(1).padStart(11)}%  ${(runs.reduce((s, r) => s + r.lostANiche, 0) + ' of ' + N).padStart(12)}`);
  }
}
