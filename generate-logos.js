const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const publicDir = path.join(__dirname, 'public');

// 1. Icon Only SVG (Square 512x512)
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="iconBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#020617" />
    </linearGradient>
  </defs>
  <!-- Rounded Container -->
  <rect width="512" height="512" rx="112" fill="url(#iconBg)" />
  
  <!-- Footprints Icon Rotated -12deg -->
  <g transform="translate(256, 256) rotate(-12) scale(15) translate(-12, -12)" 
     stroke="#2dd4bf" 
     stroke-width="2" 
     stroke-linecap="round" 
     stroke-linejoin="round" 
     fill="none">
    <path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z" />
    <path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z" />
    <path d="M16 17h4" />
    <path d="M4 13h4" />
  </g>
</svg>`;

// 2. Full Horizontal Logo (Dark text for light backgrounds, 800x200)
const fullLogoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 200" width="800" height="200">
  <defs>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@800;900&amp;family=Inter:wght@600&amp;display=swap');
      .brand-title {
        font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
        font-weight: 900;
        font-size: 58px;
        letter-spacing: 0.18em;
        fill: #020617;
        text-transform: uppercase;
      }
      .brand-tagline {
        font-family: 'Inter', system-ui, -apple-system, sans-serif;
        font-weight: 600;
        font-size: 16px;
        letter-spacing: 0.35em;
        fill: #64748b;
        text-transform: uppercase;
      }
    </style>
  </defs>

  <!-- Icon Badge (140x140 at x=30, y=30) -->
  <g transform="translate(30, 30)">
    <rect width="140" height="140" rx="32" fill="#0f172a" />
    <g transform="translate(70, 70) rotate(-12) scale(4.2) translate(-12, -12)" 
       stroke="#2dd4bf" 
       stroke-width="2" 
       stroke-linecap="round" 
       stroke-linejoin="round" 
       fill="none">
      <path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z" />
      <path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z" />
      <path d="M16 17h4" />
      <path d="M4 13h4" />
    </g>
  </g>

  <!-- Typography -->
  <text x="200" y="105" class="brand-title">PADACHINHO</text>
  <text x="204" y="142" class="brand-tagline">EVERY STEP HAS A STORY</text>
</svg>`;

// 3. Full Horizontal Logo Dark Theme (White text for dark backgrounds, 800x200)
const fullLogoDarkSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 200" width="800" height="200">
  <defs>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@800;900&amp;family=Inter:wght@600&amp;display=swap');
      .brand-title-dark {
        font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
        font-weight: 900;
        font-size: 58px;
        letter-spacing: 0.18em;
        fill: #ffffff;
        text-transform: uppercase;
      }
      .brand-tagline-dark {
        font-family: 'Inter', system-ui, -apple-system, sans-serif;
        font-weight: 600;
        font-size: 16px;
        letter-spacing: 0.35em;
        fill: #2dd4bf;
        text-transform: uppercase;
      }
    </style>
  </defs>

  <!-- Icon Badge (140x140 at x=30, y=30) -->
  <g transform="translate(30, 30)">
    <rect width="140" height="140" rx="32" fill="#0d9488" />
    <g transform="translate(70, 70) rotate(-12) scale(4.2) translate(-12, -12)" 
       stroke="#020617" 
       stroke-width="2.2" 
       stroke-linecap="round" 
       stroke-linejoin="round" 
       fill="none">
      <path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z" />
      <path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z" />
      <path d="M16 17h4" />
      <path d="M4 13h4" />
    </g>
  </g>

  <!-- Typography -->
  <text x="200" y="105" class="brand-title-dark">PADACHINHO</text>
  <text x="204" y="142" class="brand-tagline-dark">EVERY STEP HAS A STORY</text>
</svg>`;

async function main() {
  // Write SVGs to public folder
  fs.writeFileSync(path.join(publicDir, 'logo-icon.svg'), iconSvg.trim());
  fs.writeFileSync(path.join(publicDir, 'logo.svg'), fullLogoSvg.trim());
  fs.writeFileSync(path.join(publicDir, 'logo-dark.svg'), fullLogoDarkSvg.trim());

  console.log('SVGs written successfully.');

  // Convert to high-resolution PNGs using sharp
  await sharp(Buffer.from(iconSvg))
    .png()
    .toFile(path.join(publicDir, 'logo-icon.png'));

  await sharp(Buffer.from(fullLogoSvg))
    .png()
    .toFile(path.join(publicDir, 'logo.png'));

  await sharp(Buffer.from(fullLogoDarkSvg))
    .png()
    .toFile(path.join(publicDir, 'logo-dark.png'));

  console.log('PNGs generated successfully.');
}

main().catch(console.error);
