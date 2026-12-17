// Generates the default social-share image and the iPhone home-screen icon from brand colours.
// Replace public/og-default.png with a real photograph-based card once the school approves photos.
import sharp from 'sharp';

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#153D32"/>
<circle cx="980" cy="200" r="120" fill="#D9AF62" fill-opacity=".18"/>
<path d="M760 630V330c0-110 80-190 190-190s190 80 190 190v300" fill="none" stroke="#D9AF62" stroke-opacity=".55" stroke-width="3"/>
<path d="M840 630V360c0-70 50-120 110-120s110 50 110 120v270" fill="none" stroke="#F8F6F0" stroke-opacity=".25" stroke-width="2"/>
<circle cx="950" cy="360" r="46" fill="#D9AF62"/>
<text x="80" y="250" font-family="Georgia, serif" font-size="74" font-weight="700" fill="#F8F6F0">Gospel Victory</text>
<text x="80" y="335" font-family="Georgia, serif" font-size="74" font-weight="700" fill="#F8F6F0">Academy</text>
<text x="80" y="420" font-family="Georgia, serif" font-style="italic" font-size="36" fill="#D9AF62">Every child. Every possibility. Every future.</text>
<text x="80" y="560" font-family="Arial, sans-serif" font-size="26" letter-spacing="5" fill="#F8F6F0" fill-opacity=".8">CBC SCHOOL · MATHARE · NAIROBI</text>
</svg>`;
await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile('public/og-default.png');

const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 64 64"><rect width="64" height="64" fill="#153D32"/><path d="M14 52V30c0-11 8-19 18-19s18 8 18 19v22" fill="none" stroke="#F8F6F0" stroke-width="3.2" stroke-linecap="round"/><circle cx="32" cy="32" r="7.5" fill="#D9AF62"/><path d="M11 52h42" stroke="#F8F6F0" stroke-width="3.2" stroke-linecap="round"/></svg>`;
await sharp(Buffer.from(icon)).png().toFile('public/apple-touch-icon.png');
console.log('Wrote public/og-default.png and public/apple-touch-icon.png');
