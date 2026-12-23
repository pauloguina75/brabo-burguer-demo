// Gera cópias otimizadas (WebP) dos 12 ativos, dos 11 adicionais e da logo em public/assets e os ícones do PWA.
// Os originais em Assets/ não são alterados.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const SRC = 'Assets';
const OUT = 'public/assets';
const ICONS = 'public/icons';

const MAP = [
  ['Hambúrguer artesanal ao carvão.png', 'banner-principal.webp', 1280, 74],
  ['Hambúrguer artesanal grelhado com cheddar.png', 'hamburguer.webp', 640, 74],
  ['Combo artesanal com burger, fritas e Coca-Cola.png', 'combo.webp', 640, 74],
  ['Batatas crocantes com Coca-Cola gelada.png', 'upgrade-combo.webp', 320, 80],
  ['Batata frita dourada em caixa artesanal.png', 'batata-frita.webp', 640, 74],
  ['Anéis de cebola dourados e crocantes.png', 'onion-rings.webp', 640, 74],
  ['Lata de Coca-Cola 350 ml gelada.png', 'bebida.webp', 640, 74],
  ['Ramequim de molho verde cremoso.png', 'molho-verde.webp', 192, 82],
  ['Molho barbecue brasileiro no ramequim.png', 'molho-barbecue.webp', 192, 82],
  ['Maionese cremosa em ramequim.png', 'maionese.webp', 192, 82],
  ['Tiras de bacon crocante premium.png', 'bacon.webp', 160, 82],
  ['Três fatias quadradas de cheddar.png', 'cheddar.webp', 160, 82],
  // Adicionais (fotos enviadas pelo cliente, fundo transparente)
  ['Pão australiano artesanal-1.png', 'adicional-pao-australiano.webp', 160, 82],
  ['Pão de hambúrguer rosa artesanal-2.png', 'adicional-pao-rosa.webp', 160, 82],
  ['Pão de açaí artesanal-3.png', 'adicional-pao-acai.webp', 160, 82],
  ['Hambúrguer artesanal grelhado-4.png', 'adicional-hamburguer-140.webp', 160, 82],
  ['Hambúrguer artesanal grelhado no carvão-5.png', 'adicional-hamburguer-180.webp', 160, 82],
  ['Três fatias de mussarela cremosa-6.png', 'adicional-mussarela.webp', 160, 82],
  ['Rodelas grelhadas de banana-da-terra-7.png', 'adicional-banana-da-terra.webp', 160, 82],
  ['Abacaxi grelhado para hambúrguer artesanal-8.png', 'adicional-abacaxi.webp', 160, 82],
  ['Alface crespa com tomates frescos-9.png', 'adicional-salada.webp', 160, 82],
  ['Fios de cebola caramelizada-10.png', 'adicional-cebola-caramelizada.webp', 160, 82],
  ['Tomates-cereja frescos inteiros e cortados-11.png', 'adicional-tomate-cereja.webp', 160, 82],
];

await mkdir(OUT, { recursive: true });
await mkdir(ICONS, { recursive: true });

for (const [src, out, width, quality] of MAP) {
  const info = await sharp(path.join(SRC, src))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, alphaQuality: 90, effort: 6 })
    .toFile(path.join(OUT, out));
  console.log(`${out}: ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} KB`);
}

// Logo real: selo do perfil do Brabo Burguer no WhatsMenu (145×128), centralizado num quadrado
// preto e recortado em círculo; ampliado com lanczos para o banner e os ícones do PWA.
const LOGO_SRC = path.join(SRC, 'Logo original (WhatsMenu)', 'logo-brabo-burguer-whatsmenu.webp');
const meta = await sharp(LOGO_SRC).metadata();
// O selo é mais largo que alto: usa a largura como diâmetro e completa com o preto do fundo.
const side = Math.max(meta.width, meta.height);
const squared = await sharp({ create: { width: side, height: side, channels: 3, background: '#000000' } })
  .composite([{ input: LOGO_SRC, left: Math.round((side - meta.width) / 2), top: Math.round((side - meta.height) / 2) }])
  .png()
  .toBuffer();
const cropped = await sharp(squared)
  .resize(384, 384, { kernel: 'lanczos3' })
  .sharpen({ sigma: 0.8 })
  .png()
  .toBuffer();
const circleMask = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="384" height="384"><circle cx="192" cy="192" r="190" fill="#fff"/></svg>');
const logoRound = await sharp(cropped).composite([{ input: circleMask, blend: 'dest-in' }]).png().toBuffer();

const logoInfo = await sharp(logoRound).webp({ quality: 88, alphaQuality: 95, effort: 6 }).toFile(path.join(OUT, 'logo.webp'));
console.log(`logo.webp: ${logoInfo.width}x${logoInfo.height} ${(logoInfo.size / 1024).toFixed(0)} KB`);

// Ícones PWA: logo centralizada sobre carvão, com margem para a área segura (maskable).
for (const [size, name] of [[192, 'icon-192.png'], [512, 'icon-512.png'], [180, 'apple-touch-icon.png']]) {
  const inner = Math.round(size * 0.82);
  const logo = await sharp(logoRound).resize(inner, inner, { kernel: 'lanczos3' }).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: '#181512' } })
    .composite([{ input: logo, gravity: 'center' }])
    .png()
    .toFile(path.join(ICONS, name));
}
console.log('ícones gerados com a logo real');

// Molhos sem foto própria (Catchup, Mostarda, Molho cheddar): a foto real da maionese com só a
// superfície do molho recolorida. Saturação + matiz amarelado + elipse da boca do ramequim formam
// a máscara, para a cerâmica branca ficar intacta.
const SAUCE_TINTS = [
  ['catchup.webp', { h: 2, s: 0.82, l: 0.36, contrast: 1.6 }],
  ['mostarda.webp', { h: 47, s: 0.92, l: 0.5, contrast: 1.4 }],
  ['molho-cheddar.webp', { h: 34, s: 0.96, l: 0.54, contrast: 1.3 }],
];

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
const smoothstep = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

const SAUCE_BASE = path.join(SRC, 'Maionese cremosa em ramequim.png');
const { data: base, info: baseInfo } = await sharp(SAUCE_BASE).resize(512).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const sauceWeight = new Float32Array(baseInfo.width * baseInfo.height);
let sumL = 0, sumW = 0;
for (let i = 0, p = 0; i < base.length; i += 4, p++) {
  if (base[i + 3] < 10) continue;
  const [h, s, l] = rgbToHsl(base[i], base[i + 1], base[i + 2]);
  const ex = ((p % baseInfo.width) - 250) / 196, ey = (Math.floor(p / baseInfo.width) - 200) / 128;
  const inMouth = 1 - smoothstep(0.96, 1.03, Math.hypot(ex, ey));
  const w = smoothstep(0.08, 0.18, s) * (h > 25 && h < 75 ? 1 : 0) * inMouth;
  sauceWeight[p] = w; sumL += l * w; sumW += w;
}
const meanL = sumL / sumW;
for (const [out, t] of SAUCE_TINTS) {
  const px = Buffer.from(base);
  for (let i = 0, p = 0; i < base.length; i += 4, p++) {
    const w = sauceWeight[p];
    if (!w) continue;
    const [, , l] = rgbToHsl(base[i], base[i + 1], base[i + 2]);
    const nl = Math.min(0.97, Math.max(0.04, t.l + (l - meanL) * t.contrast));
    const [r, g, b] = hslToRgb(t.h, t.s * (nl > 0.85 ? 0.5 : 1), nl);
    px[i] = base[i] * (1 - w) + r * w; px[i + 1] = base[i + 1] * (1 - w) + g * w; px[i + 2] = base[i + 2] * (1 - w) + b * w;
  }
  const info = await sharp(px, { raw: baseInfo }).resize({ width: 192 })
    .webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(path.join(OUT, out));
  console.log(`${out}: ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} KB`);
}
