// Builds the "chronicle of world 4" window: pastes the frozen V1 Simulation class, verbatim, into
// chronicle-template.html and writes one self-contained HTML file. The output is a derived artifact and is
// not committed; rebuild it from the frozen archive whenever needed.
//
// It also checks, headless, that the page's "reflect heading" variant (a subclass) produces exactly the same
// world as the text patch used by the probes in this directory.
//
// Usage: node build-chronicle.mjs [output.html] [path to gloopipelago_single.html]
import fs from 'node:fs';

const out = process.argv[2] || 'chronicle.html';
const v1 = process.argv[3] || new URL('../../../archive/v1/gloopipelago_single.html', import.meta.url);
const template = new URL('./chronicle-template.html', import.meta.url);

const html = fs.readFileSync(v1, 'utf8');
const core = html.slice(html.indexOf('function mulberry32'), html.indexOf('const canvas')).trimEnd();
const page = fs.readFileSync(template, 'utf8');
if (page.split('/*__V1__*/').length !== 2) throw new Error('template has no single /*__V1__*/ slot');
if (core.includes('</script')) throw new Error('core slice would close the script element');
fs.writeFileSync(out, page.replace('/*__V1__*/', () => core));
console.log(`wrote ${out}: ${fs.statSync(out).size} bytes (core slice ${core.length} chars)`);

const PAGE = { digestExponent: 3, minDigestion: .4, foodRate: 10, foodLifetime: 75, dietJumpRate: .02, stableNiches: true };
const { Simulation } = new Function(core + '\nreturn { Simulation };')();
class Subclass extends Simulation {
  updateBlob(b, dt) {
    super.updateBlob(b, dt);
    if (b.x === 0 || b.x === this.width) b.a = Math.PI - b.a;
    if (b.y === 0 || b.y === this.height) b.a = -b.a;
  }
}
let patched = core;
for (const [a, b] of [
  ['if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx); }', 'if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx); b.a = Math.PI - b.a; }'],
  ['if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy); }', 'if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy); b.a = -b.a; }'],
  ['if (b.x > this.width) { b.x = this.width; b.vx = -Math.abs(b.vx); }', 'if (b.x > this.width) { b.x = this.width; b.vx = -Math.abs(b.vx); b.a = Math.PI - b.a; }'],
  ['if (b.y > this.height) { b.y = this.height; b.vy = -Math.abs(b.vy); }', 'if (b.y > this.height) { b.y = this.height; b.vy = -Math.abs(b.vy); b.a = -b.a; }'],
]) { if (patched.split(a).length !== 2) throw new Error('boundary line not found: ' + a); patched = patched.replace(a, b); }
const Patched = new Function(patched + '\nreturn { Simulation };')().Simulation;
let same = true;
for (const seed of [4, 9]) {
  const print = K => { const s = new K({ seed, ...PAGE }); for (let k = 0; k < 1500 * 60; k++) s.step(1 / 60); return `${s.blobs.filter(b => b.g.diet < -.5).length}/${s.blobs.filter(b => b.g.diet > .5).length} births ${s.births} x0=${s.blobs[0].x.toFixed(6)}`; };
  const a = print(Subclass), b = print(Patched);
  if (a !== b) same = false;
  console.log(`seed ${seed}, 1500 s: subclass ${a} | text patch ${b} | ${a === b ? 'SAME' : 'DIFFERENT'}`);
}
if (!same) { console.error('variant mismatch'); process.exit(1); }
