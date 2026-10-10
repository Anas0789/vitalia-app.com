const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Ensure public directory exists
const publicDir = path.resolve(__dirname, '../public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Function to compute CRC32
function crc32(buf) {
  let table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  let crc = 0 ^ (-1);
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xFF];
  }
  return (crc ^ (-1)) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const toCrc = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(toCrc), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function createPng(width, height, isMaskable = false) {
  // Signature
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 6; // color type: RGBA
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace
  const ihdrChunk = makeChunk('IHDR', ihdrData);

  // Raw pixels with filter byte 0 per row
  const rowSize = 1 + width * 4;
  const rawData = Buffer.alloc(height * rowSize);

  const cx = width / 2;
  const cy = height / 2;
  const maxR = Math.min(width, height) / 2;

  // Colors:
  // Emerald dark: [30, 58, 47, 255] #1E3A2F
  // Primary emerald: [45, 90, 67, 255] #2D5A43
  // Mint accent: [46, 204, 113, 255] #2ECC71
  // Gold accent: [217, 119, 6, 255] #D97706
  // White: [255, 255, 255, 255]

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    rawData[rowOffset] = 0; // No filter

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Background
      let r = 30, g = 58, b = 47, a = 255; // #1E3A2F

      // Gradient towards bottom right
      const grad = (x / width + y / height) * 0.5;
      r = Math.round(20 + grad * 25);
      g = Math.round(48 + grad * 42);
      b = Math.round(38 + grad * 29);

      // Rounded rect or circle border for logo icon
      const safeRadius = isMaskable ? maxR * 0.82 : maxR * 0.78;
      
      // Draw emblem in center: stylized athletic shield / "V" monogram
      const nx = (x - cx) / safeRadius;
      const ny = (y - cy) / safeRadius;

      // Inside central symbol area
      if (Math.abs(nx) < 0.7 && Math.abs(ny) < 0.7) {
        // Draw a sleek V shape
        // Left arm of V: x in [-0.5, 0], y goes from -0.4 to 0.45
        // Right arm of V: x in [0, 0.5], y goes from -0.4 to 0.45
        const vSlope = 1.6;
        const targetY = -0.35 + Math.abs(nx) * vSlope;
        const distToV = Math.abs(ny - targetY);

        if (distToV < 0.16 && ny <= 0.45 && ny >= -0.4) {
          // Emerald mint to golden glow
          const glow = Math.sin((nx + 0.5) * Math.PI);
          r = Math.round(46 + glow * 50);
          g = Math.round(204 + glow * 20);
          b = Math.round(113 - glow * 30);
          a = 255;
        }

        // Add a central vitality pulse dot above the V (like an athletic core spark)
        const dotDx = nx;
        const dotDy = ny + 0.35;
        const dotDist = Math.sqrt(dotDx * dotDx + dotDy * dotDy);
        if (dotDist < 0.12) {
          r = 255;
          g = 255;
          b = 255;
          a = 255;
        }
      }

      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  const compressedData = zlib.deflateSync(rawData);
  const idatChunk = makeChunk('IDAT', compressedData);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([sig, ihdrChunk, idatChunk, iendChunk]);
}

// Generate files
const p192 = createPng(192, 192, false);
fs.writeFileSync(path.join(publicDir, 'pwa-192x192.png'), p192);

const p512 = createPng(512, 512, false);
fs.writeFileSync(path.join(publicDir, 'pwa-512x512.png'), p512);

const pMaskable = createPng(512, 512, true);
fs.writeFileSync(path.join(publicDir, 'pwa-maskable-512x512.png'), pMaskable);

const pApple = createPng(180, 180, false);
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), pApple);

// Also create icon.svg
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#142820"/>
      <stop offset="50%" stop-color="#1E3A2F"/>
      <stop offset="100%" stop-color="#2D5A43"/>
    </linearGradient>
    <linearGradient id="mintGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2ECC71"/>
      <stop offset="50%" stop-color="#10B981"/>
      <stop offset="100%" stop-color="#34D399"/>
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F59E0B"/>
      <stop offset="100%" stop-color="#D97706"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#bgGrad)"/>
  <!-- Outer subtle ring -->
  <circle cx="256" cy="256" r="180" stroke="rgba(255,255,255,0.08)" stroke-width="3" fill="none"/>
  <!-- Athletic V Monogram with Vitality Leaf / Pulse -->
  <path d="M148 160 L256 360 L364 160 L320 160 L256 295 L192 160 Z" fill="url(#mintGrad)"/>
  <circle cx="256" cy="140" r="24" fill="#FFFFFF"/>
  <circle cx="256" cy="140" r="14" fill="url(#goldGrad)"/>
  <!-- Subtly styled pulse arc -->
  <path d="M210 240 Q256 280 302 240" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.6"/>
</svg>`;
fs.writeFileSync(path.join(publicDir, 'icon.svg'), svg);

console.log('Icons generated successfully in public/');
