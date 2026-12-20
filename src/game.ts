export const CORE = "AELORSTN";
// All letters in the engine are single die codes. Expand Q only for display and lookup.
export const spelling = (dies: string) => dies.replaceAll("Q", "QU");
const factors = [0, 0, 1, 1, 2, 3, 5, 7, 10, 14, 18, 22, 26];
const values = [
  1, 3, 3, 2, 1, 4, 2, 4, 1, 8, 5, 1, 3, 1, 1, 3, 10, 1, 1, 1, 1, 4, 4, 8, 4,
  10,
];
export function points(dies: string) {
  return (
    [...dies].reduce((sum, c) => sum + values[c.charCodeAt(0) - 65], 0) *
    factors[dies.length]
  );
}
export const GRACE_SECONDS = 4;
export const STEAM_COST = 8;
const speeds = [10, 9, 8, 7.5, 7, 6.5, 6, 5.5, 5, 4.5];
function mask(s: string) {
  let result = 0;
  for (const c of s) result |= 1 << (c.charCodeAt(0) - 65);
  return result;
}

export class Lexicon {
  valid: Set<string>;
  common: { word: string; bits: number }[];
  constructor(data: string) {
    const [popular, all] = data.split("\n");
    this.valid = new Set(all.split(" "));
    this.common = popular
      .split(" ")
      .map((word) => ({ word, bits: mask(word.replaceAll("QU", "Q")) }));
  }
}

export class Run {
  lexicon: Lexicon;
  wheel = "ATRESC";
  preview = "PN";
  tick = 0;
  score = 0;
  steam = 100;
  charge = 0;
  bank = 0;
  released = 0;
  count = 0;
  overdrives = 0;
  cooldown = new Map<string, number>();
  interval = speeds[0];
  constructor(lexicon: Lexicon) {
    this.lexicon = lexicon;
  }
  get level() {
    return Math.min(speeds.length, Math.floor(this.score / 150) + 1);
  }
  get over() {
    return this.steam <= 0;
  }
  evaluate(dies: string, departed = "") {
    const word = spelling(dies);
    const wait = Math.max(0, (this.cooldown.get(word) ?? 0) - this.tick);
    const available = this.wheel + departed;
    const valid =
      !this.over &&
      dies.length <= 12 &&
      this.lexicon.valid.has(word) &&
      [...dies].every((c) => available.includes(c));
    const overdrive = Boolean(
      departed && dies.includes(departed) && dies.includes(this.wheel[0]),
    );
    const award = valid && !wait ? points(dies) * (overdrive ? 2 : 1) : 0;
    return { award, wait, overdrive, word };
  }
  submit(dies: string, departed = "") {
    const result = this.evaluate(dies, departed);
    const { word, award, overdrive } = result;
    if (award) {
      this.count++;
      if (overdrive) this.overdrives++;
      this.cooldown.set(word, this.tick + 6);
      this.score += award;
      this.steam = Math.min(100, this.steam + award);
      this.charge += award;
      this.bank += Math.floor(this.charge / 60);
      this.charge %= 60;
      if (this.count === 1) this.interval = speeds[this.level - 1];
    }
    return result;
  }
  // The front preview is committed. Score candidates against the wheel TWO ticks ahead.
  choose(front: string, random: () => number) {
    const fixed = front + this.wheel.slice(0, 4);
    const candidates = [];
    // Keep three core dies among the newest five. Two survive each exchange.
    // Each pair has multiple possible completions (checked against the lexicon in tests).
    const needsCore =
      [...fixed.slice(0, 4)].filter((c) => CORE.includes(c)).length < 3;
    for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
      if (needsCore && !CORE.includes(c)) continue;
      if (this.wheel.slice(0, 5).includes(c) || c === front) continue;
      const set = mask(fixed + c);
      let total = 0,
        fresh = 0,
        newWords = 0;
      for (const { word, bits } of this.lexicon.common) {
        if ((bits & set) !== bits) continue;
        total++;
        if ((this.cooldown.get(word) ?? 0) <= this.tick + 2) {
          fresh++;
          if (word.includes(c)) newWords++;
        }
      }
      if (total) candidates.push({ c, fresh, newWords, total });
    }
    const max = Math.max(...candidates.map((v) => v.fresh));
    const options = candidates.filter(
      (v) => v.fresh >= Math.min(6, max) && v.total >= Math.min(6, max),
    );
    const useful = options.filter((v) => v.newWords > 0);
    const pool = useful.length && random() < 0.85 ? useful : options;
    return pool[Math.floor(random() * pool.length)].c;
  }
  advance(random = Math.random) {
    if (this.over || !this.count) return 0;
    this.steam = Math.max(0, this.steam - STEAM_COST);
    this.tick++;
    this.interval = speeds[this.level - 1];
    for (const [w, until] of this.cooldown)
      if (until <= this.tick) this.cooldown.delete(w);
    this.wheel = this.preview[0] + this.wheel.slice(0, 5);
    this.preview = this.preview[1] + this.choose(this.preview[1], random);
    if (this.tick % 6) return 0;
    const rewards = this.bank;
    this.released += rewards;
    this.charge = this.bank = 0;
    return rewards;
  }
}
