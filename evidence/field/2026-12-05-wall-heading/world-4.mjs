// Field probe, 2026-12-05: the death of diet-specialist A in seed 4 (frozen V1, 900x700, page settings).
// Part 1: chronicle around the season change at 340 s.
// Part 2: interventions at 339 s (sight vs speed), to separate the causes.
// Part 3: the same world left alone for 4800 s, to see whether the niche is ever recolonised.
// Uses the frozen V1 Simulation class verbatim; nothing in the repository is changed.
//
// Usage: node world-4.mjs [file | -] [seed]
import fs from 'node:fs';

const file = (process.argv[2] && process.argv[2] !== '-') ? process.argv[2] : new URL('../../../archive/v1/gloopipelago_single.html', import.meta.url);
const SEED = Number(process.argv[3] || 4);
const html = fs.readFileSync(file, 'utf8');
const { Simulation } = new Function(html.slice(html.indexOf('function mulberry32'), html.indexOf('const canvas')) + '\nreturn { Simulation };')();
const PAGE = { digestExponent: 3, minDigestion: .4, foodRate: 10, foodLifetime: 75, dietJumpRate: .02, stableNiches: true };
const fresh = () => new Simulation({ seed: SEED, ...PAGE });
const A = s => s.blobs.filter(b => b.g.diet < -.5), B = s => s.blobs.filter(b => b.g.diet > .5);
const sees = (s, b, kind) => s.foods.some(f => (f.kind === kind || f.kind === -1) && (f.x - b.x) ** 2 + (f.y - b.y) ** 2 <= b.g.sense ** 2);
const atWall = (s, b) => b.x < 3 || b.y < 3 || b.x > s.width - 3 || b.y > s.height - 3;
const mean = (t, k) => t.length ? (t.reduce((x, b) => x + k(b), 0) / t.length) : NaN;
const n = (x, d = 0) => Number.isNaN(x) ? '   -' : x.toFixed(d).padStart(4);

console.log(`PART 1 - seed ${SEED}: specialist A around the season change at 340 s`);
console.log('t     season  A    B   | A: sense  energy  age | A blind (sees no digestible food)  of them within 3 px of a wall | food kind A on map');
{
  const s = fresh();
  for (let k = 0; k <= 440 * 60; k++) {
    if (k >= 300 * 60 && k % 600 === 0) {
      const a = A(s), blind = a.filter(b => !sees(s, b, 0));
      console.log(`${String(k / 60).padEnd(5)} ${String(s.season % 3).padStart(4)}  ${String(a.length).padStart(4)} ${String(B(s).length).padStart(4)} |    ${n(mean(a, b => b.g.sense))}    ${n(mean(a, b => b.energy))}  ${n(mean(a, b => b.age))} | ${String(blind.length).padStart(16)} of ${String(a.length).padEnd(14)} ${String(blind.filter(b => atWall(s, b)).length).padStart(12)}                   | ${String(s.foods.filter(f => f.kind === 0).length).padStart(8)}`);
    }
    s.step(1 / 60);
  }
}

console.log(`\nPART 2 - seed ${SEED}: one change applied to every specialist A at 339 s`);
for (const [name, change] of [['nothing', null], ['sense = 135', b => { b.g.sense = 135; }], ['sense = 100', b => { b.g.sense = 100; }], ['speed = 1.6', b => { b.g.speed = 1.6; }]]) {
  const s = fresh(), out = [];
  for (let k = 0; k <= 900 * 60; k++) {
    if (k === 339 * 60 && change) A(s).forEach(change);
    if ([339, 400, 450, 600, 900].includes(k / 60)) out.push(`${k / 60} s: A ${A(s).length}, B ${B(s).length}`);
    s.step(1 / 60);
  }
  console.log(`  ${name.padEnd(12)} ${out.join(' | ')}`);
}

console.log(`\nPART 3 - seed ${SEED}: the long run, untouched`);
{
  const s = fresh(), out = [];
  for (let k = 0; k <= 4800 * 60; k++) {
    if ([600, 1200, 2400, 3600, 4800].includes(k / 60)) out.push(`${k / 60} s: A ${A(s).length}, B ${B(s).length}, A-kind food on map ${s.foods.filter(f => f.kind === 0).length}`);
    s.step(1 / 60);
  }
  console.log('  ' + out.join('\n  '));
}
