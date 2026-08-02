// One-off build-time tooling (not shipped in the portable bundle).
// Extracts the 128 embedded SVG icons from the OCI Architecture Diagram Toolkit's
// draw.io shape library, per OCI-Style-Alignment-PRD.md Appendix B.
//
// draw.io library items store their `xml` field as base64(deflate-raw(mxGraph XML)).
// The mxGraph XML for each shape embeds a `style="...image=data:image/svg+xml,<base64>;..."`
// attribute; we regex that out and base64-decode it to a raw .svg file.
//
// Usage: node extract.mjs

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LIBRARY_PATH = path.join(__dirname, 'OCI Library.xml');
const OUT_DIR = path.join(__dirname, 'extracted-svgs');

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });

const raw = readFileSync(LIBRARY_PATH, 'utf-8');
// draw.io wraps the JSON array in a custom <mxlibrary>...</mxlibrary> tag pair.
const jsonText = raw.replace(/^<mxlibrary>/, '').replace(/<\/mxlibrary>$/, '');
const items = JSON.parse(jsonText);

console.log(`Parsed ${items.length} library items.`);

function slugify(title) {
  return title
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

let svgCount = 0;
let stencilCount = 0;
const manifest = [];

for (const item of items) {
  const title = item.title || item.name || 'untitled';
  let xml;
  try {
    // draw.io: base64 -> raw-inflate (wbits -15, i.e. inflateRaw) -> URL-decoded mxGraph XML
    const deflated = Buffer.from(item.xml, 'base64');
    xml = inflateRawSync(deflated).toString('utf-8');
    xml = decodeURIComponent(xml);
  } catch {
    continue; // not a compressed xml payload
  }

  const match = xml.match(/data:image\/svg\+xml,([A-Za-z0-9+/=]+)/);
  if (!match) {
    stencilCount++;
    continue; // draw.io-native stencil reference, not a portable embedded SVG
  }

  const svgBuf = Buffer.from(match[1], 'base64');
  const svgText = svgBuf.toString('utf-8');
  const filename = `${slugify(title)}.svg`;
  writeFileSync(path.join(OUT_DIR, filename), svgText, 'utf-8');
  manifest.push({ title, filename, bytes: svgBuf.length });
  svgCount++;
}

writeFileSync(
  path.join(OUT_DIR, '_manifest.json'),
  JSON.stringify(manifest.sort((a, b) => a.title.localeCompare(b.title)), null, 2),
  'utf-8'
);

console.log(`Extracted ${svgCount} embedded SVG icons -> ${OUT_DIR}`);
console.log(`Skipped ${stencilCount} native draw.io stencil references (not portable).`);
