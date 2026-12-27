import { cp, mkdir, rm, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { buildPortfolio } from "./portfolio.mjs";

const root = process.cwd();
const output = resolve(root, ".sites-public");
const entries = [
  "index.html",
  "404.html",
  "robots.txt",
  "site.webmanifest",
  "favicon.svg",
  "css",
  "js",
  "assets/img-project",
  "assets/portrait",
  "assets/championships-web",
  "assets/speaker-web",
  "assets/project-scenes",
  "eeg",
  "florist",
  "_headers",
];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await mkdir(resolve(output, "assets"), { recursive: true });

for (const entry of entries) {
  await cp(resolve(root, entry), resolve(output, entry), {
    recursive: true,
    filter: file => !file.endsWith(".md") && !file.includes("/awam-") && !file.endsWith("/awam.jpg"),
  });
}

await cp(resolve(root, "assets", "og.png"), resolve(output, "assets", "og.png"));
await cp(resolve(root, "assets", "og-v2.png"), resolve(output, "assets", "og-v2.png"));
// Publish existing artwork under generic filenames only.
const scenes = "assets/project-scenes";
for (const file of await readdir(scenes)) {
  if (/^awam[.-]/.test(file)) {
    await cp(resolve(scenes,file),resolve(output,scenes,file.replace(/^awam/,"legal")));
  }
}
await buildPortfolio(output);
