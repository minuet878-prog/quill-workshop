<div align="center">

# Quill's Workshop (`quill-workshop`)

**Turn Claude into an 8-bit nocturnal wizard's study, guided by Quill the product wizard**

Violet stone · Amber candlelight · Black cat & owl familiars · Spell-reactive skies & live tool animations

[![License: MIT](https://img.shields.io/badge/license-MIT-0F6E56.svg)](LICENSE)
[![Claude Code mod](https://img.shields.io/badge/Claude%20Code-theme%20mod-7F77DD.svg)](#installation--usage)
[![Scenes](https://img.shields.io/badge/scenes-6-E8A33A.svg)](#spells-and-scenes)

[繁體中文](README.md) · **English**

</div>

<br>

<p align="center">
  <img src="assets/workshop.png" alt="An 8-bit nocturnal wizard workshop with an arched moonlit window, flickering sconce, bookcase with a black cat, owl perch, astrolabe, and Quill by his cauldron" width="900">
</p>

> UI labels and `/workshop` messages are written in Traditional Chinese, with English scene arguments (`potion`, `find`, `shape`, `review`, `story`, `idle`, `bar`) supported as well.

When paired with [product-loop-skills](https://github.com/minuet878-prog/product-loop-skills), the workshop automatically transforms with each active spell. It also works standalone: run `/workshop` to open it and switch scenes, and watch Quill react live as Claude uses tools.

## Dream Loop (`dream-loop`): from idea to development

This repo holds two mods: **quill-workshop** draws the workshop, and **[dream-loop](dream-loop/README.md)** plays the passages that stage the product loop as a dream. Installing quill-workshop installs dream-loop along with it.

<p align="center">
  <img src="assets/dream.png" alt="Four moments of the passages: eyelids closing over the workshop, the black-and-white bit world, eyes opening, and daybreak" width="900">
  <br>
  <sub>Top left: eyes closing in the workshop · Top right: the bit world · Bottom left: eyes opening · Bottom right: daybreak</sub>
</p>

Used with product-loop, the passages play by themselves, with nothing to set up:

1. Using a product-loop skill **opens the workshop**; ordinary conversations keep the app's own look.
2. When the idea is ready to build, heavy eyelids **close**, and Claude hands a brief over to a new session.
3. The new session is a black-and-white **bit world**, made for building.
4. After `/retro`, or on pressing 醒來 (wake), **day breaks**. The workshop wakes too, ready to review the outcome or write up the story.

The `/dream` command controls it by hand:

| Command | What it does |
| :-- | :-- |
| `/dream` | Show which part of the loop the session is in |
| `/dream preview` | Play the animation once (about 28 seconds), without opening a session |
| `/dream sleep` | Go straight to development |
| `/dream wake` | End the dream |
| `/dream workshop`, `/dream bit`, `/dream off` | Switch the look by hand |

The animation shows only in the Claude desktop and mobile apps, and only the desktop app can open the new session by itself. The full flow is described in [docs/product-loop-flow.md](docs/product-loop-flow.md) (Traditional Chinese).

## Features

- **Clean center column for reading**: rich pixel art frames the left, right, and top timber beam (arched night window, brass wall sconce, tail-swishing black cat, quill-and-scroll side stool, perched owl, bobbing astrolabe, and alchemy blueprint scroll) while keeping the conversation area calm and readable.
- **Full-room spell transitions**: switching among the 5 spells updates the right-side station, raises Quill's glowing staff in the spell's accent color, tints floating magic dust, and transforms the night sky outside the window (aurora, storm lightning, twilight constellations, silver full moon, or shooting star).
- **Live tool reactivity**: works even without skills—whenever Claude runs a tool, a glowing rune ring lights up beneath Quill, particles speed up, the black cat perks up, and a short wizard activity label appears; if a tool fails, Quill's staff puffs dark smoke with a `!`.
- **16-bit RPG message frames & chiptune audio**: stepped pixel-bevel chat bubbles paired with gentle 8-bit square-wave cues and hearth ambience.
- **100% local & private**: makes zero network requests and reads or writes no user files (see [Privacy Policy](PRIVACY.md)).

## Spells and scenes

| Skill | Spell | Station beside Quill | Night sky outside |
| :-- | :-- | :-- | :-- |
| `idea-potion` | 魔藥工坊 (Potion Workshop) | Bubbling magenta cauldron | Violet-magenta aurora |
| `find-ideas` | 探痛術 (Pain-Seeking) | Lightning crystal ball | Distant storm lightning |
| `shape-idea` | 顯形術 (Shaping) | Wireframe-to-solid cube over magic circle | Golden dusk constellations |
| `review-outcome` | 回溯鏡 (Mirror of Hindsight) | Ornate mirror with hourglass | Silver full moon & mist |
| `project-story` | 吟遊詩 (Bard's Tale) | Illuminated spellbook with floating quill & notes | Shooting star |

<p align="center">
  <img src="assets/spells.png" alt="All five spell scenes showing Quill raising his glowing staff beside each animated station" width="900">
</p>

## Installation & Usage

This mod is distributed directly via its GitHub marketplace. Install it in one step using any of the options below:

### In a Claude Code session

```bash
/plugin install quill-workshop --marketplace minuet878-prog/quill-workshop
```

Type `y` when prompted `Add marketplace?`, then choose your install scope (`user` applies it to every conversation).

[dream-loop](dream-loop/README.md), which plays the passages, is installed along with it.

### Or directly from your shell

```bash
claude plugin install quill-workshop --marketplace minuet878-prog/quill-workshop
```

### In Claude Desktop

Click **+** next to the input box → **Plugins** → **Add marketplace**, enter `minuet878-prog/quill-workshop`, and click **Add plugin**.

---

### `/workshop` commands & Easter eggs

- `/workshop`: open the workshop, re-apply the theme and display drawing diagnostics, familiar intimacy, and workshop state.
- `/workshop potion` (or `find`, `shape`, `review`, `story`, `idle`; Traditional Chinese names also work): switch scenes manually.
- **Click the black cat, the owl or Quill** right in the scene (desktop, wherever the conversation or sidebar doesn't cover them) to get a reaction, with Quill's remarks in a pixel speech bubble above his hat.
- `/workshop cat` (`摸貓`) and `/workshop owl` (`逗鳥`): pet the bookcase black cat or poke the barn owl—every **5th interaction** brings an Easter egg: blushing heart rain for the cat, a tiny purple wizard hat for the owl.
- `/workshop fortune` (`占卜`): light up the crystal ball to draw a daily Quill developer fortune.
- `/workshop bloodmoon` (`血月`): toggle the crimson Blood Moon sky (also triggers automatically when starting a session between 00:00 and 04:59 local time).
- Secret scenes: `/workshop coffee` (giant steaming midnight mug), `/workshop party` (disco crystal ball & rainbow aurora), `/workshop bug` (glowing emerald pixel beetle in a specimen jar).
- `/workshop bar`: toggle the persistent workshop bar above the prompt, which shows the current scene and status.

> Hidden micro-interactions: hover over the bookcase **skull**, **glowing mushroom terrarium**, **arched night window**, or **wall alchemy scroll** for secret reactions—and trigger 5 consecutive tool calls to activate the dual-ring **Overdrive** surge!

## Notes

- Full pixel scenes, colors, and 16-bit message frames are designed for desktop surfaces; terminal sessions display the spell status row and animated wizard spinner words.
- This is a nocturnal theme and enforces dark mode.
- Audio cues and ambience play only when the speaker toggle in the conversation header is turned on.
- If the theme does not appear immediately, run `/workshop` to re-apply it and inspect why.

## License & Privacy

- License: [MIT](LICENSE)
- Privacy policy: [PRIVACY.md](PRIVACY.md)
