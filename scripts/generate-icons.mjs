/**
 * public/images/icon.svg · icon-maskable.svg 에서 파비콘·앱 아이콘 PNG/ICO를 다시 만든다.
 * 사용: node scripts/generate-icons.mjs
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const anySvg = fs.readFileSync(path.join(root, "public/images/icon.svg"));
const maskableSvg = fs.readFileSync(
  path.join(root, "public/images/icon-maskable.svg"),
);

async function png(svg, size, out, { absolute = false } = {}) {
  const dest = absolute ? out : path.join(root, out);
  await fs.promises.mkdir(path.dirname(dest), { recursive: true });
  await sharp(svg, { density: Math.max(72, size * 3) })
    .resize(size, size)
    .png()
    .toFile(dest);
  console.log("wrote", absolute ? dest : out, `${size}x${size}`);
  return fs.readFileSync(dest);
}

/** PNG들을 담은 멀티사이즈 ICO (PNG-in-ICO) */
function buildIco(entries) {
  const count = entries.length;
  const headerSize = 6 + count * 16;
  let offset = headerSize;
  const dir = Buffer.alloc(headerSize);
  dir.writeUInt16LE(0, 0);
  dir.writeUInt16LE(1, 2);
  dir.writeUInt16LE(count, 4);
  const bodies = [];
  entries.forEach((entry, i) => {
    const o = 6 + i * 16;
    dir.writeUInt8(entry.size >= 256 ? 0 : entry.size, o);
    dir.writeUInt8(entry.size >= 256 ? 0 : entry.size, o + 1);
    dir.writeUInt8(0, o + 2);
    dir.writeUInt8(0, o + 3);
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(entry.buf.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += entry.buf.length;
    bodies.push(entry.buf);
  });
  return Buffer.concat([dir, ...bodies]);
}

const tmp16 = path.join(os.tmpdir(), "imagegen-icon-16.png");
const tmp48 = path.join(os.tmpdir(), "imagegen-icon-48.png");
const buf16 = await png(anySvg, 16, tmp16, { absolute: true });
const buf32 = await png(anySvg, 32, "public/images/favicon.png");
const buf48 = await png(anySvg, 48, tmp48, { absolute: true });
await png(anySvg, 180, "public/apple-icon.png");
await png(anySvg, 192, "public/icons/icon-192.png");
await png(anySvg, 512, "public/icons/icon-512.png");
await png(anySvg, 512, "public/icon.png");
await png(maskableSvg, 192, "public/icons/icon-maskable-192.png");
await png(maskableSvg, 512, "public/icons/icon-maskable-512.png");

const ico = buildIco([
  { size: 16, buf: buf16 },
  { size: 32, buf: buf32 },
  { size: 48, buf: buf48 },
]);
fs.writeFileSync(path.join(root, "public/favicon.ico"), ico);
console.log("wrote public/favicon.ico");

fs.rmSync(tmp16, { force: true });
fs.rmSync(tmp48, { force: true });
