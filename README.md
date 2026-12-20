# Wordtime

Keep a clockwork engine running by feeding words to its furnace. Six reusable letters rotate through the machine. Every tick costs steam and changes what you can spell.

**Survival prototype** · Mobile-first browser game · Touch and keyboard

[Read the game design document](docs/game-design.md) · [View the full-resolution visual target](docs/art/wordtime-expiration.png)

<img src="docs/art/wordtime-expiration.png" width="360" alt="The C die fractures while the glass letters CAT tip toward the furnace.">

## Play a run

Use Node 24.22.3 and run `npm ci` then `npm run dev`. Sound is opt-in. The clock waits for the first accepted word.

1. Tap or type **CAT**. Use any key as often as you like. Tap the furnace or press Enter to score five points and start the wheel.
2. Try **CATS**, or stage **CA** and watch the cracking C. As P arrives, add **PE** and submit **CAPE** within four seconds. The blue Overdrive burst is worth 32 points.
3. Keep pressure above zero. The brass arc measures time to the next tick. The red pointer advances toward the bonus release at twelve. Each 60 steam earned during a revolution banks a star. Stars are counted for now.
4. Swipe across the tray or press Backspace to erase one ball. The Guide button or Space pauses the game. Esc closes the guide.

The opening letters and the first two incoming dies are fixed for practice. Later exchanges vary. Each tick costs 8 steam. The wheel starts at 10 seconds per tick and speeds up every 150 points, reaching 4.5 seconds at level ten. At zero pressure, choose Play again.

## Vocabulary

The offline word list comes from an-array-of-english-words. The generator uses a narrower set derived from popular-english-words. See [dictionary notices](docs/dictionary-license.txt). Run `node scripts/words.mjs` to refresh the local word data. Development, build, portable export and tests do this automatically.

## Assets and builds

Open [the editable Blender master](art/Wordtime.blend) in Blender 4.3. The camera frames a 1000 × 1640 cabinet. Each renderable component has its own collection. The preview collection adds sample lettering and balls. The browser supplies live typography, needle, effects, motion and synthesized audio.

The Blender Python scene generator is the source for repeatable bakes. **Save manual edits separately** before running `sh art/render.sh`. It rebuilds the master and replaces the WebP layers in `src/bakes`. It expects Blender 4.3, ImageMagick convert and the Debian DejaVu Serif Bold font path in `art/machine.py`. The packed font's license is in [art](art/DejaVu-LICENSE.txt). Use `PARTS="tray marble"` for selected passes or set `SAMPLES` to adjust quality.

- `npm run build` checks types and builds the static site in dist.
- `npm run portable` adds a self-contained dist/wordtime.html. Run it after the normal build.
- `npm test` checks game rules and 3,000 exchanges, then runs Playwright against the dev server. Set FULL=1 to also test the 130-second idle loss and replay. Set URL to test a different server. Set CHROME to your Chromium binary or install Playwright Chromium. Screenshots land in test-results.

## Cloudflare Workers

The production trigger watches `main` at the repository root. It runs `npm run build` and then `npx wrangler deploy`. Wrangler serves the generated `dist` directory as static assets. No server entry point or secrets are required. To check the configuration locally, run `npm run build` followed by `npx wrangler deploy --dry-run`.
