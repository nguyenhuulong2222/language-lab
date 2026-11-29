/**
 * tools/images/woff.mjs
 *
 * Turns a WOFF 1.0 font (zlib-compressed tables) back into a plain TrueType/OpenType file, so the
 * SVG renderer (resvg, which reads TTF/OTF only) can draw diagram labels in the app's own typeface,
 * Plus Jakarta Sans (SIL Open Font License, from the @fontsource/plus-jakarta-sans dev dependency).
 * The result is written to a temp folder only; nothing is added to the repository.
 */
import fs from "node:fs";
import zlib from "node:zlib";

export function woffToSfnt(woff) {
  if (woff.toString("latin1", 0, 4) !== "wOFF") throw new Error("not a WOFF 1.0 file");
  const flavor = woff.readUInt32BE(4);
  const numTables = woff.readUInt16BE(12);
  const tables = [];
  for (let i = 0; i < numTables; i++) {
    const at = 44 + i * 20;
    const tag = woff.toString("latin1", at, at + 4);
    const offset = woff.readUInt32BE(at + 4);
    const compLength = woff.readUInt32BE(at + 8);
    const origLength = woff.readUInt32BE(at + 12);
    const checksum = woff.readUInt32BE(at + 16);
    const raw = woff.subarray(offset, offset + compLength);
    const data = compLength < origLength ? zlib.inflateSync(raw) : Buffer.from(raw);
    if (data.length !== origLength) throw new Error(`table ${tag}: wrong length after inflating`);
    tables.push({ tag, checksum, data });
  }
  let entrySelector = 0;
  while (2 ** (entrySelector + 1) <= numTables) entrySelector++;
  const searchRange = 2 ** entrySelector * 16;
  const header = Buffer.alloc(12 + numTables * 16);
  header.writeUInt32BE(flavor, 0);
  header.writeUInt16BE(numTables, 4);
  header.writeUInt16BE(searchRange, 6);
  header.writeUInt16BE(entrySelector, 8);
  header.writeUInt16BE(numTables * 16 - searchRange, 10);
  const bodies = [];
  let offset = header.length;
  tables.forEach((t, i) => {
    const at = 12 + i * 16;
    header.write(t.tag, at, 4, "latin1");
    header.writeUInt32BE(t.checksum, at + 4);
    header.writeUInt32BE(offset, at + 8);
    header.writeUInt32BE(t.data.length, at + 12);
    const padded = Buffer.alloc(Math.ceil(t.data.length / 4) * 4);
    t.data.copy(padded);
    bodies.push(padded);
    offset += padded.length;
  });
  return Buffer.concat([header, ...bodies]);
}

/** Writes the TTF of each WOFF file into `dir` and returns the paths. */
export function woffFilesAsTtf(files, dir) {
  fs.mkdirSync(dir, { recursive: true });
  return files.map((file) => {
    const out = `${dir}/${file.split("/").pop().replace(/\.woff$/, ".ttf")}`;
    fs.writeFileSync(out, woffToSfnt(fs.readFileSync(file)));
    return out;
  });
}
