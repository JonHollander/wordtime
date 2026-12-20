import { Texture } from "pixi.js";
const tau = Math.PI * 2;

export function paint(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  return Texture.from(canvas);
}

export const glow = paint(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#fff");
  g.addColorStop(0.4, "#ffffff70");
  g.addColorStop(1, "#ffffff00");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});

export const lens = paint(200, 200, (c) => {
  const g = c.createRadialGradient(98, 92, 12, 100, 100, 98);
  for (const [i, color] of [
    "#40261648",
    "#34150790",
    "#40130cc9",
    "#cb54187a",
    "#ffda9288",
  ].entries())
    g.addColorStop([0, 0.65, 0.84, 0.97, 1][i], color);
  c.fillStyle = g;
  c.beginPath();
  c.arc(100, 100, 98, 0, Math.PI * 2);
  c.fill();
  c.clip();
  const r = c.createRadialGradient(100, 201, 0, 100, 202, 91);
  r.addColorStop(0, "#ffffaf");
  r.addColorStop(0.29, "#ff8a00c9");
  r.addColorStop(1, "#ff5e0000");
  c.fillStyle = r;
  c.fillRect(0, 0, 200, 200);
  c.lineCap = "round";
  for (const [start, end, rad, width, color] of [
    [4.17, 4.86, 85, 9, "#fff9ecca"],
    [3.54, 4, 91, 3, "#fff5"],
    [5.3, 5.75, 90, 4, "#c3deffbb"],
    [0.52, 1.98, 91, 4, "#ffc463"],
    [2.33, 2.73, 87, 3, "#fff6"],
  ] as const) {
    c.beginPath();
    c.strokeStyle = color;
    c.lineWidth = width;
    c.arc(100, 100, rad, start, end);
    c.stroke();
  }
});
export const tube = paint(600, 56, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 56);
  [
    "#061124aa",
    "#b5d8ffad",
    "#ffffffee",
    "#829abc50",
    "#13223222",
    "#60270311",
    "#ffc97466",
    "#190b08aa",
  ].forEach((col, i) =>
    g.addColorStop([0, 0.11, 0.135, 0.23, 0.47, 0.8, 0.94, 1][i], col),
  );
  c.fillStyle = g;
  c.fillRect(0, 0, 600, 56);
});
export const crack = paint(180, 180, (c) => {
  c.beginPath();
  c.arc(90, 90, 79, 0, Math.PI * 2);
  c.clip();
  function split(x: number, y: number, a: number, n: number, width: number) {
    c.beginPath();
    c.moveTo(x, y);
    for (let i = 0; i < n; i++) {
      const t = a + Math.random() * 1.6 - 0.8;
      x += Math.cos(t) * 12;
      y += Math.sin(t) * 12;
      c.lineTo(x, y);
    }
    c.lineWidth = width;
    c.strokeStyle = "white";
    c.stroke();
    if (width > 1) {
      split(x, y, a + 0.67, n, 0.8);
      split(x, y, a - 0.48, n, 1);
    }
  }
  for (let i = 0; i < 7; i++) split(52, 63, i * 0.92, 5, 2.7);
});

// Small advancing noise field. Reuse one texture and one pixel buffer.
export function fire() {
  const w = 216,
    h = 86;
  let ctx!: CanvasRenderingContext2D;
  const texture = paint(w, h, (c) => (ctx = c));
  const pixels = ctx.createImageData(w, h);
  const noise = Float32Array.from({ length: 65536 }, () => Math.random());
  function sample(x: number, y: number) {
    const i = Math.floor(x),
      j = Math.floor(y),
      u = x - i,
      v = y - j;
    const a = (j * 256 + i) & 65535;
    return (
      (noise[a] * (1 - u) + noise[(a + 1) & 65535] * u) * (1 - v) +
      (noise[(a + 256) & 65535] * (1 - u) + noise[(a + 257) & 65535] * u) * v
    );
  }
  function update(t: number, heat: number, blue: boolean) {
    const data = pixels.data;
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        const f = y / h,
          rise = y - t * 51;
        const bend = sample(x * 0.043 + 21, rise * 0.049) * 13;
        const n =
          sample((x + bend) * 0.097, rise * 0.035) * 0.56 +
          sample((x + bend) * 0.21, rise * 0.09) * 0.29 +
          sample(x * 0.42, rise * 0.13) * 0.15;
        const power =
          (n - 0.56) * 1.48 +
          f * 0.87 +
          heat * 0.36 -
          0.52 -
          ((x - 108) / 108) ** 4 * 0.42;
        data[i] = blue ? power * 315 : 255;
        data[i + 1] = power * 490 + (blue ? 90 : 0);
        data[i + 2] = blue ? 255 : (power - 0.4) * 510;
        data[i + 3] = Math.min(
          power * 1690 + 160,
          y * 24,
          (h - 1 - y) * 14 + (n - 0.45) * 480,
          x * 34,
          (w - 1 - x) * 34,
        );
      }
    ctx.putImageData(pixels, 0, 0);
    texture.source.update();
  }
  return { texture, update };
}

let audio: AudioContext | undefined;
export function enable(on: boolean) {
  if (on) {
    audio ??= new AudioContext();
    void audio.resume();
  } else void audio?.suspend();
}
export function chime(kind: "stamp" | "tick" | "burn" | "break" | "wind") {
  const a = audio;
  if (!a || a.state === "suspended") return;
  const notes = {
    stamp: [110, 1450, 2321, 3990],
    tick: [79, 132, 511],
    burn: [57, 72, 116],
    break: [1864, 2412, 3620, 4810],
    wind: [742],
  }[kind];
  notes.forEach((f, i) => {
    const start = a.currentTime + i * 0.011,
      duration =
        kind === "burn" ? 0.55 : kind === "wind" ? 0.044 : i ? 0.19 : 0.095;
    const osc = a.createOscillator(),
      gain = a.createGain();
    osc.type = f < 140 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(f, start);
    if (f < 140)
      osc.frequency.exponentialRampToValueAtTime(f * 0.4, start + duration);
    gain.gain.setValueAtTime(f < 140 ? 0.19 : 0.034, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(a.destination);
    osc.start(start);
    osc.stop(start + duration);
  });
  if (kind === "stamp" || kind === "wind") return;
  const time = kind === "burn" ? 0.8 : 0.18;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * time), a.sampleRate);
  const samples = buf.getChannelData(0);
  for (let i = 0; i < samples.length; i++)
    samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 3;
  const source = a.createBufferSource(),
    filter = a.createBiquadFilter(),
    gain = a.createGain();
  source.buffer = buf;
  filter.frequency.value = kind === "burn" ? 600 : 3900;
  gain.gain.value = 0.18;
  source.connect(filter).connect(gain).connect(a.destination);
  source.start();
}

// Studio reflection cards stay upright while the sockets rotate.
export const enamel = paint(200, 200, (c) => {
  const g = c.createRadialGradient(86, 65, 17, 100, 100, 88);
  g.addColorStop(0, "#ffefd64f");
  g.addColorStop(0.63, "#ffecba35");
  g.addColorStop(0.86, "#f7cc8c44");
  g.addColorStop(1, "#60240473");
  c.fillStyle = g;
  c.beginPath();
  c.arc(100, 100, 88, 0, tau);
  c.fill();
  c.lineCap = "round";
  for (const [start, end, rad, width, color] of [
    [4.15, 4.98, 77, 8, "#ffffffc9"],
    [3.4, 3.98, 82, 3, "#ffffff94"],
    [5.34, 5.85, 82, 4, "#fff1de95"],
    [0.8, 1.87, 81, 4, "#ffdb9277"],
    [2.22, 2.76, 85, 3, "#fff6"],
    [3.7, 4.48, 94, 3, "#ffe6b2"],
    [5.14, 5.6, 94, 3, "#fff5d4"],
  ] as const) {
    c.beginPath();
    c.strokeStyle = color;
    c.lineWidth = width;
    c.arc(100, 100, rad, start, end);
    c.stroke();
  }
});
export const steamPuff = paint(180, 180, (c) => {
  for (let i = 0; i < 35; i++) {
    const t = Math.random() * tau,
      r = Math.random() * 48;
    const x = 90 + Math.cos(t) * r,
      y = 90 + Math.sin(t) * r;
    const g = c.createRadialGradient(x, y, 0, x, y, 40);
    g.addColorStop(0, "#c3e1ff37");
    g.addColorStop(1, "#c3e1ff00");
    c.fillStyle = g;
    c.fillRect(x - 40, y - 40, 80, 80);
  }
});
