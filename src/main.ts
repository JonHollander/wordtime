/// <reference types="vite/client" />
import "./style.css";
import { Run, Lexicon, spelling, GRACE_SECONDS, STEAM_COST } from "./game";
import words from "./words.txt?raw";
import licenses from "../docs/dictionary-license.txt?raw";
document.getElementById("licenses")!.textContent = licenses;
const lexicon = new Lexicon(words);
let game = new Run(lexicon);
document.getElementById("cost")!.textContent = String(STEAM_COST);
document.getElementById("window")!.textContent = String(GRACE_SECONDS);

import {
  Application,
  Assets,
  Container,
  Sprite,
  Text,
  Texture,
  Graphics,
} from "pixi.js";
import { gsap } from "gsap";
import {
  glow,
  lens,
  tube,
  crack,
  fire,
  chime,
  enable,
  paint,
  enamel,
  steamPuff,
} from "./effects";

const el = (id: string) => document.getElementById(id)!;
const host = el("machine");
const app = new Application();
await app.init({
  width: 1000,
  height: 1640,
  preference: "webgl",
  background: 0x111116,
  antialias: false,
});
const textures: Record<string, Texture> = {};
const images = import.meta.glob<string>("./bakes/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
await Promise.all(
  Object.entries(images).map(async ([path, url]) => {
    const name = path.split("/").pop()!.split(".")[0];
    textures[name] = await Assets.load({ src: url, parser: "loadTextures" });
  }),
);
const stage = app.stage;
function group(parent: Container, x: number, y: number) {
  const c = parent.addChild(new Container());
  c.position.set(x, y);
  return c;
}
function sprite(
  p: Container,
  tex: Texture,
  x: number,
  y: number,
  w = tex.width,
  h = tex.height,
) {
  const o = p.addChild(new Sprite(tex));
  o.anchor.set(0.5);
  o.position.set(x, y);
  o.width = w;
  o.height = h;
  return o;
}
function text(
  p: Container,
  str: string,
  x: number,
  y: number,
  size: number,
  color: number,
) {
  const o = p.addChild(
    new Text({
      text: str,
      style: {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontWeight: "bold",
        fontSize: size,
        fill: color,
      },
    }),
  );
  o.anchor.set(0.5);
  o.position.set(x, y);
  return o;
}
function light(
  p: Container,
  x: number,
  y: number,
  w: number,
  h: number,
  color: number,
) {
  const o = sprite(p, glow, x, y, w, h);
  o.tint = color;
  o.blendMode = "add";
  return o;
}
const tau = Math.PI * 2;
sprite(stage, textures.cabinet, 500, 820);
const digits = Array.from({ length: 6 }, (_, i) =>
  text(stage, "0", 375 + i * 50, 162, 55, 0xffedca),
);
const wheel = group(stage, 500, 602);
sprite(wheel, textures.rotor, 0, 0);
sprite(stage, textures.gauge, 500, 602);
const needle = group(stage, 500, 602);
needle.addChild(
  new Graphics()
    .poly([-20, -5, 140, 0, -20, 5])
    .fill(0xbf2010)
    .circle(0, 0, 17)
    .fill(0x6c3015)
    .circle(0, 0, 14)
    .fill(0xe6a340)
    .circle(-4, -4, 6)
    .fill(0xffdf86),
);
function die(parent: Container, x: number, y: number, scale = 1) {
  const node = group(parent, x, y);
  node.scale.set(scale);
  sprite(node, textures.key0, 0, 0);
  sprite(node, enamel, 0, 0, 184, 184);
  const shade = sprite(node, crack, 0, 0);
  shade.tint = 0x723312;
  const ember = light(node, -40, -18, 158, 166, 0xff5500);
  const fault = sprite(node, crack, 0, 0);
  fault.tint = 0xffaa13;
  const letter = text(node, "", 0, -3, 132, 0x1a0d06);
  return { node, letter, shade, ember, fault };
}
const queue = [die(stage, 846, 167, 0.53), die(stage, 846, 67, 0.53)];
queue.forEach((d) => (d.shade.alpha = d.ember.alpha = d.fault.alpha = 0));
const keys = Array.from({ length: 6 }, (_, i) => {
  const a = (i * tau) / 6 - Math.PI / 2;
  return die(wheel, 274 * Math.cos(a), 274 * Math.sin(a));
});
keys.forEach(({ shade }, i) => (shade.rotation = i * 1.65));
const hand = stage.addChild(new Graphics());
const revolution = stage.addChild(
  new Graphics()
    .poly([0, 348, -13, 383, 0, 399, 13, 383])
    .fill(0xb4270c)
    .stroke({ width: 4, color: 0xffda7c }),
);
revolution.position.set(500, 602);
const fill = paint(600, 56, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 56);
  g.addColorStop(0, "#7f2400");
  g.addColorStop(0.6, "#ff6a00");
  g.addColorStop(0.94, "#ffdf43");
  g.addColorStop(1, "#c75500");
  c.fillStyle = g;
  c.fillRect(0, 0, 600, 56);
  for (let i = 0; i < 80; i++) {
    c.strokeStyle = "#ffeb94bb";
    c.beginPath();
    c.arc(Math.random() * 600, Math.random() * 56, Math.random() * 5, 0, tau);
    c.stroke();
  }
});
const bonus = sprite(stage, fill, 200, 1053);
bonus.anchor.x = 0;
sprite(stage, tube, 500, 1053);
const flames = fire();
const hearth = light(stage, 500, 1510, 950, 510, 0xff3d00);
const flame = sprite(stage, flames.texture, 500, 1479, 673, 240);
const sparks = Array.from({ length: 54 }, () => {
  const o = light(stage, 0, 0, 8, 18, 0xff9e21);
  return {
    o,
    phase: Math.random(),
    x: Math.random() * 590 + 205,
    speed: 0.4 + Math.random() * 0.76,
  };
});
const vapor = Array.from({ length: 12 }, (_, i) =>
  sprite(stage, steamPuff, i % 2 ? 935 : 68, 950),
);
const glints = [
  [164, 40],
  [868, 805],
  [330, 243],
  [110, 588],
  [670, 1070],
  [209, 1186],
  [777, 130],
  [165, 1450],
  [467, 998],
].map(([x, y]) => light(stage, x, y, 64, 16, 0xffc47e));
const tray = group(stage, 500, 1220);
sprite(tray, textures.tray, 0, 0);
const reflect = light(tray, 0, 52, 720, 160, 0xff6c10);
let letters = game.wheel,
  running = false,
  elapsed = 0,
  sound = false;
let paused = false,
  pendingU = false,
  messageTime = 0,
  potential = 0;
const dice = () => balls.map((b) => b.char).join("");
const dialog = el("panel") as HTMLDialogElement;
function notice(message: string, seconds = 1.3) {
  el("status").textContent = message;
  messageTime = seconds;
}
function feedback() {
  const dies = dice();
  const { award, wait, overdrive } = game.evaluate(dies, grace ? expired : "");
  potential = award;
  el("hint").textContent = balls.length
    ? ""
    : game.count
      ? ""
      : "Tap letters to make a word";
  el("status").textContent = game.over
    ? "Out of steam"
    : wait
      ? "Played · " + wait + " ticks left"
      : award
        ? (overdrive ? "Overdrive ×2" : "Feed") + "  +" + award
        : balls.length
          ? "Swipe tray to erase"
          : game.count
            ? ""
            : "Tap fire to submit";
  el("status").classList.toggle("ready", !!award);
  el("level").textContent = "Lv " + game.level;
  el("rewards").textContent = "✦ " + (game.released + game.bank);
}
let shift = 0,
  grace = 0,
  expired = "",
  entered = "",
  burst = 0,
  blue = false,
  time = 0,
  lastFire = -1;
const balls: ReturnType<typeof makeBall>[] = [];
function makeBall(char: string) {
  const node = group(tray, 0, -20);
  const shadow = sprite(node, glow, 0, 61, 154, 32);
  shadow.tint = 0;
  const marble = sprite(node, textures.marble, 0, 0);
  marble.alpha = 0.48;
  sprite(node, lens, 0, 0, 136, 136);
  light(node, -18, -54, 53, 11, 0xc3e0ff);
  light(node, 9, 57, 112, 24, 0xff8100);
  const fault = sprite(node, crack, 0, 0, 130, 130);
  fault.tint = 0xff9e26;
  fault.alpha = 0;
  text(
    node,
    char === "Q" ? "Qu" : char,
    0,
    -3,
    char === "Q" ? 65 : 97,
    0xffedc7,
  );
  return { node, char, fault };
}
function arrange(animated = true) {
  const scale = Math.min(1, 655 / (balls.length * 151));
  balls.forEach(({ node }, i) => {
    gsap.to(node, {
      x: (i - (balls.length - 1) / 2) * 151 * scale,
      y: 38 - 67 * scale,
      duration: animated ? 0.25 : 0,
      ease: "bounce.out",
      overwrite: true,
    });
    node.scale.set(scale);
  });
}
function stamp(char: string, animate = true) {
  if (paused || game.over) return;
  const die = keys[letters.indexOf(char)];
  if (!die || balls.length >= 12) return;
  const ball = makeBall(char);
  balls.push(ball);
  if (animate) {
    chime("stamp");
    const pt = tray.toLocal(die.node.getGlobalPosition());
    ball.node.position.copyFrom(pt);
    gsap.fromTo(
      die.node.scale,
      { x: 0.87, y: 0.87 },
      { x: 1, y: 1, duration: 0.21, ease: "back.out", overwrite: true },
    );
  }
  arrange(animate);
  describe();
}
function removeBall() {
  pendingU = false;
  const ball = balls.pop();
  if (!ball) return;
  gsap.killTweensOf(ball.node);
  ball.node.destroy({ children: true });
  if (!balls.some((b) => b.char === expired)) stabilize();
  arrange();
  describe();
}
function stabilize() {
  grace = 0;
  expired = "";
  gsap.to(tray, { rotation: 0, duration: 0.23, overwrite: true });
}
function drop(feed: boolean) {
  balls.splice(0).forEach(({ node }, i) => {
    const pos = node.getGlobalPosition();
    stage.addChild(node);
    node.position.copyFrom(pos);
    gsap.to(node, {
      x: feed ? 500 + (Math.random() - 0.5) * 290 : 960,
      y: 1570,
      rotation: 1.5,
      alpha: 0,
      duration: 0.41,
      delay: i * 0.022,
      ease: "power2.in",
      overwrite: true,
      onComplete: () => node.destroy({ children: true }),
    });
  });
  stabilize();
  describe();
}
function updateMeters(animate = true) {
  const str = String(game.score % 1000000).padStart(6, "0");
  digits.forEach((d, i) => {
    if (d.text !== str[i] && animate)
      gsap.fromTo(
        d,
        { y: 177, alpha: 0.3 },
        { y: 162, alpha: 1, duration: 0.2, overwrite: true },
      );
    d.text = str[i];
  });
  gsap.to(needle, {
    rotation: (0.775 + (1.45 * game.steam) / 100) * Math.PI,
    duration: animate ? 0.6 : 0,
    ease: "elastic.out(1,.55)",
    overwrite: true,
  });
  gsap.to(bonus, {
    width: game.charge * 10,
    duration: animate ? 0.36 : 0,
    overwrite: true,
  });
}
function feed() {
  pendingU = false;
  if (paused || game.over || !balls.length) return;
  const { word, award, overdrive, wait } = game.submit(
    dice(),
    grace ? expired : "",
  );
  if (!award) {
    chime("wind");
    if (wait) {
      for (const { node } of balls)
        gsap.fromTo(
          node,
          { y: 32 },
          {
            y: 38 - 67 * node.scale.x,
            ease: "bounce.out",
            duration: 0.37,
            overwrite: "auto",
          },
        );
    } else {
      gsap.fromTo(
        tray,
        { x: 488 },
        { x: 500, duration: 0.06, repeat: 4, yoyo: true, overwrite: "auto" },
      );
      notice(word.length < 3 ? "Three letters minimum" : "Word not found");
    }
    return;
  }
  blue = overdrive;
  burst = 1;
  chime("burn");
  drop(true);
  updateMeters();
  running = true;
  describe();
  notice((blue ? "Overdrive · " : "") + word + "  +" + award);
}
function shatter(x: number, y: number) {
  for (let i = 0; i < 32; i++) {
    const o = stage.addChild(new Graphics());
    const r = 3 + Math.random() * 15;
    o.poly([0, -r, r, 0, r * 0.2, r, -r * 0.8, r * 0.3])
      .fill(i % 2 ? 0xffdf9a : 0xff8222)
      .stroke({ width: 2, color: 0xffae25 });
    o.position.set(x + Math.random() * 62 - 71, y + Math.random() * 90 - 68);
    gsap.to(o, {
      x: o.x - Math.random() * 236,
      y: o.y - 240 + Math.random() * 410,
      rotation: Math.random() * 9,
      alpha: 0,
      duration: 0.35 + Math.random() * 0.55,
      onComplete: () => o.destroy(),
    });
  }
}
function face(key: ReturnType<typeof die>, code: string) {
  key.letter.text = code === "Q" ? "Qu" : code;
  key.letter.scale.set(code === "Q" ? 0.66 : 1);
}
function queueLetters() {
  queue.forEach((q, i) => face(q, game.preview[i]));
}
function tick() {
  if (grace) drop(false);
  shift = 0.82;
  const outgoing = keys[5];
  expired = letters[5];
  entered = game.preview[0];
  const released = game.advance();
  if (game.over) {
    shift = 0;
    running = false;
    updateMeters();
    describe();
    el("final").textContent = game.score + " points";
    el("stats").textContent =
      game.count +
      (game.count === 1 ? " word" : " words") +
      " · " +
      game.overdrives +
      (game.overdrives === 1 ? " Overdrive" : " Overdrives") +
      " · " +
      game.tick +
      " ticks";
    el("replay").textContent = "Play again";
    openPanel(true);
    return;
  }
  if (balls.some((b) => b.char === expired)) {
    grace = GRACE_SECONDS;
    balls.forEach((b) => (b.fault.alpha = b.char === expired ? 1 : 0));
  }
  chime("break");
  shatter(249, 459);
  gsap.to(outgoing.node, { alpha: 0, duration: 0.25, delay: 0.15 });
  letters = game.wheel;
  keys.unshift(keys.pop()!);
  const start = wheel.rotation;
  gsap.to(wheel, {
    rotation: start + tau / 6,
    duration: 0.38,
    delay: 0.25,
    ease: "back.out(1.1)",
  });
  gsap.delayedCall(0.45, () => {
    chime("tick");
    face(outgoing, entered);
    queueLetters();
    gsap.fromTo(outgoing.node, { alpha: 0 }, { alpha: 1, duration: 0.2 });
    const traveling = die(stage, 846, 167, 0.53);
    face(traveling, entered);
    traveling.shade.alpha = traveling.ember.alpha = traveling.fault.alpha = 0;
    gsap.to(traveling.node, {
      x: 500,
      y: 328,
      duration: 0.26,
      onComplete: () => traveling.node.destroy({ children: true }),
    });
  });
  gsap.to(revolution, {
    rotation: revolution.rotation + tau / 6,
    duration: 0.36,
    delay: 0.22,
  });
  updateMeters();
  describe();
  if (released) notice("Bonus released ×" + released);
}
function openPanel(over = false) {
  paused = true;
  el("results").hidden = !over;
  el("guide").hidden = over;
  el("resume").hidden = over;
  el("replay").hidden = !game.count;
  if (!over) el("replay").textContent = "Restart";
  dialog.showModal();
}
function resume() {
  if (game.over) return;
  dialog.close();
  paused = false;
}
function describe() {
  messageTime = 0;
  feedback();
  host.dataset.score = String(game.score);
  host.dataset.steam = String(game.steam);
  host.dataset.letters = letters;
  host.dataset.word = spelling(dice());
  host.dataset.running = String(running);
  app.canvas.setAttribute(
    "aria-label",
    "Wheel " +
      letters.split("").join(" ") +
      ". Tray " +
      (host.dataset.word || "empty") +
      ". Tap keys to stamp, swipe to delete and tap fire to feed.",
  );
}
function reset() {
  dialog.close();
  paused = false;
  running = false;
  pendingU = false;
  while (balls.length) removeBall();
  game = new Run(lexicon);
  revolution.rotation = Math.PI;
  wheel.rotation = 0;
  elapsed = 0;
  shift = 0;
  burst = 0;
  letters = game.wheel;
  keys.forEach((key, i) => {
    const a = (i * tau) / 6 - Math.PI / 2;
    key.node.position.set(274 * Math.cos(a), 274 * Math.sin(a));
    face(key, letters[i]);
  });
  queueLetters();
  updateMeters(false);
  stabilize();
  describe();
}
document
  .querySelectorAll("button")
  .forEach((b) => b.addEventListener("pointerdown", (e) => e.preventDefault()));
el("sound").onclick = () => {
  sound = !sound;
  enable(sound);
  el("wave").setAttribute(
    "d",
    sound ? "M16 8Q20 12 16 16M19 5Q26 12 19 19" : "M16 10L21 15M16 15L21 10",
  );
  el("sound").setAttribute("aria-label", sound ? "Mute sound" : "Enable sound");
  if (sound) chime("stamp");
};
el("help").onclick = () => openPanel();
el("resume").onclick = resume;
el("replay").onclick = () => {
  if (shift) {
    el("replay").setAttribute("disabled", "");
    gsap.delayedCall(0.85, () => {
      el("replay").removeAttribute("disabled");
      reset();
    });
  } else reset();
};
dialog.oncancel = (e) => {
  e.preventDefault();
  resume();
};
window.addEventListener("keydown", (e) => {
  if (
    e.target instanceof HTMLButtonElement &&
    (e.key === " " || e.key === "Enter") &&
    e.target.matches(":focus-visible")
  )
    return;
  if (paused || game.over || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === "Enter") feed();
  else if (e.key === "Backspace") removeBall();
  else if (e.key === " " || e.key === "Escape") openPanel();
  else if (/^[a-z]$/i.test(e.key)) {
    const c = e.key.toUpperCase();
    if (!(pendingU && c === "U")) stamp(c);
    pendingU = c === "Q" && letters.includes("Q");
  } else return;
  e.preventDefault();
});
let swipe: number | null = null;
app.canvas.onpointerdown = (e) => {
  if (paused || game.over) return;
  pendingU = false;
  const rect = app.canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) * 1000) / rect.width,
    y = ((e.clientY - rect.top) * 1640) / rect.height;
  if (y > 1330) {
    feed();
    return;
  }
  if (y > 1110) {
    swipe = e.clientX;
    return;
  }
  if (shift > 0.37 && Math.hypot(x - 846, y - 167) < 70) {
    stamp(entered);
    return;
  }
  for (const [i, key] of keys.entries()) {
    // During the transfer, accept the incoming die at its destination.
    const pt =
      i === 0 && shift > 0.37
        ? { x: 500, y: 328 }
        : key.node.getGlobalPosition();
    if (Math.hypot(x - pt.x, y - pt.y) < 108) {
      stamp(letters[i]);
      break;
    }
  }
};
app.canvas.onpointerup = (e) => {
  if (
    !paused &&
    !game.over &&
    swipe !== null &&
    Math.abs(e.clientX - swipe) > 18
  )
    removeBall();
  swipe = null;
};
app.canvas.onpointercancel = () => (swipe = null);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && running && !paused) openPanel();
});
app.ticker.add((t) => {
  if (paused) return;
  const dt = Math.min(0.5, t.elapsedMS / 1000);
  time += dt;
  if (messageTime > 0) {
    messageTime -= dt;
    if (messageTime <= 0) feedback();
  }
  shift = Math.max(0, shift - dt);
  if (grace > 0) {
    grace = Math.max(0, grace - dt);
    tray.rotation = 0.24 * (1 - grace / GRACE_SECONDS);
    if (!grace) {
      chime("break");
      drop(false);
    }
  }
  if (running) {
    const prev = elapsed;
    elapsed += dt;
    if (Math.floor(prev) !== Math.floor(elapsed)) chime("wind");
    if (elapsed >= game.interval) {
      elapsed -= game.interval;
      tick();
    }
  }
  vapor.forEach((v, i) => {
    const f = (time * 0.29 + i / 12) % 1;
    v.y = (i % 2 ? 1150 : 400) - f * 425;
    v.x = (i % 2 ? 939 : 50) + Math.sin(f * 8 + i) * 37;
    v.scale.set(0.3 + f * 0.86);
    v.rotation = i + f * 3;
    v.alpha = Math.sin(f * Math.PI) * (0.25 + shift * 0.5);
  });
  glints.forEach(
    (o, i) => (o.alpha = 0.34 + 0.45 * Math.sin(time * 1.5 + i) ** 6),
  );
  const tension = Math.max(0, 1 - (game.interval - elapsed));
  wheel.x = 500 + tension * Math.sin(time * 93) * 3;
  keys.forEach(({ node, shade, ember, fault }, i) => {
    node.rotation = -wheel.rotation;
    shade.alpha = i < 3 ? 0.018 : (i - 2) * 0.072;
    const hot = (i === 5 && shift < 0.42) || (i === 0 && shift > 0.42);
    ember.alpha = hot
      ? 0.32 + 0.1 * Math.sin(time * 6) + tension * 0.6 + shift
      : 0;
    fault.alpha = hot ? 0.83 + 0.17 * Math.sin(time * 7) + tension : 0;
  });
  hand
    .clear()
    .arc(
      500,
      602,
      385,
      -Math.PI / 2,
      -Math.PI / 2 + Math.max(0.001, (elapsed / game.interval) * tau),
    )
    .stroke({ color: 0xffc25d, width: 6 });
  burst = Math.max(0, burst - dt * 0.97);
  const heat =
    0.16 +
    (potential ? 0.34 + Math.min(0.87, potential / 50) : 0) +
    burst * 1.7;
  const over = blue && burst > 0;
  if (time - lastFire > 1 / 30) {
    flames.update(time, heat, over);
    lastFire = time;
  }
  hearth.tint = reflect.tint = over ? 0x369eff : 0xff4700;
  hearth.alpha = 0.45 + heat * 0.48 + Math.sin(time * 19) * 0.05;
  reflect.alpha = heat * 0.4;
  for (const { o, phase, x, speed } of sparks) {
    const f = (time * speed + phase) % 1;
    o.position.set(
      x + Math.sin(time * 3 + phase * 21) * 22,
      1560 - f * (175 + burst * 140),
    );
    o.alpha = (1 - f) * heat;
    o.tint = over ? 0x86dfff : 0xffbc39;
  }
});
reset();
host.replaceChildren(app.canvas);
