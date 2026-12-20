# Wordtime

Keep a clockwork engine running by feeding words to its furnace. Six reusable letters rotate through the machine. Every tick costs steam and changes what you can spell.

**Machine prototype** · Mobile-first browser game · Touch and keyboard

[Read the game design document](docs/game-design.md) · [View the full-resolution visual target](docs/art/wordtime-expiration.png)

<img src="docs/art/wordtime-expiration.png" width="360" alt="The C die fractures while the glass letters CAT tip toward the furnace.">

## Try the machine

Use Node 22.12+ and run `npm ci` then `npm run dev`. The demo starts paused with CAT staged, matching the visual target. Sound is opt-in.

- **Tick** or Right Arrow fractures C, advances the wheel and tips the tray. Feed CAT before it spills, or let it fall.
- **Reset** restores the reference state. Backspace once, tick, then quickly type PE and press Enter to see CAPE burn blue.
- Tap a key or type its letter to stamp glass. Swipe horizontally on the tray or use Backspace to remove the last ball. Tap the fire or press Enter to submit.
- **Run** or Space toggles six-second exchanges. Feeding the furnace also starts the cycle. Pausing stops the next exchange clock. An exchange already in progress finishes.

This study isolates the machinery. It accepts any nonempty sequence of up to 12 balls, cycles a scripted alphabet and uses five points per ball to exercise the displays. The clock keeps running at empty pressure. Vocabulary, progression, survival and bonus rewards belong to the gameplay prototype.

## Assets and builds

Open [the editable Blender master](art/Wordtime.blend) in Blender 4.3. The camera frames a 1000 × 1640 cabinet. Each renderable component has its own collection. The preview collection adds sample lettering and balls. The browser supplies live typography, needle, effects, motion and synthesized audio.

The Blender Python scene generator is the source for repeatable bakes. **Save manual edits separately** before running `sh art/render.sh`. It rebuilds the master and replaces the WebP layers in `src/bakes`. It expects Blender 4.3, ImageMagick convert and the Debian DejaVu Serif Bold font path in `art/machine.py`. The packed font's license is in [art](art/DejaVu-LICENSE.txt). Use `PARTS="tray marble"` for selected passes or set `SAMPLES` to adjust quality.

- `npm run build` checks types and builds the static site in dist.
- `npm run portable` adds a self-contained dist/wordtime.html. Run it after the normal build.
- `npm test` runs Playwright against the dev server. Set URL to test a different server. Set CHROME to your Chromium binary or install Playwright Chromium. Screenshots land in test-results.
