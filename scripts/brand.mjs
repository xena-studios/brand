#!/usr/bin/env node
// Keeps the brand files honest. No dependencies: Node 24 is all it needs, so CI runs it as is.
//
//   node scripts/brand.mjs          # write tokens/colors.css from tokens/colors.json
//   node scripts/brand.mjs --check  # fail if anything is stale, missing or the wrong size
//
// What --check fails on:
// - tokens/colors.css isn't what tokens/colors.json makes;
// - an SVG has no PNG beside it, or a file isn't a real SVG or PNG;
// - a file a platform takes isn't the size it wants (GitHub's social preview, avatars,
//   favicons, banners);
// - README.md or a doc links or shows a file that isn't there.
//
// The art itself (logo/, avatar/, scene/, social/, github/, people/, workspace/) was drawn
// from the Ethnocentric and JetBrains Mono outlines and is committed as finished files:
// Ethnocentric is licensed, so no font is in this repo (THIRD_PARTY_NOTICES.md).
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const check = process.argv.includes("--check");
const problems = [];
const at = (...p) => join(root, ...p);

// --- tokens -----------------------------------------------------------------------------

const colors = JSON.parse(readFileSync(at("tokens/colors.json"), "utf8"));
for (const [name, hex] of Object.entries(colors)) {
  if (!/^#[0-9A-F]{6}$/.test(hex)) problems.push(`tokens/colors.json: ${name} is "${hex}", not #RRGGBB in capitals`);
}
const css = `/* Written by scripts/brand.mjs from tokens/colors.json; don't edit. */\n:root {\n${Object.entries(
  colors,
)
  .map(([name, hex]) => `  --xena-${name}: ${hex};`)
  .join("\n")}\n}\n`;
const cssPath = at("tokens/colors.css");
if (check) {
  if (!existsSync(cssPath) || readFileSync(cssPath, "utf8") !== css)
    problems.push("tokens/colors.css is out of date: run node scripts/brand.mjs");
} else {
  writeFileSync(cssPath, css);
  console.log("wrote tokens/colors.css");
}

// --- the art ------------------------------------------------------------------------------

const ART = ["avatar", "github", "logo", "people", "scene", "social", "workspace"];

/** A PNG's width and height, from its header. */
function pngSize(path) {
  const b = readFileSync(path);
  if (b.length < 24 || b.toString("latin1", 1, 4) !== "PNG") return null;
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

for (const dir of ART) {
  for (const name of readdirSync(at(dir))) {
    const path = at(dir, name);
    if (name.endsWith(".svg")) {
      const text = readFileSync(path, "utf8");
      if (!/^\s*<svg[\s>]/.test(text) || !text.trimEnd().endsWith("</svg>"))
        problems.push(`${dir}/${name} isn't an SVG`);
      if (!existsSync(path.replace(/\.svg$/, ".png"))) problems.push(`${dir}/${name} has no PNG beside it`);
    } else if (name.endsWith(".png")) {
      if (!pngSize(path)) problems.push(`${dir}/${name} isn't a PNG`);
    } else {
      problems.push(`${dir}/${name}: only SVGs and their PNGs go in ${dir}/`);
    }
  }
}

// What each platform asks for. [width, height, max bytes].
const SIZES = {
  "avatar/favicon.png": [64, 64],
  "avatar/apple-touch-icon.png": [180, 180],
  "avatar/avatar.png": [1024, 1024, 256 * 1024],
  "people/zachary.png": [1024, 1024],
  "github/brand.png": [1280, 640, 1024 * 1024],
  "github/dotgithub.png": [1280, 640, 1024 * 1024],
  "github/website.png": [1280, 640, 1024 * 1024],
  "github/brand-banner.png": [3840, 1200],
  "github/dotgithub-banner.png": [3840, 1200],
  "github/website-banner.png": [3840, 1200],
  "social/og-card.png": [2400, 1260],
  "social/x-header.png": [3000, 1000],
  "social/discord-banner.png": [1920, 1080],
  "scene/horizon.png": [2400, 900],
};
for (const [file, [w, h, max]] of Object.entries(SIZES)) {
  const path = at(file);
  if (!existsSync(path)) {
    problems.push(`${file} is missing`);
    continue;
  }
  const size = pngSize(path);
  if (size && (size[0] !== w || size[1] !== h))
    problems.push(`${file} is ${size[0]}×${size[1]}; it should be ${w}×${h}`);
  if (max && statSync(path).size > max)
    problems.push(`${file} is over ${Math.round(max / 1024)} KB, the most its platform takes`);
}

// --- links in the docs --------------------------------------------------------------------

const DOCS = ["README.md", "THIRD_PARTY_NOTICES.md", "CONTRIBUTING.md", "SUPPORT.md", "SECURITY.md", "CHANGELOG.md", ...readdirSync(at("docs")).map((f) => `docs/${f}`)];
for (const doc of DOCS) {
  const text = readFileSync(at(doc), "utf8");
  const targets = [
    ...text.matchAll(/\]\(([^)\s]+)\)/g),
    ...text.matchAll(/<img[^>]+src="([^"]+)"/g),
  ].map((m) => m[1]);
  for (const target of targets) {
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const file = resolve(dirname(at(doc)), target.split("#")[0]);
    if (!existsSync(file)) problems.push(`${doc} links ${target}, which isn't there`);
    else if (!relative(root, file) || relative(root, file).startsWith("..")) problems.push(`${doc} links outside the repo: ${target}`);
  }
}

if (problems.length) {
  for (const p of problems) console.error(`✗ ${p}`);
  process.exit(1);
}
console.log(check ? "brand files ok" : "done");
