// Bundle a portable viewer separately from the game; it also works over file://.
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const assets = new URL("../../docs/ring-road/", import.meta.url);
const dist = new URL("../../dist/", import.meta.url);
const manifest = JSON.parse(await readFile(new URL("models.json", assets), "utf8"));

const models = await Promise.all(
  manifest.map(async (entry) => {
    const file = new URL(`models/${entry.file}.glb`, assets);
    const bytes = await readFile(file);
    if (bytes.length !== entry.bytes) throw new Error(`Check models.json for ${entry.file}: file size changed`);
    return { ...entry, base64: bytes.toString("base64") };
  }),
);

const { outputFiles } = await build({
  entryPoints: [fileURLToPath(new URL("viewer.js", import.meta.url))],
  bundle: true,
  write: false,
  target: "es2022",
  minify: true,
  legalComments: "inline",
  define: { PACKED_MODELS: JSON.stringify(models) },
});

const template = await readFile(new URL("template.html", import.meta.url), "utf8");
const notices = await readFile(new URL("Notices.txt", assets), "utf8");
const script = outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const html = template.replace("<!-- MODEL_VIEWER -->", () => `<script>/*\n${notices}\n*/\n${script}</script>`);
await mkdir(dist, { recursive: true });
await writeFile(new URL("Waterloo-Model-Library.html", dist), html);
console.log(`Built dist/Waterloo-Model-Library.html with ${models.length} models.`);
