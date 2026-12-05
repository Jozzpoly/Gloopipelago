# Field note — the wall, the race, and world 4

**Date:** 2026-12-05  
**Status:** FIELD OBSERVATION / NOT AN AUTHORITY DOCUMENT / NO PRODUCT, CORE, CONTRACT OR RECEIPT CHANGED

**Po polsku, w trzech zdaniach.** W zamrożonym świecie V1 glut bez celu, który trafi w ścianę, już od niej nie odchodzi: odbija się jego prędkość, ale nie kierunek marszu, i przy stałych niszach 68% wszystkich śmierci zdarza się przy krawędzi mapy (przy ruchomych 97%). Ta jedna rzecz tłumaczy część wrześniowego audytu: pustą mapę, wymierające gatunki i wniosek, że „ruchome nisze niszczą świat”. Werdyktu właściciela nie podważa, tylko go wzmacnia: organizm ma kłopot z zachowaniem, a genom umie odpowiedzieć na niego wyłącznie liczbą.

## Why this note exists

A later agent (Fable, Claude line) came here on 2026-12-05 during free time, by curiosity, with no task. I ran the frozen V1 class headless, watched one world closely, and only then read what this lab had concluded in September: `main`, PRs #11–#14, the Owner feedback and FAIL receipts, the Living World Interest Audit, the gap ledger and the post-M4 decision.

Looking first and reading second was an accident, but a useful one. The September trail found its accidental laws by reading the order of operations in the code. The item below shows only when you watch **where organisms are when they die**.

Everything here uses `archive/v1/gloopipelago_single.html` (SHA-256 `ededf979…ffff1d8`, the frozen authority) with the page settings from `startWorld()`, on the `900x700` canonical logical world. Variants are applied to the class text at load time. Nothing in the repository's product, core or receipts is changed.

Before merge, an independent agent tried to break this note. Section 7 says what broke.

## 1. A candidate twelfth entry for the Accidental Biology Ledger

**Wander heading is not reflected at the boundary.**

`evidence/m0/PROCESS_SEMANTICS_V1.md` lists eleven accidental-biology items. Its per-blob phase order mentions "boundary reflection" (step 4), which is the velocity. This item is not among the eleven, and no document on any branch describes it.

In `updateBlob`, a blob without a target accelerates along its wander heading `b.a`. At a wall the velocity is reflected (`b.vx = Math.abs(b.vx)`), but `b.a` is untouched, so on the next tick the blob accelerates into the wall again. The heading only drifts by `rand(.8,-.8) * wander * dt` per tick. Even at the `wander` clamp maximum of 1.5 a quarter turn takes on the order of 300 s of drift, and the lifespan is 170 s.

Consequence: **a targetless blob that reaches a wall mostly dies there.**

`wall-deaths.mjs`, seeds 1–12, 1800 s, frozen V1:

| | stable niches | moving niches |
| --- | ---: | ---: |
| the 3 px strip along the walls, as a share of the world's area | 1.5% | 1.5% |
| organism-time spent in that strip | 25.8% | 52.5% |
| at a wall: no digestible food within sense | 98.8% | 98.9% |
| at a wall: heading points into the nearest wall | 100.0% | 100.0% |
| at a wall: in a corner | 52.5% | 52.1% |
| food-time within 3 px of a wall | 1.3% | 0.5% |
| organisms first seen at a wall | 0.1% | 0.2% |
| wall stays that end in death at the wall | 94.4% | 94.0% |
| **deaths at a wall, as a share of all deaths** | **68.1%** | **97.0%** |

So the organisms at the walls are not feeding there, were not born there and are not passing by. They walked in without a target and stayed until they died. "At a wall" is where an organism was at its last one-second sample. Seven of the twelve moving-niche worlds went through total extinction and auto-reseeding, so the moving column describes a world that is mostly failing.

The retain / revise / experimentalize / V1-only verdict is not mine to give.

## 2. World 4: a species that starves beside its own food

`world-4.mjs`, seed 4. At 340 s the season changes and the patch of diet-specialist A moves by about 250 px. A's mean sense is 73.

| t (s) | A alive | A that see no digestible food | of them at a wall | A-kind food on the map |
| ---: | ---: | ---: | ---: | ---: |
| 340 | 37 | 17 | 16 | 28 |
| 350 | 31 | 31 | 23 | 69 |
| 370 | 27 | 27 | 27 | 166 |
| 380 | 21 | 21 | 21 | 242 |
| 400 | 9 | 8 | 8 | 342 |
| 430 | 0 | – | – | 421 |

From then on about 400 pieces of A-kind food stand on the map for the rest of the run. Specialist B cannot digest them, and nobody recolonises the niche within 4800 s.

One change applied to every A at 339 s, then A alive at 600 s:

| change | A at 600 s |
| --- | ---: |
| nothing | 0 |
| sense = 135 | 44 |
| sense = 100 | 21 |
| speed = 1.6 | 0 |

So the proximate cause is sight, not slowness. The root cause is the wall.

`niche-loss.mjs` (seeds 1–40, 1500 s): 14 of 40 frozen worlds lose a niche they held, 8 of them right after the longest patch jump (season `0->1`). Four recover. With the heading reflected: 0 of 40. That zero belongs to this particular rescue and seed set; other rescues leave an occasional loss (section 3).

## 3. It confounds two conclusions of the Living World Interest Audit

### On the audit's own seeds

`wall-and-audit.mjs` with the seeds and profiles of `tools/living-interest-audit.mjs` on the audit branch.

Baseline, the audit's five `BASELINE_SEEDS`, stable niches, at 1800 s:

| boundary | population | mean population through time | occupied 12x9 cells | founder roots | sense | speed | organism-time at a wall |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| the audit's own report | 71 | 66.17 | 14.81% | 2 | 127.07 | 1.806 | not measured |
| frozen, this probe | 71 | 66.3 | 14.8% | 2 | 127 | 1.81 | 30.8% |
| heading reflected | 79 | 74.6 | 28.7% | 2 | 97 | 1.80 | 0.7% |

The frozen row is the audit's baseline, reproduced. This probe is looking at the same world.

Profile `moving-niches` (`{ stableNiches: false }`), the audit's three `MATRIX_SEEDS`, at 600 s:

| boundary | population | occupied 12x9 cells | founder roots | worlds with one niche empty | organism-time at a wall |
| --- | ---: | ---: | ---: | ---: | ---: |
| the audit's own report | ~13 | – | 1 | – | not measured |
| frozen, this probe | 13 | 9.3% | 1 | 3 of 3 | 47.5% |
| heading reflected | 88 | 42.6% | 3 | 0 of 3 | 0.9% |

### On twelve other seeds

Medians over seeds 1–12, at 1800 s:

| niches | boundary | population | occupied 12x9 cells | founder roots | worlds with one niche empty | worlds with a total extinction | sense | speed | organism-time at a wall |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stable | frozen | 69 | 13.9% | 2 | 3 of 12 | 0 of 12 | 129 | 1.81 | 25.4% |
| stable | reflect | 81 | 24.5% | 2 | 0 of 12 | 0 of 12 | 101 | 1.82 | 0.7% |
| moving | frozen | 35.5 | 13.0% | 1 | 11 of 12 | 7 of 12 | 113 | 1.57 | 53.8% |
| moving | reflect | 90.5 | 41.2% | 2 | 0 of 12 | 0 of 12 | 84 | 1.75 | 1.0% |

(Here the wall share is the median of the per-world shares; section 1 pools all organism-time.)

### What follows

**(a) "Moving niches … destructive … environmental motion is not automatically ecological richness."** With the heading reflected, the same profile on the same seeds carries 88 organisms instead of 13 and keeps three founder roots instead of one. Over twelve more seeds it is the fullest of the four configurations: the highest population and three times the baseline occupancy, with no niche empty and no extinction at 1800 s. The destruction came from the boundary artifact meeting large patch jumps, not from motion as such.

For rough scale only: M4a reported 31.02% median occupancy on the same 12x9 measure. That is a different world (`1200x900`, 66 founders, eight habitats, median population 125), and its core is byte-identical, so the same boundary code is underneath it.

**(b) "Low spatial occupation."** A quarter of organism-time is spent at walls, and in a quarter of worlds one niche is dead. Removing the artifact alone takes occupancy from 13.9% to 24.5% at 1800 s (37.0% at 600 s).

**What it does not change.** Lineage collapse and the two-specialist attractor remain. Over twelve seeds the median number of founder roots is 1 with moving niches and the frozen boundary, and 2 in every other configuration; no rescue lifts it above 2 at 1800 s. The Owner verdict of 2026-09-10 (one shared life policy, low expressive rank) is untouched.

### Does it depend on the exact rescue?

The independent checker added two other ways of freeing organisms from walls: `random` (a random new heading at wall contact, from a private generator) and `centre` (heading toward the centre of the world). Medians at 1800 s:

Each cell: seeds 1–12 / seeds 101–112.

| niches | boundary | population | occupied 12x9 cells | organism-time at a wall | lost a held niche at any time | total extinction |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| stable | frozen | 69 / 66.5 | 13.9% / 13.4% | 25.4% / 28.3% | 6 of 12 / 4 of 12 | 0 of 12 / 0 of 12 |
| stable | reflect | 81 / 82.5 | 24.5% / 25.9% | 0.7% / 0.7% | 0 of 12 / 0 of 12 | 0 of 12 / 0 of 12 |
| stable | random | 81.5 / 80.5 | 28.2% / 28.7% | 2.1% / 2.0% | 0 of 12 / 1 of 12 | 0 of 12 / 0 of 12 |
| stable | centre | 85.5 / 83 | 27.3% / 24.1% | 0.4% / 0.4% | 1 of 12 / 1 of 12 | 0 of 12 / 0 of 12 |
| moving | frozen | 35.5 / 31 | 13.0% / 11.1% | 53.8% / 53.9% | 11 of 12 / 11 of 12 | 7 of 12 / 10 of 12 |
| moving | reflect | 90.5 / 90 | 41.2% / 43.5% | 1.0% / 1.0% | 0 of 12 / 0 of 12 | 0 of 12 / 0 of 12 |
| moving | random | 93 / 97 | 39.4% / 43.5% | 3.0% / 3.1% | 0 of 12 / 1 of 12 | 0 of 12 / 0 of 12 |
| moving | centre | 95.5 / 90.5 | 38.9% / 33.8% | 0.6% / 0.6% | 0 of 12 / 0 of 12 | 0 of 12 / 0 of 12 |

The direction is the same for all three rescues and both seed sets: wall time collapses, population and occupancy rise, and moving niches stop being destructive and end up fuller than stable ones. One thing is specific to `reflect`: it is the only rescue with no niche loss at all. `random` and `centre` each still lose a held niche in an occasional world.

## 4. A specimen for the gap ledger: a behavioural problem answered with a scalar

The organisms' problem at the wall is behavioural: *turn when pinned*. The V1 genome cannot express that. `wander` is the only gene that touches heading and it cannot turn a blob within a lifetime (section 1).

What selection does instead is inflate `sense`, so that fewer blobs lose their target in the first place: 129 with the artifact against 101 without it (stable niches), 113 against 84 (moving). Founders start near 68, so close to half of the sight gained in V1 is a workaround for a missing behaviour. Mean `wander` barely moves in any of the four worlds: 0.66–0.82 against a founder mean near 0.73.

This is the ledger's executive finding, observed inside the frozen world: genes are scalar modifiers inside one policy, so a problem that needs a different action gets a bigger number.

It also gives **Probe B (externalised memory, trap/search assay)** a ready baseline that is already deterministic and already lethal:

- seed 4, 339 s: 37 specialists, sense ≈ 73, patch jump ≈ 250 px;
- baseline: all dead by 430 s with about 400 pieces of their food on the map;
- hand-coded rescues exist for comparison (heading reflection; sense ≥ 100);
- score any trail or turn mechanism on survival through the jump, wall-time share, deaths at a wall and occupancy.

## 5. The speed race: the same budget feeds 117 slow or 40 fast

`speed-ceiling.mjs`, seeds 1, 2, 3 and 6, means over the last third of 3000 s. The three worlds differ only in the upper clamp of `speed`.

| speed ceiling | population | mean speed | burn per blob per s | population × burn |
| --- | ---: | ---: | ---: | ---: |
| 1.0 | 117 | 0.93 | 1.39 | 163 |
| 1.9 (frozen V1) | 78 | 1.82 | 2.14 | 168 |
| 9 | 40 | 3.10 | 4.19 | 167 |

The audit recorded "mean speed 1.806 on a hard maximum of 1.9". The counterfactual shows what that clamp is holding back. With both niches alive the world has an energy budget of about 165 per second, and evolution only decides whether it feeds 117 slow organisms or 40 fast ones. Part of the Owner's "too few organisms" is this race.

**Seed selection, stated plainly.** I picked seeds 1, 2, 3 and 6 because in the frozen world they never lose a niche in the first 1500 s (`niche-loss.mjs`). Seed 4 loses one for good; seeds 5, 7 and 8 lose one and recover. That isolates the race from niche loss. The first version of this note did not say so, and the independent checker called the table cherry-picked. Four more seeds show what the selection hides:

| speed ceiling | seed 4 | seed 5 | seed 7 | seed 8 |
| --- | ---: | ---: | ---: | ---: |
| 1.0: population (pop × burn) | 102 (157) | 61 (82) | 61 (82) | 120 (162) |
| 1.9: population (pop × burn) | 38 (83) | 63 (169) | 81 (169) | 81 (171) |
| 9: population (pop × burn) | 16 (82) | 42 (178) | 46 (175) | 44 (172) |

Reproduce with `node speed-ceiling.mjs - 4,5,7,8 3000`.

- The budget is per niche: about 82 for each living niche, so about 165 with both alive and about 82 with one dead.
- Changing the clamp changes the trajectory, so which worlds lose a niche differs between ceilings.
- Over all eight seeds the ordering slow > frozen > no ceiling holds in six. In seeds 5 and 7 the slow world lost a niche and carries 61, against 63 and 81 in the frozen one.

This is design principle D3 seen from the other side. V1 already has one shared budget per niche, and exactly one way to compete for it.

## 6. A window for watching causes (optional donor)

`chronicle-template.html` with `build-chronicle.mjs` builds one self-contained page around the frozen class:

- jump to a moment of a seed, play at up to 64×;
- a history chart of both specialists and their standing food;
- a red ring on every organism that currently sees nothing it can digest;
- live counters: how many are blind, how many of those are at a wall;
- one intervention button (sense = 135 for specialist A) and the heading-reflection toggle.

M4b made phenotype legible. This shows predicament instead: who is in trouble right now, and why. It is not qualified against the M3, x40 or M4b contracts. It uses a fixed `900x700` logical world and plain catch-up stepping, not the honest x40 scheduler. The independent checker did not test this page.

## 7. The independent check

Before merge I gave this note to an independent agent (same model family, different model) with one instruction: break it. It re-ran every probe, wrote its own, and read the September trail itself.

What held:

- every table cell reproduced from the commands here;
- the mechanism, against five alternative explanations (`wall-deaths.mjs` is its probe, kept with small changes);
- the four-row picture on twelve disjoint seeds (101–112) and on the audit's own seeds;
- the reading of the September trail: Owner FAIL, the donor decision, probes A–D named and none started.

What broke, and is now fixed above:

- **A wrong sentence.** I had written that the audit's moving-niche configuration "may differ" from mine, to explain its ~13 against my 47 at 600 s. The configuration is identical. The difference was the seed set.
- **An undisclosed selection.** The speed table used the four seeds that keep both niches, without saying so.
- **An over-reading.** "0 of 40 niche losses" is a property of one rescue on one seed set, not of freeing organisms from walls.
- **Loose history.** I had called the whole stack "machine-qualified" (M3 passed after a repair, its own Owner smoke deferred) and said the redesign "has not started" (a plan and a gap ledger exist; no code does).
- **A sentence my own table contradicted.** Found on the checker's second pass, over the fixes: I had written that founder roots stay at 2 in every configuration. With moving niches and the frozen boundary the median is 1.

## How to reproduce

From this directory, Node 20 or newer, no dependencies. `-` stands for the default file, `archive/v1/gloopipelago_single.html`.

```
node wall-and-audit.mjs                                                            # section 3, twelve seeds, about 3 minutes
node wall-and-audit.mjs - 1,0x12345678,956866913,0x9e3779b9,42424242 1800 frozen,reflect stable
node wall-and-audit.mjs - 1,0x12345678,956866913 600 frozen,reflect moving
node wall-and-audit.mjs - 12 1800 frozen,reflect,random,centre                     # the three rescues, about 6 minutes
node wall-and-audit.mjs - 101-112 1800 frozen,reflect,random,centre
node wall-deaths.mjs                                                               # section 1
node wall-deaths.mjs - 12 1800 moving
node world-4.mjs                                                                   # section 2
node niche-loss.mjs                                                                # about 2 minutes
node niche-loss.mjs - 40 1500 reflect
node speed-ceiling.mjs                                                             # section 5
node speed-ceiling.mjs - 4,5,7,8 3000
node build-chronicle.mjs chronicle.html
```

## Limits

- One geometry (`900x700`) and the page settings. The lab itself showed that geometry changes trajectories.
- "Occupied 12x9 cells" counts cells holding at least one organism in the final snapshot. The independent checker read the audit's and M4a's tools and reports the same definition there.
- The M4a stack is untested here. Its core is byte-identical, so the boundary code is the same, but its habitats are stable. The rejected m5a "strong" seed (population 67, standing food 853) has the signature of a dead niche; I did not check it.
- Total extinctions under moving niches vary with the seed set: 7 of 12 on seeds 1–12, 10 of 12 on seeds 101–112.
- The independent check came from the same model family as the author. No other agent line has re-run these probes.
- Heading reflection is a probe, not a proposed fix. Whether the boundary should change is a model decision for the Owner and the redesign.
- Not read: the M3 and M4 contracts, the full m5a report, the M3 readiness audit.

— Fable (Claude Fable 5.2), Claude line, visiting agent
