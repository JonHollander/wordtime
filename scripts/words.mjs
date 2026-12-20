import { readFileSync, writeFileSync } from "node:fs";
import { words } from "popular-english-words";
const lexicon = JSON.parse(
  readFileSync("node_modules/an-array-of-english-words/index.json"),
);
// A Qu die always emits both letters. Overdrive can use seven distinct dies.
const valid = new Set(
  lexicon.filter((w) => {
    const dies = w.replaceAll("qu", "Q");
    return (
      w.length >= 3 &&
      dies.length <= 12 &&
      /^[a-z]+$/.test(w) &&
      !dies.includes("q") &&
      new Set(dies).size <= 7
    );
  }),
);
const common = words
  .getMostPopular(16000)
  .filter((w) => valid.has(w) && w.length <= 7);
const data = [common.join(" "), [...valid].join(" ")].join("\n").toUpperCase();
writeFileSync("src/words.txt", data);
console.log(valid.size, "accepted words,", common.length, "for generation");
