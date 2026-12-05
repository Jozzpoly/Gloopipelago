// Field probe, 2026-12-05: why are organisms at the walls, and do they leave?
// Written by an independent checker while attacking the field note, kept here with small changes.
// It tests the alternative explanations one by one: food near walls, spawn/newborn clamping, the 3 px threshold,
// blobs that merely pass by. Uses the frozen V1 Simulation class verbatim.
//
// A blob is "targetless" when no food it can digest (digestion >= minDigestion) lies within its sense.
// A "wall stay" is a run of consecutive one-second samples within 3 px of a wall.
//
// Usage: node wall-deaths.mjs [file | -] [seeds] [seconds] [stable | moving]
//   seeds: 12 (= 1..12) | 101-112 | comma list        default 12
import fs from 'node:fs';

const arg = i => (process.argv[i] && process.argv[i] !== '-') ? process.argv[i] : null;
const file = arg(2) || new URL('../../../archive/v1/gloopipelago_single.html', import.meta.url);
const SECONDS = Number(arg(4) || 1800), STABLE = (arg(5) || 'stable') === 'stable';
function seedList(s) {
  if (!s) s = '12';
  if (/^\d+$/.test(s)) return Array.from({ length: Number(s) }, (_, i) => i + 1);
  if (/^\d+-\d+$/.test(s)) { const [a, b] = s.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); }
  return s.split(',').map(x => Number(x) >>> 0);
}
const SEEDS = seedList(arg(3));
const html = fs.readFileSync(file, 'utf8');
const { Simulation } = new Function(html.slice(html.indexOf('function mulberry32'), html.indexOf('const canvas')) + '\nreturn { Simulation };')();
const PAGE = { digestExponent: 3, minDigestion: .4, foodRate: 10, foodLifetime: 75, dietJumpRate: .02, stableNiches: STABLE };
const T = 3;

const a = { blobT: 0, wallT: 0, wallNoTarget: 0, wallInto: 0, corner: 0, intT: 0, intNoTarget: 0, near30T: 0, near30NoTarget: 0,
  foodT: 0, foodWall: 0, foodWall12: 0, born: 0, bornAtWall: 0, stays: [], diedAtWall: 0, deaths: 0 };
function hasTarget(sim, b) {
  const s2 = b.g.sense ** 2;
  for (const f of sim.foods) {
    const dx = f.x - b.x, dy = f.y - b.y;
    if (dx * dx + dy * dy <= s2 && sim.digestion(b.g, f.kind) >= sim.minDigestion) return true;
  }
  return false;
}
for (const seed of SEEDS) {
  const sim = new Simulation({ seed, ...PAGE });
  const stay = new Map(), seen = new Set();
  for (let k = 0; k <= SECONDS * 60; k++) {
    if (k % 60 === 0) {
      for (const b of sim.blobs) {
        const dl = b.x, dr = sim.width - b.x, dt = b.y, db = sim.height - b.y, d = Math.min(dl, dr, dt, db), at = d < T, tgt = hasTarget(sim, b);
        a.blobT++;
        if (!seen.has(b.id)) { seen.add(b.id); a.born++; if (at) a.bornAtWall++; }
        if (d < 30) { a.near30T++; if (!tgt) a.near30NoTarget++; }
        if (at) {
          a.wallT++;
          if (!tgt) a.wallNoTarget++;
          const into = d === dl ? Math.cos(b.a) < 0 : d === dr ? Math.cos(b.a) > 0 : d === dt ? Math.sin(b.a) < 0 : Math.sin(b.a) > 0;
          if (into) a.wallInto++;
          if (Math.min(dl, dr) < T && Math.min(dt, db) < T) a.corner++;
          stay.set(b.id, (stay.get(b.id) || 0) + 1);
        } else {
          a.intT++; if (!tgt) a.intNoTarget++;
          if (stay.get(b.id)) { a.stays.push(stay.get(b.id)); stay.delete(b.id); }
        }
      }
      const alive = new Set(sim.blobs.map(b => b.id));
      for (const [id, n] of [...stay]) if (!alive.has(id)) { a.stays.push(n); a.diedAtWall++; stay.delete(id); }
      for (const f of sim.foods) { a.foodT++; const d = Math.min(f.x, sim.width - f.x, f.y, sim.height - f.y); if (d < T) a.foodWall++; if (d < 12) a.foodWall12++; }
    }
    sim.step(1 / 60);
  }
  a.deaths += sim.deaths;
}
const p = x => (100 * x).toFixed(1) + '%';
const st = a.stays.sort((x, y) => x - y);
const strip = 1 - ((900 - 2 * T) * (700 - 2 * T)) / (900 * 700);
console.log(`seeds ${SEEDS.length > 14 ? SEEDS[0] + '..' + SEEDS[SEEDS.length - 1] : SEEDS.join(',')} (${SEEDS.length}), ${SECONDS} s, ${STABLE ? 'stable' : 'moving'} niches, frozen V1`);
console.log('the 3 px strip along the walls is', p(strip), 'of the world area');
console.log('organism-time in that strip:', p(a.wallT / a.blobT));
console.log('at a wall: targetless', p(a.wallNoTarget / a.wallT), '| heading points into the nearest wall', p(a.wallInto / a.wallT), '| in a corner', p(a.corner / a.wallT));
console.log('in the interior: targetless', p(a.intNoTarget / a.intT));
console.log('within 30 px of a wall: targetless', p(a.near30NoTarget / a.near30T), '| organism-time there', p(a.near30T / a.blobT));
console.log('food-time within 3 px of a wall:', p(a.foodWall / a.foodT), '| within 12 px:', p(a.foodWall12 / a.foodT));
console.log('organisms first seen at a wall:', p(a.bornAtWall / a.born), 'of', a.born);
console.log('wall stays:', st.length, '| ended by death at the wall:', a.diedAtWall, `(${p(a.diedAtWall / st.length)})`, '| median', st[Math.floor(st.length / 2)], 's, p90', st[Math.floor(st.length * .9)], 's');
console.log('all deaths in these runs:', a.deaths, '| deaths at a wall as a share of all deaths:', p(a.diedAtWall / a.deaths));
