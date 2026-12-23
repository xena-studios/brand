#!/usr/bin/env node
// Keeps the brand files honest. No dependencies: Node 24 is all it needs, so CI runs it as is.
//
//   node scripts/brand.mjs          # write tokens/colors.css from tokens/colors.json
//   node scripts/brand.mjs --check  # fail if anything is stale, missing or the wrong size
//
// What --check fails on:
// - tokens/colors.css or README.md's colour table isn't what tokens/colors.json says;
// - an SVG or its PNG is missing (every logo in all four colours included), or a PNG is damaged;
// - an SVG is malformed, uses a colour that isn't the brand's, or holds anything but plain
//   shapes (a script, live text, a link);
// - a logo isn't the colour its name says;
// - a file isn't the size it should be (GitHub's social preview, avatars, favicons, banners);
// - a doc links or shows a file that isn't there.
//
// It doesn't draw the SVGs, so it can't tell that a PNG shows another shape: look at both.
//
// The art itself (logo/, avatar/, scene/, social/, github/, people/, workspace/) was drawn
// from the Ethnocentric and JetBrains Mono outlines and is committed as finished files:
// Ethnocentric is licensed, so no font is in this repo (THIRD_PARTY_NOTICES.md).
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { crc32, inflateSync } from "node:zlib";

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

// README.md's colour table says the same as the tokens.
const readme = readFileSync(at("README.md"), "utf8");
const table = Object.fromEntries([...readme.matchAll(/^\| `([\w-]+)` \| `(#[0-9A-F]{6})` \|/gm)].map((m) => [m[1], m[2]]));
for (const name of new Set([...Object.keys(colors), ...Object.keys(table)])) {
  if (table[name] !== colors[name])
    problems.push(`README.md's colour table has ${name} as ${table[name] ?? "nothing"}; tokens/colors.json has ${colors[name] ?? "nothing"}`);
}

// --- the art ------------------------------------------------------------------------------

const ART = ["avatar", "github", "logo", "people", "scene", "social", "workspace"];

// The only PNG with no SVG of its own: iOS takes no other format.
const PNG_ONLY = ["avatar/apple-touch-icon.png"];

// The logos' colours: two tokens, and a black and white of their own (README.md, Logo).
const LOGO_COLOURS = { text: colors.text, blue: colors.accent, white: "#FFFFFF", black: "#0A0B10" };

// What the art may use.
const PALETTE = new Set([...Object.values(colors), ...Object.values(LOGO_COLOURS)]);

// Shapes, gradients and blurs: no scripts, no live text, nothing loaded from elsewhere.
const ELEMENTS = new Set(
  "svg defs g path rect circle ellipse linearGradient radialGradient stop filter feGaussianBlur".split(" "),
);
const ATTRIBUTES = new Set(
  (
    "xmlns width height viewBox id d x y x1 y1 x2 y2 cx cy r rx ry fx fy transform gradientTransform " +
    "gradientUnits offset opacity fill fill-opacity fill-rule stroke stroke-width stroke-opacity " +
    "stop-color stop-opacity filter stdDeviation"
  ).split(" "),
);
const PAINT = new Set(["fill", "stroke", "stop-color"]);

/** What's wrong with an SVG, or null. It reads the plain markup the art is written in, not all of XML. */
function svgProblem(text) {
  const open = [];
  const ids = new Set();
  const refs = [];
  let roots = 0;
  let end = 0;
  for (const m of text.matchAll(/<(\/?)([A-Za-z]+)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>/g)) {
    if (text.slice(end, m.index).trim()) return "has text or markup that isn't a plain element";
    end = m.index + m[0].length;
    const [, closing, name, attributes, empty] = m;
    if (!ELEMENTS.has(name)) return `has a <${name}>, which the art doesn't use`;
    if (closing) {
      if (open.pop() !== name) return `closes a <${name}> that isn't open`;
      continue;
    }
    if (!open.length && (name !== "svg" || roots++)) return "isn't one <svg>";
    if (!empty) open.push(name);
    for (const [, key, value] of attributes.matchAll(/([\w:-]+)="([^"]*)"/g)) {
      if (!ATTRIBUTES.has(key)) return `has the attribute ${key}, which the art doesn't use`;
      if (key === "id") ids.add(value);
      if (key === "d" && !/^\s*[Mm][\dMLHVCSQTAZmlhvcsqtaze\s,.+-]*$/.test(value)) return "has a path that isn't one";
      const ref = /^url\(#([^)]+)\)$/.exec(value);
      if (ref) refs.push(ref[1]);
      else if (key === "filter") return `has the filter "${value}", not one of its own`;
      else if (PAINT.has(key) && value !== "none" && !PALETTE.has(value))
        return `uses ${value}, which isn't one of the brand's colours`;
    }
  }
  if (!roots || open.length || text.slice(end).trim()) return "isn't a whole SVG";
  const missing = refs.find((id) => !ids.has(id));
  return missing ? `uses #${missing}, which isn't in it` : null;
}

/** A PNG's size and its rows as stored, once every chunk has been read; null if it's damaged. */
function readPng(path) {
  const b = readFileSync(path);
  if (b.toString("latin1", 0, 8) !== "\x89PNG\r\n\x1a\n") return null;
  let header;
  const data = [];
  for (let i = 8; i + 12 <= b.length; ) {
    const length = b.readUInt32BE(i);
    const next = i + 12 + length;
    if (next > b.length || crc32(b.subarray(i + 4, next - 4)) !== b.readUInt32BE(next - 4)) return null;
    const type = b.toString("latin1", i + 4, i + 8);
    const body = b.subarray(i + 8, next - 4);
    if (!header && (type !== "IHDR" || length !== 13)) return null;
    if (type === "IHDR") header = body;
    if (type === "IDAT") data.push(body);
    if (type === "IEND") {
      const [width, height] = [header.readUInt32BE(0), header.readUInt32BE(4)];
      const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[header[9]];
      // Interlaced files lay their rows out differently; none of the art is.
      if (next !== b.length || !channels || header[12] !== 0) return null;
      const row = 1 + Math.ceil((width * channels * header[8]) / 8);
      try {
        const rows = inflateSync(Buffer.concat(data));
        return rows.length === row * height ? { size: [width, height], rows, row, rgba: header[8] === 8 && channels === 4 } : null;
      } catch {
        return null;
      }
    }
    i = next;
  }
  return null;
}

/** The colours of an RGBA PNG's solid pixels, as #RRGGBB. */
function solidColours({ rows, row }) {
  const found = new Set();
  let above = Buffer.alloc(row - 1);
  for (let start = 0; start < rows.length; start += row) {
    const filter = rows[start];
    const line = Buffer.from(rows.subarray(start + 1, start + row));
    // Undo the row's filter (PNG specification, section 9): each byte was stored as its
    // difference from its neighbours, left (a), above (b) and above left (c).
    for (let i = 0; i < line.length; i++) {
      const a = i < 4 ? 0 : line[i - 4];
      const b = above[i];
      const c = i < 4 ? 0 : above[i - 4];
      const [pa, pb, pc] = [Math.abs(b - c), Math.abs(a - c), Math.abs(a + b - 2 * c)];
      const paeth = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      line[i] += [0, a, b, (a + b) >> 1, paeth][filter];
    }
    for (let i = 0; i < line.length; i += 4)
      if (line[i + 3] === 255) found.add(line.readUIntBE(i, 3));
    above = line;
  }
  return [...found].map((n) => `#${n.toString(16).padStart(6, "0").toUpperCase()}`);
}

for (const dir of ART) {
  for (const name of readdirSync(at(dir))) {
    if (name === ".DS_Store") continue;
    const file = `${dir}/${name}`;
    const path = at(file);
    if (name.endsWith(".svg")) {
      const problem = svgProblem(readFileSync(path, "utf8"));
      if (problem) problems.push(`${file} ${problem}`);
      if (!existsSync(path.replace(/\.svg$/, ".png"))) problems.push(`${file} has no PNG beside it`);
    } else if (name.endsWith(".png")) {
      const png = readPng(path);
      if (!png) problems.push(`${file} isn't a whole PNG`);
      else if (dir === "logo") {
        const want = LOGO_COLOURS[/-(blue|white|black)\.png$/.exec(name)?.[1] ?? "text"];
        const svg = path.replace(/\.png$/, ".svg");
        const got = png.rgba ? solidColours(png) : [];
        if (got.join() !== want) problems.push(`${file} is ${got.slice(0, 3).join(", ") || "not RGBA"}; it should be ${want} alone`);
        if (existsSync(svg) && !readFileSync(svg, "utf8").includes(`fill="${want}"`))
          problems.push(`${dir}/${name.replace(/png$/, "svg")} isn't ${want}`);
      }
      if (!PNG_ONLY.includes(file) && !existsSync(path.replace(/\.png$/, ".svg")))
        problems.push(`${file} has no SVG beside it`);
    } else {
      problems.push(`${file}: only SVGs and their PNGs go in ${dir}/`);
    }
  }
}

// Every file there has to be, and its size: what each platform asks for, and each logo in its
// four colours. [width, height, max bytes].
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
  "workspace/logo.png": [320, 132],
};
for (const [logo, size] of Object.entries({ "xena-studios": [2400, 282], xena: [2400, 679], x: [1024, 816] })) {
  for (const colour of ["", "-blue", "-white", "-black"]) SIZES[`logo/${logo}${colour}.png`] = size;
}
for (const [file, [w, h, max]] of Object.entries(SIZES)) {
  const path = at(file);
  if (!existsSync(path)) {
    problems.push(`${file} is missing`);
    continue;
  }
  const size = readPng(path)?.size;
  if (size && (size[0] !== w || size[1] !== h))
    problems.push(`${file} is ${size[0]}×${size[1]}; it should be ${w}×${h}`);
  if (max && statSync(path).size > max)
    problems.push(`${file} is over ${Math.round(max / 1024)} KB, the most its platform takes`);
}

// --- links in the docs --------------------------------------------------------------------

const DOCS = [".", ".github", "docs"].flatMap((dir) =>
  readdirSync(at(dir))
    .filter((f) => f.endsWith(".md"))
    .map((f) => join(dir, f)),
);
for (const doc of DOCS) {
  const text = readFileSync(at(doc), "utf8");
  const targets = [
    ...text.matchAll(/\]\(([^)\s]+)\)/g),
    ...text.matchAll(/^\[[^\]]+\]:\s*(\S+)/gm),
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
