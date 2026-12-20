import {
  Run,
  Lexicon,
  points,
  spelling,
  CORE,
  GRACE_SECONDS,
} from "../src/game.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const lex = new Lexicon(readFileSync("src/words.txt", "utf8"));
const game = new Run(lex);
game.advance();
assert.equal(game.tick, 0);
assert.equal(points("JAZZ"), 58);
assert.equal(points("QEST"), 26);
assert.equal(spelling("QEST"), "QUEST");
assert.equal(game.submit("CCC").award, 0);
assert.equal(game.submit("CAT").award, 5);
assert.equal(game.submit("CAT").wait, 6);
assert.equal(game.submit("CAST").award, 12);
assert.equal(game.submit("CATS").award, 12);
game.advance();
assert.equal(game.steam, 92);
assert.equal(game.submit("CAPE").award, 0);
assert.equal(game.submit("CAPE", "C").award, 32);
assert.equal(game.bank, 1);
assert.equal(game.charge, 1);
assert.equal(game.steam, 100);
for (let i = 0; i < 5; i++) game.advance();
assert.equal(game.cooldown.has("CAT"), false);
assert.equal(game.bank, 0);
assert.equal(game.released, 1);
assert.equal(game.charge, 0);
while (!game.over) game.advance();
assert.equal(game.tick, 14);
const large = new Run(lex);
large.submit("TASTES");
large.submit("REACTS");
large.submit("STREET");
large.submit("TREES");
large.submit("SEATS");
large.submit("STRESS");
assert.equal(large.level, 2);
assert.equal(large.interval, 10);
large.advance();
assert.equal(large.interval, 9);
let seed = 198;
const random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const s = new Run(lex);
s.submit("CAT");
for (let i = 0; i < 3000; i++) {
  const before = s.preview;
  s.steam = 100;
  s.advance(random);
  assert.equal(s.wheel[0], before[0]);
  assert.equal(s.preview[0], before[1]);
  assert.equal(new Set(s.wheel).size, 6);
  assert.ok(
    [...s.wheel.slice(0, 5)].filter((c) => CORE.includes(c)).length >= 3,
  );
  const bits = [...s.wheel].reduce(
    (bits, c) => bits | (1 << (c.charCodeAt(0) - 65)),
    0,
  );
  assert(lex.common.some((w) => (bits & w.bits) === w.bits));
}
console.log(
  "Scoring, cooldown, Overdrive, steam, bonuses, acceleration and 3000 exchanges passed.",
);
// A pair of retained core letters always has two or more completion choices.
// At most one valid completion is excluded by the departing die.
for (const x of CORE)
  for (const y of CORE) {
    if (y <= x) continue;
    const options = [...CORE].filter(
      (c) =>
        c !== x &&
        c !== y &&
        lex.common.some(({ word }) =>
          [...word].every((l) => (x + y + c).includes(l)),
        ),
    );
    assert.ok(options.length >= 2, x + y);
  }
assert.equal(game.submit("CAT").award, 0);
const multi = new Run(lex);
multi.charge = 50;
multi.steam = 95;
multi.submit("REACTS");
multi.submit("TRACES");
assert.deepEqual([multi.steam, multi.bank, multi.charge], [100, 2, 10]);

const rare = new Run(lex);
rare.wheel = "QESTAZ";
assert.equal(rare.submit("QEST").award, 26);
assert.equal(rare.submit("QA").award, 11);
assert.equal(rare.submit("QEST").wait, 6);
assert.equal(rare.submit("QS").award, 0);
const expires = new Run(lex);
expires.submit("CAT");
expires.advance();
assert.equal(expires.evaluate("CATER", "C").award, 21);
assert.equal(expires.evaluate("PASTE", "C").overdrive, false);
assert.equal(expires.evaluate("CAPE").award, 0);

// A missed exchange followed by one ordinary word should let the player recover.
const recovery = new Run(lex);
recovery.submit("CAT");
recovery.advance();
recovery.advance();
assert.equal(recovery.steam, 84);
assert.equal(recovery.submit("TAPE").award, 12);
assert.equal(recovery.steam, 96);
assert.equal(GRACE_SECONDS, 4);
for (let level = 1; level <= 10; level++) {
  recovery.score = (level - 1) * 150;
  recovery.advance();
  assert.ok(recovery.interval > GRACE_SECONDS);
}
assert.equal(recovery.interval, 4.5);
