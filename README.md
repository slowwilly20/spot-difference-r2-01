# Peron Terakhir: Kereta Jam Sebelas

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/slowwilly20/spot-difference-r2-01/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/slowwilly20/spot-difference-r2-01/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A spot-the-difference game at a small Indonesian railway station at sunset. The eleven
o'clock train — the last one of the evening — is standing at the platform, and the two
pictures of the platform are not quite the same. The signal changes colour, the station
clock jumps, the name board loses a letter, the cat falls asleep under the bench, the
suitcase moves to the other side... Find every difference before the train leaves.

Both pictures are drawn procedurally on canvas — no image assets, no libraries, no network.
The differences are flipped states of fourteen platform elements, dealt per level from a
seed, so positions stay fair and a run can be replayed with `?seed=`.

## How to play

- **Click** a difference in either picture (or move the target with the **arrow keys** and
  press **Enter**).
- **8 levels**, from 5 differences in 90 seconds up to 12 in 55 seconds.
- **3 lives** — a wrong click costs one and breaks your combo.
- Correct clicks in a row build a **combo multiplier**; leftover time becomes bonus points.
- **H** (or the HINT button) rings one remaining difference for 150 points.
- **P** pauses.

## Run it

Serve the game locally, then open http://localhost:8080:

```
node serve.ts
```

Screenshot scenes are staged by the game itself: `?shot=start|play|deep|end&seed=1`.

Hand the entry in (outside the grader, `MAKEFUN_OUTPUT_DIR` stands in for `/output`):

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
