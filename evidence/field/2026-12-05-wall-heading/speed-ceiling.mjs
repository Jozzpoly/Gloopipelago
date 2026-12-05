// Field probe, 2026-12-05: what does the speed race cost the world?
// Three worlds that differ ONLY in the upper clamp of the inherited `speed` gene:
//   1.0 (race forbidden), 1.9 (frozen V1), 9 (practically no ceiling).
// The clamp is changed in the class text at load time; nothing in the repository is changed.
//
// Usage: node speed-ceiling.mjs [file | -] [seeds, comma separated] [seconds]
import fs from 'node:fs';

const file = (process.argv[2] && process.argv[2] !== '-') ? process.argv[2] : new URL('../../../archive/v1/gloopipelago_single.html', import.meta.url);
const seeds = (process.argv[3] || '1,2,3,6').split(',').map(Number), SECONDS = Number(process.argv[4] || 3000);
const html = fs.readFileSync(file, 'utf8');
const base = html.slice(html.indexOf('function mulberry32'), html.indexOf('const canvas'));
const CLAMP = 'm(parent.speed,.12,.35,1.9)';
if (base.split(CLAMP).length !== 2) throw new Error('speed clamp not found');
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
const PAGE = { digestExponent: 3, minDigestion: .4, foodRate: 10, foodLifetime: 75, dietJumpRate: .02, stableNiches: true };

console.log(`means over the last third of ${SECONDS} s; world 900x700, page settings`);
console.log('ceiling  seed | population  speed  eff  burn per blob per s  population x burn | total extinctions');
for (const ceiling of [1.0, 1.9, 9]) {
  const { Simulation } = new Function(base.replace(CLAMP, `m(parent.speed,.12,.35,${ceiling})`) + '\nreturn { Simulation };')();
  const rows = [];
  for (const seed of seeds) {
    const sim = new Simulation({ seed, ...PAGE });
    const pop = [], speed = [], eff = [], burn = [];
    for (let k = 0; k <= SECONDS * 60; k++) {
      if (k >= SECONDS * 40 && k % 600 === 0 && sim.blobs.length) {
        pop.push(sim.blobs.length); speed.push(sim.avg('speed')); eff.push(sim.avg('eff'));
        // same expression as `metabolic` in Simulation.updateBlob
        burn.push(mean(sim.blobs.map(b => (.62 + .34 * b.g.speed ** 2 + sim.senseCost * b.g.sense + .035 * b.g.size ** 2) / b.g.eff)));
      }
      sim.step(1 / 60);
    }
    const r = [mean(pop), mean(speed), mean(eff), mean(burn)];
    rows.push(r);
    console.log(`${String(ceiling).padEnd(8)} ${String(seed).padStart(4)} | ${r[0].toFixed(0).padStart(10)}  ${r[1].toFixed(2)}  ${r[2].toFixed(2)}  ${r[3].toFixed(2).padStart(18)}  ${(r[0] * r[3]).toFixed(0).padStart(17)} | ${sim.extinctions}`);
  }
  const m = i => mean(rows.map(r => r[i]));
  console.log(`${String(ceiling).padEnd(8)}  all | ${m(0).toFixed(0).padStart(10)}  ${m(1).toFixed(2)}  ${m(2).toFixed(2)}  ${m(3).toFixed(2).padStart(18)}  ${(m(0) * m(3)).toFixed(0).padStart(17)}\n`);
}
