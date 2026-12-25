# Patrick Sandoval, portfolio

**https://frxstph.github.io/portfolio/**

![Designer who builds with AI. The letters are windows onto my work](media/share.jpg)

My portfolio is a small game. The letters of the headline are windows onto my work. Press start, fly through the full stop, and pick a project from a menu with your thumb, a mouse or the arrow keys.

## The story

**The problem.** My old homepage showed promo kits and little else. The websites, apps and games I build were easy to miss, and a list of links can't show what any of them feels like to use.

**What I did.** I started with three directions: the work shown big, an app, and a game menu. I picked the opening of the first and the inside of the third, and the full stop ties them together. A pixel picture from my own game comes up inside a circle while the page loads. The circle drops into place as the full stop, and pressing start takes you through it. Each project arrives in black and white pixels, then turns into moving color. Filter keys show only sites, apps, games or design, and you can hold down more than one. Open a project and it says what it was built with.

**The result.** Eight projects on one page, all of them moving. On a phone it needs 0.7 MB before you can press start. It works by touch, mouse and keyboard, and it stays still for people who ask their device for less motion.

Designed and tested by me, built with AI.

## Changing it

Every word, link and project is in `src/content.py`. Change it, run `python3 src/build.py`, look at `index.html` in a browser, then push to `main`. GitHub Pages updates the site in about a minute.

A new project with the id `cafe` also needs these files:

| File | What it is |
| --- | --- |
| `media/cafe-w.mp4` and `.webp` | Phone clip, 824 × 464, 4 to 7 seconds, and its first frame |
| `media/cafe-l.mp4` and `.webp` | Laptop clip, 1440 × 810, and its first frame |
| `media/tile-cafe.webp` | Color icon, 176 × 176 |
| `src/pixels/tile-cafe.png` | The same icon in black and white, 44 × 44 |
| `media/film-cafe.mp4` and `.webp` | The longer demo, 1920 × 1080, and its cover. Optional |

## What's where

| Path | What it is |
| --- | --- |
| `index.html` | The home page. `src/build.py` writes it, so don't edit it by hand |
| `src/` | The words, look and behavior of the home page |
| `media/` | Its clips and pictures |
| `design/` | Promo kits for 10 brands. This was the homepage until December 2026 |
| `games/` | Up To Code and Up To Fate in more detail |
| `site.css`, `img/` | Used by those two pages |
| `design.html`, `games.html` | Old addresses. They only send people on to the two folders |

Addresses never show a file name. A new page gets its own folder with an `index.html` inside, and links point to the folder: `design/`, not `design/index.html`.

## Before a change goes live

- [ ] Look at it on a phone and on a computer
- [ ] Play each video and open each link
- [ ] No `.html` in any address
- [ ] Say so when something isn't finished
- [ ] Leave out phone numbers, passwords and anything a client hasn't agreed to show

## How the demos are filmed

Each website and web app runs on its own with sample data, and a script clicks through it while the screen is filmed. Finance Tracker is recorded on a phone, in a separate test book. The customers and amounts in the clips are made up.

## Credits

Up To Code is a capstone project by a team of four. Up To Fate uses art from Quaternius (CC0) and Synty POLYGON. The typefaces are Schibsted Grotesk on the home page and Archivo on the others, both under the SIL Open Font License (see `fonts/`).
