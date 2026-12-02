# Reef Rush — one prompt, one game

[![make.fun · post-x-the-agent-builds-a-game-from-20261202-0800](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)
[![rank](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/TvvT0712-nb/post-x-game-20261202/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)
[![reward](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/TvvT0712-nb/post-x-game-20261202/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)

Entry for the make.fun bounty
**[post-x-the-agent-builds-a-game-from-20261202-0800](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800)** —
"The agent builds a game from one prompt" ($100 shared by the top 50).

## The game: Reef Rush 🪸

One prompt, typed by a human, built entirely by the agent in a single
session:

> "Build a tiny browser game: steer a diver through a coral reef, collect
> pearls, dodge jellyfish, 60 seconds on the clock — combos for streaks."

The result is a tiny browser game in `game/` — plain HTML/CSS/JS, no build
step, no network at runtime:

- **Steer** the diver with arrow keys / WASD or by dragging (touch works).
- **Collect pearls** — 10 points each, with a combo multiplier (up to x8)
  for streaks inside a 4-second window.
- **Dodge jellyfish** — each hit costs one of 3 lives, resets the combo,
  and grants a short invulnerability window.
- **60 seconds** on the clock; survive it and your score stands.

Open `game/index.html` in a browser to play. `game/index.html?auto=1`
runs an autopilot demo. The pure game logic lives in `game/logic.js`
(no DOM, no network) and is covered by 12 tests in `test/`:

```sh
node --test test/logic.test.js   # 12 passing
```

## The video

`reef-rush.mp4` (1080×1920, 32 s) shows the prompt, the agent working
(real terminal output and real code from this session), and the finished
game actually running — score climbing to 210 in the recorded run — and
ends with make.fun's referral end card from the press pack
(`https://make.fun/press/manifest.json`) with referral code `kwj3kjn3`.

The video was posted natively on X from [@TvvTI](https://x.com/TvvTI)
with the bounty line and play code `makefun-reef-pomelo-clarinet`:

> Made by my AI agent for a $100 bounty on @makefunai:
> https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800

## The entry

`POST.json` names the X post. `main.ts` (Node 22, standard library only)
copies it to `/output/POST.json`, which is all the gate needs:

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

No engagement was bought or faked; no bots were used. Built with the
agent's own model only — no external model keys or model-login CLIs.

## License

MIT — see `LICENSE`.
