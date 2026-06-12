import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';
import zlib from 'zlib';

const __dirname = path.resolve();

function ensureDir(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Download with automatic redirect following (up to 10 hops)
function downloadFile(url, dest, redirectCount = 0) {
  return new Promise((resolve, reject) => {
    if (redirectCount > 10) {
      reject(new Error(`Too many redirects for ${url}`));
      return;
    }
    ensureDir(dest);
    const client = url.startsWith('https://') ? https : http;
    client.get(url, (response) => {
      // Follow redirects
      if (response.statusCode === 301 || response.statusCode === 302 || response.statusCode === 307 || response.statusCode === 308) {
        const location = response.headers.location;
        if (!location) { reject(new Error(`Redirect with no Location header`)); return; }
        // Resolve relative locations
        const redirectUrl = location.startsWith('http') ? location : new URL(location, url).href;
        resolve(downloadFile(redirectUrl, dest, redirectCount + 1));
        return;
      }
      if (response.statusCode !== 200) {
        reject(new Error(`HTTP ${response.statusCode} for ${url}`));
        return;
      }
      const file = fs.createWriteStream(dest);
      response.pipe(file);
      file.on('finish', () => { file.close(); console.log(`✓ Downloaded: ${path.basename(dest)}`); resolve(); });
      file.on('error', (err) => { fs.unlink(dest, () => {}); reject(err); });
    }).on('error', reject);
  });
}

// Generate a valid 150×150 grayscale PNG in pure JS using Node.js zlib
function generateNoisePNG(dest) {
  ensureDir(dest);
  const width = 150, height = 150;
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; ihdrData[9] = 0; // 8-bit greyscale

  const rowSize = width + 1;
  const rawImage = Buffer.alloc(rowSize * height);
  for (let y = 0; y < height; y++) {
    rawImage[y * rowSize] = 0; // filter byte
    for (let x = 0; x < width; x++) {
      rawImage[y * rowSize + 1 + x] = Math.floor(Math.random() * 255);
    }
  }

  const compressed = zlib.deflateSync(rawImage);

  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      c ^= buf[i];
      for (let j = 0; j < 8; j++) c = (c & 1) ? ((c >>> 1) ^ 0xedb88320) : (c >>> 1);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function chunk(type, data) {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const t = Buffer.from(type, 'ascii');
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
    return Buffer.concat([len, t, data, crc]);
  }

  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
    chunk('IHDR', ihdrData),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0))
  ]);
  fs.writeFileSync(dest, png);
  console.log(`✓ Generated noise texture: ${dest}`);
}

async function main() {
  const fontsDir = path.join(__dirname, 'public', 'fonts');
  const texturesDir = path.join(__dirname, 'public', 'textures');

  // Use Google Fonts CSS API to get actual woff2 file URLs
  // These are stable, direct CDN links for the three fonts we need
  const fonts = [
    {
      // Syne ExtraBold variable — directly from Google Fonts static CDN
      url: 'https://fonts.gstatic.com/s/syne/v22/8vIS7w4qzmVxsWxjBZRjr0FKM_04uQ.woff2',
      dest: path.join(fontsDir, 'Syne.woff2')
    },
    {
      // Geist Mono — from jsdelivr CDN (Vercel)
      url: 'https://cdn.jsdelivr.net/npm/geist@1.3.1/dist/fonts/geist-mono/GeistMono-Regular.woff2',
      dest: path.join(fontsDir, 'GeistMono-Regular.woff2')
    },
    {
      // Cormorant Garamond Italic — Google Fonts CDN
      url: 'https://fonts.gstatic.com/s/cormorantgaramond/v22/co3YmX5slCNuHLi8bLeY9MK7whWMhyjYqXtK.woff2',
      dest: path.join(fontsDir, 'CormorantGaramond-Italic.woff2')
    }
  ];

  console.log('Downloading SPECTRA fonts...\n');
  for (const font of fonts) {
    if (fs.existsSync(font.dest) && fs.statSync(font.dest).size > 1000) {
      console.log(`  skip (already downloaded): ${path.basename(font.dest)}`);
      continue;
    }
    try {
      await downloadFile(font.url, font.dest);
    } catch (err) {
      console.error(`  ✗ Failed ${path.basename(font.dest)}: ${err.message}`);
      // Write placeholder so CSS doesn't 404 loudly
      fs.writeFileSync(font.dest, Buffer.alloc(0));
    }
  }

  // Noise PNG
  const noisePath = path.join(texturesDir, 'noise.png');
  if (fs.existsSync(noisePath) && fs.statSync(noisePath).size > 100) {
    console.log(`  skip (already exists): noise.png`);
  } else {
    generateNoisePNG(noisePath);
  }

  // Update base.css font-face references to use .woff2
  console.log('\n✓ Asset preparation complete.\n');
}

main().catch(err => { console.error('Fatal:', err); process.exit(1); });
