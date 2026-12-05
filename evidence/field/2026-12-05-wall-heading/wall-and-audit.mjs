// Field probe, 2026-12-05: does the wall/heading artifact explain parts of the 2026-09-10 Living World Interest Audit?
// Uses the frozen V1 Simulation class verbatim (archive/v1/gloopipelago_single.html). The only variant is the
// "reflect heading" patch applied to the class text at load time; nothing in the repository is changed.
//
// Usage: node wall-and-audit.mjs [path to gloopipelago_single.html] [seeds] [seconds]
import fs from 'node:fs';

const file = process.argv[2] || new URL('../../../archive/v1/gloopipelago_single.html', import.meta.url);
const SEEDS = Number(process.argv[3] || 12), SECONDS = Number(process.argv[4] || 1800);
const html = fs.readFileSync(file, 'utf8');
const base = html.slice(html.indexOf('function mulberry32'), html.indexOf('const canvas'));
const REFLECT = [
  ['if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx); }', 'if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx); b.a = Math.PI - b.a; }'],
  ['if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy); }', 'if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy); b.a = -b.a; }'],
  ['if (b.x > this.width) { b.x = this.width; b.vx = -Math.abs(b.vx); }', 'if (b.x > this.width) { b.x = this.width; b.vx = -Math.abs(b.vx); b.a = Math.PI - b.a; }'],
  ['if (b.y > this.height) { b.y = this.height; b.vy = -Math.abs(b.vy); }', 'if (b.y > this.height) { b.y = this.height; b.vy = -Math.abs(b.vy); b.a = -b.a; }'],
];
function load(reflect) {
  let src = base;
  if (reflect) for (const [a, b] of REFLECT) { if (src.split(a).length !== 2) throw new Error('boundary line not found: ' + a); src = src.replace(a, b); }
  const { Simulation } = new Function(src + '\nreturn { Simulation };')();
  // founder tag: copied parent -> child without consuming RNG, so trajectories are unchanged
  const make = Simulation.prototype.makeGenome;
  let next = 0;
  Simulation.prototype.makeGenome = function (parent) { const g = make.call(this, parent); g.root = parent ? parent.root : ++next; return g; };
  Simulation.resetRoots = () => { next = 0; };
  return Simulation;
}
const median = a => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const PAGE = { digestExponent: 3, minDigestion: .4, foodRate: 10, foodLifetime: 75, dietJumpRate: .02 };

function run(Simulation, stableNiches, seed) {
  Simulation.resetRoots();
  const sim = new Simulation({ seed, ...PAGE, stableNiches });
  const marks = {};
  let wallTime = 0, blobTime = 0, popSum = 0, popN = 0;
  for (let k = 0; k <= SECONDS * 60; k++) {
    if (k % 60 === 0) {
      for (const b of sim.blobs) { blobTime++; if (b.x < 3 || b.y < 3 || b.x > sim.width - 3 || b.y > sim.height - 3) wallTime++; }
      popSum += sim.blobs.length; popN++;
    }
    if (k === 600 * 60 || k === SECONDS * 60) {
      const cells = new Set(sim.blobs.map(b => Math.min(11, Math.floor(b.x / sim.width * 12)) + 12 * Math.min(8, Math.floor(b.y / sim.height * 9))));
      const A = sim.blobs.filter(b => b.g.diet < -.5).length, B = sim.blobs.filter(b => b.g.diet > .5).length;
      marks[k / 60] = { pop: sim.blobs.length, occupied: cells.size / 108, roots: new Set(sim.blobs.map(b => b.g.root)).size, oneNiche: (A === 0 || B === 0) ? 1 : 0, sense: sim.avg('sense'), speed: sim.avg('speed'), wander: sim.avg('wander'), extinctions: sim.extinctions };
    }
    sim.step(1 / 60);
  }
  return { marks, wallShare: wallTime / Math.max(1, blobTime), meanPop: popSum / popN };
}

console.log(`seeds 1..${SEEDS}, ${SECONDS} s, world 900x700, page settings; medians over seeds unless stated`);
console.log('niches  boundary  | t     pop  occupied12x9  roots  one-niche-worlds  sense  speed  wander | mean pop  blob-time at wall  worlds with total extinction');
for (const stable of [true, false]) for (const reflect of [false, true]) {
  const Simulation = load(reflect);
  const runs = [];
  for (let seed = 1; seed <= SEEDS; seed++) runs.push(run(Simulation, stable, seed));
  for (const t of [600, SECONDS]) {
    const m = runs.map(r => r.marks[t]);
    console.log(`${stable ? 'stable' : 'moving'}  ${reflect ? 'reflect ' : 'frozen  '}  | ${String(t).padEnd(5)} ${String(median(m.map(x => x.pop))).padStart(4)}  ${(median(m.map(x => x.occupied)) * 100).toFixed(1).padStart(10)}%  ${String(median(m.map(x => x.roots))).padStart(5)}  ${String(m.reduce((s, x) => s + x.oneNiche, 0)).padStart(8)} of ${SEEDS}  ${median(m.map(x => x.sense)).toFixed(0).padStart(7)}  ${median(m.map(x => x.speed)).toFixed(2).padStart(5)}  ${median(m.map(x => x.wander)).toFixed(2).padStart(6)} | ${median(runs.map(r => r.meanPop)).toFixed(1).padStart(8)}  ${(median(runs.map(r => r.wallShare)) * 100).toFixed(1).padStart(15)}%  ${String(m.filter(x => x.extinctions > 0).length).padStart(6)} of ${SEEDS}`);
  }
}
