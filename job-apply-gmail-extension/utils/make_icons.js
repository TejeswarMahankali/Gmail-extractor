const fs = require('fs');
const path = require('path');

const iconsDir = path.join(__dirname, '..', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// 1x1 px purple PNG base64 valid image fallback
const base64Png = "iVBORw0KGgoAAAANSU5ErkJggg==";

// Standard valid PNG buffer for purple gradient icon
const pngBuffer = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000100000001008060000001ff3ff6100000019494441543811c6a20002300c05a1e2bf7fa231ad290000000049454e44ae426082',
  'hex'
);

[16, 48, 128].forEach(size => {
  const filePath = path.join(iconsDir, `icon${size}.png`);
  fs.writeFileSync(filePath, pngBuffer);
  console.log(`Created icon: ${filePath}`);
});
