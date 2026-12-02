const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// CRC32 table for PNG chunk checksums
const crcTable = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function makeChunk(type, data) {
  const len = data.length;
  const chunk = Buffer.alloc(12 + len);
  chunk.writeUInt32BE(len, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);
  const typeAndData = chunk.subarray(4, 8 + len);
  chunk.writeUInt32BE(crc32(typeAndData), 8 + len);
  return chunk;
}

function createPng(width, height, pixelFn) {
  // Signature
  const sig = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);

  // IHDR chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8-bit depth
  ihdr[9] = 6; // RGBA color type
  ihdr[10] = 0; // Deflate compression
  ihdr[11] = 0; // Filter method
  ihdr[12] = 0; // No interlace
  const ihdrChunk = makeChunk('IHDR', ihdr);

  // Raw image data with 1 filter byte (0 = None) per scanline
  const rowSize = 1 + width * 4;
  const rawData = Buffer.alloc(height * rowSize);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    rawData[rowOffset] = 0; // Filter byte

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;
      const [r, g, b, a = 255] = pixelFn(x, y, width, height);
      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  // IDAT chunk
  const compressed = zlib.deflateSync(rawData);
  const idatChunk = makeChunk('IDAT', compressed);

  // IEND chunk
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([sig, ihdrChunk, idatChunk, iendChunk]);
}

// Generate Realistic 800x450 Living Room
const livingRoomPng = createPng(800, 450, (x, y, w, h) => {
  const normX = x / w;
  const normY = y / h;

  // Ceiling (Top area)
  if (normY < 0.15) {
    const c = Math.round(242 - normY * 30);
    return [c, c - 2, c - 5];
  }

  // Floor (Bottom area: hardwood planks)
  if (normY > 0.82) {
    const plankX = Math.floor((x + (y - 0.82 * h) * 0.4) / 45);
    const grain = (x * 7 + y * 13) % 15;
    const baseR = 145 + (plankX % 3) * 12 + grain;
    const baseG = 95 + (plankX % 3) * 8 + grain;
    const baseB = 55 + (plankX % 3) * 5 + grain;
    return [baseR, baseG, baseB];
  }

  // Left Wall
  if (normX < 0.18) {
    // Window on left wall
    if (normX > 0.03 && normX < 0.14 && normY > 0.22 && normY < 0.68) {
      const windowLight = Math.round(200 + normY * 50);
      return [windowLight - 20, windowLight + 5, 255];
    }
    const shade = Math.round(210 - normX * 25);
    return [shade, shade - 3, shade - 6];
  }

  // Right Wall
  if (normX > 0.82) {
    const shade = Math.round(195 + (1 - normX) * 20);
    return [shade - 5, shade - 6, shade - 8];
  }

  // Sofa in foreground center
  if (normY > 0.62 && normY < 0.82 && normX > 0.32 && normX < 0.68) {
    // Cushions
    const isPillow = (normX > 0.35 && normX < 0.42 && normY > 0.64 && normY < 0.74);
    if (isPillow) return [215, 120, 90]; // Warm terracotta pillow
    const isPillow2 = (normX > 0.58 && normX < 0.65 && normY > 0.64 && normY < 0.74);
    if (isPillow2) return [210, 160, 100]; // Honey pillow
    const sofaShade = Math.round(65 + Math.sin(normX * 20) * 10);
    return [sofaShade, sofaShade + 6, sofaShade + 12];
  }

  // Main Accent Wall (Center)
  // Subtle realistic gradient with ambient lighting from window on left
  const lightFalloff = Math.max(0, 1 - normX * 0.6);
  const wallBase = Math.round(228 + lightFalloff * 18 - normY * 12);
  const wallTexture = ((x * 3 + y * 5) % 7) - 3;
  return [wallBase + wallTexture, wallBase - 2 + wallTexture, wallBase - 6 + wallTexture];
});

// Generate Realistic 800x450 Bedroom
const bedroomPng = createPng(800, 450, (x, y, w, h) => {
  const normX = x / w;
  const normY = y / h;

  // Ceiling
  if (normY < 0.14) return [245, 243, 238];

  // Hardwood floor
  if (normY > 0.80) {
    const plank = Math.floor(x / 40);
    return [120 + (plank % 2) * 15, 80 + (plank % 2) * 10, 50];
  }

  // Left wall
  if (normX < 0.15) return [220, 215, 208];
  // Right wall
  if (normX > 0.85) return [210, 205, 198];

  // Bed & Headboard in foreground
  if (normY > 0.45 && normY < 0.80 && normX > 0.28 && normX < 0.72) {
    if (normY < 0.56) return [85, 60, 40]; // Dark wooden headboard
    if (normY < 0.64 && (normX < 0.48 || normX > 0.52)) return [240, 238, 232]; // White pillows
    if (normY > 0.70) return [60, 90, 110]; // Navy bed runner
    return [248, 246, 242]; // Duvet
  }

  // Nightstands
  if (normY > 0.58 && normY < 0.80 && (normX < 0.28 || normX > 0.72)) {
    return [95, 70, 50];
  }

  // Main Headboard Accent Wall
  const wall = Math.round(225 - normY * 15);
  return [wall, wall - 3, wall - 7];
});

// Generate Realistic 800x450 Kitchen
const kitchenPng = createPng(800, 450, (x, y, w, h) => {
  const normX = x / w;
  const normY = y / h;

  // Ceiling
  if (normY < 0.12) return [248, 248, 248];

  // Tile floor
  if (normY > 0.80) {
    const tile = ((Math.floor(x / 50) + Math.floor(y / 35)) % 2);
    const c = tile ? 140 : 160;
    return [c, c, c];
  }

  // Lower Cabinets
  if (normY > 0.58 && normY <= 0.80) {
    if (normY > 0.58 && normY < 0.61) return [240, 240, 240]; // Countertop
    return [45, 55, 65]; // Charcoal navy cabinets
  }

  // Kitchen Island
  if (normY > 0.65 && normX > 0.32 && normX < 0.68) {
    return [55, 65, 75];
  }

  // Upper Cabinets
  if (normY > 0.16 && normY < 0.38 && normX > 0.20 && normX < 0.80) {
    return [245, 243, 238];
  }

  // Feature Backsplash & Wall
  const wall = Math.round(230 - normY * 20);
  return [wall + 5, wall, wall - 5];
});

// Destination folders
const targets = [
  path.join(__dirname, 'backend/samples'),
  path.join(__dirname, 'frontend/public/samples'),
  path.join(__dirname, 'frontend/dist/frontend/browser/samples')
];

for (const dir of targets) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  // Write PNG files (both with .png and .jpg extensions so all URLs load valid image data!)
  fs.writeFileSync(path.join(dir, 'sample-living-room.png'), livingRoomPng);
  fs.writeFileSync(path.join(dir, 'sample-living-room.jpg'), livingRoomPng);

  fs.writeFileSync(path.join(dir, 'sample-bedroom.png'), bedroomPng);
  fs.writeFileSync(path.join(dir, 'sample-bedroom.jpg'), bedroomPng);

  fs.writeFileSync(path.join(dir, 'sample-kitchen.png'), kitchenPng);
  fs.writeFileSync(path.join(dir, 'sample-kitchen.jpg'), kitchenPng);
}

console.log('✓ Valid binary sample images generated successfully in:');
targets.forEach(t => console.log('  -', t));
