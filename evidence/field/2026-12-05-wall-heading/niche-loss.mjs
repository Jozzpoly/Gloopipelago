// Field probe, 2026-12-05: how many frozen-V1 worlds lose a whole diet niche, when, and at what sight?
// A niche is "held" while it has at least 8 specialists (|diet| > 0.5 on its side). A loss = from held to zero.
// Optional variant "reflect": a blob pushed against a wall also reflects its wander heading `b.a`
// (in V1 only the velocity is reflected). The variant is applied to the class text at load time.
//
// Usage: node niche-loss.mjs [path to gloopipelago_single.html] [number of seeds] [seconds] [reflect]
import fs from 'node:fs';

const file = (process.argv[2] && process.argv[2] !== '-') ? process.argv[2] : new URL('../../../archive/v1/gloopipelago_single.html', import.meta.url);
const SEEDS = Number(process.argv[3] || 40), SECONDS = Number(process.argv[4] || 1500), REFLECT = process.argv[5] === 'reflect';
const html = fs.readFileSync(file, 'utf8');
let src = html.slice(html.indexOf('function mulberry32'), html.indexOf('const canvas'));
if (REFLECT) {
  for (const [a, b] of [
    ['if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx); }', 'if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx); b.a = Math.PI - b.a; }'],
    ['if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy); }', 'if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy); b.a = -b.a; }'],
    ['if (b.x > this.width) { b.x = this.width; b.vx = -Math.abs(b.vx); }', 'if (b.x > this.width) { b.x = this.width; b.vx = -Math.abs(b.vx); b.a = Math.PI - b.a; }'],
    ['if (b.y > this.height) { b.y = this.height; b.vy = -Math.abs(b.vy); }', 'if (b.y > this.height) { b.y = this.height; b.vy = -Math.abs(b.vy); b.a = -b.a; }'],
  ]) { if (src.split(a).length !== 2) throw new Error('boundary line not found: ' + a); src = src.replace(a, b); }
}
const { Simulation } = new Function(src + '\nreturn { Simulation };')();
const mean = (t, k) => t.reduce((s, b) => s + k(b), 0) / t.length;

console.log(`${REFLECT ? 'VARIANT reflect heading' : 'FROZEN V1'}: seeds 1..${SEEDS}, ${SECONDS} s, world 900x700, page settings`);
let losses = 0, worlds = 0;
const afterTransition = { '0->1': 0, '1->2': 0, '2->0': 0, 'before first season change': 0 };
const finals = [];
for (let seed = 1; seed <= SEEDS; seed++) {
  const sim = new Simulation({ seed, digestExponent: 3, minDigestion: .4, foodRate: 10, foodLifetime: 75, dietJumpRate: .02, stableNiches: true });
  const held = [false, false], dead = [false, false], senseAtChange = [NaN, NaN], change = [null, null], notes = [];
  for (let k = 0; k <= SECONDS * 60; k++) {
    if (k % 60 === 0) {
      const groups = [sim.blobs.filter(b => b.g.diet < -.5), sim.blobs.filter(b => b.g.diet > .5)];
      for (const i of [0, 1]) {
        const g = groups[i];
        if (g.length >= 8) { if (dead[i]) { dead[i] = false; notes.push(`${'AB'[i]} returns by ${k / 60} s`); } held[i] = true; }
        if (k > 0 && (k / 60) % 34 === 0 && g.length >= 8) { senseAtChange[i] = mean(g, b => b.g.sense); change[i] = `${(sim.season + 2) % 3}->${sim.season % 3}`; }
        if (held[i] && !dead[i] && g.length === 0) {
          dead[i] = true; held[i] = false; losses++;
          afterTransition[change[i] || 'before first season change']++;
          notes.push(`${'AB'[i]} lost at ${k / 60} s (last season change ${change[i] || 'none yet'}, mean sense then ${Number.isNaN(senseAtChange[i]) ? '-' : senseAtChange[i].toFixed(0)})`);
        }
      }
    }
    sim.step(1 / 60);
  }
  finals.push(`${sim.blobs.filter(b => b.g.diet < -.5).length}/${sim.blobs.filter(b => b.g.diet > .5).length}`);
  if (notes.length) { worlds++; console.log(`seed ${String(seed).padStart(2)}: ${notes.join('; ')}`); }
}
console.log(`\nworlds: ${SEEDS}; worlds that lose a niche: ${worlds}; losses: ${losses}; by preceding season change: ${JSON.stringify(afterTransition)}`);
console.log(`specialists A/B at the end of each world: ${finals.join('  ')}`);
