/**
 * Генератор графики проекта: PNG-логотип, favicon, OG-обложка и демо-иллюстрации
 * для портфолио (public/demo/*.webp). Запуск: node scripts/generate-assets.mjs
 *
 * Демо-иллюстрации — временные (пока нет реальных фото). Их можно заменить
 * через админку или просто положить свои файлы в public/demo.
 */
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, "public");
const DEMO = path.join(PUBLIC, "demo");
const APP = path.join(ROOT, "src", "app");
const SRC = path.join(ROOT, "demo-src");
for (const dir of [DEMO, APP, SRC, path.join(PUBLIC, "images")]) {
  fs.mkdirSync(dir, { recursive: true });
}

const W = 1200;
const H = 900;
const logo = fs.readFileSync(path.join(PUBLIC, "logo.svg"));

/* ------------------------------- helpers -------------------------------- */

const FONT = `font-family="Arial, Helvetica, sans-serif"`;

function star(cx, cy, r, fill, opacity = 1) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? r : r * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="${fill}" opacity="${opacity}"/>`;
}

function heart(cx, cy, s, fill) {
  return `<path transform="translate(${cx} ${cy}) scale(${s})" d="M0 12 C-4 4 -18 -2 -18 -14 C-18 -26 -4 -28 0 -17 C4 -28 18 -26 18 -14 C18 -2 4 4 0 12 Z" fill="${fill}"/>`;
}

function spool(cx, cy, s = 1, body = "#7B2CBF", thread = "#B5E74D") {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <rect x="-20" y="-24" width="40" height="48" rx="10" fill="${body}"/>
    <path d="M-14 -14 L14 4 M-14 0 L14 18 M-14 14 L8 28" stroke="${thread}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <rect x="-30" y="-36" width="60" height="14" rx="7" fill="#FFF7EA"/>
    <rect x="-30" y="22" width="60" height="14" rx="7" fill="#FFF7EA"/>
  </g>`;
}

function flower(cx, cy, r, petal = "#7B2CBF", core = "#B5E74D", petals = 6) {
  let out = "";
  for (let i = 0; i < petals; i++) {
    const a = (360 / petals) * i;
    out += `<ellipse cx="${cx}" cy="${cy - r * 0.72}" rx="${r * 0.42}" ry="${r * 0.68}" fill="${petal}" transform="rotate(${a} ${cx} ${cy})"/>`;
  }
  out += `<circle cx="${cx}" cy="${cy}" r="${r * 0.4}" fill="${core}"/>`;
  return out;
}

function leaf(cx, cy, rx, ry, rot, fill, opacity = 1) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${opacity}" transform="rotate(${rot} ${cx} ${cy})"/>`;
}

function wreath(cx, cy, r, leafA = "#7B2CBF", leafB = "#8FC62B", center = true) {
  let out = `<g>`;
  for (let i = 0; i < 14; i++) {
    const a = (360 / 14) * i;
    const rad = (a * Math.PI) / 180;
    const x = cx + Math.cos(rad) * r;
    const y = cy + Math.sin(rad) * r;
    out += leaf(x, y, r * 0.34, r * 0.15, a + 40, i % 2 === 0 ? leafA : leafB);
  }
  for (let i = 0; i < 7; i++) {
    const a = (360 / 7) * i + 25;
    const rad = (a * Math.PI) / 180;
    out += `<circle cx="${(cx + Math.cos(rad) * r * 0.76).toFixed(1)}" cy="${(cy + Math.sin(rad) * r * 0.76).toFixed(1)}" r="${Math.max(3.5, r * 0.07)}" fill="${i % 2 === 0 ? "#B5E74D" : "#F3A3BF"}"/>`;
  }
  if (center) out += heart(cx, cy + r * 0.04, r * 0.019, "#7B2CBF");
  out += `</g>`;
  return out;
}

function mountainEmblem(cx, cy, r, opts = {}) {
  const bg = opts.bg || "#7B2CBF";
  const ring = opts.ring || "#B5E74D";
  const snow = opts.snow || "#FFFDF8";
  const k = r / 46;
  return `<g transform="translate(${cx} ${cy}) scale(${k})">
    <circle r="46" fill="${bg}"/>
    <circle r="43" fill="none" stroke="${ring}" stroke-width="4" stroke-dasharray="7 6" stroke-linecap="round"/>
    <circle cx="19" cy="-23" r="7" fill="${ring}"/>
    <path d="M-29 19 L-8 -16 L4 0 L15 -13 L30 19 Z" fill="${snow}"/>
    <path d="M-8 -16 L-1 -6 L-7 -4 L-14 -6 Z" fill="${ring}"/>
    <path d="M15 -13 L20 -5 L14 -4 L9 -6 Z" fill="${ring}"/>
  </g>`;
}

function cloud(cx, cy, s, fill = "#FFFFFF", opacity = 1) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})" fill="${fill}" opacity="${opacity}">
    <circle cx="-34" cy="6" r="26"/><circle cx="-4" cy="-12" r="34"/><circle cx="32" cy="6" r="26"/><rect x="-60" y="6" width="120" height="28" rx="14"/>
  </g>`;
}

function bunnyFace(cx, cy, s = 1, earL = -16, earR = 16) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <ellipse cx="-22" cy="-54" rx="15" ry="44" fill="#FFFDF8" stroke="#E9DDF4" stroke-width="4" transform="rotate(${earL} -22 -30)"/>
    <ellipse cx="22" cy="-54" rx="15" ry="44" fill="#FFFDF8" stroke="#E9DDF4" stroke-width="4" transform="rotate(${earR} 22 -30)"/>
    <ellipse cx="-22" cy="-52" rx="6" ry="28" fill="#F3A3BF" opacity=".75" transform="rotate(${earL} -22 -30)"/>
    <ellipse cx="22" cy="-52" rx="6" ry="28" fill="#F3A3BF" opacity=".75" transform="rotate(${earR} 22 -30)"/>
    <circle cx="0" cy="12" r="52" fill="#FFFDF8" stroke="#E9DDF4" stroke-width="4"/>
    <circle cx="-19" cy="4" r="5.5" fill="#2A1740"/><circle cx="19" cy="4" r="5.5" fill="#2A1740"/>
    <ellipse cx="-31" cy="21" rx="9" ry="5" fill="#F3A3BF" opacity=".7"/><ellipse cx="31" cy="21" rx="9" ry="5" fill="#F3A3BF" opacity=".7"/>
    <path d="M-6 16 Q0 12 6 16 Q4 24 0 24 Q-4 24 -6 16 Z" fill="#F28BB0"/>
    <path d="M0 24 Q0 32 -10 34 M0 24 Q0 32 10 34" stroke="#2A1740" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  </g>`;
}

function wrap({ from, to, glowA = "#7B2CBF", glowB = "#B5E74D", pat = "#ffffff", patOpacity = 0.07, extraDefs = "", body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>
    <radialGradient id="glowA" cx="0.16" cy="0.12" r="0.62"><stop offset="0" stop-color="${glowA}" stop-opacity="0.55"/><stop offset="1" stop-color="${glowA}" stop-opacity="0"/></radialGradient>
    <radialGradient id="glowB" cx="0.88" cy="0.9" r="0.56"><stop offset="0" stop-color="${glowB}" stop-opacity="0.38"/><stop offset="1" stop-color="${glowB}" stop-opacity="0"/></radialGradient>
    <pattern id="pat" width="64" height="64" patternUnits="userSpaceOnUse">
      <path d="M20 20 l12 12 M32 20 l-12 12" fill="none" stroke="${pat}" stroke-width="3.5" stroke-linecap="round" opacity="${patOpacity}"/>
    </pattern>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="175%"><feDropShadow dx="0" dy="18" stdDeviation="20" flood-color="#140824" flood-opacity="0.3"/></filter>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="175%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#140824" flood-opacity="0.22"/></filter>
    <filter id="blur"><feGaussianBlur stdDeviation="34"/></filter>
    ${extraDefs}
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glowA)"/>
  <rect width="${W}" height="${H}" fill="url(#glowB)"/>
  <rect width="${W}" height="${H}" fill="url(#pat)"/>
  ${body}
</svg>`;
}

function groundShadow(cx, cy, rx, ry = 26, opacity = 0.2, fill = "#160A26") {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${opacity}" filter="url(#blur)"/>`;
}

/* ------------------------------- 1. robe -------------------------------- */

const robe = wrap({
  from: "#EADCFB",
  to: "#FBF4EA",
  glowA: "#A45CDD",
  glowB: "#B5E74D",
  pat: "#3A1B5C",
  patOpacity: 0.08,
  body: `
  ${groundShadow(600, 842, 300, 34, 0.22)}
  <circle cx="950" cy="180" r="86" fill="#B5E74D" opacity=".35"/>
  <circle cx="150" cy="720" r="110" fill="#7B2CBF" opacity=".14"/>
  <g filter="url(#shadow)">
    <path d="M486 244 C400 264 336 346 292 556 C274 620 332 654 366 610 C402 548 438 438 478 352 Z" fill="#FBF6EE"/>
    <path d="M714 244 C800 264 864 346 908 556 C926 620 868 654 834 610 C798 548 762 438 722 352 Z" fill="#FBF6EE"/>
    <path d="M292 556 C302 548 324 556 330 576 L316 602 C310 622 292 618 286 598 Z" fill="#7B2CBF" opacity=".92"/>
    <path d="M908 556 C898 548 876 556 870 576 L884 602 C890 622 908 618 914 598 Z" fill="#7B2CBF" opacity=".92"/>
    <path d="M486 238 Q600 204 714 238 L790 520 C806 660 774 758 722 792 Q600 822 478 792 C426 758 394 660 410 520 Z" fill="#FFFDF8"/>
    <path d="M506 242 L598 470 L560 498 L456 300 Z" fill="#EFE6FA"/>
    <path d="M694 242 L602 470 L640 498 L744 300 Z" fill="#EFE6FA"/>
    <path d="M598 470 L590 790" stroke="#E7DBF4" stroke-width="4" stroke-dasharray="9 9" fill="none" stroke-linecap="round"/>
    <rect x="412" y="516" width="376" height="48" rx="20" fill="#7B2CBF"/>
    <rect x="586" y="500" width="28" height="80" rx="12" fill="#B5E74D"/>
    <rect x="586" y="500" width="28" height="80" rx="12" fill="none" stroke="#8FC62B" stroke-width="3" stroke-dasharray="5 6"/>
    ${wreath(668, 356, 54, "#7B2CBF", "#8FC62B")}
    <path d="M668 356 m-78 0 a78 78 0 1 1 156 0" fill="none" stroke="#7B2CBF" stroke-width="3" stroke-dasharray="7 8" stroke-linecap="round" opacity=".45"/>
  </g>
  <g opacity=".9">
    ${star(212, 214, 18, "#7B2CBF")}
    ${star(990, 330, 13, "#98CC32")}
    ${star(1040, 700, 20, "#7B2CBF", 0.55)}
    ${star(170, 420, 11, "#98CC32")}
  </g>`,
});

/* ------------------------------- 2. towel ------------------------------- */

const towel = wrap({
  from: "#EFE2D2",
  to: "#FBF5EC",
  glowA: "#E8B79A",
  glowB: "#B5E74D",
  pat: "#5B3A22",
  patOpacity: 0.06,
  body: `
  ${groundShadow(600, 792, 310, 34, 0.22)}
  <circle cx="1010" cy="190" r="96" fill="#B5E74D" opacity=".4"/>
  <circle cx="160" cy="200" r="70" fill="#7B2CBF" opacity=".14"/>
  <g filter="url(#shadow)">
    <rect x="360" y="632" width="480" height="128" rx="40" fill="#E3CDBB"/>
    <rect x="360" y="632" width="480" height="22" rx="11" fill="#D3B8A3" opacity=".7"/>
    <rect x="336" y="526" width="528" height="132" rx="44" fill="#F0E4D7"/>
    <rect x="336" y="526" width="528" height="20" rx="10" fill="#DECDBB" opacity=".7"/>
    <rect x="320" y="408" width="560" height="146" rx="48" fill="#FFFDF8"/>
    <rect x="320" y="408" width="560" height="24" rx="12" fill="#EFE6D8" opacity=".8"/>
    <path d="M372 520 L828 520" stroke="#7B2CBF" stroke-width="6" stroke-dasharray="14 12" stroke-linecap="round" opacity=".75"/>
    <path d="M372 540 L828 540" stroke="#98CC32" stroke-width="6" stroke-dasharray="14 12" stroke-linecap="round" opacity=".8"/>
    ${leaf(444, 452, 24, 11, -35, "#8FC62B")}
    ${leaf(756, 452, 24, 11, 35, "#8FC62B")}
    ${leaf(470, 472, 20, 10, 25, "#7B2CBF")}
    ${leaf(730, 472, 20, 10, -25, "#7B2CBF")}
    ${flower(600, 456, 34, "#7B2CBF", "#B5E74D")}
    ${flower(520, 478, 24, "#A45CDD", "#B5E74D", 5)}
    ${flower(680, 478, 24, "#A45CDD", "#B5E74D", 5)}
    <circle cx="560" cy="424" r="6" fill="#B5E74D"/><circle cx="640" cy="424" r="6" fill="#B5E74D"/>
  </g>
  ${star(226, 300, 16, "#7B2CBF", 0.8)}
  ${star(980, 640, 14, "#98CC32", 0.9)}
  ${star(960, 260, 22, "#7B2CBF", 0.35)}`,
});

/* --------------------------- 3. hoodie personal ------------------------- */

const hoodiePersonal = wrap({
  from: "#E7DCFA",
  to: "#F8F2FF",
  glowA: "#7B2CBF",
  glowB: "#B5E74D",
  pat: "#2A1740",
  patOpacity: 0.08,
  body: `
  ${groundShadow(600, 812, 300, 32, 0.26)}
  <circle cx="970" cy="220" r="80" fill="#B5E74D" opacity=".45"/>
  <g filter="url(#shadow)">
    <rect x="286" y="312" width="142" height="424" rx="66" fill="#1C1B22" transform="rotate(16 357 524)"/>
    <rect x="772" y="312" width="142" height="424" rx="66" fill="#1C1B22" transform="rotate(-16 843 524)"/>
    <rect x="300" y="672" width="118" height="38" rx="18" fill="#B5E74D" transform="rotate(16 357 524)"/>
    <rect x="782" y="672" width="118" height="38" rx="18" fill="#B5E74D" transform="rotate(-16 843 524)"/>
    <rect x="400" y="288" width="400" height="500" rx="84" fill="#1C1B22"/>
    <rect x="400" y="734" width="400" height="54" rx="26" fill="#131218"/>
    <path d="M468 302 C468 186 528 134 600 134 C672 134 732 186 732 302 C700 346 500 346 468 302 Z" fill="#262530"/>
    <ellipse cx="600" cy="292" rx="76" ry="88" fill="#131218"/>
    <path d="M566 332 C562 392 560 428 564 468" stroke="#B5E74D" stroke-width="10" stroke-linecap="round" fill="none"/>
    <path d="M634 332 C638 392 640 428 636 468" stroke="#B5E74D" stroke-width="10" stroke-linecap="round" fill="none"/>
    <path d="M480 642 L720 642 L746 744 L454 744 Z" fill="#24232C" stroke="#302F3B" stroke-width="3"/>
  </g>
  <g>
    ${spool(618, 452, 1.15, "#7B2CBF", "#B5E74D")}
    ${heart(558, 462, 1.15, "#A45CDD")}
    ${star(668, 398, 10, "#B5E74D")}
    ${star(536, 404, 8, "#A45CDD")}
    <path d="M500 520 C540 540 660 540 700 520" stroke="#B5E74D" stroke-width="4" stroke-dasharray="9 8" fill="none" stroke-linecap="round" opacity=".65"/>
  </g>
  ${star(180, 250, 20, "#7B2CBF", 0.75)}
  ${star(1020, 560, 16, "#98CC32", 0.9)}
  ${star(990, 320, 10, "#7B2CBF", 0.5)}`,
});

/* ------------------------------ t-shirt fn ------------------------------ */

function tee(cx, cy, s, fill, collar, emblem) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})" filter="url(#shadow)">
    <path d="M-95 -230 L-205 -185 L-250 -95 L-165 -55 L-105 -135 L-105 230 Q0 256 105 230 L105 -135 L165 -55 L250 -95 L205 -185 L95 -230 C60 -160 -60 -160 -95 -230 Z" fill="${fill}"/>
    <path d="M-95 -230 C-60 -160 60 -160 95 -230" fill="none" stroke="${collar}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-250 -95 L-165 -55" stroke="${collar}" stroke-width="8" stroke-linecap="round" opacity=".8"/>
    <path d="M250 -95 L165 -55" stroke="${collar}" stroke-width="8" stroke-linecap="round" opacity=".8"/>
    <path d="M-105 210 Q0 234 105 210" fill="none" stroke="${collar}" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 8" opacity=".6"/>
    ${emblem}
  </g>`;
}

/* --------------------------- 4. t-shirts team --------------------------- */

const tshirtsTeam = wrap({
  from: "#170C26",
  to: "#341552",
  glowA: "#9039D1",
  glowB: "#B5E74D",
  pat: "#ffffff",
  patOpacity: 0.07,
  body: `
  ${groundShadow(600, 800, 420, 34, 0.42, "#050208")}
  <circle cx="600" cy="470" r="310" fill="none" stroke="#7B2CBF" stroke-width="2" stroke-dasharray="12 14" opacity=".5"/>
  ${tee(295, 512, 0.86, "#7B2CBF", "#5E1C99", mountainEmblem(0, -86, 44, { bg: "#4D1880", ring: "#B5E74D", snow: "#FFFDF8" }))}
  ${tee(905, 512, 0.86, "#23232C", "#353542", mountainEmblem(0, -86, 44, { bg: "#7B2CBF", ring: "#B5E74D", snow: "#FFFDF8" }))}
  ${tee(600, 478, 1.02, "#F4EFFA", "#DCCFEF", mountainEmblem(0, -86, 46, { bg: "#7B2CBF", ring: "#98CC32", snow: "#FFFDF8" }))}
  ${star(165, 190, 18, "#B5E74D", 0.9)}
  ${star(1040, 220, 14, "#A45CDD", 0.9)}
  ${star(125, 700, 12, "#A45CDD", 0.7)}
  ${star(1070, 690, 20, "#B5E74D", 0.5)}`,
});

/* ------------------------------- 5. polo -------------------------------- */

function polo(cx, cy, s, fill, collar, buttons = "#B5E74D") {
  return `<g transform="translate(${cx} ${cy}) scale(${s})" filter="url(#shadow)">
    <path d="M-92 -228 L-198 -188 L-236 -104 L-160 -68 L-106 -138 L-106 228 Q0 252 106 228 L106 -138 L160 -68 L236 -104 L198 -188 L92 -228 L40 -180 L-40 -180 Z" fill="${fill}"/>
    <path d="M-40 -180 L-92 -228 L-78 -152 L-34 -138 Z" fill="${collar}"/>
    <path d="M40 -180 L92 -228 L78 -152 L34 -138 Z" fill="${collar}"/>
    <rect x="-13" y="-180" width="26" height="102" rx="8" fill="${collar}" opacity=".9"/>
    <circle cx="0" cy="-152" r="6" fill="${buttons}"/>
    <circle cx="0" cy="-118" r="6" fill="${buttons}"/>
    <path d="M-236 -104 L-160 -68" stroke="${collar}" stroke-width="9" stroke-linecap="round" opacity=".75"/>
    <path d="M236 -104 L160 -68" stroke="${collar}" stroke-width="9" stroke-linecap="round" opacity=".75"/>
    <g transform="translate(58 -86)">
      <path d="M0 -28 L24 -14 L24 14 L0 28 L-24 14 L-24 -14 Z" fill="#7B2CBF"/>
      <path d="M0 -17 L14 -9 L14 9 L0 17 L-14 9 L-14 -9 Z" fill="none" stroke="#B5E74D" stroke-width="4" stroke-dasharray="5 4" stroke-linecap="round"/>
      <path d="M-10 7 L-2 -6 L4 1 L9 -4 L12 7 Z" fill="#FFFDF8"/>
    </g>
  </g>`;
}

const polos = wrap({
  from: "#1B1030",
  to: "#2E164A",
  glowA: "#7B2CBF",
  glowB: "#B5E74D",
  pat: "#ffffff",
  patOpacity: 0.07,
  body: `
  ${groundShadow(600, 794, 380, 34, 0.4, "#050208")}
  <circle cx="600" cy="470" r="300" fill="none" stroke="#B5E74D" stroke-width="2" stroke-dasharray="12 14" opacity=".28"/>
  ${polo(430, 488, 0.98, "#414352", "#2C2E3B", "#B5E74D")}
  ${polo(775, 492, 0.98, "#F6F2FC", "#E1D4F1", "#7B2CBF")}
  ${star(155, 200, 18, "#B5E74D", 0.85)}
  ${star(1040, 250, 14, "#A45CDD", 0.9)}
  ${star(1020, 720, 18, "#B5E74D", 0.5)}`,
});

/* -------------------------- 6. corporate hoodie ------------------------- */

const hoodieCorporate = wrap({
  from: "#1A0F2B",
  to: "#31164F",
  glowA: "#9039D1",
  glowB: "#B5E74D",
  pat: "#ffffff",
  patOpacity: 0.07,
  body: `
  ${groundShadow(600, 815, 320, 34, 0.45, "#050208")}
  <circle cx="600" cy="480" r="330" fill="none" stroke="#B5E74D" stroke-width="2" stroke-dasharray="14 14" opacity=".25"/>
  <g filter="url(#shadow)">
    <rect x="276" y="318" width="146" height="426" rx="68" fill="#555868" transform="rotate(15 349 530)"/>
    <rect x="778" y="318" width="146" height="426" rx="68" fill="#555868" transform="rotate(-15 851 530)"/>
    <rect x="290" y="682" width="120" height="38" rx="18" fill="#3F4250" transform="rotate(15 349 530)"/>
    <rect x="790" y="682" width="120" height="38" rx="18" fill="#3F4250" transform="rotate(-15 851 530)"/>
    <rect x="398" y="292" width="404" height="506" rx="86" fill="#555868"/>
    <rect x="398" y="744" width="404" height="54" rx="26" fill="#404351"/>
    <path d="M470 306 C470 188 530 136 600 136 C670 136 730 188 730 306 C698 350 502 350 470 306 Z" fill="#5F6274"/>
    <path d="M520 310 C520 250 552 214 600 214 C648 214 680 250 680 310" fill="none" stroke="#474A5A" stroke-width="6" stroke-dasharray="10 8" stroke-linecap="round"/>
  </g>
  ${mountainEmblem(600, 470, 116, { bg: "#3E1868", ring: "#B5E74D", snow: "#FFFDF8" })}
  <path d="M482 634 L718 634" stroke="#B5E74D" stroke-width="5" stroke-dasharray="12 11" stroke-linecap="round" opacity=".8"/>
  ${star(164, 220, 20, "#B5E74D", 0.9)}
  ${star(1042, 250, 14, "#A45CDD", 0.9)}
  ${star(170, 700, 14, "#A45CDD", 0.8)}
  ${star(1030, 710, 18, "#B5E74D", 0.55)}`,
});

/* ------------------------------- 7. apron ------------------------------- */

const apron = wrap({
  from: "#2A2019",
  to: "#17110D",
  glowA: "#C08A4A",
  glowB: "#B5E74D",
  pat: "#ffffff",
  patOpacity: 0.05,
  body: `
  ${groundShadow(600, 806, 280, 34, 0.5, "#050302")}
  <circle cx="600" cy="460" r="330" fill="none" stroke="#B5E74D" stroke-width="2" stroke-dasharray="12 14" opacity=".22"/>
  <g filter="url(#shadow)">
    <path d="M500 290 C500 170 540 110 560 110" fill="none" stroke="#3C4A2D" stroke-width="26" stroke-linecap="round"/>
    <path d="M700 290 C700 170 660 110 640 110" fill="none" stroke="#3C4A2D" stroke-width="26" stroke-linecap="round"/>
    <path d="M470 520 C380 520 300 548 238 590" fill="none" stroke="#3C4A2D" stroke-width="24" stroke-linecap="round"/>
    <path d="M730 520 C820 520 900 548 962 590" fill="none" stroke="#3C4A2D" stroke-width="24" stroke-linecap="round"/>
    <path d="M484 286 Q600 254 716 286 L744 552 L456 552 Z" fill="#596A42"/>
    <path d="M456 540 L744 540 L806 782 Q600 812 394 782 Z" fill="#4F5F3A"/>
    <rect x="516" y="596" width="168" height="128" rx="22" fill="#425131" stroke="#B5E74D" stroke-width="4" stroke-dasharray="9 8"/>
    <path d="M484 300 Q600 270 716 300" fill="none" stroke="#B5E74D" stroke-width="5" stroke-dasharray="10 9" stroke-linecap="round" opacity=".8"/>
  </g>
  <g transform="translate(600 646)">
    <rect x="-38" y="-34" width="76" height="66" rx="14" fill="#F4ECDD"/>
    <path d="M38 -14 C70 -18 74 2 70 12 C64 30 44 34 38 26" fill="none" stroke="#F4ECDD" stroke-width="12" stroke-linecap="round"/>
    <path d="M-44 44 L44 44" stroke="#F4ECDD" stroke-width="10" stroke-linecap="round"/>
    <path d="M-16 -48 C-24 -62 -8 -66 -14 -80 M6 -48 C-2 -62 14 -66 8 -80" fill="none" stroke="#B5E74D" stroke-width="7" stroke-linecap="round"/>
  </g>
  ${heart(600, 492, 0.85, "#B5E74D")}
  ${star(180, 250, 18, "#B5E74D", 0.85)}
  ${star(1030, 280, 14, "#F4ECDD", 0.7)}
  ${star(1010, 700, 18, "#B5E74D", 0.45)}`,
});

/* -------------------------- 8. kids sweatshirt -------------------------- */

function dino(cx, cy, s = 1) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <path d="M-58 28 C-112 34 -128 2 -142 -10 C-118 -6 -104 -10 -84 4 Z" fill="#7CC142"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${-52 + i * 26} -32 l10 -24 l12 22 Z" fill="#7B2CBF"/>`).join("")}
    <ellipse cx="0" cy="12" rx="72" ry="54" fill="#8FD14F"/>
    <ellipse cx="18" cy="34" rx="42" ry="28" fill="#C9F08A" opacity=".9"/>
    <circle cx="56" cy="-22" r="42" fill="#8FD14F"/>
    <circle cx="72" cy="-34" r="7" fill="#22123A"/>
    <circle cx="74.5" cy="-36.5" r="2.2" fill="#FFFFFF"/>
    <ellipse cx="44" cy="-10" rx="9" ry="5.5" fill="#F3A3BF" opacity=".75"/>
    <path d="M46 6 Q58 16 72 4" fill="none" stroke="#22123A" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M-24 58 L-24 76 M20 60 L20 78" stroke="#6FAF39" stroke-width="15" stroke-linecap="round"/>
    <circle cx="-24" cy="82" r="10" fill="#6FAF39"/><circle cx="20" cy="84" r="10" fill="#6FAF39"/>
    <path d="M-46 4 C-38 10 -30 10 -24 4" fill="none" stroke="#6FAF39" stroke-width="6" stroke-linecap="round"/>
  </g>`;
}

const kidsSweatshirt = wrap({
  from: "#E3F7EC",
  to: "#EAF2FF",
  glowA: "#B5E74D",
  glowB: "#A45CDD",
  pat: "#2A1740",
  patOpacity: 0.07,
  body: `
  ${groundShadow(600, 806, 270, 30, 0.2)}
  <circle cx="960" cy="200" r="86" fill="#B5E74D" opacity=".5"/>
  <circle cx="170" cy="690" r="96" fill="#A45CDD" opacity=".2"/>
  <g filter="url(#shadow)">
    <rect x="318" y="330" width="128" height="360" rx="60" fill="#DADCEB" transform="rotate(18 382 510)"/>
    <rect x="754" y="330" width="128" height="360" rx="60" fill="#DADCEB" transform="rotate(-18 818 510)"/>
    <rect x="332" y="642" width="104" height="36" rx="18" fill="#B5E74D" transform="rotate(18 382 510)"/>
    <rect x="764" y="642" width="104" height="36" rx="18" fill="#B5E74D" transform="rotate(-18 818 510)"/>
    <rect x="408" y="312" width="384" height="444" rx="90" fill="#E9EAF3"/>
    <rect x="408" y="708" width="384" height="48" rx="24" fill="#D5D7E7"/>
    <path d="M470 330 C478 232 530 190 600 190 C670 190 722 232 730 330 C700 366 500 366 470 330 Z" fill="#DEE0EE"/>
    <ellipse cx="600" cy="316" rx="88" ry="44" fill="#C9CCE0"/>
  </g>
  ${dino(600, 498, 1.08)}
  ${star(466, 430, 16, "#7B2CBF")}
  ${star(718, 404, 12, "#7B2CBF")}
  ${star(736, 560, 17, "#98CC32")}
  ${star(462, 574, 11, "#98CC32")}
  ${star(174, 230, 22, "#7B2CBF", 0.6)}
  ${star(1038, 360, 14, "#98CC32", 0.9)}
  ${flower(1010, 690, 26, "#A45CDD", "#B5E74D", 5)}
  ${flower(180, 430, 20, "#B5E74D", "#7B2CBF", 5)}`,
});

/* ------------------------------- 9. metric ------------------------------ */

const metric = wrap({
  from: "#FBE6F0",
  to: "#EAE0FF",
  glowA: "#F3A3BF",
  glowB: "#B5E74D",
  pat: "#3A1B5C",
  patOpacity: 0.07,
  extraDefs: `<linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D9A86C"/><stop offset="1" stop-color="#B57F45"/></linearGradient>`,
  body: `
  ${groundShadow(600, 808, 260, 30, 0.22)}
  <g filter="url(#shadow)">
    <circle cx="600" cy="462" r="292" fill="url(#wood)"/>
    <circle cx="600" cy="462" r="260" fill="#FFFDF9"/>
    <circle cx="600" cy="462" r="260" fill="none" stroke="#E8DBC9" stroke-width="4"/>
    <rect x="560" y="140" width="80" height="56" rx="18" fill="url(#wood)"/>
    <circle cx="600" cy="150" r="12" fill="#F0D7B4"/>
  </g>
  <g>
    <!-- rainbow -->
    <path d="M420 520 A180 180 0 0 1 780 520" fill="none" stroke="#B5E74D" stroke-width="24" stroke-linecap="round" opacity=".9"/>
    <path d="M456 520 A144 144 0 0 1 744 520" fill="none" stroke="#A45CDD" stroke-width="24" stroke-linecap="round"/>
    <path d="M492 520 A108 108 0 0 1 708 520" fill="none" stroke="#7B2CBF" stroke-width="22" stroke-linecap="round" opacity=".9"/>
    ${cloud(404, 516, 0.62, "#F4EEFF")}
    ${cloud(796, 516, 0.62, "#F4EEFF")}
    <!-- moon & stars -->
    <path d="M760 286 A38 38 0 1 0 798 342 A30 30 0 0 1 760 286 Z" fill="#B5E74D"/>
    ${star(450, 300, 16, "#7B2CBF")}
    ${star(498, 248, 10, "#A45CDD")}
    ${star(702, 234, 13, "#98CC32")}
    ${star(372, 388, 11, "#A45CDD")}
    ${star(824, 430, 10, "#7B2CBF")}
    <!-- bunny -->
    ${bunnyFace(424, 610, 0.62, -14, 14)}
    ${flower(806, 620, 28, "#A45CDD", "#B5E74D", 5)}
    ${leaf(772, 654, 22, 9, 28, "#8FC62B")}
    <path d="M488 676 C540 690 660 690 712 676" fill="none" stroke="#B5E74D" stroke-width="5" stroke-dasharray="10 9" stroke-linecap="round"/>
    <text x="600" y="660" text-anchor="middle" ${FONT} font-size="74" font-weight="700" fill="#5B1E9E" letter-spacing="2">Мирон</text>
    <text x="600" y="704" text-anchor="middle" ${FONT} font-size="24" font-weight="700" fill="#7B2CBF" letter-spacing="5">НАША ИСТОРИЯ</text>
  </g>
  ${star(148, 210, 20, "#7B2CBF", 0.6)}
  ${star(1056, 720, 18, "#98CC32", 0.8)}
  ${heart(1040, 220, 1, "#F3A3BF")}`,
});

/* --------------------------- 10. bunny towel ---------------------------- */

const bunnyTowel = wrap({
  from: "#E2F1FF",
  to: "#F2F8FF",
  glowA: "#8EC5FF",
  glowB: "#B5E74D",
  pat: "#1E3A5F",
  patOpacity: 0.06,
  body: `
  ${groundShadow(600, 760, 340, 34, 0.2)}
  <circle cx="980" cy="210" r="84" fill="#B5E74D" opacity=".45"/>
  <circle cx="130" cy="380" r="56" fill="#FFFFFF" opacity=".55"/>
  <g filter="url(#shadow)">
    <rect x="236" y="330" width="728" height="404" rx="84" fill="#FFFDF9"/>
    <path d="M236 540 C420 580 780 580 964 540 L964 650 C964 694 930 734 884 734 L316 734 C270 734 236 694 236 650 Z" fill="#F4F8FF"/>
    <path d="M262 584 C460 626 740 626 938 584" fill="none" stroke="#7B2CBF" stroke-width="8" stroke-dasharray="16 14" stroke-linecap="round" opacity=".65"/>
    <path d="M262 610 C460 652 740 652 938 610" fill="none" stroke="#98CC32" stroke-width="8" stroke-dasharray="16 14" stroke-linecap="round" opacity=".8"/>
  </g>
  ${bunnyFace(560, 450, 1.18, -12, 12)}
  ${flower(742, 500, 42, "#7B2CBF", "#B5E74D", 6)}
  ${leaf(690, 462, 30, 12, -36, "#8FC62B")}
  ${leaf(792, 548, 28, 11, 34, "#8FC62B")}
  <circle cx="846" cy="380" r="18" fill="none" stroke="#7B2CBF" stroke-width="6" opacity=".5"/>
  <circle cx="886" cy="330" r="11" fill="none" stroke="#7B2CBF" stroke-width="5" opacity=".45"/>
  <circle cx="352" cy="330" r="13" fill="none" stroke="#98CC32" stroke-width="6" opacity=".7"/>
  ${star(200, 640, 18, "#7B2CBF", 0.65)}
  ${star(1020, 660, 14, "#98CC32", 0.9)}
  ${star(1024, 320, 20, "#7B2CBF", 0.4)}`,
});

/* ----------------------------- 11. car pillow --------------------------- */

const carPillow = wrap({
  from: "#191A20",
  to: "#0C0D11",
  glowA: "#7B2CBF",
  glowB: "#B5E74D",
  pat: "#ffffff",
  patOpacity: 0.05,
  body: `
  <circle cx="600" cy="470" r="330" fill="none" stroke="#B5E74D" stroke-width="2" stroke-dasharray="14 14" opacity=".22"/>
  <g filter="url(#shadow)">
    <rect x="506" y="120" width="188" height="140" rx="58" fill="#25262E"/>
    <rect x="536" y="252" width="14" height="60" rx="6" fill="#1B1C22"/>
    <rect x="650" y="252" width="14" height="60" rx="6" fill="#1B1C22"/>
    <rect x="386" y="188" width="428" height="660" rx="104" fill="#2E3039"/>
    <rect x="420" y="230" width="360" height="560" rx="80" fill="#24252D"/>
    <path d="M454 330 C520 302 680 302 746 330" fill="none" stroke="#B5E74D" stroke-width="5" stroke-dasharray="12 11" stroke-linecap="round" opacity=".7"/>
    <path d="M454 360 C520 332 680 332 746 360" fill="none" stroke="#7B2CBF" stroke-width="5" stroke-dasharray="12 11" stroke-linecap="round" opacity=".8"/>
    <rect x="338" y="430" width="66" height="300" rx="30" fill="#333541"/>
    <rect x="796" y="430" width="66" height="300" rx="30" fill="#333541"/>
  </g>
  <g filter="url(#shadow)">
    <path d="M392 520 C374 444 432 398 512 420 C552 430 572 452 600 452 C628 452 648 430 688 420 C768 398 826 444 808 520 C794 582 724 600 668 562 C646 540 554 540 532 562 C476 600 406 582 392 520 Z" fill="#13141A"/>
    <path d="M412 520 C400 462 448 430 510 444 C552 454 574 472 600 472 C626 472 648 454 690 444 C752 430 800 462 788 520 C778 562 728 578 680 546 C652 524 548 524 520 546 C472 578 422 562 412 520 Z" fill="none" stroke="#B5E74D" stroke-width="6" stroke-dasharray="12 10" stroke-linecap="round"/>
    ${mountainEmblem(600, 494, 54, { bg: "#3E1868", ring: "#B5E74D", snow: "#FFFDF8" })}
  </g>
  ${star(180, 260, 18, "#B5E74D", 0.8)}
  ${star(1030, 310, 14, "#A45CDD", 0.9)}
  ${star(1010, 700, 18, "#B5E74D", 0.5)}`,
});

/* --------------------------- 12. car headrests -------------------------- */

const carHeadrest = wrap({
  from: "#17181E",
  to: "#0B0C10",
  glowA: "#7B2CBF",
  glowB: "#B5E74D",
  pat: "#ffffff",
  patOpacity: 0.05,
  body: `
  ${groundShadow(600, 772, 380, 34, 0.5, "#000000")}
  <g filter="url(#shadow)" transform="rotate(-5 400 480)">
    <rect x="210" y="260" width="380" height="470" rx="116" fill="#2F313C"/>
    <rect x="246" y="296" width="308" height="398" rx="88" fill="#262831"/>
    <path d="M240 340 C270 470 270 580 240 660" fill="none" stroke="#B5E74D" stroke-width="6" stroke-dasharray="12 11" stroke-linecap="round" opacity=".8"/>
    ${mountainEmblem(400, 470, 94, { bg: "#3E1868", ring: "#B5E74D", snow: "#FFFDF8" })}
  </g>
  <g filter="url(#shadow)" transform="rotate(5 800 480)">
    <rect x="610" y="260" width="380" height="470" rx="116" fill="#2F313C"/>
    <rect x="646" y="296" width="308" height="398" rx="88" fill="#262831"/>
    <path d="M960 340 C930 470 930 580 960 660" fill="none" stroke="#B5E74D" stroke-width="6" stroke-dasharray="12 11" stroke-linecap="round" opacity=".8"/>
    ${mountainEmblem(800, 470, 94, { bg: "#3E1868", ring: "#B5E74D", snow: "#FFFDF8" })}
  </g>
  ${star(600, 170, 16, "#B5E74D", 0.8)}
  ${star(150, 240, 14, "#A45CDD", 0.8)}
  ${star(1050, 690, 18, "#B5E74D", 0.45)}`,
});

/* ------------------------------ 13. patch ZAB --------------------------- */

const patchZab = wrap({
  from: "#142418",
  to: "#1D142E",
  glowA: "#2E7D4F",
  glowB: "#7B2CBF",
  pat: "#ffffff",
  patOpacity: 0.05,
  body: `
  ${groundShadow(600, 800, 300, 34, 0.5, "#000000")}
  <circle cx="600" cy="470" r="350" fill="none" stroke="#B5E74D" stroke-width="2" stroke-dasharray="14 14" opacity=".22"/>
  <g filter="url(#shadow)" transform="rotate(-3 600 470)">
    <path d="M600 164 L868 244 L846 520 C824 654 712 742 600 772 C488 742 376 654 354 520 L332 244 Z" fill="#2A143E"/>
    <path d="M600 188 L842 262 L822 514 C802 634 702 714 600 742 C498 714 398 634 378 514 L358 262 Z" fill="#4D1880"/>
    <path d="M600 210 L820 278 L802 508 C784 616 694 690 600 716 C506 690 416 616 398 508 L380 278 Z" fill="none" stroke="#B5E74D" stroke-width="9" stroke-dasharray="16 12" stroke-linecap="round"/>
    <circle cx="722" cy="326" r="36" fill="#B5E74D"/>
    <path d="M420 556 L520 392 L592 486 L658 408 L796 556 Z" fill="#D6F78C"/>
    <path d="M520 392 L556 440 L522 456 L490 438 Z" fill="#FFFDF8"/>
    <path d="M658 408 L694 454 L660 468 L628 448 Z" fill="#FFFDF8"/>
    <path d="M600 556 L652 470 L716 556 Z" fill="#7B2CBF"/>
    <path d="M652 470 L674 500 L652 512 L632 498 Z" fill="#FFFDF8"/>
    <path d="M432 592 C492 624 542 600 600 610 C658 620 708 644 768 612" fill="none" stroke="#A45CDD" stroke-width="14" stroke-linecap="round"/>
    <path d="M448 630 C510 660 552 640 600 648 C648 656 700 676 752 650" fill="none" stroke="#B5E74D" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 20"/>
    ${star(472, 322, 14, "#FFFDF8", 0.95)}
    ${star(560, 272, 9, "#B5E74D", 0.9)}
    ${star(640, 312, 11, "#FFFDF8", 0.75)}
  </g>
  ${star(160, 230, 18, "#B5E74D", 0.75)}
  ${star(1040, 310, 14, "#A45CDD", 0.9)}
  ${star(1024, 700, 18, "#B5E74D", 0.45)}`,
});

/* ----------------------------- 14. patch name --------------------------- */

const patchName = wrap({
  from: "#222B1B",
  to: "#131A10",
  glowA: "#5C7A3A",
  glowB: "#7B2CBF",
  pat: "#ffffff",
  patOpacity: 0.05,
  body: `
  ${groundShadow(600, 720, 370, 36, 0.5, "#000000")}
  <g transform="rotate(5 620 470)" filter="url(#soft)">
    <rect x="300" y="388" width="640" height="200" rx="26" fill="#343E2C"/>
    <rect x="300" y="388" width="640" height="200" rx="26" fill="none" stroke="#B5E74D" stroke-width="5" stroke-dasharray="10 8" opacity=".5"/>
  </g>
  <g transform="rotate(-3 600 470)" filter="url(#shadow)">
    <rect x="240" y="348" width="720" height="240" rx="30" fill="#4A573D"/>
    <rect x="240" y="348" width="720" height="240" rx="30" fill="none" stroke="#20291A" stroke-width="10"/>
    <rect x="266" y="374" width="668" height="188" rx="18" fill="none" stroke="#B5E74D" stroke-width="6" stroke-dasharray="12 10" stroke-linecap="round"/>
    <rect x="292" y="392" width="52" height="152" rx="12" fill="#7B2CBF"/>
    <rect x="292" y="392" width="52" height="152" rx="12" fill="none" stroke="#B5E74D" stroke-width="4" stroke-dasharray="6 6" opacity=".8"/>
    <text x="648" y="492" text-anchor="middle" ${FONT} font-size="96" font-weight="700" fill="#FFFDF5" letter-spacing="12">ИВАНОВ</text>
    <text x="648" y="536" text-anchor="middle" ${FONT} font-size="24" font-weight="700" fill="#B5E74D" letter-spacing="8">СВОЯ ИСТОРИЯ</text>
  </g>
  <circle cx="866" cy="410" r="20" fill="#B5E74D"/>
  ${star(170, 250, 18, "#B5E74D", 0.75)}
  ${star(1030, 260, 14, "#A45CDD", 0.9)}
  ${star(1040, 690, 18, "#B5E74D", 0.45)}`,
});

/* ------------------------------ studio / threads ------------------------ */

const threads = wrap({
  from: "#1A0F2B",
  to: "#0D0A14",
  glowA: "#7B2CBF",
  glowB: "#B5E74D",
  pat: "#ffffff",
  patOpacity: 0.05,
  body: `
  ${groundShadow(600, 742, 420, 34, 0.55, "#000000")}
  <rect x="140" y="640" width="920" height="44" rx="22" fill="#2C1B45"/>
  <g filter="url(#shadow)">
    ${[
      ["#B5E74D", "#8FC62B", 250],
      ["#7B2CBF", "#5E1C99", 410],
      ["#F3A3BF", "#E27B9D", 570],
      ["#F4ECDD", "#E2D5BD", 730],
      ["#8EC5FF", "#5EA5F0", 890],
    ]
      .map(([c1, c2, x]) => `<g transform="translate(${x} 520)">
        <rect x="-36" y="-150" width="72" height="270" rx="18" fill="${c2}"/>
        ${Array.from({ length: 7 })
          .map((_, i) => `<path d="M-36 ${-110 + i * 33} C-10 ${-94 + i * 33} 10 ${-126 + i * 33} 36 ${-110 + i * 33}" fill="none" stroke="${c1}" stroke-width="14" stroke-linecap="round"/>`)
          .join("")}
        <rect x="-56" y="-172" width="112" height="34" rx="14" fill="#3A2754"/>
        <rect x="-56" y="104" width="112" height="34" rx="14" fill="#3A2754"/>
      </g>`)
      .join("")}
  </g>
  <g transform="rotate(24 600 300)">
    <rect x="760" y="120" width="16" height="250" rx="8" fill="#E8E0F5"/>
    <ellipse cx="768" cy="128" rx="7" ry="22" fill="none" stroke="#E8E0F5" stroke-width="5"/>
  </g>
  <path d="M600 250 C700 190 820 260 900 380 C960 470 880 520 840 470" fill="none" stroke="#B5E74D" stroke-width="5" stroke-linecap="round" stroke-dasharray="12 10" opacity=".8"/>
  ${star(180, 200, 18, "#B5E74D", 0.75)}
  ${star(1050, 250, 14, "#A45CDD", 0.9)}`,
});

const studio = wrap({
  from: "#1A0F2B",
  to: "#0E0A16",
  glowA: "#7B2CBF",
  glowB: "#B5E74D",
  pat: "#ffffff",
  patOpacity: 0.05,
  body: `
  ${groundShadow(600, 790, 430, 36, 0.5, "#000000")}
  <rect x="120" y="690" width="960" height="64" rx="30" fill="#2B1B44"/>
  <rect x="250" y="620" width="640" height="80" rx="36" fill="#3B2A55"/>
  <g filter="url(#shadow)">
    <!-- machine -->
    <rect x="760" y="250" width="190" height="380" rx="56" fill="#F1EDF9"/>
    <rect x="430" y="230" width="500" height="150" rx="66" fill="#F7F4FC"/>
    <rect x="530" y="352" width="130" height="180" rx="36" fill="#E6E0F2"/>
    <rect x="576" y="512" width="38" height="96" rx="14" fill="#CFC7E0"/>
    <rect x="586" y="596" width="18" height="52" rx="8" fill="#B5E74D"/>
    <circle cx="860" cy="300" r="34" fill="#7B2CBF"/>
    <circle cx="860" cy="300" r="18" fill="#B5E74D"/>
    <rect x="790" y="500" width="130" height="72" rx="24" fill="#E6E0F2"/>
    <circle cx="822" cy="536" r="12" fill="#7B2CBF"/><circle cx="858" cy="536" r="12" fill="#B5E74D"/>
    <!-- spools -->
    ${["#B5E74D", "#F3A3BF", "#A45CDD", "#F4ECDD"].map((c, i) => `<g transform="translate(${600 + i * 54} 196)"><rect x="-17" y="-34" width="34" height="62" rx="10" fill="${c}"/><rect x="-24" y="-44" width="48" height="14" rx="7" fill="#3A2754"/><rect x="-24" y="24" width="48" height="14" rx="7" fill="#3A2754"/></g>`).join("")}
    <!-- thread to needle -->
    <path d="M762 200 C720 260 700 330 660 390" fill="none" stroke="#B5E74D" stroke-width="5" stroke-linecap="round"/>
  </g>
  <!-- hoop with fabric -->
  <g filter="url(#shadow)">
    <rect x="276" y="556" width="420" height="150" rx="54" fill="#7B2CBF"/>
    <rect x="300" y="574" width="372" height="114" rx="40" fill="#FFFDF8"/>
    ${mountainEmblem(486, 630, 42, { bg: "#7B2CBF", ring: "#B5E74D", snow: "#FFFDF8" })}
  </g>
  ${star(190, 260, 20, "#B5E74D", 0.8)}
  ${star(1050, 300, 14, "#A45CDD", 0.9)}
  ${star(1030, 660, 18, "#B5E74D", 0.5)}
  ${star(200, 520, 12, "#A45CDD", 0.8)}`,
});

/* --------------------------------- build -------------------------------- */

const demos = {
  robe,
  towel,
  hoodie_personal: hoodiePersonal,
  tshirts_team: tshirtsTeam,
  polo_corporate: polos,
  hoodie_corporate: hoodieCorporate,
  apron_cafe: apron,
  kids_sweatshirt: kidsSweatshirt,
  metric,
  bunny_towel: bunnyTowel,
  car_pillow: carPillow,
  car_headrest: carHeadrest,
  patch_zab: patchZab,
  patch_name: patchName,
};

async function run() {
  // Demo covers
  for (const [name, svg] of Object.entries(demos)) {
    fs.writeFileSync(path.join(SRC, `${name}.svg`), svg);
    await sharp(Buffer.from(svg)).resize(1000, 750).webp({ quality: 86 }).toFile(path.join(DEMO, `${name}.webp`));
  }
  // Studio & threads (jpg/webp for about page)
  for (const [name, svg] of Object.entries({ studio, threads })) {
    fs.writeFileSync(path.join(SRC, `${name}.svg`), svg);
    await sharp(Buffer.from(svg)).resize(1000, 750).webp({ quality: 86 }).toFile(path.join(PUBLIC, "images", `${name}.webp`));
  }

  // Logo PNG
  await sharp(logo, { density: 384 }).resize(512, 512).png().toFile(path.join(PUBLIC, "logo.png"));
  await sharp(logo, { density: 384 }).resize(256, 256).png().toFile(path.join(APP, "icon.png"));
  await sharp(logo, { density: 384 }).resize(180, 180).png().toFile(path.join(APP, "apple-icon.png"));

  // favicon.ico (PNG inside ICO)
  const icoPng = await sharp(logo, { density: 384 }).resize(64, 64).png().toBuffer();
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header.writeUInt8(64, 6);
  header.writeUInt8(64, 7);
  header.writeUInt8(0, 8);
  header.writeUInt8(0, 9);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(icoPng.length, 14);
  header.writeUInt32LE(22, 18);
  fs.writeFileSync(path.join(APP, "favicon.ico"), Buffer.concat([header, icoPng]));

  // OG image 1200x630
  const logoPng = await sharp(logo, { density: 384 }).resize({ height: 168 }).png().toBuffer();
  const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <linearGradient id="ogbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0A0A0A"/><stop offset="0.6" stop-color="#190B2B"/><stop offset="1" stop-color="#2B1247"/></linearGradient>
      <radialGradient id="ogg1" cx="0.85" cy="0.15" r="0.6"><stop offset="0" stop-color="#7B2CBF" stop-opacity=".75"/><stop offset="1" stop-color="#7B2CBF" stop-opacity="0"/></radialGradient>
      <radialGradient id="ogg2" cx="0.1" cy="1" r="0.55"><stop offset="0" stop-color="#B5E74D" stop-opacity=".32"/><stop offset="1" stop-color="#B5E74D" stop-opacity="0"/></radialGradient>
      <pattern id="ogpat" width="56" height="56" patternUnits="userSpaceOnUse"><path d="M18 18 l10 10 M28 18 l-10 10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".06"/></pattern>
    </defs>
    <rect width="1200" height="630" fill="url(#ogbg)"/>
    <rect width="1200" height="630" fill="url(#ogg1)"/>
    <rect width="1200" height="630" fill="url(#ogg2)"/>
    <rect width="1200" height="630" fill="url(#ogpat)"/>
    <rect x="64" y="76" width="150" height="150" rx="36" fill="#181020" stroke="#7B2CBF" stroke-opacity=".5"/>
    <text x="250" y="155" ${FONT} font-size="72" font-weight="700" fill="#FFFFFF">Своя история</text>
    <text x="252" y="203" ${FONT} font-size="26" font-weight="600" fill="#B5E74D" letter-spacing="1">СТУДИЯ МАШИННОЙ ВЫШИВКИ · ЧИТА</text>
    <rect x="64" y="286" width="1072" height="2" fill="#B5E74D" opacity=".35" stroke-dasharray="10 8"/>
    <text x="64" y="385" ${FONT} font-size="58" font-weight="700" fill="#FFFFFF">Создай свою историю вышивки</text>
    <text x="66" y="446" ${FONT} font-size="28" fill="#CFC7DC">Корпоративная и подарочная вышивка · пошив изделий · ткани</text>
    <g ${FONT} font-size="24" font-weight="700" fill="#0A0A0A">
      <rect x="64" y="500" width="280" height="62" rx="31" fill="#B5E74D"/>
      <text x="204" y="539" text-anchor="middle">3000+ работ</text>
      <rect x="364" y="500" width="250" height="62" rx="31" fill="#FFFFFF" fill-opacity=".08" stroke="#fff" stroke-opacity=".25"/>
      <text x="489" y="539" text-anchor="middle" fill="#FFFFFF">10 лет опыта</text>
      <rect x="634" y="500" width="330" height="62" rx="31" fill="#FFFFFF" fill-opacity=".08" stroke="#fff" stroke-opacity=".25"/>
      <text x="799" y="539" text-anchor="middle" fill="#FFFFFF">Доставка по всей РФ</text>
    </g>
  </svg>`;
  const ogBase = await sharp(Buffer.from(ogSvg)).png().toBuffer();
  await sharp(ogBase)
    .composite([{ input: logoPng, left: 55, top: 67 }])
    .jpeg({ quality: 90 })
    .toFile(path.join(PUBLIC, "og-image.jpg"));

  // Contact sheet for quick visual QA (not shipped)
  const names = Object.keys(demos);
  const sheet = [];
  for (let i = 0; i < names.length; i++) {
    const buf = await sharp(path.join(DEMO, `${names[i]}.webp`)).resize(400, 300).png().toBuffer();
    sheet.push({ input: buf, left: (i % 4) * 400, top: Math.floor(i / 4) * 300 });
  }
  await sharp({ create: { width: 1600, height: 1200, channels: 3, background: "#111111" } })
    .composite(sheet)
    .png()
    .toFile("C:/Users/Админ/AppData/Local/Temp/opencode/demo-sheet.png");

  console.log("Assets generated:", names.length, "demo covers");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
