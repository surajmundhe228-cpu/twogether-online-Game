import { readdir, unlink, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ART_DIR = path.resolve("client/public/art");
const PUBLIC = path.resolve("client/public");

async function convert(file, out, width, quality) {
  await sharp(file).resize({ width, withoutEnlargement: true }).webp({ quality }).toFile(out);
  await unlink(file);
  const { size } = await stat(out);
  console.log(`${path.basename(out)} ${(size / 1024).toFixed(0)} KB`);
}

for (const entry of await readdir(ART_DIR)) {
  if (!entry.endsWith(".jpg")) continue;
  const id = entry.replace(/\.jpg$/, "");
  await convert(path.join(ART_DIR, entry), path.join(ART_DIR, `${id}.webp`), 900, 76);
}

for (const [name, width] of [["hero", 1600], ["developer", 800]]) {
  const source = path.join(PUBLIC, `${name}.jpg`);
  try {
    await convert(source, path.join(PUBLIC, `${name}.webp`), width, 80);
  } catch {
    console.log(`skip ${name}`);
  }
}
