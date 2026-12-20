// Bundle the demo for opening directly on disk, including the baked layers.
import { build } from "vite";
import { writeFile, mkdir } from "node:fs/promises";
const { output } = await build({
  base: "./",
  build: {
    write: false,
    assetsInlineLimit: Infinity,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
const html = output.find((f) => f.fileName === "index.html").source;
const js = output.find((f) => f.type === "chunk").code;
const css = output.find((f) => f.fileName.endsWith(".css")).source;
await mkdir("dist", { recursive: true });
await writeFile(
  "dist/wordtime.html",
  html
    .replace(
      /<script type="module".*?<\/script>/,
      () =>
        '<script type="module">' +
        js.replaceAll("</script", "<\\/script") +
        "</script>",
    )
    .replace(
      /<link rel="stylesheet"[^>]+>/,
      () => "<style>" + css + "</style>",
    ),
);
