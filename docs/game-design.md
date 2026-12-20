# Wordtime | Game design document

**Version 0.4 · Survival prototype · First playable**

Keep a steam engine alive by making words. Each tick burns fuel and replaces one of six letters. A player who spots the incoming letter can begin a word on one side of a tick and finish it on the other for double steam.

[Play](#how-a-run-works) · [Scoring](#scoring-and-steam) · [Pacing](#difficulty-and-word-supply) · [Art and sound](#the-machine) · [Playtest plan](#first-playable) · [Open decisions](#open-decisions)

The rules below describe the agreed direction. All numerical balance values are starting points. **Proposed** marks a design choice still to test. **Deferred** ideas stay outside the first playable.

## Experience

- **Audience and format.** A mobile-first portrait browser game, also playable on desktop and tablet. Aim for two to three minutes per experienced arcade run. Skilled players can keep going as long as they can pay for the next tick.
- **Rhythm.** Let players find a comfortable cadence before the wheel accelerates. Short words and familiar variations buy breathing room. Longer words and rare letters can rescue a failing engine.
- **Anticipation.** Every tick takes away an opportunity and creates another. Let players see what leaves, what arrives and when the exchange will happen.
- **Physical feedback.** Teach through the machine. The furnace shows appetite, the porcelain shows age and the tray shows how much longer a fragile word can survive.

## How a run works

1. **Inspect.** Start with six unique dies, two visible upcoming letters, a full main tank and an empty bonus tank. The machine waits for the first successful submission. That word scores normally and starts the engine.
2. **Stamp.** Tap or type any available letter in any order. Each press stamps a glass copy onto the tray. The original die springs back immediately. Six distinct dies can spell many more than six letters. For example, S T A R E L can spell RESTLESS.
3. **Feed.** Tap the furnace or press Enter. An eligible word falls into the fire, adds points and generates the same amount of steam. Clear the tray for the next word. The wheel remains available throughout.
4. **Tick.** Spend 10 steam, retire the oldest die at a fixed exit, advance the wheel 60 degrees and load the next die. Advance the two-letter preview. Each new die lasts six ticks. Steam drains only on ticks.
5. **Revolve.** Every sixth tick, the revolution hand trips a release valve. Resolve bonus rewards, vent the unfinished portion and start a new revolution. Main pressure carries across the boundary.
6. **Accelerate.** Score thresholds shorten the interval between ticks. There is no separate deadline or missed-quota penalty. End the run when main steam reaches zero. Show the final score and offer a restart.

### Controls and feedback

| Action | Touch | Keyboard |
| --- | --- | --- |
| Stamp a copy | Tap an ivory die, repeatedly if desired | Type its letter |
| Remove the last ball | Swipe on the tray | Backspace |
| Submit | Tap the furnace | Enter |

Only the last ball can be removed. Accept input immediately while animations catch up. The tray should hold long words legibly, sizing the balls down as needed. Target a capacity of 10–15 balls. A fixed maximum is still open.

| Tray state | Machine response |
| --- | --- |
| Empty or unrecognized | Smouldering coals. On invalid submission, the doors refuse to open and the tray rattles. |
| Eligible | The fire grows with the potential score. A short word wakes the coals. A high-value word makes the grate rattle. |
| Accepted | Balls drop into the fire. Combustion, the score reels and both pressure indicators register the award. |
| On cooldown | The furnace sputters and spits the balls back. Show the ticks remaining until reuse. |
| Grace expires | The cracked ball shatters and the tray dumps the unfinished word. |

Invalid and repeated submissions cost no extra steam. The engine continues ticking. Each accepted spelling is unavailable for **six ticks**, even across a revolution boundary. A word played after tick 4 is eligible again at tick 10 if it can be formed. Distinct anagrams, plurals and inflections score in full.

### Grace and Overdrive

A tick starts a **1.5-second grace period** only if the departing die has a copy on the tray. All copies already stamped remain usable. The die itself is gone, so no further copies can be made. Other active dies, including the newly arrived one, are immediately available.

| Before the tick | Exchange | Player action | Result |
| --- | --- | --- | --- |
| CAT on tray | S leaves | Continue spelling | Tray stays level |
| CAT on tray | C leaves | Submit CAT or append ER for CATER in time | Ordinary score |
| LET on tray | T leaves | Try to stamp a second T for LETTER | No T available. LETT staged before the tick would work. |
| CA on tray | C leaves, P enters | Append PE and submit CAPE in time | Overdrive, double points and steam |

**Overdrive** requires both the outgoing and incoming letter from the same exchange in the submitted word. Merely finishing during grace earns the usual score. A blue flash through the cracks and a blue furnace burst can distinguish a successful transition.

## Scoring and steam

Add the values of every stamped ball, including repeats at full value. Multiply by the length factor, then double for Overdrive when eligible. The resulting number is both the score award and the steam generated.

| Value | Dies |
| ---: | --- |
| 1 | A E I L N O R S T U |
| 2 | D G |
| 3 | B C M P |
| 4 | F H V W Y |
| 5 | K |
| 8 | J X |
| 10 | Qu Z |

Qu stamps the pair together and counts as one ball for length. The minimum word is three letters. The two-ball edge case is open below.

| Balls | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Multiplier | ×1 | ×2 | ×3 | ×5 | ×7 | ×10 | ×14 |

The 3–6 curve is the starting baseline. The 7–9 extensions are proposed. Decide the remaining factors alongside tray capacity.

| Word | Calculation | Points and steam |
| --- | --- | ---: |
| CAT | (3 + 1 + 1) × 1 | 5 |
| CATS | (3 + 1 + 1 + 1) × 2 | 12 |
| QuEST | (10 + 1 + 1 + 1) × 2 | 26 |
| JAZZ | (8 + 1 + 10 + 10) × 2 | 58 |
| REACTS | (1 + 1 + 1 + 3 + 1 + 1) × 5 | 40 |
| CAPE in Overdrive | (3 + 1 + 3 + 1) × 2 × 2 | 32 |

### Two tanks, one award

- **Main tank.** Start at 100, cap at 100. All points count even when pressure is full. An active engine with no further words lasts ten opening ticks, or 60 seconds at the initial speed.
- **Bonus tank.** Independently credit the entire award. Bank one reward for every 60 steam produced during a revolution. Carry the remainder toward another fill within that revolution. Release banked rewards at the sixth tick. For the first playable, count and visibly acknowledge rewards while their effects remain deferred.

For example, with 95 main steam and 50 bonus steam, an 80-point word brings main steam to 100, banks two rewards and leaves 10 in the bonus tube. At release the spare 10 vents. A full revolution consumes 60 steam, so sustaining the engine on average also earns one reward per revolution. Test whether that feels special enough.

## Difficulty and word supply

Start with a six-second tick and a 36-second revolution. Test acceleration on its own before changing vocabulary difficulty. The following curve is **proposed**. Score drives speed, so a big word buys steam and can also bring the next acceleration forward.

| Level | Score reached | Seconds per tick | Seconds per revolution at this speed |
| ---: | ---: | ---: | ---: |
| 1 | 0 | 6 | 36 |
| 2 | 150 | 5 | 30 |
| 3 | 300 | 4 | 24 |
| 4 | 450 | 3.5 | 21 |
| 5 | 600 | 3 | 18 |
| 6 | 750 | 2.5 | 15 |
| 7 | 900 | 2 | 12 |
| 8 | 1,050 | 1.75 | 10.5 |
| 9 | 1,200 | 1.5 | 9 |
| 10 | 1,350 | 1.25 | 7.5 |

### Keep the wheel playable

Accept a broad English vocabulary. Use a smaller, familiar vocabulary to choose letters so players never need obscure dictionary knowledge to escape a bad draw. Support word families. Proposed dictionary conventions include US and UK spellings, ordinary plurals and conjugations, with proper names, abbreviations, hyphenated forms and apostrophes excluded.

Every generated wheel must have a playable word. Respect the six unique dies, unrestricted reuse, Qu grouping, length limits and the two letters already promised in the chute. Evaluate options after removing the oldest die. For example, with the pictured wheel, replacing C with P still permits PASTE.

**Proposed fairness check.** Simulate both upcoming exchanges before exposing a new preview. Look for multiple familiar candidates and check cooldowns. Track how often the player exhausts all eligible words while the visible queue is committed. A dictionary match alone cannot guarantee an unplayed word at every moment.

Later, reduce the number of familiar options at high levels while preserving a viable wheel. An abstract gauge could hint at the remaining possibilities. Exact word lists and history are deferred.

## The machine

[Open the approved expiration artwork at full resolution](art/wordtime-expiration.png)

<img src="art/wordtime-expiration.png" width="390" alt="Dark iron and brass cabinet with six ivory keys around a pressure dial. C fractures, S shows faint cracks and the glass C in CAT glows on the tilting tray above the furnace.">

*The instant C expires. S is next. P is first in the chute, followed by N. The player has a brief chance to feed CAT to the furnace.*

Use this image as the visual target for materials, lighting and composition. The rules govern motion and timing. The final layout still needs to accommodate long words and communicate the exchange path clearly.

### Composition and materials

| Area | Direction |
| --- | --- |
| Cabinet | Fixed front-facing 2.5D view. Riveted blue-black iron, worn brass, copper plumbing and curls of steam. Cool overhead light contrasts with firelight. |
| Header | Engraved serif nameplate over mechanical score reels. Keep the wheel dominant on a phone. |
| Wheel | Six convex ivory typewriter keys in polished brass sockets. Large upright black letters surround a stationary cream 0–100 steam dial with a red needle. |
| Timing | A winding spring and escapement show progress toward the next tick. A separate hand advances once per tick and strikes the bonus valve at twelve o’clock. |
| Chute | Two visible dies at upper right, nearest to the wheel first. Make the fixed departure point easy to spot. |
| Bonus and tray | Reinforced glass tube with amber pressure above a hinged brass rail. Glass balls carry bright ivory letters and reflect the flames. |
| Furnace | A large, reachable arched opening. The grate suggests teeth. Flame, door movement and sound express hunger. No eyes or explicit face. |

### Choreography and sound

1. **Stamp.** A die depresses with a short clunk. A glass copy drops, bounces and settles with a bright glass-on-brass clink. Give each ball weight without blocking rapid typing.
2. **Wind.** Keep targets still for most of a tick. A steady escapement and winding sound lead into a slight strain against the latch near release. Keep lettering upright through the 60-degree step.
3. **Age.** Fresh ivory warms, develops light wear, then faint crazing. Reserve pronounced orange fissures for the outgoing die’s final tick. Preserve contrast throughout.
4. **Exchange.** Porcelain fractures into hot angular fragments and drifting embers. The brass socket survives. Gears engage, the wheel snaps forward, and the next key seats with a metallic click. Let the player hear this coming while watching the tray.
5. **Tip.** If a staged die expires, matching glass copies crack from within. The tray tilts progressively through grace. Give the player time to submit before the balls roll away.
6. **Burn.** Move from low breathing coals to a roar with word value. On acceptance, firelight flashes across the tray and the pressure needle jumps. A filled bonus tank whistles and the release valve hisses at the revolution boundary.
7. **Stop.** At zero pressure, end input immediately. Let the machinery sputter and coast to silence.

## First playable

Build one complete arcade run with responsive touch and keyboard controls, word validation, preview, pressure, cooldowns, acceleration, grace, Overdrive, bonus counting, game over and restart. Prioritize a readable exchange and responsive stamping before elaborate effects. The browser build uses TypeScript, PixiJS, GSAP and Web Audio with Blender-rendered components.

### Playtest plan

| Test | What to look for |
| --- | --- |
| Inspect the idle machine, then submit | No early drain. First accepted word pays out and starts the engine once. |
| Play CAT, CATS, CAST and CAT again | Three distinct awards. The repeat shows time left. Six ticks restore eligibility if the letters are available. |
| Type faster than balls can land | No lost or reordered input. Backspace and touch correction remove only the last copy. Check a long word on a narrow phone. |
| Observe an exchange without instructions | Can players identify the departing key and next arrival, then understand why the tray tips or stays level? |
| Try the CAPE transition | Award 32 once during grace. Ordinary completions stay at normal value. Late words drop. |
| Cross two bonus thresholds with one word | Verify the 95/50 example above and release at the sixth tick. |
| Play repeated runs on touch and keyboard | Compare survival time, words per tick, longest words, bonus frequency, stalled wheels and deaths during input. Tune toward rhythmic early play and a demanding two-to-three-minute run. |

## Current playtest choices

These defaults make the first build playable and can change after testing.

- The tray holds 12 balls. Ten, eleven and twelve balls use ×18, ×22 and ×26. A full tray has no additional award. Three spelled letters suffice, so Qu plus A counts at ×1 if the dictionary accepts it. Q stamps Qu and an immediately following typed U is absorbed.
- New speed applies to the next interval. Grace ends at 1.5 seconds or the next tick, whichever comes first. Removing the final expired copy levels the tray.
- Rejected words remain editable. Eligible words preview the points on the furnace. The score and steam award always match, including Overdrive.
- The first wheel and P, N preview match the visual study. The generator uses a frequent-word subset and checks the next two exchanges. It favors fresh choices, with a minimum of six when available. A player can still exhaust those options before the committed preview arrives.
- Each complete bonus fill awards a star. The sixth tick reports the release and vents any remaining charge. Active power-ups are deferred.

## Open decisions

- **Length.** Choose a 10–15 ball limit and multipliers beyond nine. Decide whether a full tray earns an extra award. Resolve whether Qu + A qualifies as three letters and how to score two balls. Define keyboard handling for Qu.
- **Transitions.** Decide whether deleting the last expired copy stabilizes the tray. At intervals of 1.5 seconds or less, define how a second exchange affects grace and Overdrive. Decide when a speed change takes effect within a tick.
- **Rejections.** Decide whether rejected balls return for editing or fall away. Test the readability of repeat feedback and whether to show a numeric score preview alongside the fire.
- **Generation.** Choose licensed word lists, tune familiarity and decide how to handle a fully exhausted wheel without breaking the promised preview.
- **Physical layout.** Align the chute and retiring socket with the 60-degree motion. The reference places the exit at upper left and the chute at upper right. Test a short mechanical transfer path so the replacement reads clearly.

### Deferred ideas

- **Rewards.** Slowing the wheel, reshuffling, upgrading several smaller rewards, stackable roguelike modifiers, extending grace and enhancing Overdrive.
- **Feats.** A perfect revolution for using every departing die, a word using all six dies, seven distinct letters across a transition, anagram streaks and low-pressure rescues.
- **Modes and records.** Chill play, daily challenges, leaderboards, recent word history and a shareable mechanical receipt with best words, Overdrives and revolutions survived.
