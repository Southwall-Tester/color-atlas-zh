// Color Atlas ZH · 6-Module Multi-Pool Workbench Engine (100% Static Client-Side)
const POOLS = window.ATLAS_POOLS || [];
const ALL_COLORS = window.ATLAS_COLORS || [];
const NAMING_BANK = (window.ATLAS_INSPIRATION || []).map(item => {
  const rgb = hexToRgb(item.hex);
  return { ...item, rgb, lab: rgbToLab(rgb[0], rgb[1], rgb[2]) };
});

// ======================== Color Math ========================
function hexToRgb(hex) {
  const h = String(hex || '#888888').replace('#', '');
  return [parseInt(h.slice(0,2),16)||0, parseInt(h.slice(2,4),16)||0, parseInt(h.slice(4,6),16)||0];
}
function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
}
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0, l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (mx === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return [h, s * 100, l * 100];
}
function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2*l - 1)) * s;
  const x = c * (1 - Math.abs(((h/60) % 2) - 1));
  const m = l - c/2;
  let r=0, g=0, b=0;
  if (h < 60) [r,g,b] = [c,x,0];
  else if (h < 120) [r,g,b] = [x,c,0];
  else if (h < 180) [r,g,b] = [0,c,x];
  else if (h < 240) [r,g,b] = [0,x,c];
  else if (h < 300) [r,g,b] = [x,0,c];
  else [r,g,b] = [c,0,x];
  return [Math.round((r+m)*255), Math.round((g+m)*255), Math.round((b+m)*255)];
}
function rgbToLab(r, g, b) {
  let [sr, sg, sb] = [r/255, g/255, b/255].map(c => c <= 0.04045 ? c/12.92 : Math.pow((c+0.055)/1.055, 2.4));
  let x = (sr*0.4124564 + sg*0.3575761 + sb*0.1804375) / 0.95047;
  let y = (sr*0.2126729 + sg*0.7151522 + sb*0.0721750) / 1.00000;
  let z = (sr*0.0193339 + sg*0.1191920 + sb*0.9503041) / 1.08883;
  const f = t => t > 0.008856 ? Math.cbrt(t) : (7.787*t + 16/116);
  const fx = f(x), fy = f(y), fz = f(z);
  return [116*fy - 16, 500*(fx - fy), 200*(fy - fz)];
}
function rgbToOklch(r, g, b) {
  const lin = c => { c /= 255; return c <= 0.04045 ? c/12.92 : Math.pow((c+0.055)/1.055, 2.4); };
  const lr = lin(r), lg = lin(g), lb = lin(b);
  const l = Math.cbrt(0.4122214708*lr + 0.5363325363*lg + 0.0514459929*lb);
  const m = Math.cbrt(0.2119034982*lr + 0.6806995451*lg + 0.1073969566*lb);
  const s = Math.cbrt(0.0883024619*lr + 0.2817188376*lg + 0.6299787005*lb);
  const L = 0.2104542553*l + 0.7936177850*m - 0.0040720468*s;
  const a = 1.9779984951*l - 2.4285922050*m + 0.4505937099*s;
  const bk = 0.0259040371*l + 0.7827717662*m - 0.8086757660*s;
  const C = Math.sqrt(a*a + bk*bk);
  const H = C < 0.0001 ? 0 : ((Math.atan2(bk, a) * 180 / Math.PI) + 360) % 360;
  return `oklch(${(L*100).toFixed(1)}% ${C.toFixed(3)} ${H.toFixed(1)})`;
}
function ciede2000(lab1, lab2) {
  const [L1, a1, b1] = lab1, [L2, a2, b2] = lab2;
  const rad = Math.PI / 180, deg = 180 / Math.PI;
  const C1 = Math.sqrt(a1*a1 + b1*b1), C2 = Math.sqrt(a2*a2 + b2*b2);
  const Cbar7 = Math.pow((C1+C2)/2, 7);
  const G = 0.5 * (1 - Math.sqrt(Cbar7 / (Cbar7 + Math.pow(25, 7))));
  const a1p = (1+G)*a1, a2p = (1+G)*a2;
  const C1p = Math.sqrt(a1p*a1p + b1*b1), C2p = Math.sqrt(a2p*a2p + b2*b2);
  const hp = (a, b) => (a === 0 && b === 0) ? 0 : ((Math.atan2(b, a)*deg + 360) % 360);
  const h1p = hp(a1p, b1), h2p = hp(a2p, b2);
  const dLp = L2 - L1, dCp = C2p - C1p;
  let dhp = 0;
  if (C1p * C2p !== 0) {
    const diff = h2p - h1p;
    dhp = Math.abs(diff) <= 180 ? diff : (diff > 180 ? diff - 360 : diff + 360);
  }
  const dHp = 2 * Math.sqrt(C1p*C2p) * Math.sin((dhp/2)*rad);
  const Lbarp = (L1+L2)/2, Cbarp = (C1p+C2p)/2;
  let hbarp = h1p + h2p;
  if (C1p * C2p !== 0) {
    if (Math.abs(h1p - h2p) <= 180) hbarp = (h1p + h2p) / 2;
    else if (h1p + h2p < 360) hbarp = (h1p + h2p + 360) / 2;
    else hbarp = (h1p + h2p - 360) / 2;
  }
  const T = 1 - 0.17*Math.cos((hbarp-30)*rad) + 0.24*Math.cos((2*hbarp)*rad) + 0.32*Math.cos((3*hbarp+6)*rad) - 0.20*Math.cos((4*hbarp-63)*rad);
  const dTheta = 30 * Math.exp(-Math.pow((hbarp-275)/25, 2));
  const Cbarp7 = Math.pow(Cbarp, 7);
  const RC = 2 * Math.sqrt(Cbarp7 / (Cbarp7 + Math.pow(25, 7)));
  const L50sq = Math.pow(Lbarp - 50, 2);
  const SL = 1 + (0.015*L50sq)/Math.sqrt(20+L50sq);
  const SC = 1 + 0.045*Cbarp;
  const SH = 1 + 0.015*Cbarp*T;
  const RT = -Math.sin(2*dTheta*rad)*RC;
  return Math.sqrt(Math.pow(dLp/SL,2) + Math.pow(dCp/SC,2) + Math.pow(dHp/SH,2) + RT*(dCp/SC)*(dHp/SH));
}
function relLuminance(rgb) {
  const [r, g, b] = rgb.map(v => { v /= 255; return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); });
  return 0.2126*r + 0.7152*g + 0.0722*b;
}
function contrastRatio(hex1, hex2) {
  const l1 = relLuminance(hexToRgb(hex1)), l2 = relLuminance(hexToRgb(hex2));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
function bestInk(hex) {
  return contrastRatio(hex, '#111827') >= contrastRatio(hex, '#FFFFFF') ? '#111827' : '#FFFFFF';
}
function wcagBadge(ratio) {
  if (ratio >= 7) return { label: 'AAA', bg: '#dcfce7', fg: '#166534' };
  if (ratio >= 4.5) return { label: 'AA', bg: '#dbeafe', fg: '#1d4ed8' };
  if (ratio >= 3) return { label: 'AA 大字', bg: '#fef3c7', fg: '#92400e' };
  return { label: '对比偏低', bg: '#fee2e2', fg: '#991b1b' };
}
function blendHue(h1, h2, w2) {
  let diff = ((h2 - h1 + 540) % 360) - 180;
  return (h1 + diff * w2 + 360) % 360;
}

// ======================== Indexes ========================
const COLOR_INDEX = ALL_COLORS.map(c => {
  const rgb = c.rgb || hexToRgb(c.hex);
  const hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);
  const lab = rgbToLab(rgb[0], rgb[1], rgb[2]);
  const searchBlob = `${c.code} ${c.pool_name} ${c.sub} ${c.hex} ${c.name} ${c.alt} ${c.desc} ${c.note}`.toLowerCase();
  return { ...c, rgb, hsl, lab, searchBlob };
});
const COLOR_BY_ID = new Map(COLOR_INDEX.map(c => [c.id, c]));
const FELISSIMO_INDEX = COLOR_INDEX.filter(c => c.pool === 'felissimo');

function escHtml(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ======================== Smart Search Engine ========================
function parseColorInput(raw) {
  const s = raw.trim();
  if (!s) return null;
  const hex6 = s.match(/^#?([0-9a-fA-F]{6})$/);
  if (hex6) return hexToRgb('#' + hex6[1]);
  const hex3 = s.match(/^#([0-9a-fA-F]{3})$/);
  if (hex3) return hexToRgb('#' + hex3[1].split('').map(ch => ch + ch).join(''));
  const rgbMatch = s.match(/^(?:rgba?\s*\(\s*)?(\d{1,3})\s*[,\s，]+\s*(\d{1,3})\s*[,\s，]+\s*(\d{1,3})(?:\s*\))?$/i);
  if (rgbMatch) {
    const vals = [Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3])];
    if (vals.every(v => v >= 0 && v <= 255)) return vals;
  }
  return null;
}

const NL_BASE_COLORS = [
  ['蒂芙尼蓝',174,62,64],['雾霾蓝',208,28,56],['克莱因蓝',224,92,46],['牛仔蓝',210,38,48],
  ['薰衣草紫',265,45,72],['薰衣草',265,45,72],['香芋紫',278,38,72],['丁香紫',282,36,70],
  ['烟熏豆沙',354,28,56],['干玫瑰',352,28,58],['樱花粉',348,72,86],['蜜桃粉',10,78,80],
  ['珊瑚粉',8,74,68],['牛油果绿',88,38,54],['橄榄绿',72,36,38],['薄荷绿',156,52,74],
  ['抹茶绿',95,36,52],['鼠尾草绿',138,18,58],['祖母绿',148,72,40],['孔雀蓝',188,78,38],
  ['普鲁士蓝',208,75,25],['藏青',224,52,24],['藏蓝',224,55,26],['宝蓝',222,80,46],
  ['钴蓝',216,82,48],['湖蓝',194,64,56],['天蓝',202,78,66],['冰蓝',194,72,88],
  ['冰青',182,70,90],['水蓝',196,68,74],['海蓝',206,74,48],['靛蓝',236,54,34],
  ['酒红',346,62,30],['勃艮第',344,60,28],['砖红',10,56,44],['陶土',14,46,50],
  ['赤陶',14,52,48],['朱红',8,84,52],['绯红',350,78,52],['枣红',352,54,34],
  ['草莓红',352,78,56],['西瓜红',354,76,60],['番茄红',8,80,54],['玫红',332,78,54],
  ['洋红',324,80,52],['品红',322,82,50],['豆沙',355,30,58],['玫瑰',348,52,62],
  ['珊瑚',10,76,64],['蜜柑',28,90,56],['橘红',14,86,54],['橙红',16,86,54],
  ['橘黄',34,90,58],['橙黄',36,90,58],['奶杏',30,62,84],['杏色',28,70,76],
  ['杏',28,70,76],['鹅黄',50,82,76],['柠檬黄',56,92,62],['明黄',52,92,58],
  ['姜黄',40,72,50],['芥末黄',46,58,46],['土黄',38,48,48],['琥珀',34,76,46],
  ['金色',44,78,54],['香槟',38,44,82],['米白',42,36,92],['奶白',40,42,94],
  ['象牙',42,40,90],['米色',38,34,82],['卡其',38,30,64],['驼色',32,36,56],
  ['焦糖',26,62,44],['肉桂',20,44,48],['奶茶',28,32,70],['咖啡',24,38,30],
  ['可可',20,34,32],['巧克力',22,44,26],['青柠',76,84,52],['草绿',106,56,48],
  ['嫩绿',96,62,68],['翠绿',144,68,44],['松绿',152,42,32],['墨绿',156,48,22],
  ['军绿',78,28,34],['蓝绿',174,58,44],['青绿',164,60,48],['黄绿',82,68,54],
  ['葡萄紫',288,52,42],['紫红',318,62,44],['梅子',326,44,38],['蓝紫',252,56,52],
  ['雪白',200,14,96],['银灰',210,8,76],['炭黑',220,10,16],
  ['红',356,76,52],['粉',346,70,78],['橘',26,88,58],['橙',28,88,56],
  ['黄',50,88,60],['绿',132,52,46],['青',180,62,54],['蓝',212,72,52],
  ['紫',276,52,54],['棕',24,42,38],['褐',22,34,36],['咖',24,36,36],
  ['灰',210,6,58],['白',0,0,96],['黑',220,8,12]
];
const NL_MODIFIER_RE = /(极浅|超浅|非常浅|很浅|很淡|微浅|略浅|偏浅|稍浅|极深|超深|非常深|很深|微深|略深|偏深|稍深|偏暗|很暗|极暗|很亮|极亮|偏亮|高饱和|低饱和|极低饱和|偏灰|带灰|微灰|略灰|很灰|灰调|雾感|雾霾|烟熏|莫兰迪|复古|褪色|奶味|奶油|奶呼呼|马卡龙|荧光|霓虹|鲜艳|明艳|清透|冰透|偏暖|暖调|偏冷|冷调|偏红|带红|偏粉|带粉|偏橘|带橘|偏橙|带橙|偏黄|带黄|偏绿|带绿|偏青|带青|偏蓝|带蓝|偏紫|带紫|偏棕|带棕|一点|带点|浅|淡|深|暗|亮|浓|嫩|暖|冷)/;

function parseNaturalColor(raw, hasExactTextMatches) {
  const s = raw.trim();
  if (!s || s.length < 2 || s.length > 28) return null;
  if (/^[a-zA-Z0-9#\s,().]+$/.test(s)) return null;
  const hasModifier = NL_MODIFIER_RE.test(s);
  if (hasExactTextMatches && !hasModifier) return null;

  let tintColor = null;
  const tintMap = { '红':356,'粉':346,'橘':26,'橙':28,'黄':50,'绿':132,'青':180,'蓝':212,'紫':276,'棕':24 };
  const tintMatch = s.match(/(?:偏|带点|带一点|带|略带|微带)([红粉橘橙黄绿青蓝紫棕])/);
  if (tintMatch) tintColor = tintMap[tintMatch[1]];

  const cleaned = tintMatch ? s.replace(tintMatch[0], '') : s;
  let found = [], scan = cleaned;
  for (const entry of NL_BASE_COLORS) {
    const idx = scan.indexOf(entry[0]);
    if (idx !== -1) {
      found.push({ idx, entry });
      scan = scan.replace(entry[0], ' '.repeat(entry[0].length));
    }
  }
  if (!found.length) return null;
  found.sort((a, b) => b.idx - a.idx);

  let [h, sat, lit] = found[0].entry.slice(1);
  if (found.length >= 2) {
    const [h2, s2, l2] = found[1].entry.slice(1);
    if (found[1].entry[0] === '灰') sat *= 0.45;
    else if (found[1].entry[0] === '白') { lit = Math.min(94, lit + 18); sat *= 0.65; }
    else if (found[1].entry[0] === '黑') lit = Math.max(12, lit - 22);
    else { h = blendHue(h, h2, 0.4); sat = sat*0.6 + s2*0.4; lit = lit*0.6 + l2*0.4; }
  }
  if (tintColor !== null) { h = blendHue(h, tintColor, 0.28); if (sat < 18) sat = 28; }

  if (/(极浅|超浅|非常浅|透白|发白)/.test(s)) { lit = Math.max(lit, 89); sat = Math.min(sat, 58); }
  else if (/(很浅|很淡)/.test(s)) lit = Math.min(88, lit + 22);
  else if (/(微浅|略浅|偏浅|稍浅|偏亮)/.test(s)) lit = Math.min(84, lit + 9);
  else if (/(浅|淡|嫩|轻)/.test(s)) lit = Math.min(85, lit + 16);

  if (/(极深|超深|非常深|午夜|暗夜)/.test(s)) lit = Math.min(lit, 18);
  else if (/(很深|很暗|极暗)/.test(s)) lit = Math.max(14, lit - 22);
  else if (/(微深|略深|偏深|稍深|偏暗)/.test(s)) lit = Math.max(18, lit - 10);
  else if (/(深|暗|浓|沉)/.test(s)) lit = Math.max(16, lit - 16);

  if (/(荧光|霓虹)/.test(s)) { sat = Math.max(sat, 94); lit = Math.max(48, Math.min(64, lit)); }
  else if (/(高饱和|鲜艳|明艳|艳丽|艳)/.test(s)) sat = Math.min(96, sat + 22);
  else if (/(鲜|清亮|明亮|亮)/.test(s)) { sat = Math.min(90, sat + 10); lit = Math.min(82, lit + 6); }

  if (/(很灰|极灰|极低饱和)/.test(s)) sat *= 0.25;
  else if (/(偏灰|带灰|微灰|略灰|灰调|低饱和|雾感|雾霾|烟熏|莫兰迪|复古|褪色|浊|旧)/.test(s)) sat *= 0.45;

  if (/(奶味|奶油|奶呼呼|奶|马卡龙|粉彩|糖霜)/.test(s)) {
    lit = Math.max(76, Math.min(90, lit + 14));
    sat = Math.max(24, Math.min(62, sat * 0.78));
  }
  if (/(清透|冰透|冰)/.test(s)) lit = Math.max(82, Math.min(95, lit + 12));
  if (/(偏暖|暖调|暖)/.test(s) && !s.includes('暖冬')) h = blendHue(h, 28, 0.18);
  else if (/(偏冷|冷调|冷)/.test(s)) h = blendHue(h, 205, 0.18);

  return hslToRgb(h, sat, lit);
}

function fuzzyScore(query, text) {
  if (!query || !text) return 0;
  if (text.includes(query)) return 100 + query.length * 5;
  const qChars = Array.from(query).filter(c => !/[\s，,。的之色]/.test(c));
  if (!qChars.length) return 0;
  let hitChars = 0;
  for (const ch of qChars) if (text.includes(ch)) hitChars++;
  if (hitChars === 0) return 0;
  const charRatio = hitChars / qChars.length;
  let score = charRatio * 45;
  let bigramHits = 0;
  for (let i = 0; i < qChars.length - 1; i++) {
    if (text.includes(qChars[i] + qChars[i+1])) bigramHits++;
  }
  if (qChars.length >= 2) score += (bigramHits / (qChars.length - 1)) * 45;
  return (qChars.length === 1 && hitChars === 1) ? 55 : (charRatio >= 0.5 ? score : 0);
}
function fuzzyMatchCorpus(raw) {
  const q = raw.trim().toLowerCase();
  if (!q || q.length < 2) return null;
  let best = null;
  for (const c of COLOR_INDEX) {
    const s = Math.max(fuzzyScore(q, (c.name||'').toLowerCase())*1.25, fuzzyScore(q, (c.desc||'').toLowerCase()), fuzzyScore(q, (c.alt||'').toLowerCase()));
    if (s > (best ? best.score : 48)) best = { score: s, rgb: c.rgb, hex: c.hex, name: c.name, src: c.pool_name };
  }
  return best;
}

// ======================== Harmony Generator Core ========================
function findNearestInPool(targetRgb, poolList, usedIds) {
  const tLab = rgbToLab(targetRgb[0], targetRgb[1], targetRgb[2]);
  let best = null, bestDe = Infinity;
  for (const c of poolList) {
    if (usedIds.has(c.id)) continue;
    const de = ciede2000(tLab, c.lab);
    if (de < bestDe) { bestDe = de; best = c; }
  }
  return best || poolList[0];
}

function getHarmonyTargets(anchorColor, mode) {
  const [h, s, l] = anchorColor.hsl;
  if (mode === 'analogous') {
    return [
      hslToRgb(h, Math.min(92, s), Math.min(93, Math.max(85, l + 34))),
      anchorColor.rgb,
      hslToRgb(h + 26, Math.min(85, s * 0.92), Math.max(28, Math.min(72, l + 6))),
      hslToRgb(h - 26, Math.min(85, s * 0.88), Math.max(24, Math.min(68, l - 8))),
      hslToRgb(h + 10, Math.min(40, s * 0.5), Math.max(14, Math.min(26, l - 30)))
    ];
  } else if (mode === 'complementary') {
    return [
      hslToRgb(h, Math.min(28, s * 0.4), 93),
      anchorColor.rgb,
      hslToRgb(h + 180, Math.max(42, s * 0.92), Math.max(35, Math.min(62, l))),
      hslToRgb(h + 180, Math.max(24, s * 0.55), 76),
      hslToRgb(h, Math.min(35, s * 0.5), 20)
    ];
  } else if (mode === 'split') {
    return [
      hslToRgb(h, Math.min(24, s * 0.35), 94),
      anchorColor.rgb,
      hslToRgb(h + 150, Math.max(40, s * 0.85), Math.max(36, Math.min(64, l + 4))),
      hslToRgb(h + 210, Math.max(40, s * 0.85), Math.max(36, Math.min(64, l - 4))),
      hslToRgb(h + 180, Math.min(30, s * 0.45), 22)
    ];
  } else if (mode === 'triadic') {
    return [
      hslToRgb(h, Math.min(22, s * 0.3), 94),
      anchorColor.rgb,
      hslToRgb(h + 120, Math.max(38, s * 0.85), Math.max(38, Math.min(66, l))),
      hslToRgb(h + 240, Math.max(38, s * 0.85), Math.max(38, Math.min(66, l))),
      hslToRgb(h, Math.min(28, s * 0.4), 18)
    ];
  } else if (mode === 'morandi') {
    return [
      hslToRgb(h, 14, 90),
      hslToRgb(h, Math.min(28, Math.max(14, s * 0.45)), Math.max(44, Math.min(64, l))),
      hslToRgb(h + 32, 20, 68),
      hslToRgb(h - 38, 18, 52),
      hslToRgb(h + 12, 14, 30)
    ];
  } else if (mode === 'warmcool') {
    const opp = (h >= 0 && h <= 100) || h >= 320 ? 205 : 26;
    return [
      hslToRgb(h, 20, 93),
      anchorColor.rgb,
      hslToRgb(opp, Math.max(45, s * 0.85), 50),
      hslToRgb(opp + 20, 32, 74),
      hslToRgb(opp - 10, 35, 22)
    ];
  }
  return [
    hslToRgb(h, Math.max(12, s * 0.45), 93),
    hslToRgb(h, Math.max(22, s * 0.72), 75),
    anchorColor.rgb,
    hslToRgb(h, Math.min(88, s * 0.95), 38),
    hslToRgb(h, Math.min(75, s * 0.8), 18)
  ];
}

function makeContinuousColor(rgb) {
  const [r, g, b] = rgb.map(v => Math.max(0, Math.min(255, Math.round(v))));
  const hx = rgbToHex(r, g, b);
  const near = findNearestInPool([r, g, b], COLOR_INDEX, new Set());
  return {
    ...near,
    id: `free-${hx.slice(1)}-${Math.random().toString(36).slice(2, 6)}`,
    hex: hx,
    rgb: [r, g, b],
    hsl: rgbToHsl(r, g, b),
    lab: rgbToLab(r, g, b),
    name: near.hex === hx ? near.name : `≈ ${near.name}`,
    snapId: near.hex === hx ? null : near.id,
    snapHex: near.hex === hx ? null : near.hex,
    pool_name: '自由全色域'
  };
}

function getPoolCandidates(poolFilter) {
  if (poolFilter === 'FREE') return null;
  if (poolFilter instanceof Set) {
    const arr = COLOR_INDEX.filter(c => poolFilter.has(c.pool));
    return arr.length ? arr : COLOR_INDEX;
  }
  if (!poolFilter || poolFilter === 'ALL') return COLOR_INDEX;
  const arr = COLOR_INDEX.filter(c => c.pool === poolFilter);
  return arr.length ? arr : COLOR_INDEX;
}

function generateHarmonyPalette(anchorColor, mode, poolFilter, lockedSlots) {
  const targets = getHarmonyTargets(anchorColor, mode);
  if (poolFilter === 'FREE') {
    const result = new Array(5);
    for (let i = 0; i < 5; i++) {
      if (lockedSlots && lockedSlots[i]) result[i] = lockedSlots[i];
      else if (i === 1 && mode !== 'morandi' && mode !== 'monochrome') result[i] = anchorColor;
      else result[i] = makeContinuousColor(targets[i]);
    }
    return result;
  }

  const poolList = getPoolCandidates(poolFilter);
  const candidates = poolList.length >= 5 ? poolList : COLOR_INDEX;

  const used = new Set();
  const result = new Array(5);
  for (let i = 0; i < 5; i++) {
    if (lockedSlots && lockedSlots[i]) {
      result[i] = lockedSlots[i];
      used.add(lockedSlots[i].id);
    }
  }
  for (let i = 0; i < 5; i++) {
    if (!result[i]) {
      const anchorInPool = (poolFilter === 'ALL') || (poolFilter instanceof Set ? poolFilter.has(anchorColor.pool) : anchorColor.pool === poolFilter);
      const picked = (i === 1 && mode !== 'morandi' && mode !== 'monochrome' && !used.has(anchorColor.id) && anchorInPool)
        ? anchorColor
        : findNearestInPool(targets[i], candidates, used);
      result[i] = picked;
      used.add(picked.id);
    }
  }
  return result;
}

// ======================== App State ========================
const FAV_KEY = 'color_atlas_zh_favs_v1';
function loadFavs() {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { colors: [], palettes: [] };
}
let favStore = loadFavs();
function saveFavs() {
  try { localStorage.setItem(FAV_KEY, JSON.stringify(favStore)); } catch (e) {}
  updateFavBadge();
}

let activeTab = 'atlas';
let activePool = 'ALL';
let atlasView = 'grid'; // 'grid' | 'table'
let currentRows = [];
let currentTargetHex = null;
let visibleLimit = 120;
let lastTargetRgb = null;
let lastTargetKey = '';
let lastTopSim = 0;
let genOpen = false;
let genSeedOffset = 0;

// Palette & Lab & Gradient & Forge State
const defaultAnchor = COLOR_INDEX.find(c => c.hex === '#4E8B73') || COLOR_INDEX[0];
let palAnchor = defaultAnchor;
let palMode = 'analogous';
let genPoolState = { free: false, selected: new Set(POOLS.map(p => p.id)) };
let wallPoolState = { free: false, selected: new Set(POOLS.map(p => p.id)) };
function getActiveGenPoolFilter() { return genPoolState.free ? 'FREE' : genPoolState.selected; }
function getActiveWallPoolFilter() { return wallPoolState.free ? 'FREE' : wallPoolState.selected; }
let palLocks = [false, false, false, false, false];
let activePalette = generateHarmonyPalette(palAnchor, palMode, getActiveGenPoolFilter(), null);
let labRotation = 0;
let gradAngle = 135;
let gradType = 'linear';
let gradColors = [activePalette[1].hex, activePalette[2].hex, activePalette[3].hex];
let forgeAnchorHex = activePalette[1].hex;

let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1900);
}
function copyText(text, label) {
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text);
  showToast(label || `已复制：${text}`);
}
function copyHex(hex) { copyText(hex, `已复制色值：${hex}`); }

// ======================== Navigation ========================
function switchTab(tab) {
  activeTab = tab;
  document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.view-section').forEach(s => s.classList.toggle('active', s.id === 'view-' + tab));
  if (tab === 'palettes') renderDailyAndWall();
  else if (tab === 'generator') renderGenerator();
  else if (tab === 'lab') renderStyleLab();
  else if (tab === 'naming') renderNamingStudio();
  else if (tab === 'cmf') { if (!cmfItems.length) initCmfFromPalette(); renderCmf(); }
  else if (tab === 'gradients') renderGradients();
  else if (tab === 'forge') renderThemeForge();
  else if (tab === 'terminal') renderTerminal();
  else if (tab === 'favorites') renderFavorites();
}

function sendColorTo(id, targetTab) {
  const c = COLOR_BY_ID.get(id);
  if (!c) return;
  palAnchor = c;
  palLocks = [false, true, false, false, false];
  const locked = [null, c, null, null, null];
  activePalette = generateHarmonyPalette(c, palMode, getActiveGenPoolFilter(), locked);
  gradColors = [activePalette[1].hex, activePalette[2].hex, activePalette[3].hex];
  forgeAnchorHex = c.hex;
  cmfItems = [];
  switchTab(targetTab);
  showToast(`已载入「${c.name}」(${c.hex})`);
}

function toggleFavColor(id) {
  const idx = favStore.colors.indexOf(id);
  if (idx >= 0) { favStore.colors.splice(idx, 1); showToast('已取消收藏'); }
  else { favStore.colors.unshift(id); showToast('已加入收藏夹'); }
  saveFavs();
  if (activeTab === 'atlas') renderRowsSlice();
  if (activeTab === 'favorites') renderFavorites();
}

function updateFavBadge() {
  const el = document.getElementById('favBadge');
  if (el) el.textContent = String(favStore.colors.length + favStore.palettes.length);
}

// ======================== Tab 1: Atlas ========================
function initPools() {
  const bar = document.getElementById('poolBar');
  const allBtn = `<button type="button" class="pool-pill active" data-pool="ALL" onclick="selectPool('ALL')">全部色池 <span class="cnt">${COLOR_INDEX.length}</span></button>`;
  const poolBtns = POOLS.map(p => `<button type="button" class="pool-pill" data-pool="${p.id}" onclick="selectPool('${p.id}')">${escHtml(p.name)} <span class="cnt">${p.count}</span></button>`).join('');
  bar.innerHTML = allBtn + poolBtns;

  renderPoolPopover('gen');
  renderPoolPopover('wall');
  rebuildSubSelect();
}

function togglePoolPopover(which, ev) {
  if (ev) ev.stopPropagation();
  const pop = document.getElementById(which + 'PoolPop');
  const other = document.getElementById((which === 'gen' ? 'wall' : 'gen') + 'PoolPop');
  if (other) other.classList.remove('open');
  if (pop) pop.classList.toggle('open');
}

function renderPoolPopover(which) {
  const st = which === 'gen' ? genPoolState : wallPoolState;
  const btn = document.getElementById(which + 'PoolBtn');
  const pop = document.getElementById(which + 'PoolPop');
  if (btn) {
    if (st.free) btn.textContent = '色池：完全不限制（全色域） ▾';
    else if (st.selected.size === POOLS.length) btn.textContent = `色池：全部 ${POOLS.length} 池 ▾`;
    else if (st.selected.size === 0) btn.textContent = '色池：未选（默认全池） ▾';
    else if (st.selected.size === 1) {
      const only = POOLS.find(p => st.selected.has(p.id));
      btn.textContent = `色池：${only ? only.name : '1 池'} ▾`;
    } else btn.textContent = `色池：已勾 ${st.selected.size} 池 ▾`;
  }
  if (!pop) return;
  pop.innerHTML = `
    <label class="pool-free-opt">
      <input type="checkbox" ${st.free ? 'checked' : ''} onchange="setPoolFreeMode('${which}', this.checked)">
      <span>🌈 完全不限制（自由连续全色域）</span>
    </label>
    <div class="pool-pop-head">
      <span style="font-size:0.78rem;color:var(--muted);">勾选任意个色池（共 ${POOLS.length} 池）</span>
      <div style="display:flex;gap:5px;">
        <button type="button" class="act-btn" onclick="selectAllPools('${which}', true)">全选</button>
        <button type="button" class="act-btn" onclick="selectAllPools('${which}', false)">清空</button>
      </div>
    </div>
    <div class="pool-pop-list" style="opacity:${st.free ? '0.45' : '1'};">
      ${POOLS.map(p => `
        <label class="pool-chk">
          <input type="checkbox" ${st.selected.has(p.id) ? 'checked' : ''} onchange="togglePoolCheck('${which}', '${p.id}', this.checked)">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(p.name)}</span>
        </label>`).join('')}
    </div>`;
}

function setPoolFreeMode(which, isFree) {
  const st = which === 'gen' ? genPoolState : wallPoolState;
  st.free = Boolean(isFree);
  renderPoolPopover(which);
  if (which === 'gen') regeneratePalette(false);
  else refreshPaletteWall();
}

function selectAllPools(which, all) {
  const st = which === 'gen' ? genPoolState : wallPoolState;
  st.free = false;
  st.selected = all ? new Set(POOLS.map(p => p.id)) : new Set();
  renderPoolPopover(which);
  if (which === 'gen') regeneratePalette(false);
  else refreshPaletteWall();
}

function togglePoolCheck(which, poolId, checked) {
  const st = which === 'gen' ? genPoolState : wallPoolState;
  st.free = false;
  if (checked) st.selected.add(poolId);
  else st.selected.delete(poolId);
  renderPoolPopover(which);
  if (which === 'gen') regeneratePalette(false);
  else refreshPaletteWall();
}

function selectPool(poolId) {
  activePool = poolId;
  document.querySelectorAll('.pool-pill').forEach(b => b.classList.toggle('active', b.dataset.pool === poolId));
  const descEl = document.getElementById('poolDesc');
  const meta = POOLS.find(p => p.id === poolId);
  const tip = '<span style="float:right;color:var(--muted);font-size:0.78rem;">💡 左键卡片预览高清色卡 · 右键复制色号</span>';
  descEl.style.display = 'block';
  if (meta) {
    descEl.innerHTML = `${tip}<strong>${escHtml(meta.name)}</strong>（${escHtml(meta.en)} · ${meta.count} 色）：${escHtml(meta.desc)}`;
  } else {
    descEl.innerHTML = `<strong>全部 13 大色池</strong>（共 ${COLOR_INDEX.length} 色）${tip}`;
  }
  rebuildSubSelect();
  renderAtlas();
}

function rebuildSubSelect() {
  const sel = document.getElementById('subSelect');
  const prev = sel.value;
  const poolRows = activePool === 'ALL' ? COLOR_INDEX : COLOR_INDEX.filter(c => c.pool === activePool);
  const subs = [], seen = new Set();
  for (const c of poolRows) {
    if (c.sub && !seen.has(c.sub)) { seen.add(c.sub); subs.push(c.sub); }
  }
  sel.innerHTML = `<option value="">全部分类 (${subs.length})</option>` + subs.map(s => `<option value="${escHtml(s)}">${escHtml(s)}</option>`).join('');
  if (seen.has(prev)) sel.value = prev;
}

function setAtlasView(mode) {
  atlasView = mode;
  document.getElementById('viewTableBtn').classList.toggle('active', mode === 'table');
  document.getElementById('viewGridBtn').classList.toggle('active', mode === 'grid');
  document.getElementById('tableWrap').style.display = mode === 'table' ? 'block' : 'none';
  document.getElementById('galleryGrid').style.display = mode === 'grid' ? 'grid' : 'none';
  renderRowsSlice();
}

function sendTargetToNaming() {
  if (!lastTargetRgb) return;
  namingHex = rgbToHex(...lastTargetRgb);
  switchTab('naming');
}

function shortQuote(c) {
  if (c.pool === 'pantone_coy' && c.desc) return c.desc;
  const txt = c.poem || c.desc || '';
  const idx = txt.lastIndexOf('——');
  return (idx > 0 ? txt.slice(0, idx) : txt).trim();
}

function renderRowsSlice() {
  const slice = currentRows.slice(0, visibleLimit);
  const isMatch = Boolean(currentTargetHex);
  const favSet = new Set(favStore.colors);

  if (atlasView === 'table') {
    const tbody = document.getElementById('tableBody');
    if (!slice.length) {
      tbody.innerHTML = '<tr><td colspan="10" class="empty-state">没有找到匹配的颜色。试试输入色值（如 <code>#4E8B73</code>）、中文描述（如 <code>偏灰的浅蓝绿</code>）或切换为「全部色池」。</td></tr>';
    } else {
      tbody.innerHTML = slice.map((c, idx) => {
      const sw = isMatch
          ? `<div class="compare-swatch" onclick="previewColorCard('${c.id}')" oncontextmenu="event.preventDefault();copyHex('${c.hex}')" title="左键预览色卡 · 右键复制 ${c.hex}"><span style="background:${currentTargetHex}"></span><span style="background:${c.hex}"></span></div>`
          : `<div class="swatch" style="background:${c.hex}" onclick="previewColorCard('${c.id}')" oncontextmenu="event.preventDefault();copyHex('${c.hex}')" title="左键预览色卡 · 右键复制 ${c.hex}"></div>`;
        const isFav = favSet.has(c.id);
        return `<tr>
          <td class="col-rank match-only">${isMatch ? `<span class="rank-pill ${idx===0?'top1':''}">#${idx+1}</span>` : ''}</td>
          <td class="col-sim match-only">${isMatch ? `<span class="sim-score">${c.sim.toFixed(1)}%</span><span class="sim-de">ΔE ${c.de.toFixed(2)}</span>` : ''}</td>
          <td><span class="pool-badge pool-${c.pool}">${escHtml(c.pool_name)}</span></td>
          <td style="color:var(--subtext);font-size:0.81rem;white-space:nowrap;">${escHtml(c.sub)}</td>
          <td>${sw}</td>
          <td onclick="copyHex('${c.hex}')" style="white-space:nowrap;">
            <span class="hex-main">${c.hex}</span>
            <span class="rgb-sub">rgb(${c.rgb[0]},${c.rgb[1]},${c.rgb[2]})</span>
          </td>
          <td style="font-weight:600;">${escHtml(c.name)}</td>
          <td style="color:var(--subtext);font-size:0.81rem;">${escHtml(c.alt)}</td>
          <td style="font-size:0.83rem;" title="${escHtml(c.poem || c.desc)}">${escHtml(shortQuote(c))}</td>
          <td class="col-actions">
            <button class="act-btn" onclick="sendColorTo('${c.id}','generator')" title="以此色生成5色配色">配色</button>
            <button class="act-btn" onclick="sendColorTo('${c.id}','lab')" title="放进网页/PPT/海报试色">试色</button>
            <button class="act-btn" onclick="exportColorCardPNG('${c.id}')" title="导出高清色卡 PNG">存图</button>
            <button class="act-btn ${isFav?'faved':''}" onclick="toggleFavColor('${c.id}')" title="收藏">${isFav?'★':'☆'}</button>
          </td>
        </tr>`;
      }).join('');
    }
  } else {
    const grid = document.getElementById('galleryGrid');
    if (!slice.length) {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;">没有找到匹配的颜色。</div>';
    } else {
      grid.innerHTML = slice.map(c => {
        const isFav = favSet.has(c.id);
        return `<div class="color-card" oncontextmenu="event.preventDefault();copyHex('${c.hex}')">
          <div class="color-card-top" style="background:${c.hex}" onclick="previewColorCard('${c.id}')" title="左键预览高清色卡 · 右键复制 ${c.hex}">
            <span class="color-card-hex">${c.hex}</span>
            ${isMatch ? `<span class="color-card-sim">${c.sim.toFixed(1)}%</span>` : ''}
          </div>
          <div class="color-card-body" onclick="previewColorCard('${c.id}')" title="左键预览高清色卡 · 右键复制 ${c.hex}">
            <div class="color-card-name">
              <span>${escHtml(c.name)}</span>
              <span class="pool-badge pool-${c.pool}">${escHtml(c.pool_name)}</span>
            </div>
            <div class="color-card-alt">${escHtml(c.alt || c.sub)}</div>
            <div class="color-card-desc" title="${escHtml(c.poem || c.desc)}">${escHtml(shortQuote(c))}</div>
            <div class="color-card-actions" onclick="event.stopPropagation()">
              <button class="act-btn" onclick="sendColorTo('${c.id}','generator')">🧩 配色</button>
              <button class="act-btn" onclick="sendColorTo('${c.id}','lab')">🖼️ 试色</button>
              <button class="act-btn" onclick="exportColorCardPNG('${c.id}')">📥 存图</button>
              <button class="act-btn ${isFav?'faved':''}" onclick="toggleFavColor('${c.id}')">${isFav?'★':'☆'}</button>
            </div>
          </div>
        </div>`;
      }).join('');
    }
  }

  const wrap = document.getElementById('loadMoreWrap');
  if (currentRows.length > visibleLimit) {
    wrap.style.display = 'block';
    document.getElementById('loadMoreBtn').textContent = `显示更多（已显示 ${visibleLimit} / ${currentRows.length} 色）`;
  } else {
    wrap.style.display = 'none';
  }
}

function loadMoreRows() { visibleLimit += 200; renderRowsSlice(); }

function renderAtlas() {
  const rawQ = document.getElementById('searchInput').value.trim();
  const subVal = document.getElementById('subSelect').value;
  visibleLimit = 120;

  const pool = COLOR_INDEX.filter(c => {
    const matchPool = activePool === 'ALL' || c.pool === activePool;
    const matchSub = !subVal || c.sub === subVal;
    return matchPool && matchSub;
  });

  const q = rawQ.toLowerCase();
  const literalFiltered = q ? pool.filter(c => c.searchBlob.includes(q)) : pool;

  const exactRgb = parseColorInput(rawQ);
  const hasModifier = NL_MODIFIER_RE.test(rawQ);
  const rawNlRgb = exactRgb ? null : parseNaturalColor(rawQ, literalFiltered.length > 0);
  const rawFuzzyHit = (!exactRgb && literalFiltered.length === 0) ? fuzzyMatchCorpus(rawQ) : null;
  const preferFuzzy = rawFuzzyHit && (rawFuzzyHit.score >= 110 || (rawFuzzyHit.score >= 85 && !hasModifier));
  const fuzzyHit = preferFuzzy ? rawFuzzyHit : (!rawNlRgb ? rawFuzzyHit : null);
  const nlRgb = preferFuzzy ? null : rawNlRgb;
  const parsedRgb = exactRgb || nlRgb || (fuzzyHit ? fuzzyHit.rgb : null);

  const table = document.getElementById('mainTable');
  const strip = document.getElementById('matchStrip');
  const swatchHeader = document.getElementById('swatchHeader');

  if (parsedRgb) {
    const [ri, gi, bi] = parsedRgb.map(v => Math.round(v));
    const targetHex = rgbToHex(ri, gi, bi);
    currentTargetHex = targetHex;
    document.getElementById('rgbPicker').value = targetHex.toLowerCase();
    const targetLab = rgbToLab(ri, gi, bi);
    currentRows = pool.map(c => {
      const de = ciede2000(targetLab, c.lab);
      const sim = Math.max(0, Math.min(100, 100 * Math.exp(-de / 32)));
      return { ...c, de, sim };
    }).sort((a, b) => a.de - b.de);

    table.classList.add('match-mode');
    swatchHeader.textContent = '目标 / 候选';
    strip.style.display = 'flex';
    let prefix = '目标色：';
    if (nlRgb) prefix = `语义解析“${escHtml(rawQ)}” → `;
    else if (fuzzyHit) prefix = `全库反查“${escHtml(rawQ)}” ≈ 「${escHtml(fuzzyHit.name)}」(${escHtml(fuzzyHit.src)}) → `;
    document.getElementById('targetChip').innerHTML = `<span class="target-dot" style="background:${targetHex}"></span>${prefix}RGB(${ri}, ${gi}, ${bi}) · ${targetHex}`;
    document.getElementById('countStats').textContent = `相似度排序：${currentRows.length} 色`;

    lastTargetRgb = [ri, gi, bi];
    lastTopSim = currentRows.length ? currentRows[0].sim : 0;
  } else {
    currentTargetHex = null;
    currentRows = literalFiltered;
    table.classList.remove('match-mode');
    swatchHeader.textContent = '色块';
    strip.style.display = 'none';
    lastTargetRgb = null;
    lastTargetKey = '';
    document.getElementById('countStats').textContent = `显示 ${currentRows.length} / ${COLOR_INDEX.length} 色`;
  }
  renderRowsSlice();
}

function onPickerChange() {
  const hex = document.getElementById('rgbPicker').value;
  const [r, g, b] = hexToRgb(hex);
  document.getElementById('searchInput').value = `rgb(${r}, ${g}, ${b})`;
  renderAtlas();
}
function exitMatchMode() { document.getElementById('searchInput').value = ''; renderAtlas(); }
function resetAll() {
  document.getElementById('searchInput').value = '';
  document.getElementById('subSelect').value = '';
  selectPool('ALL');
}

// ======================== Tab 2: Palette Generator ========================
const PAL_ROLES = ['浅底色 · Surface', '主色 · Primary', '辅色 · Secondary', '点缀色 · Accent', '深字色 · Ink'];

function renderGenerator() {
  document.getElementById('genAnchorPicker').value = palAnchor.hex.toLowerCase();
  document.getElementById('genModeSelect').value = palMode;
  renderPoolPopover('gen');

  const strip = document.getElementById('paletteStrip');
  strip.innerHTML = activePalette.map((c, idx) => {
    const ink = bestInk(c.hex);
    const locked = palLocks[idx];
    return `<div class="pal-col">
      <label class="pal-swatch" style="background:${c.hex};color:${ink};position:relative;" title="左键微调此色 · 右键复制 ${c.hex}" oncontextmenu="event.preventDefault();copyHex('${c.hex}')">
        <span class="pal-role" style="background:${ink==='#FFFFFF'?'rgba(0,0,0,0.26)':'rgba(255,255,255,0.68)'};color:${ink}">${PAL_ROLES[idx]}</span>
        <div style="font-family:Consolas,monospace;font-size:0.78rem;opacity:0.88;">${rgbToOklch(c.rgb[0], c.rgb[1], c.rgb[2])}</div>
        <input type="color" value="${c.hex.toLowerCase()}" style="position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;" oninput="editPalSlot(${idx}, this.value)">
      </label>
      <div class="pal-meta">
        <div class="pal-name">${escHtml(c.name)}${c.snapHex ? ` <button class="act-btn" style="padding:1px 6px;font-size:0.7rem;" onclick="snapPalSlot(${idx})" title="吸附到最相近标准色 ${c.snapHex}">吸附</button>` : ''}</div>
        <div class="pal-hex">${c.hex} · <span class="pool-badge pool-${c.pool}">${escHtml(c.pool_name)}</span></div>
        <div class="pal-actions">
          <button class="act-btn ${locked?'faved':''}" onclick="togglePalLock(${idx})">${locked?'🔒 已锁定':'🔓 锁定'}</button>
          <button class="act-btn" ${locked?'disabled style="opacity:0.45;cursor:not-allowed;" title="已锁定，解锁后可换色"':''} onclick="rerollSingleSlot(${idx})">🎲 换此色</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function onGenControlsChange() {
  palMode = document.getElementById('genModeSelect').value;
  regeneratePalette(false);
}
function onGenAnchorPick() {
  const hex = document.getElementById('genAnchorPicker').value;
  const rgb = hexToRgb(hex);
  const pf = getActiveGenPoolFilter();
  if (pf === 'FREE') {
    palAnchor = makeContinuousColor(rgb);
  } else {
    palAnchor = findNearestInPool(rgb, getPoolCandidates(pf), new Set());
  }
  palLocks[1] = false;
  regeneratePalette(false);
}
function pickAnchorHarmoniousWithLocked(lockedColor, mode, pf) {
  const [lh, ls, ll] = lockedColor.hsl;
  let targetH = lh;
  if (mode === 'analogous') targetH = lh + (Math.random() * 52 - 26);
  else if (mode === 'complementary') targetH = lh + (Math.random() > 0.5 ? 180 : 0) + (Math.random() * 24 - 12);
  else if (mode === 'split') targetH = lh + (Math.random() > 0.5 ? 150 : 210) + (Math.random() * 20 - 10);
  else if (mode === 'triadic') targetH = lh + (Math.random() > 0.5 ? 120 : 240) + (Math.random() * 20 - 10);
  else if (mode === 'morandi') targetH = lh + (Math.random() * 64 - 32);
  else if (mode === 'warmcool') targetH = ((lh >= 0 && lh <= 100) || lh >= 320 ? 205 : 26) + (Math.random() * 30 - 15);
  else targetH = lh + (Math.random() * 14 - 7); // monochrome

  const targetS = mode === 'morandi' ? (16 + Math.random() * 18) : Math.max(25, Math.min(82, ls + (Math.random() * 26 - 13)));
  const targetL = 38 + Math.random() * 24;
  const targetRgb = hslToRgb(targetH, targetS, targetL);
  if (pf === 'FREE') return makeContinuousColor(targetRgb);
  const list = getPoolCandidates(pf);
  const tLab = rgbToLab(...targetRgb);
  const ranked = list
    .filter(c => c.id !== lockedColor.id)
    .map(c => ({ c, de: ciede2000(tLab, c.lab) }))
    .sort((a, b) => a.de - b.de)
    .slice(0, 18);
  return ranked.length ? ranked[Math.floor(Math.random() * ranked.length)].c : list[Math.floor(Math.random() * list.length)];
}

function regeneratePalette(randomAnchor) {
  const pf = getActiveGenPoolFilter();
  const lockedIdx = palLocks.findIndex(Boolean);
  if (randomAnchor && !palLocks[1]) {
    if (lockedIdx !== -1) {
      // Respect locked slot: pick a new anchor harmonious with the locked color!
      palAnchor = pickAnchorHarmoniousWithLocked(activePalette[lockedIdx], palMode, pf);
    } else if (pf === 'FREE') {
      const rh = Math.random() * 360;
      const rs = 28 + Math.random() * 58;
      const rl = 34 + Math.random() * 34;
      palAnchor = makeContinuousColor(hslToRgb(rh, rs, rl));
    } else {
      const list = getPoolCandidates(pf);
      palAnchor = list[Math.floor(Math.random() * list.length)];
    }
  }
  const lockedSlots = activePalette.map((c, i) => palLocks[i] ? c : null);
  activePalette = generateHarmonyPalette(palAnchor, palMode, pf, lockedSlots);
  gradColors = [activePalette[1].hex, activePalette[2].hex, activePalette[3].hex];
  forgeAnchorHex = activePalette[1].hex;
  cmfItems = [];
  renderGenerator();
}
function togglePalLock(idx) {
  palLocks[idx] = !palLocks[idx];
  renderGenerator();
}
function snapPalSlot(idx) {
  const cur = activePalette[idx];
  if (!cur || !cur.snapId) return;
  const exact = COLOR_BY_ID.get(cur.snapId);
  if (!exact) return;
  activePalette[idx] = exact;
  if (idx === 1) { palAnchor = exact; forgeAnchorHex = exact.hex; }
  gradColors = [activePalette[1].hex, activePalette[2].hex, activePalette[3].hex];
  cmfItems = [];
  renderGenerator();
  showToast(`已吸附到「${exact.name}」(${exact.hex})`);
}

function editPalSlot(idx, hexVal) {
  const hx = hexVal.toUpperCase();
  const rgb = hexToRgb(hx);
  const near = findNearestInPool(rgb, COLOR_INDEX, new Set());
  activePalette[idx] = { ...near, hex: hx, rgb, hsl: rgbToHsl(...rgb), lab: rgbToLab(...rgb), name: near.hex === hx ? near.name : `≈ ${near.name}`, snapId: near.hex === hx ? null : near.id, snapHex: near.hex === hx ? null : near.hex };
  if (idx === 1) { palAnchor = activePalette[1]; forgeAnchorHex = hx; }
  gradColors = [activePalette[1].hex, activePalette[2].hex, activePalette[3].hex];
  cmfItems = [];
  if (activeTab === 'lab') renderStyleLab();
  else renderGenerator();
}

function rerollSingleSlot(idx) {
  if (palLocks[idx]) return;
  const pf = getActiveGenPoolFilter();
  const targets = getHarmonyTargets(palAnchor, palMode);
  if (pf === 'FREE') {
    const [th, ts, tl] = rgbToHsl(...targets[idx]);
    const jh = th + (Math.random() * 28 - 14);
    const js = Math.max(4, Math.min(96, ts + (Math.random() * 20 - 10)));
    const jl = Math.max(8, Math.min(96, tl + (Math.random() * 14 - 7)));
    activePalette[idx] = makeContinuousColor(hslToRgb(jh, js, jl));
    if (idx === 1) { palAnchor = activePalette[1]; forgeAnchorHex = activePalette[1].hex; }
    gradColors = [activePalette[1].hex, activePalette[2].hex, activePalette[3].hex];
    cmfItems = [];
    renderGenerator();
    return;
  }
  const poolList = getPoolCandidates(pf);
  const list = poolList.length >= 10 ? poolList : COLOR_INDEX;
  const used = new Set(activePalette.map(c => c.id));
  const tLab = rgbToLab(...targets[idx]);
  // Rank candidates by CIEDE2000 to the harmony target for this role, then pick randomly from Top 25
  const ranked = list
    .filter(c => !used.has(c.id))
    .map(c => ({ c, de: ciede2000(tLab, c.lab) }))
    .sort((a, b) => a.de - b.de)
    .slice(0, 25);
  if (ranked.length) {
    activePalette[idx] = ranked[Math.floor(Math.random() * ranked.length)].c;
    if (idx === 1) { palAnchor = activePalette[1]; forgeAnchorHex = activePalette[1].hex; }
    gradColors = [activePalette[1].hex, activePalette[2].hex, activePalette[3].hex];
    cmfItems = [];
    renderGenerator();
  }
}
function saveCurrentPalette() {
  const entry = {
    id: 'pal-' + Date.now(),
    name: `${activePalette[1].name} · ${palMode}`,
    colors: activePalette.map(c => ({ id: c.id, name: c.name, hex: c.hex, pool_name: c.pool_name }))
  };
  favStore.palettes.unshift(entry);
  saveFavs();
  showToast(`已收藏色板「${entry.name}」`);
}
function copyPaletteCSS() {
  const vars = ['--color-surface','--color-primary','--color-secondary','--color-accent','--color-ink'];
  const css = `:root {\n` + activePalette.map((c, i) => `  ${vars[i]}: ${c.hex}; /* ${c.name} · ${c.pool_name} */`).join('\n') + `\n}`;
  copyText(css, '已复制 5 色 CSS 变量');
}
function copyPaletteJSON() {
  const txt = JSON.stringify(activePalette.map(c => ({ name: c.name, hex: c.hex, pool: c.pool_name })), null, 2);
  copyText(txt, '已复制 5 色 JSON');
}

// ======================== Tab 3: Style Lab ========================
function getLabRoles() {
  const p = activePalette;
  const rot = labRotation % 3;
  const bg = rot === 0 ? p[0].hex : (rot === 1 ? '#FFFFFF' : p[4].hex);
  const fg = bestInk(bg);
  const primary = p[1].hex;
  const secondary = p[2].hex;
  const accent = p[3].hex;
  const ink = p[4].hex;
  return { bg, fg, primary, secondary, accent, ink, p };
}

function rotateLabRoles() {
  labRotation = (labRotation + 1) % 3;
  renderStyleLab();
}

function renderStyleLab() {
  const { bg, fg, primary, secondary, accent, ink, p } = getLabRoles();
  const priInk = bestInk(primary);
  const accInk = bestInk(accent);

  document.getElementById('labPaletteChips').innerHTML = p.map((c, idx) =>
    `<label class="dom-chip" style="position:relative;" title="左键微调此色 · 右键复制 ${c.hex}" oncontextmenu="event.preventDefault();copyHex('${c.hex}')"><span class="dom-dot" style="background:${c.hex}"></span>${escHtml(c.name)} ${c.hex}<input type="color" value="${c.hex.toLowerCase()}" style="position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;" oninput="editPalSlot(${idx}, this.value)"></label>`
  ).join('');

  // 1. Web Landing Page
  document.getElementById('labWeb').innerHTML = `
    <div style="background:${bg};color:${fg};border-radius:10px;padding:20px;border:1px solid rgba(0,0,0,0.08);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;font-size:0.78rem;">
        <strong style="color:${primary};font-size:0.9rem;">● ${escHtml(p[1].name)} STUDIO</strong>
        <div style="display:flex;gap:12px;opacity:0.75;"><span>作品集</span><span>色卡库</span><span>关于</span></div>
      </div>
      <div style="display:inline-block;padding:2px 9px;border-radius:999px;background:${accent};color:${accInk};font-size:0.72rem;font-weight:700;margin-bottom:8px;">${escHtml(p[1].pool_name)} · 东方色彩方案</div>
      <h3 style="margin:0 0 8px;font-size:1.35rem;line-height:1.25;">把「${escHtml(p[1].name)}」放进真实界面里试色</h3>
      <p style="margin:0 0 16px;font-size:0.83rem;opacity:0.82;">辅色 ${escHtml(p[2].name)} 与点缀色 ${escHtml(p[3].name)} 共同构成层次，告别孤立看色块的误判。</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <span style="padding:8px 16px;border-radius:8px;background:${primary};color:${priInk};font-weight:600;font-size:0.82rem;">主操作按钮</span>
        <span style="padding:8px 16px;border-radius:8px;border:1.5px solid ${secondary};color:${fg};font-weight:600;font-size:0.82rem;">次级按钮</span>
      </div>
    </div>`;

  // 2. PPT Slide
  document.getElementById('labSlide').innerHTML = `
    <div style="background:${bg};color:${fg};border-radius:10px;overflow:hidden;border:1px solid rgba(0,0,0,0.08);display:grid;grid-template-columns:12px 1fr;">
      <div style="background:linear-gradient(180deg, ${primary}, ${secondary}, ${accent});"></div>
      <div style="padding:20px;">
        <div style="font-size:0.72rem;letter-spacing:0.08em;text-transform:uppercase;color:${primary};font-weight:700;">ANNUAL DESIGN REPORT · 2026</div>
        <h3 style="margin:6px 0 12px;font-size:1.25rem;">${escHtml(p[1].name)}与${escHtml(p[2].name)}的视觉秩序</h3>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
          <div style="background:${primary};color:${priInk};padding:12px;border-radius:8px;"><div style="font-size:1.2rem;font-weight:800;">94.2%</div><div style="font-size:0.72rem;opacity:0.85;">视觉辨识度</div></div>
          <div style="background:${secondary};color:${bestInk(secondary)};padding:12px;border-radius:8px;"><div style="font-size:1.2rem;font-weight:800;">${POOLS.length} 池</div><div style="font-size:0.72rem;opacity:0.85;">跨文化色库</div></div>
          <div style="background:${accent};color:${accInk};padding:12px;border-radius:8px;"><div style="font-size:1.2rem;font-weight:800;">${COLOR_INDEX.length.toLocaleString()}</div><div style="font-size:0.72rem;opacity:0.85;">标准命名色</div></div>
        </div>
      </div>
    </div>`;

  // 3. Editorial Poster / Cover
  document.getElementById('labPoster').innerHTML = `
    <div style="background:linear-gradient(135deg, ${primary} 0%, ${secondary} 100%);color:${priInk};border-radius:12px;padding:24px;position:relative;overflow:hidden;min-height:220px;display:flex;flex-direction:column;justify-content:space-between;">
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.76rem;opacity:0.9;">
        <span>COLOR ATLAS · 封面试色</span>
        <span style="padding:2px 8px;border-radius:999px;background:${accent};color:${accInk};font-weight:700;">${p[1].hex}</span>
      </div>
      <div>
        <div style="font-size:1.65rem;font-weight:800;letter-spacing:0.04em;margin-bottom:6px;">${escHtml(p[1].name)}</div>
        <div style="font-size:0.84rem;opacity:0.92;">${escHtml(p[1].desc || p[1].alt)}</div>
      </div>
      <div style="display:flex;gap:6px;margin-top:14px;">
        ${p.map(c => `<span style="width:22px;height:22px;border-radius:50%;background:${c.hex};border:2px solid rgba(255,255,255,0.75);"></span>`).join('')}
      </div>
    </div>`;

  // 4. WCAG Contrast Matrix
  const pairs = [
    { title: '浅底 + 深字', bg: p[0].hex, fg: p[4].hex },
    { title: '浅底 + 主色字', bg: p[0].hex, fg: p[1].hex },
    { title: '主色按钮 + 自动字', bg: p[1].hex, fg: priInk },
    { title: '辅色卡片 + 自动字', bg: p[2].hex, fg: bestInk(p[2].hex) },
    { title: '点缀徽章 + 自动字', bg: p[3].hex, fg: accInk },
    { title: '深底 + 浅底字', bg: p[4].hex, fg: p[0].hex }
  ];
  document.getElementById('labContrast').innerHTML = `<div class="contrast-grid">` + pairs.map(pr => {
    const r = contrastRatio(pr.bg, pr.fg);
    const b = wcagBadge(r);
    return `<div class="contrast-card" style="background:${pr.bg};color:${pr.fg};">
      <div style="font-weight:700;font-size:0.86rem;">${pr.title}</div>
      <div style="font-size:0.75rem;opacity:0.85;font-family:Consolas,monospace;">${pr.fg} on ${pr.bg}</div>
      <div style="margin-top:4px;display:flex;align-items:center;gap:6px;">
        <span class="wcag-pill" style="background:${b.bg};color:${b.fg};">${b.label}</span>
        <span style="font-size:0.75rem;font-weight:700;font-family:Consolas,monospace;">${r.toFixed(2)}:1</span>
      </div>
    </div>`;
  }).join('') + `</div>`;
}

// ======================== Tab 3.5: CMF Design Studio ========================
const CMF_TEXTURES = [
  { id: 'plaster', label: '肌理漆 / 微水泥' },
  { id: 'wood', label: '天然实木纹' },
  { id: 'weave', label: '藤编 / 织物纹理' },
  { id: 'velvet', label: '丝绒 / 磨砂绒面' },
  { id: 'glass', label: '琉璃 / 透光玻璃' },
  { id: 'frosted', label: '磨砂 / 雾面玻璃' },
  { id: 'fluted', label: '长虹 / 竖纹玻璃' },
  { id: 'brushed', label: '拉丝阳极金属' },
  { id: 'matte', label: '喷砂哑光涂层' },
  { id: 'terrazzo', label: '水磨石 / 岩板' },
  { id: 'marble', label: '天然大理石纹' },
  { id: 'ceramic', label: '柔光釉面陶瓷' },
  { id: 'leather', label: '皮革 / 荔枝纹' },
  { id: 'paper', label: '特种棉纸 / 压纹' }
];

const CMF_PRESETS = {
  interior: {
    title: '东方自然肌理 · 室内空间 CMF 提案',
    roles: ['墙面基底', '主体软装', '木作 / 编织', '器物点缀', '结构收边'],
    ratios: [55, 22, 12, 6, 5],
    slots: [
      { material: '微水泥 / 艺术肌理漆', finish: '哑光手批肌理（光泽度 < 5°）', tex: 'plaster', note: '大面积墙顶基底，柔化光线并托举主体色彩' },
      { material: '高克重丝绒 / 亚麻布艺', finish: '低反光磨毛柔触感', tex: 'velvet', note: '沙发与靠垫主体，赋予空间松弛温润的包裹感' },
      { material: '天然白橡木 / 藤编', finish: '开放漆保留天然木孔肌理', tex: 'weave', note: '家具与屏风辅材，平衡冷暖并增加手作呼吸感' },
      { material: '手工窑变釉瓷 / 彩色玻璃', finish: '半哑柔光釉面', tex: 'ceramic', note: '花器、灯具或艺术画点缀，制造视觉焦点' },
      { material: '深胡桃木 / 哑黑铝型材', finish: '木蜡油哑光 / 细砂阳极氧化', tex: 'wood', note: '门框、踢脚线与桌腿收口，稳住空间重心' }
    ]
  },
  product: {
    title: '极简消费电子 · 工业产品 CMF 提案',
    roles: ['主体外壳', '核心特征件', '声学 / 握持区', '按键 / 徽标', '结构底壳'],
    ratios: [52, 24, 12, 6, 6],
    slots: [
      { material: '再生 PC/ABS / 陶瓷感涂层', finish: '细咬花哑光 + AF 防指纹涂层', tex: 'matte', note: '大面积机身壳体，兼顾轻量化与温润手感' },
      { material: '6063 航空级铝合金', finish: '180# 锆砂喷砂 + 阳极氧化', tex: 'brushed', note: '中框与装饰环主视觉，呈现精密金属质感' },
      { material: '声学编织网布 / 液态硅胶', finish: '防泼水纳米涂层微织纹', tex: 'weave', note: '触控与握持过渡区，提升亲肤阻尼与辨识度' },
      { material: '不锈钢 PVD 镀膜件', finish: 'CD 纹高光倒角 / 微拉丝', tex: 'ceramic', note: '电源键、指示环或 Logo 点缀，提升精致度' },
      { material: '玻璃纤维增强尼龙', finish: '粗哑光防滑蚀纹', tex: 'plaster', note: '底座与功能接口区，耐磨抗刮且视觉沉稳' }
    ]
  },
  packaging: {
    title: '礼盒与文创 · 印刷包装 CMF 提案',
    roles: ['盒身主纸', '腰封 / 主视面', '内衬 / 隔断', '工艺点缀', '文字 / 印章'],
    ratios: [56, 22, 12, 5, 5],
    slots: [
      { material: '350g 艺术棉纸 / 再生纸', finish: '无覆膜自然纤维触感', tex: 'paper', note: '天地盖盒身基底，保留纸张温润肌理与环保调性' },
      { material: '特种充皮纸 / 触感纸', finish: '局部击凸 + 哑光过油', tex: 'velvet', note: '腰封与主视觉区域，强化开箱第一视觉记忆' },
      { material: '瓦楞环保纸塑 / 植绒内托', finish: '模切压痕哑面', tex: 'weave', note: '内部保护结构，形成细腻的明暗层次对比' },
      { material: '电化铝箔 / 金属铭牌', finish: '烫哑金 / 局部 UV 浮雕', tex: 'brushed', note: '品牌标识与封口贴，克制提亮礼盒精致感' },
      { material: '大豆油墨专色印刷', finish: '平网实印 / 凹版压印', tex: 'matte', note: '品名、配料与诗句正文，确保高对比度清晰可读' }
    ]
  },
  furniture: {
    title: '当代家居软装 · 器物 CMF 提案',
    roles: ['空间墙地', '核心软包', '木作主体', '金属 / 石材', '深色骨架'],
    ratios: [54, 24, 12, 5, 5],
    slots: [
      { material: '哑光水磨石 / 莱姆石', finish: '荔枝面防滑哑光', tex: 'terrazzo', note: '地面与台面基底，自带天然矿物颗粒层次' },
      { material: '雪尼尔 / 羊羔绒面料', finish: '防污三防柔软整理', tex: 'velvet', note: '单椅与抱枕主面，柔和光线并增强坐感舒适度' },
      { material: '北美黑胡桃 / 熏蒸橡木', finish: '哑光天然木蜡油', tex: 'wood', note: '扶手与茶几面板，传递温厚耐久的器物感' },
      { material: '拉丝黄铜 / 釉面陶艺', finish: '做旧拉丝封釉防氧化', tex: 'brushed', note: '拉手、灯罩与摆件，点亮空间细节光泽' },
      { material: '碳钢喷塑框架', finish: '细砂纹静电粉末喷涂', tex: 'matte', note: '承重支撑结构，利落勾勒家具几何轮廓' }
    ]
  }
};

let cmfDomain = 'interior';
let cmfItems = [];

function initCmfFromPalette() {
  const preset = CMF_PRESETS[cmfDomain] || CMF_PRESETS.interior;
  const titleEl = document.getElementById('cmfTitleInput');
  if (titleEl && (!titleEl.dataset.userEdited)) titleEl.value = preset.title;
  cmfItems = activePalette.map((c, i) => ({
    color: c,
    role: preset.roles[i],
    ratio: preset.ratios[i],
    material: preset.slots[i].material,
    finish: preset.slots[i].finish,
    tex: preset.slots[i].tex,
    note: preset.slots[i].note
  }));
}

function drawProceduralTexture(ctx, x, y, w, h, hex, texType) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const [r, g, b] = hexToRgb(hex);
  ctx.fillStyle = hex;
  ctx.fillRect(x, y, w, h);

  // Deterministic pseudo-random helper
  let seed = (r * 73856093 ^ g * 19349663 ^ b * 83492791) >>> 0;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  if (texType === 'plaster' || texType === 'matte' || texType === 'paper') {
    const count = texType === 'matte' ? 900 : 1400;
    for (let i = 0; i < count; i++) {
      const px = x + rand() * w, py = y + rand() * h;
      const sz = texType === 'plaster' ? (1 + rand() * 3.5) : (0.8 + rand() * 1.6);
      const light = rand() > 0.5;
      ctx.fillStyle = light ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)';
      ctx.fillRect(px, py, sz, sz);
    }
    if (texType === 'plaster') {
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 14; i++) {
        ctx.beginPath();
        const sx = x + rand() * w, sy = y + rand() * h;
        ctx.arc(sx, sy, 20 + rand() * 55, rand() * 3, rand() * 3 + 1.4);
        ctx.stroke();
      }
    }
  } else if (texType === 'wood') {
    for (let i = 0; i < h; i += 3) {
      const wave = Math.sin(i * 0.08) * 6;
      ctx.strokeStyle = (i % 6 === 0) ? 'rgba(0,0,0,0.11)' : 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 1.2 + rand() * 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y + i);
      ctx.bezierCurveTo(x + w * 0.33, y + i + wave, x + w * 0.66, y + i - wave, x + w, y + i);
      ctx.stroke();
    }
  } else if (texType === 'weave') {
    const step = 10;
    for (let gx = x; gx < x + w; gx += step) {
      for (let gy = y; gy < y + h; gy += step) {
        const alt = (((gx - x) / step + (gy - y) / step) | 0) % 2 === 0;
        ctx.fillStyle = alt ? 'rgba(255,255,255,0.11)' : 'rgba(0,0,0,0.11)';
        if (alt) ctx.fillRect(gx + 1, gy + 2, step - 2, step - 4);
        else ctx.fillRect(gx + 2, gy + 1, step - 4, step - 2);
      }
    }
  } else if (texType === 'velvet') {
    const gr = ctx.createRadialGradient(x + w * 0.3, y + h * 0.3, 10, x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.85);
    gr.addColorStop(0, 'rgba(255,255,255,0.18)');
    gr.addColorStop(0.55, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = gr;
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 700; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(x + rand() * w, y + rand() * h, 1.5, 1.5);
    }
  } else if (texType === 'brushed') {
    const gr = ctx.createLinearGradient(x, y, x + w, y + h);
    gr.addColorStop(0, 'rgba(255,255,255,0.20)');
    gr.addColorStop(0.45, 'rgba(0,0,0,0.04)');
    gr.addColorStop(0.6, 'rgba(255,255,255,0.16)');
    gr.addColorStop(1, 'rgba(0,0,0,0.14)');
    ctx.fillStyle = gr;
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < h; i += 2) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(x, y + i, w, 1);
    }
  } else if (texType === 'terrazzo') {
    const chips = ['rgba(255,255,255,0.35)', 'rgba(0,0,0,0.18)', 'rgba(180,145,110,0.32)', 'rgba(110,130,120,0.28)'];
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = chips[i % chips.length];
      ctx.beginPath();
      const cx = x + rand() * w, cy = y + rand() * h, rad = 3 + rand() * 8;
      ctx.moveTo(cx + rad, cy);
      for (let k = 1; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + rand() * 0.4;
        ctx.lineTo(cx + Math.cos(a) * rad * (0.7 + rand() * 0.5), cy + Math.sin(a) * rad * (0.7 + rand() * 0.5));
      }
      ctx.closePath();
      ctx.fill();
    }
  } else if (texType === 'glass') {
    // Translucent colored glass / Liuli with diagonal specular reflections and inner luminance
    const bgGr = ctx.createLinearGradient(x, y, x + w, y + h);
    bgGr.addColorStop(0, 'rgba(255,255,255,0.34)');
    bgGr.addColorStop(0.35, 'rgba(255,255,255,0.06)');
    bgGr.addColorStop(0.65, 'rgba(0,0,0,0.05)');
    bgGr.addColorStop(1, 'rgba(255,255,255,0.24)');
    ctx.fillStyle = bgGr;
    ctx.fillRect(x, y, w, h);
    // Crisp diagonal glass sheen ribbons
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.12, y); ctx.lineTo(x + w * 0.34, y);
    ctx.lineTo(x + w * 0.06, y + h); ctx.lineTo(x - w * 0.08, y + h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.42, y); ctx.lineTo(x + w * 0.49, y);
    ctx.lineTo(x + w * 0.21, y + h); ctx.lineTo(x + w * 0.14, y + h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  } else if (texType === 'frosted') {
    // Frosted / acid-etched glass with milky diffusion and fine micro-grain
    const gr = ctx.createLinearGradient(x, y, x + w, y + h);
    gr.addColorStop(0, 'rgba(255,255,255,0.42)');
    gr.addColorStop(0.5, 'rgba(255,255,255,0.20)');
    gr.addColorStop(1, 'rgba(255,255,255,0.34)');
    ctx.fillStyle = gr;
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = rand() > 0.45 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.04)';
      ctx.fillRect(x + rand() * w, y + rand() * h, 1.5, 1.5);
    }
  } else if (texType === 'fluted') {
    // Vertical fluted / reed glass (长虹玻璃)
    const ribW = 14;
    for (let rx = x; rx < x + w; rx += ribW) {
      const rg = ctx.createLinearGradient(rx, y, rx + ribW, y);
      rg.addColorStop(0, 'rgba(0,0,0,0.16)');
      rg.addColorStop(0.28, 'rgba(255,255,255,0.32)');
      rg.addColorStop(0.55, 'rgba(255,255,255,0.04)');
      rg.addColorStop(0.88, 'rgba(0,0,0,0.12)');
      rg.addColorStop(1, 'rgba(255,255,255,0.18)');
      ctx.fillStyle = rg;
      ctx.fillRect(rx, y, ribW, h);
    }
  } else if (texType === 'marble') {
    // Organic marble veins
    const gr = ctx.createLinearGradient(x, y, x + w, y + h);
    gr.addColorStop(0, 'rgba(255,255,255,0.12)');
    gr.addColorStop(1, 'rgba(0,0,0,0.08)');
    ctx.fillStyle = gr;
    ctx.fillRect(x, y, w, h);
    for (let v = 0; v < 7; v++) {
      ctx.beginPath();
      let vx = x + rand() * w * 0.3, vy = y + rand() * h;
      ctx.moveTo(vx, vy);
      for (let s = 0; s < 8; s++) {
        vx += w * (0.1 + rand() * 0.1);
        vy += (rand() - 0.5) * 38;
        ctx.lineTo(vx, vy);
      }
      ctx.strokeStyle = v % 2 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.15)';
      ctx.lineWidth = 1 + rand() * 2.4;
      ctx.stroke();
    }
  } else if (texType === 'leather') {
    // Pebbled leather grain
    for (let i = 0; i < 420; i++) {
      const lx = x + rand() * w, ly = y + rand() * h, lr = 2 + rand() * 3.2;
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.07)';
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
  } else if (texType === 'ceramic') {
    const gr = ctx.createLinearGradient(x, y, x + w * 0.8, y + h);
    gr.addColorStop(0, 'rgba(255,255,255,0.28)');
    gr.addColorStop(0.32, 'rgba(255,255,255,0.03)');
    gr.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = gr;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

function renderCmfPreviewBar() {
  const bar = document.getElementById('cmfRatioBar');
  if (!bar || !cmfItems.length) return;
  const total = cmfItems.reduce((s, it) => s + (Number(it.ratio) || 1), 0);
  bar.innerHTML = cmfItems.map(it => {
    const pct = ((Number(it.ratio) || 1) / total * 100);
    return `<div class="cmf-ratio-seg" style="width:${pct.toFixed(1)}%;background:${it.color.hex};color:${bestInk(it.color.hex)};" title="${escHtml(it.role)} ${it.ratio}%">${pct >= 8 ? `${escHtml(it.role)} ${it.ratio}%` : `${it.ratio}%`}</div>`;
  }).join('');
}

function renderCmf() {
  if (!cmfItems.length) initCmfFromPalette();
  document.getElementById('cmfDomainSelect').value = cmfDomain;
  renderCmfPreviewBar();

  const grid = document.getElementById('cmfGrid');
  grid.innerHTML = cmfItems.map((it, idx) => `
    <div class="cmf-card">
      <label style="position:relative;display:block;cursor:pointer;" title="左键微调此材质颜色 · 右键复制 ${it.color.hex}" oncontextmenu="event.preventDefault();copyHex('${it.color.hex}')">
        <canvas id="cmfTex-${idx}" class="cmf-tex-canvas" width="320" height="200"></canvas>
        <input type="color" value="${it.color.hex.toLowerCase()}" style="position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;" oninput="editCmfColor(${idx}, this.value)">
      </label>
      <div class="cmf-card-body">
        <div class="cmf-role-row">
          <strong style="font-size:0.88rem;">${escHtml(it.color.name)}</strong>
          <span style="font-family:Consolas,monospace;font-size:0.75rem;color:var(--muted);">${it.color.hex}</span>
        </div>
        <div class="cmf-role-row">
          <span class="pool-badge pool-${it.color.pool}">${escHtml(it.role)}</span>
          <label style="font-size:0.73rem;color:var(--muted);">占比 <input type="number" min="1" max="90" value="${it.ratio}" style="width:44px;padding:2px 4px;border:1px solid var(--border);border-radius:5px;font-size:0.74rem;" onchange="updateCmfItem(${idx},'ratio',Number(this.value))">%</label>
        </div>
        <div>
          <span class="cmf-label">材质纹理预览</span>
          <select class="cmf-field" onchange="updateCmfItem(${idx},'tex',this.value)">
            ${CMF_TEXTURES.map(t => `<option value="${t.id}" ${t.id===it.tex?'selected':''}>${t.label}</option>`).join('')}
          </select>
        </div>
        <div>
          <span class="cmf-label">M · 材质（Material）</span>
          <input class="cmf-field" value="${escHtml(it.material)}" onchange="updateCmfItem(${idx},'material',this.value)">
        </div>
        <div>
          <span class="cmf-label">F · 表面工艺（Finish）</span>
          <input class="cmf-field" value="${escHtml(it.finish)}" onchange="updateCmfItem(${idx},'finish',this.value)">
        </div>
        <div>
          <span class="cmf-label">应用说明</span>
          <textarea class="cmf-field" rows="2" onchange="updateCmfItem(${idx},'note',this.value)">${escHtml(it.note)}</textarea>
        </div>
      </div>
    </div>`).join('');

  cmfItems.forEach((it, idx) => {
    const cv = document.getElementById(`cmfTex-${idx}`);
    if (cv) drawProceduralTexture(cv.getContext('2d'), 0, 0, cv.width, cv.height, it.color.hex, it.tex);
  });
}

function editCmfColor(idx, hexVal) {
  if (!cmfItems[idx]) return;
  const hx = hexVal.toUpperCase();
  const rgb = hexToRgb(hx);
  const near = findNearestInPool(rgb, COLOR_INDEX, new Set());
  cmfItems[idx].color = { ...near, hex: hx, rgb, hsl: rgbToHsl(...rgb), lab: rgbToLab(...rgb), name: near.hex === hx ? near.name : `微调 · ${near.name}` };
  renderCmf();
}

function updateCmfItem(idx, key, val) {
  if (!cmfItems[idx]) return;
  cmfItems[idx][key] = val;
  if (key === 'ratio') renderCmfPreviewBar();
  if (key === 'tex') {
    const cv = document.getElementById(`cmfTex-${idx}`);
    if (cv) drawProceduralTexture(cv.getContext('2d'), 0, 0, cv.width, cv.height, cmfItems[idx].color.hex, val);
  }
}

function onCmfDomainChange() {
  cmfDomain = document.getElementById('cmfDomainSelect').value;
  const titleEl = document.getElementById('cmfTitleInput');
  if (titleEl) delete titleEl.dataset.userEdited;
  initCmfFromPalette();
  renderCmf();
}

function copyCmfMarkdown() {
  const title = document.getElementById('cmfTitleInput').value.trim() || 'CMF 设计方案';
  const rows = cmfItems.map(it =>
    `| ${it.role} (${it.ratio}%) | ${it.color.name} \`${it.color.hex}\` | ${it.material} | ${it.finish} | ${it.note} |`
  ).join('\n');
  const md = `# ${title}\n\n| 角色占比 | C · 色彩 | M · 材质 | F · 表面工艺 | 应用说明 |\n| :--- | :--- | :--- | :--- | :--- |\n${rows}\n`;
  copyText(md, '已复制 CMF 规格表（Markdown）');
}

function renderCmfBoardCanvas() {
  const W = 1600, H = 1920, pad = 76;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FAF8F4';
  ctx.fillRect(0, 0, W, H);

  const title = document.getElementById('cmfTitleInput').value.trim() || 'CMF DESIGN BOARD';
  ctx.fillStyle = '#18181B';
  ctx.font = '700 48px "Songti SC","STSong","PingFang SC","Microsoft YaHei",serif';
  ctx.fillText(title, pad, 108);

  ctx.fillStyle = '#8C857B';
  ctx.font = '500 22px "Segoe UI","PingFang SC",sans-serif';
  ctx.fillText('COLOR · MATERIAL · FINISH  DESIGN SPECIFICATION', pad, 150);

  // Proportion bar
  const barY = 188, barH = 34, barW = W - pad * 2;
  const total = cmfItems.reduce((s, it) => s + (Number(it.ratio) || 1), 0);
  let bx = pad;
  cmfItems.forEach(it => {
    const segW = barW * ((Number(it.ratio) || 1) / total);
    ctx.fillStyle = it.color.hex;
    ctx.fillRect(bx, barY, segW, barH);
    bx += segW;
  });

  // Circular Main Color Palette row
  ctx.fillStyle = '#27272A';
  ctx.font = '600 26px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('Main Color Palette / 主要色彩色号板', pad, 286);

  const colW = (W - pad * 2) / 5;
  cmfItems.forEach((it, i) => {
    const cx = pad + colW * i + colW / 2;
    const cy = 408, rad = 82;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fillStyle = it.color.hex;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#18181B';
    ctx.font = '700 26px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(it.color.name.slice(0, 8), cx, cy + rad + 42);
    ctx.fillStyle = '#71717A';
    ctx.font = '500 20px Consolas,monospace';
    ctx.fillText(`${it.color.hex}  ·  ${it.ratio}%`, cx, cy + rad + 74);
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '400 19px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(it.role, cx, cy + rad + 104);
  });
  ctx.textAlign = 'left';

  // Material & Finish Spec Cards
  ctx.fillStyle = '#27272A';
  ctx.font = '600 26px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('Material & Finish / 材质肌理与表面工艺', pad, 672);

  let rowY = 708;
  const rowH = 212;
  cmfItems.forEach(it => {
    // Card background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(pad, rowY, W - pad * 2, rowH - 18);
    ctx.strokeStyle = '#EAE6DF';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad, rowY, W - pad * 2, rowH - 18);

    // Procedural material swatch on left
    drawProceduralTexture(ctx, pad + 20, rowY + 20, 260, rowH - 58, it.color.hex, it.tex);

    // Spec texts on right
    const tx = pad + 314;
    ctx.fillStyle = '#18181B';
    ctx.font = '700 28px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(`${it.role} · ${it.color.name}`, tx, rowY + 54);

    ctx.fillStyle = '#52525B';
    ctx.font = '500 22px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(`M 材质：${it.material}     F 工艺：${it.finish}`, tx, rowY + 102);

    ctx.fillStyle = '#71717A';
    ctx.font = '400 21px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(it.note.slice(0, 48), tx, rowY + 148);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '600 22px Consolas,monospace';
    ctx.fillText(`${it.color.hex} (${it.ratio}%)`, W - pad - 28, rowY + 54);
    ctx.textAlign = 'left';

    rowY += rowH;
  });

  // Footer
  ctx.fillStyle = '#A8A29E';
  ctx.font = '500 21px "Segoe UI",sans-serif';
  ctx.fillText('Generated by Color Atlas ZH · CMF Design Studio', pad, H - 50);
  return canvas;
}

function previewCmfBoard() {
  const canvas = renderCmfBoardCanvas();
  const title = document.getElementById('cmfTitleInput').value.trim() || 'CMF 提案板';
  document.getElementById('cardModalImg').src = canvas.toDataURL('image/png');
  document.getElementById('cardModalTitle').textContent = title;
  document.getElementById('cardModalCopyBtn').onclick = () => copyCmfMarkdown();
  document.getElementById('cardModalCopyBtn').textContent = '复制 MD';
  document.getElementById('cardModalDlBtn').onclick = () => {
    downloadCanvasPNG(canvas, `CMF_${cmfDomain}_${activePalette[1].hex.slice(1)}.png`);
    showToast('已导出高清 CMF 提案板 PNG');
  };
  document.getElementById('cardModal').classList.add('open');
}

function exportCmfBoardPNG() {
  const canvas = renderCmfBoardCanvas();
  downloadCanvasPNG(canvas, `CMF_${cmfDomain}_${activePalette[1].hex.slice(1)}.png`);
  showToast('已导出高清 CMF 提案板 PNG');
}

async function runLocalCmfBrief() {
  if (!localApiReady) return;
  const brief = document.getElementById('cmfTitleInput').value.trim();
  if (!brief) { showToast('请先输入一句 CMF 需求，如「宋瓷质感蓝牙音箱」'); return; }
  showToast('正在生成定制 CMF 方案…');
  try {
    const res = await fetch('/api/cmf-brief', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brief, domain: cmfDomain })
    });
    const data = await res.json();
    if (data.slots && data.slots.length === 5) {
      cmfItems = data.slots.map((sl, i) => {
        const c = sl.hex ? findNearestInPool(hexToRgb(sl.hex), COLOR_INDEX, new Set()) : activePalette[i];
        return { color: c, role: sl.role || cmfItems[i].role, ratio: sl.ratio || cmfItems[i].ratio, material: sl.material, finish: sl.finish, tex: sl.tex || 'matte', note: sl.note || '' };
      });
      renderCmf();
      showToast(`已生成定制 CMF 方案（${data.engine}）`);
    }
  } catch (e) { showToast('AI CMF 生成失败'); }
}

// ======================== Tab 4: Gradients ========================
function getGradientCSS(colors, type, angle) {
  return type === 'radial'
    ? `radial-gradient(circle at center, ${colors.join(', ')})`
    : `linear-gradient(${angle}deg, ${colors.join(', ')})`;
}
function renderGradients() {
  const css = getGradientCSS(gradColors, gradType, gradAngle);
  const stage = document.getElementById('gradStage');
  stage.style.background = css;
  const ink = bestInk(gradColors[0]);
  stage.style.color = ink;
  document.getElementById('gradCssText').textContent = `background: ${css};`;
  document.getElementById('gradAngleVal').textContent = `${gradAngle}°`;
  document.getElementById('gradStop1').value = gradColors[0].toLowerCase();
  document.getElementById('gradStop2').value = gradColors[1].toLowerCase();
  document.getElementById('gradStop3').value = gradColors[2].toLowerCase();

  const presets = [
    { name: '敦煌飞天 · 石绿流金', colors: ['#2B4C7E', '#4E8B73', '#C99A4E'] },
    { name: '江南烟雨 · 月白黛蓝', colors: ['#EEF7F2', '#8699A6', '#2E4E7E'] },
    { name: '法式马卡龙 · 莓果薄荷', colors: ['#F4A6B8', '#FCF0A6', '#BBE8D6'] },
    { name: '多巴胺夏日 · 蜜桃电光', colors: ['#FF3E9D', '#FF9500', '#FFE600'] },
    { name: '美拉德秋冬 · 焦糖肉桂', colors: ['#3B2314', '#A65E2E', '#D4B694'] },
    { name: '赛博雨夜 · 洋红电青', colors: ['#0D0221', '#FF00A8', '#00F0FF'] },
    { name: '莫兰迪静物 · 雾粉鼠尾草', colors: ['#C9A9A6', '#D8CFC4', '#94A194'] },
    { name: '芬理希梦 · 晨雾极光', colors: ['#ADE1D6', '#8D9BE2', '#D69FAF'] }
  ];
  document.getElementById('gradPresets').innerHTML = presets.map((pr, idx) => {
    const bg = getGradientCSS(pr.colors, 'linear', 135);
    const k = bestInk(pr.colors[0]);
    return `<div class="grad-preset" style="background:${bg};color:${k};" onclick='applyGradPreset(${JSON.stringify(pr.colors)})'>
      <strong style="font-size:0.86rem;">${pr.name}</strong>
      <span style="font-size:0.72rem;font-family:Consolas,monospace;opacity:0.88;">${pr.colors.join(' → ')}</span>
    </div>`;
  }).join('');
}
function onGradControlChange() {
  gradAngle = Number(document.getElementById('gradAngle').value);
  gradType = document.getElementById('gradType').value;
  gradColors = [
    document.getElementById('gradStop1').value.toUpperCase(),
    document.getElementById('gradStop2').value.toUpperCase(),
    document.getElementById('gradStop3').value.toUpperCase()
  ];
  renderGradients();
}
function applyGradPreset(colors) { gradColors = colors.slice(); renderGradients(); }
function randomPoolGradient() {
  const c1 = COLOR_INDEX[Math.floor(Math.random() * COLOR_INDEX.length)];
  const p = generateHarmonyPalette(c1, 'analogous', 'ALL', null);
  gradColors = [p[1].hex, p[2].hex, p[3].hex];
  renderGradients();
}
function copyGradientCSS() {
  const css = `background: ${getGradientCSS(gradColors, gradType, gradAngle)};`;
  copyText(css, '已复制渐变 CSS');
}

// ======================== Tab 5: Theme Forge ========================
function buildThemeTokens(hex) {
  const rgb = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(rgb[0], rgb[1], rgb[2]);
  const priHex = hex.toUpperCase();
  const priFg = bestInk(priHex);
  const darkPriRgb = hslToRgb(h, Math.min(82, Math.max(45, s)), Math.min(72, Math.max(56, l + 12)));
  const darkPriHex = rgbToHex(...darkPriRgb);
  const darkPriFg = bestInk(darkPriHex);

  const light = {
    background: rgbToHex(...hslToRgb(h, Math.min(18, s * 0.25), 98)),
    foreground: rgbToHex(...hslToRgb(h, Math.min(20, s * 0.3), 11)),
    card: '#FFFFFF',
    primary: priHex,
    primaryFg: priFg,
    secondary: rgbToHex(...hslToRgb(h, Math.min(24, s * 0.35), 93)),
    mutedFg: rgbToHex(...hslToRgb(h, Math.min(14, s * 0.2), 45)),
    border: rgbToHex(...hslToRgb(h, Math.min(18, s * 0.28), 87))
  };
  const dark = {
    background: rgbToHex(...hslToRgb(h, Math.min(24, s * 0.35), 9)),
    foreground: rgbToHex(...hslToRgb(h, Math.min(14, s * 0.2), 95)),
    card: rgbToHex(...hslToRgb(h, Math.min(22, s * 0.32), 13)),
    primary: darkPriHex,
    primaryFg: darkPriFg,
    secondary: rgbToHex(...hslToRgb(h, Math.min(22, s * 0.3), 19)),
    mutedFg: rgbToHex(...hslToRgb(h, Math.min(14, s * 0.2), 66)),
    border: rgbToHex(...hslToRgb(h, Math.min(18, s * 0.25), 24))
  };
  return { light, dark };
}

function renderForgeBox(modeKey, title, t) {
  const ratio = contrastRatio(t.primary, t.primaryFg);
  const b = wcagBadge(ratio);
  const tokDefs = [
    ['background', '背景'], ['foreground', '正文'], ['card', '卡片'], ['primary', '主色'],
    ['primaryFg', '按钮字'], ['secondary', '次级'], ['mutedFg', '弱文字'], ['border', '边框']
  ];
  const tokHtml = tokDefs.map(([k, lbl]) => `
    <label class="forge-tok-chip" style="color:${t.foreground};background:${t.card};" title="左键微调 --${k} · 右键复制 ${t[k]}" oncontextmenu="event.preventDefault();copyHex('${t[k]}')">
      <span class="forge-tok-dot" style="background:${t[k]}"></span>
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${lbl} ${t[k]}</span>
      <input type="color" value="${t[k].toLowerCase()}" style="position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;" oninput="editForgeToken('${modeKey}','${k}',this.value)">
    </label>`).join('');

  return `<div class="forge-preview" style="background:${t.background};color:${t.foreground};border-color:${t.border};">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
      <strong style="font-size:0.9rem;">${title}</strong>
      <span class="wcag-pill" style="background:${b.bg};color:${b.fg};">主按钮 ${b.label} (${ratio.toFixed(1)}:1)</span>
    </div>
    <div style="background:${t.card};border:1px solid ${t.border};border-radius:10px;padding:14px;">
      <div style="font-weight:700;font-size:0.95rem;margin-bottom:4px;">组件语义预览卡片</div>
      <div style="font-size:0.8rem;color:${t.mutedFg};margin-bottom:12px;">自动推导背景、卡片、正文、边框与高可读性按钮前景。</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <span style="padding:7px 14px;border-radius:8px;background:${t.primary};color:${t.primaryFg};font-size:0.8rem;font-weight:600;">Primary Action</span>
        <span style="padding:7px 14px;border-radius:8px;background:${t.secondary};color:${t.foreground};font-size:0.8rem;font-weight:600;">Secondary</span>
        <span style="padding:7px 12px;border-radius:8px;border:1px solid ${t.border};color:${t.mutedFg};font-size:0.8rem;">Outline</span>
      </div>
      <div style="padding:8px 10px;border-radius:8px;border:1px solid ${t.border};background:${t.background};color:${t.mutedFg};font-size:0.78rem;">输入框占位样式预览 · border ${t.border}</div>
    </div>
    <div class="forge-tokens-row">${tokHtml}</div>
  </div>`;
}

function editForgeToken(modeKey, tokKey, hexVal) {
  const base = customForgeTokens || buildThemeTokens(forgeAnchorHex);
  customForgeTokens = { light: { ...base.light }, dark: { ...base.dark } };
  customForgeTokens[modeKey][tokKey] = hexVal.toUpperCase();
  renderThemeForge();
}

function snapForgeAnchor(hex) {
  customForgeTokens = null;
  forgeAnchorHex = hex.toUpperCase();
  renderThemeForge();
  showToast(`已吸附锚点色至 ${forgeAnchorHex}`);
}

let customForgeTokens = null;

function renderThemeForge() {
  document.getElementById('forgePicker').value = forgeAnchorHex.toLowerCase();
  const nearest = findNearestInPool(hexToRgb(forgeAnchorHex), COLOR_INDEX, new Set());
  const isExact = nearest.hex === forgeAnchorHex;
  const snapBtn = !isExact
    ? ` <button type="button" class="act-btn" onclick="snapForgeAnchor('${nearest.hex}')" title="点击吸附到 ${nearest.name} (${nearest.hex})">吸附到「${escHtml(nearest.name)}」</button>`
    : '';
  document.getElementById('forgeAnchorLabel').innerHTML = customForgeTokens
    ? `AI/手动微调主题（基于锚点 ${forgeAnchorHex} · ${escHtml(nearest.name)}）${snapBtn}`
    : (isExact
      ? `锚点色 ${forgeAnchorHex}（${escHtml(nearest.name)} · ${escHtml(nearest.pool_name)}）`
      : `锚点色 ${forgeAnchorHex}（最接近：${escHtml(nearest.name)} · ${escHtml(nearest.pool_name)}）${snapBtn}`);
  const resetBtn = document.getElementById('forgeResetBtn');
  if (resetBtn) resetBtn.style.display = customForgeTokens ? 'inline-block' : 'none';

  const { light, dark } = customForgeTokens || buildThemeTokens(forgeAnchorHex);
  document.getElementById('forgeGrid').innerHTML =
    renderForgeBox('light', '☀️ Light 浅色主题', light) +
    renderForgeBox('dark', '🌙 Dark 深色主题', dark);

  const ok = hex => rgbToOklch(...hexToRgb(hex));
  const css = `:root {
  --background: ${light.background}; /* ${ok(light.background)} */
  --foreground: ${light.foreground}; /* ${ok(light.foreground)} */
  --card: ${light.card};
  --primary: ${light.primary}; /* ${ok(light.primary)} */
  --primary-foreground: ${light.primaryFg};
  --secondary: ${light.secondary};
  --muted-foreground: ${light.mutedFg};
  --border: ${light.border};
}

.dark {
  --background: ${dark.background}; /* ${ok(dark.background)} */
  --foreground: ${dark.foreground}; /* ${ok(dark.foreground)} */
  --card: ${dark.card};
  --primary: ${dark.primary}; /* ${ok(dark.primary)} */
  --primary-foreground: ${dark.primaryFg};
  --secondary: ${dark.secondary};
  --muted-foreground: ${dark.mutedFg};
  --border: ${dark.border};
}`;
  document.getElementById('forgeCode').textContent = css;
}
function onForgePick() { customForgeTokens = null; forgeAnchorHex = document.getElementById('forgePicker').value.toUpperCase(); renderThemeForge(); }
function resetForgeCustom() { customForgeTokens = null; aiHistory.forge = []; renderThemeForge(); showToast('已恢复锚点色自动推导'); }
function copyForgeCSS() { copyText(document.getElementById('forgeCode').textContent, '已复制 globals.css 语义主题'); }

// ======================== Tab 6: Favorites ========================
function renderFavorites() {
  const cWrap = document.getElementById('favColorsWrap');
  const pWrap = document.getElementById('favPalettesWrap');
  const cols = favStore.colors.map(id => COLOR_BY_ID.get(id)).filter(Boolean);

  if (!cols.length) {
    cWrap.innerHTML = '<div class="empty-state">还没有收藏单色。在「色卡图鉴」里点击任意颜色的 ☆ 即可收藏。</div>';
  } else {
    cWrap.innerHTML = '<div class="gallery-grid" style="display:grid;">' + cols.map(c => `
      <div class="color-card">
        <div class="color-card-top" style="background:${c.hex}" onclick="copyHex('${c.hex}')"><span class="color-card-hex">${c.hex}</span></div>
        <div class="color-card-body">
          <div class="color-card-name"><span>${escHtml(c.name)}</span><span class="pool-badge pool-${c.pool}">${escHtml(c.pool_name)}</span></div>
          <div class="color-card-actions">
            <button class="act-btn" onclick="sendColorTo('${c.id}','generator')">配色</button>
            <button class="act-btn" onclick="sendColorTo('${c.id}','lab')">试色</button>
            <button class="act-btn faved" onclick="toggleFavColor('${c.id}')">移除</button>
          </div>
        </div>
      </div>`).join('') + '</div>';
  }

  if (!favStore.palettes.length) {
    pWrap.innerHTML = '<div class="empty-state">还没有收藏 5 色色板。在「配色生成」里点击「⭐ 收藏此色板」即可保存。</div>';
  } else {
    pWrap.innerHTML = '<div class="fav-grid">' + favStore.palettes.map((pl, idx) => `
      <div class="fav-pal-card">
        <div class="fav-pal-swatches">${pl.colors.map(x => `<div style="background:${x.hex}" title="${escHtml(x.name)} ${x.hex}"></div>`).join('')}</div>
        <div class="fav-pal-body">
          <strong style="font-size:0.84rem;">${escHtml(pl.name)}</strong>
          <div style="display:flex;gap:5px;">
            <button class="act-btn" onclick="loadFavPalette(${idx})">载入试色</button>
            <button class="act-btn" onclick="removeFavPalette(${idx})">删除</button>
          </div>
        </div>
      </div>`).join('') + '</div>';
  }
}
function loadFavPalette(idx) {
  const pl = favStore.palettes[idx];
  if (!pl) return;
  const resolved = pl.colors.map(x => COLOR_BY_ID.get(x.id) || COLOR_INDEX[0]);
  activePalette = resolved;
  palAnchor = resolved[1];
  gradColors = [resolved[1].hex, resolved[2].hex, resolved[3].hex];
  forgeAnchorHex = resolved[1].hex;
  switchTab('lab');
  showToast(`已载入收藏色板「${pl.name}」`);
}
function removeFavPalette(idx) {
  favStore.palettes.splice(idx, 1);
  saveFavs();
  renderFavorites();
}
function exportFavoritesJSON() {
  const txt = JSON.stringify(favStore, null, 2);
  copyText(txt, '已复制全部收藏数据 JSON');
}

// ======================== HD PNG Card Exporter ========================
function downloadCanvasPNG(canvas, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function renderColorCardCanvas(c) {
  const W = 1080, H = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Full-bleed upper color field (100% pure exact HEX, zero tint overlay)
  const swH = 850;
  ctx.fillStyle = c.hex;
  ctx.fillRect(0, 0, W, swH);

  const pad = 68;
  let swatchLabel = c.pool_name;
  if (c.pool === 'palace_384') swatchLabel = `${c.pool_name} · ${c.sub}`;
  else if (c.pool === 'felissimo') swatchLabel = `${c.pool_name} · ${c.code}`;
  else if (c.pool === 'theorists' || c.pool === 'pantone_coy') swatchLabel = `${c.pool_name} · ${c.sub}`;

  // 2. Warm ivory museum paper bottom
  ctx.fillStyle = '#FCFBF8';
  ctx.fillRect(0, swH, W, H - swH);

  // Title Row: Serif Chinese Name (left) + Light English/Pinyin (right, same baseline)
  const titleY = swH + 112;
  ctx.fillStyle = '#18181B';
  const nameFontSize = c.name.length > 7 ? 54 : 66;
  ctx.font = `700 ${nameFontSize}px "Songti SC","STSong","Noto Serif SC","SimSun","PingFang SC",serif`;
  ctx.fillText(c.name, pad, titleY);
  const nameW = ctx.measureText(c.name).width;

  const altText = (c.alt || '').trim();
  if (altText) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#9A948C';
    ctx.font = '400 23px "Segoe UI","PingFang SC",sans-serif';
    const maxAltW = (W - pad * 2) - nameW - 32;
    if (maxAltW > 120) {
      let trimmed = altText;
      while (trimmed.length > 6 && ctx.measureText(trimmed).width > maxAltW) {
        trimmed = trimmed.slice(0, -2) + '…';
      }
      ctx.fillText(trimmed, W - pad, titleY - 4);
    }
    ctx.textAlign = 'left';
  }

  // Whisper-thin divider under title
  ctx.fillStyle = '#ECE8E1';
  ctx.fillRect(pad, titleY + 34, W - pad * 2, 1.5);

  // 3. Editorial Quote / Poetic Block with colored vertical accent bar
  const rawQuote = c.poem || c.desc || '';
  const parts = rawQuote.split('——');
  const bodyText = parts[0].trim();
  const citeText = parts.length > 1 ? ('—— ' + parts.slice(1).join('——').trim()) : '';

  const quotePadX = pad + 26;
  const maxW = W - quotePadX - pad;
  ctx.fillStyle = '#2C2A29';
  ctx.font = '400 31px "Songti SC","STSong","SimSun","PingFang SC",serif';
  const lines = [];
  let cur = '';
  for (const ch of Array.from(bodyText)) {
    if (ctx.measureText(cur + ch).width > maxW && cur) {
      lines.push(cur);
      cur = ch;
    } else {
      cur += ch;
    }
  }
  if (cur) lines.push(cur);
  const shownLines = lines.slice(0, 3);

  const zoneTop = titleY + 62;
  const zoneBottom = H - 108;
  const blockH = shownLines.length * 48 + (citeText ? 46 : 0);
  const startY = zoneTop + Math.max(18, Math.floor((zoneBottom - zoneTop - blockH) / 2)) + 26;

  // Vertical accent bar in the card's own color
  ctx.fillStyle = c.hex;
  ctx.fillRect(pad, startY - 28, 5, shownLines.length * 48 - 10);

  let y = startY;
  ctx.fillStyle = '#2C2A29';
  for (const ln of shownLines) {
    ctx.fillText(ln, quotePadX, y);
    y += 48;
  }
  if (citeText) {
    ctx.fillStyle = '#8C857B';
    ctx.font = '400 23px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(citeText.slice(0, 38), W - pad, y + 8);
    ctx.textAlign = 'left';
  }

  // 4. Minimalist Footer
  ctx.fillStyle = '#A8A29E';
  ctx.font = '500 21px Consolas,Monaco,monospace';
  ctx.fillText(`${c.hex}   RGB ${c.rgb.join(', ')}`, pad, H - 52);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#A8A29E';
  ctx.font = '500 21px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText(`COLOR ATLAS ZH · ${swatchLabel}`, W - pad, H - 52);
  ctx.textAlign = 'left';
  return canvas;
}

function previewColorCard(id) {
  const c = COLOR_BY_ID.get(id);
  if (!c) return;
  const canvas = renderColorCardCanvas(c);
  document.getElementById('cardModalImg').src = canvas.toDataURL('image/png');
  document.getElementById('cardModalTitle').textContent = `${c.name} · ${c.hex}`;
  document.getElementById('cardModalCopyBtn').textContent = '复制 HEX';
  document.getElementById('cardModalCopyBtn').onclick = () => copyHex(c.hex);
  document.getElementById('cardModalDlBtn').onclick = () => {
    downloadCanvasPNG(canvas, `${c.name}_${c.hex.slice(1)}.png`);
    showToast(`已导出高清色卡：${c.name}_${c.hex.slice(1)}.png`);
  };
  document.getElementById('cardModal').classList.add('open');
}

function closeCardPreview() {
  const m = document.getElementById('cardModal');
  if (m) m.classList.remove('open');
}

function exportColorCardPNG(id) {
  const c = COLOR_BY_ID.get(id);
  if (!c) return;
  const canvas = renderColorCardCanvas(c);
  downloadCanvasPNG(canvas, `${c.name}_${c.hex.slice(1)}.png`);
  showToast(`已导出高清色卡：${c.name}_${c.hex.slice(1)}.png`);
}

function exportPalettePNG() {
  const W = 1600, H = 900;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  const colW = W / 5;
  activePalette.forEach((c, i) => {
    const x = i * colW;
    ctx.fillStyle = c.hex;
    ctx.fillRect(x, 0, colW, 690);
    ctx.fillStyle = '#111827';
    ctx.font = '700 30px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(c.name.slice(0, 10), x + 26, 748);
    ctx.fillStyle = '#4B5563';
    ctx.font = '600 24px Consolas,monospace';
    ctx.fillText(c.hex, x + 26, 792);
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '400 20px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(c.pool_name, x + 26, 832);
  });
  downloadCanvasPNG(canvas, `palette_${activePalette[1].name}_${activePalette[1].hex.slice(1)}.png`);
  showToast('已导出 5 色高清色板 PNG');
}

// ======================== Tab 1.5: Daily Color & Palette Wall ========================
let wallPalettes = [];

function getDailyColor() {
  const d = new Date();
  const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  const idx = ((seed * 2654435761) >>> 0) % COLOR_INDEX.length;
  return { color: COLOR_INDEX[idx], dateStr: `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` };
}

function renderDailyAndWall() {
  const { color, dateStr } = getDailyColor();
  const dailyPal = generateHarmonyPalette(color, 'analogous', 'ALL', null);
  const ink = bestInk(color.hex);
  document.getElementById('dailyHero').innerHTML = `
    <div class="daily-swatch" style="background:${color.hex};color:${ink}">
      <span style="font-size:0.74rem;font-weight:700;opacity:0.86;">今日一色 · ${dateStr}</span>
      <span style="font-family:Consolas,monospace;font-size:0.88rem;font-weight:700;">${color.hex}</span>
    </div>
    <div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <h3 style="margin:0;font-size:1.45rem;">${escHtml(color.name)}</h3>
        <span class="pool-badge pool-${color.pool}">${escHtml(color.pool_name)}</span>
        <span style="font-size:0.82rem;color:var(--muted);">${escHtml(color.alt)}</span>
      </div>
      <p style="margin:6px 0 12px;font-size:0.86rem;color:var(--subtext);">${escHtml(color.desc)}</p>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:12px;">
        <span style="font-size:0.78rem;color:var(--muted);">今日推荐 5 色：</span>
        ${dailyPal.map(x => `<span class="dom-chip" onclick="copyHex('${x.hex}')"><span class="dom-dot" style="background:${x.hex}"></span>${escHtml(x.name)}</span>`).join('')}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="ctrl-btn primary" onclick="sendColorTo('${color.id}','lab')">🖼️ 放进场景试色</button>
        <button class="ctrl-btn" onclick="sendColorTo('${color.id}','generator')">🧩 调整配色</button>
        <button class="ctrl-btn" onclick="exportColorCardPNG('${color.id}')">📥 导出今日色卡 PNG</button>
      </div>
    </div>`;
  if (!wallPalettes.length) refreshPaletteWall();
}

function refreshPaletteWall() {
  const pf = getActiveWallPoolFilter();
  const modeSel = document.getElementById('wallModeSelect').value || 'ALL';
  const modes = modeSel === 'ALL' ? ['analogous','complementary','split','triadic','morandi','warmcool'] : [modeSel];
  const modeNames = { analogous:'邻近', complementary:'互补', split:'分裂互补', triadic:'三角', morandi:'莫兰迪', warmcool:'冷暖' };
  const src = pf === 'FREE' ? COLOR_INDEX : getPoolCandidates(pf);

  wallPalettes = [];
  for (let i = 0; i < 12; i++) {
    const anchor = pf === 'FREE'
      ? makeContinuousColor(hslToRgb(Math.random() * 360, 28 + Math.random() * 58, 34 + Math.random() * 34))
      : src[Math.floor(Math.random() * src.length)];
    const mode = modes[i % modes.length];
    const pal = generateHarmonyPalette(anchor, mode, pf, null);
    wallPalettes.push({ title: `${anchor.name} · ${modeNames[mode] || mode}`, mode, colors: pal });
  }
  document.getElementById('paletteWall').innerHTML = wallPalettes.map((wp, idx) => `
    <div class="wall-card">
      <div class="wall-swatches" onclick="loadWallPalette(${idx}, 'lab')" title="点击载入场景试色">
        ${wp.colors.map(c => `<div style="background:${c.hex}" title="${escHtml(c.name)} ${c.hex}"></div>`).join('')}
      </div>
      <div class="wall-meta">
        <div>
          <div style="font-weight:700;font-size:0.86rem;">${escHtml(wp.title)}</div>
          <div style="font-size:0.72rem;color:var(--muted);font-family:Consolas,monospace;">${wp.colors.map(c => c.hex).join(' ')}</div>
        </div>
        <div style="display:flex;gap:5px;">
          <button class="act-btn" onclick="loadWallPalette(${idx}, 'lab')">试色</button>
          <button class="act-btn" onclick="saveWallPalette(${idx})">⭐</button>
        </div>
      </div>
    </div>`).join('');
}

function loadWallPalette(idx, targetTab) {
  const wp = wallPalettes[idx];
  if (!wp) return;
  activePalette = wp.colors.slice();
  palAnchor = wp.colors[1];
  gradColors = [wp.colors[1].hex, wp.colors[2].hex, wp.colors[3].hex];
  forgeAnchorHex = wp.colors[1].hex;
  switchTab(targetTab || 'lab');
  showToast(`已载入灵感色板「${wp.title}」`);
}

function saveWallPalette(idx) {
  const wp = wallPalettes[idx];
  if (!wp) return;
  favStore.palettes.unshift({
    id: 'pal-' + Date.now() + '-' + idx,
    name: wp.title,
    colors: wp.colors.map(c => ({ id: c.id, name: c.name, hex: c.hex, pool_name: c.pool_name }))
  });
  saveFavs();
  showToast(`已收藏「${wp.title}」`);
}

// ======================== Tab 5.5: Terminal Themes ========================
let termAnchorHex = '#4E8B73';
let termVariant = 'dark';
let termFormat = 'wt';
let customTermTheme = null;

function buildTerminalTheme(hex, variant) {
  const [h, s] = rgbToHsl(...hexToRgb(hex));
  const isDark = variant === 'dark';
  const bg = rgbToHex(...hslToRgb(h, Math.min(26, s * 0.35), isDark ? 9 : 97));
  const fg = rgbToHex(...hslToRgb(h, Math.min(14, s * 0.2), isDark ? 90 : 15));
  const cursor = hex.toUpperCase();
  const L1 = isDark ? 62 : 40;
  const L2 = isDark ? 74 : 48;
  const S1 = isDark ? 68 : 72;
  const ansi = [
    rgbToHex(...hslToRgb(h, 16, isDark ? 18 : 22)),
    rgbToHex(...hslToRgb(355, S1, L1)),
    rgbToHex(...hslToRgb(145, S1 - 8, L1)),
    rgbToHex(...hslToRgb(42, S1 + 4, L1)),
    rgbToHex(...hslToRgb(215, S1, L1)),
    rgbToHex(...hslToRgb(285, S1 - 6, L1)),
    rgbToHex(...hslToRgb(182, S1 - 4, L1)),
    rgbToHex(...hslToRgb(h, 12, isDark ? 82 : 42)),
    rgbToHex(...hslToRgb(h, 14, isDark ? 42 : 55)),
    rgbToHex(...hslToRgb(355, S1 + 10, L2)),
    rgbToHex(...hslToRgb(145, S1, L2)),
    rgbToHex(...hslToRgb(42, S1 + 10, L2)),
    rgbToHex(...hslToRgb(215, S1 + 8, L2)),
    rgbToHex(...hslToRgb(285, S1 + 4, L2)),
    rgbToHex(...hslToRgb(182, S1 + 6, L2)),
    rgbToHex(...hslToRgb(h, 10, isDark ? 96 : 10))
  ];
  // Inject anchor hue into accent cyan/green slot for signature feel
  ansi[6] = rgbToHex(...hslToRgb(h, Math.max(48, s), L1));
  ansi[14] = rgbToHex(...hslToRgb(h, Math.max(54, s), L2));
  return { bg, fg, cursor, ansi };
}

function serializeTerminalConfig(name, t, fmt) {
  if (fmt === 'ghostty') {
    return `# Ghostty Theme · ${name}\nbackground = ${t.bg}\nforeground = ${t.fg}\ncursor-color = ${t.cursor}\n` +
      t.ansi.map((c, i) => `palette = ${i}=${c}`).join('\n');
  }
  if (fmt === 'alacritty') {
    return `# Alacritty Theme · ${name}\n[colors.primary]\nbackground = "${t.bg}"\nforeground = "${t.fg}"\n\n[colors.normal]\nblack = "${t.ansi[0]}"\nred = "${t.ansi[1]}"\ngreen = "${t.ansi[2]}"\nyellow = "${t.ansi[3]}"\nblue = "${t.ansi[4]}"\nmagenta = "${t.ansi[5]}"\ncyan = "${t.ansi[6]}"\nwhite = "${t.ansi[7]}"\n\n[colors.bright]\nblack = "${t.ansi[8]}"\nred = "${t.ansi[9]}"\ngreen = "${t.ansi[10]}"\nyellow = "${t.ansi[11]}"\nblue = "${t.ansi[12]}"\nmagenta = "${t.ansi[13]}"\ncyan = "${t.ansi[14]}"\nwhite = "${t.ansi[15]}"`;
  }
  if (fmt === 'kitty') {
    return `# kitty Theme · ${name}\nbackground ${t.bg}\nforeground ${t.fg}\ncursor ${t.cursor}\n` +
      t.ansi.map((c, i) => `color${i} ${c}`).join('\n');
  }
  return JSON.stringify({
    name: `Color Atlas - ${name}`,
    background: t.bg, foreground: t.fg, cursorColor: t.cursor, selectionBackground: t.ansi[8],
    black: t.ansi[0], red: t.ansi[1], green: t.ansi[2], yellow: t.ansi[3],
    blue: t.ansi[4], purple: t.ansi[5], cyan: t.ansi[6], white: t.ansi[7],
    brightBlack: t.ansi[8], brightRed: t.ansi[9], brightGreen: t.ansi[10], brightYellow: t.ansi[11],
    brightBlue: t.ansi[12], brightPurple: t.ansi[13], brightCyan: t.ansi[14], brightWhite: t.ansi[15]
  }, null, 2);
}

function renderTerminal() {
  document.getElementById('termPicker').value = termAnchorHex.toLowerCase();
  document.getElementById('termVariant').value = termVariant;
  document.getElementById('termFormat').value = termFormat;
  const nearest = findNearestInPool(hexToRgb(termAnchorHex), COLOR_INDEX, new Set());
  const isExactTerm = nearest.hex === termAnchorHex;
  const termSnapBtn = !isExactTerm
    ? ` <button type="button" class="act-btn" onclick="customTermTheme=null;termAnchorHex='${nearest.hex}';renderTerminal();showToast('已吸附至「${escHtml(nearest.name)}」')">吸附到「${escHtml(nearest.name)}」</button>`
    : '';
  document.getElementById('termLabel').innerHTML = customTermTheme
    ? `AI/手动微调终端主题（基于 ${termAnchorHex} · ${escHtml(nearest.name)}）${termSnapBtn}`
    : (isExactTerm
      ? `锚点色 ${termAnchorHex}（${escHtml(nearest.name)} · ${escHtml(nearest.pool_name)}）`
      : `锚点色 ${termAnchorHex}（最接近：${escHtml(nearest.name)} · ${escHtml(nearest.pool_name)}）${termSnapBtn}`);
  const rBtn = document.getElementById('termResetBtn');
  if (rBtn) rBtn.style.display = customTermTheme ? 'inline-block' : 'none';

  const t = customTermTheme || buildTerminalTheme(termAnchorHex, termVariant);
  const coreChips = [
    { key: 'bg', label: 'BG 背景', hex: t.bg },
    { key: 'fg', label: 'FG 正文', hex: t.fg },
    { key: 'cursor', label: 'Cursor', hex: t.cursor }
  ];
  const coreHtml = coreChips.map(ch =>
    `<label class="ansi-chip" style="background:${ch.hex};color:${bestInk(ch.hex)};position:relative;display:block;font-weight:700;" title="点击微调 ${ch.label}（右键复制）" oncontextmenu="event.preventDefault();copyHex('${ch.hex}')">${ch.label}<br>${ch.hex}<input type="color" value="${ch.hex.toLowerCase()}" style="position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;" oninput="editTermSlot('${ch.key}', this.value)"></label>`
  ).join('');
  const ansiHtml = t.ansi.map((hex, i) =>
    `<label class="ansi-chip" style="background:${hex};color:${bestInk(hex)};position:relative;display:block;" title="点击微调 ANSI C${i}（右键复制）" oncontextmenu="event.preventDefault();copyHex('${hex}')">C${i}<br>${hex}<input type="color" value="${hex.toLowerCase()}" style="position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;" oninput="editTermSlot(${i}, this.value)"></label>`
  ).join('');
  document.getElementById('ansiGrid').innerHTML = coreHtml + ansiHtml;

  document.getElementById('termPreview').innerHTML = `
    <div class="term-titlebar" style="background:${t.ansi[0]};color:${t.fg};">
      <div class="term-dots"><span style="background:${t.ansi[1]}"></span><span style="background:${t.ansi[3]}"></span><span style="background:${t.ansi[2]}"></span></div>
      <span>zsh — ${escHtml(nearest.name)} (${termVariant})</span>
      <span>16 ANSI</span>
    </div>
    <div class="term-body" style="background:${t.bg};color:${t.fg};"><span style="color:${t.ansi[6]};font-weight:700;">➜</span> <span style="color:${t.ansi[4]};font-weight:700;">~/color-atlas-zh</span> <span style="color:${t.ansi[5]};">git:(main)</span> <span style="color:${t.fg};">python scripts/color_cli.py ${termAnchorHex}</span>
<span style="color:${t.ansi[2]};">✓ Matched ${COLOR_INDEX.length.toLocaleString()} colors across ${POOLS.length} pools (CIEDE2000)</span>
  <span style="color:${t.ansi[14]};">#1</span>  <span style="color:${t.ansi[11]};">${escHtml(nearest.hex)}</span>  <span style="color:${t.fg};font-weight:700;">${escHtml(nearest.name)}</span>  <span style="color:${t.ansi[8]};">[${escHtml(nearest.pool_name)}]</span>
  <span style="color:${t.ansi[10]};">OK</span>  WCAG Contrast: <span style="color:${t.ansi[12]};">${contrastRatio(t.bg, t.fg).toFixed(2)}:1</span>  Cursor: <span style="background:${t.cursor};color:${bestInk(t.cursor)};padding:0 4px;">${t.cursor}</span>
  <span style="color:${t.ansi[1]};">ERR</span> <span style="color:${t.ansi[9]};">Sample error highlight</span>   <span style="color:${t.ansi[3]};">WARN</span> <span style="color:${t.ansi[13]};">Sample badge</span>
<span style="color:${t.ansi[6]};font-weight:700;">➜</span> <span style="color:${t.ansi[4]};">~/color-atlas-zh</span> <span style="display:inline-block;width:8px;height:14px;background:${t.cursor};vertical-align:middle;"></span></div>`;

  document.getElementById('termCode').textContent = serializeTerminalConfig(nearest.name, t, termFormat);
}
function editTermSlot(slot, hexVal) {
  const base = customTermTheme || buildTerminalTheme(termAnchorHex, termVariant);
  const next = { bg: base.bg, fg: base.fg, cursor: base.cursor, ansi: base.ansi.slice() };
  const hx = hexVal.toUpperCase();
  if (slot === 'bg' || slot === 'fg' || slot === 'cursor') next[slot] = hx;
  else next.ansi[Number(slot)] = hx;
  customTermTheme = next;
  renderTerminal();
}

function onTermControlChange() {
  customTermTheme = null;
  termAnchorHex = document.getElementById('termPicker').value.toUpperCase();
  termVariant = document.getElementById('termVariant').value;
  termFormat = document.getElementById('termFormat').value;
  renderTerminal();
}
function resetTermCustom() { customTermTheme = null; aiHistory.terminal = []; renderTerminal(); showToast('已恢复默认终端推导'); }
function randomTerminalTheme() {
  customTermTheme = null;
  const c = COLOR_INDEX[Math.floor(Math.random() * COLOR_INDEX.length)];
  termAnchorHex = c.hex;
  renderTerminal();
}
function copyTerminalConfig() {
  copyText(document.getElementById('termCode').textContent, `已复制 ${termFormat} 终端配置`);
}

function copySharePaletteURL() {
  const hexes = activePalette.map(c => c.hex.slice(1)).join(',');
  const url = `${location.origin}${location.pathname}#pal=${hexes}`;
  copyText(url, '已复制 5 色色板分享链接');
}

function loadPaletteFromHash() {
  if (typeof location === 'undefined') return;
  const m = location.hash.match(/pal=([0-9a-fA-F,]+)/);
  if (!m) return;
  const hexes = m[1].split(',').filter(h => /^[0-9a-fA-F]{6}$/.test(h)).slice(0, 5);
  if (hexes.length < 3) return;
  const used = new Set();
  const resolved = hexes.map(h => {
    const c = findNearestInPool(hexToRgb('#' + h), COLOR_INDEX, used);
    used.add(c.id);
    return c;
  });
  while (resolved.length < 5) {
    const c = findNearestInPool(hexToRgb('#888888'), COLOR_INDEX, used);
    used.add(c.id);
    resolved.push(c);
  }
  activePalette = resolved;
  palAnchor = resolved[1];
  gradColors = [resolved[1].hex, resolved[2].hex, resolved[3].hex];
  forgeAnchorHex = resolved[1].hex;
  switchTab('generator');
  showToast('已从分享链接载入 5 色色板');
}

// ======================== Color-Science Diagnostics & AI Refine ========================
const aiHistory = { palette: [], lab: [], forge: [], cmf: [], gradient: [], terminal: [] };

function diagnosePalette(colors) {
  const hsls = colors.map(c => rgbToHsl(...hexToRgb(c.hex)));
  const sats = hsls.map(x => x[1]);
  const lits = hsls.map(x => x[2]);
  const avgSat = sats.reduce((a, b) => a + b, 0) / sats.length;
  const lumSpan = Math.max(...lits) - Math.min(...lits);

  let warm = 0, cool = 0;
  const chromaticHues = [];
  hsls.forEach(([h, s]) => {
    if (s < 12) return;
    chromaticHues.push(h);
    if ((h >= 0 && h <= 75) || h >= 310) warm++;
    else cool++;
  });

  let hueSpread = 0;
  if (chromaticHues.length >= 2) {
    const sorted = chromaticHues.slice().sort((a, b) => a - b);
    let maxGap = 360 - sorted[sorted.length - 1] + sorted[0];
    for (let i = 1; i < sorted.length; i++) maxGap = Math.max(maxGap, sorted[i] - sorted[i - 1]);
    hueSpread = Math.round(360 - maxGap);
  }

  const tags = [];
  if (avgSat < 36) tags.push(`平均饱和度仅 ${avgSat.toFixed(0)}%，已偏灰雾/低饱和`);
  else if (avgSat > 76) tags.push(`平均饱和度达 ${avgSat.toFixed(0)}%，偏高饱和刺眼`);
  else tags.push(`平均饱和度 ${avgSat.toFixed(0)}%`);

  if (lumSpan < 38) tags.push(`明度跨度仅 ${lumSpan.toFixed(0)}%，层次偏平发闷`);
  else tags.push(`明度跨度 ${lumSpan.toFixed(0)}%`);

  if (warm === 0 && cool >= 3) tags.push(`全冷色(${cool}冷/0暖)，缺少暖色平衡`);
  else if (cool === 0 && warm >= 3) tags.push(`全暖色(${warm}暖/0冷)，缺少冷色平衡`);
  else tags.push(`冷暖比 ${warm}暖/${cool}冷`);

  if (chromaticHues.length >= 3 && hueSpread < 75) tags.push(`色相高度集中(跨度 ${hueSpread}°)`);

  const surfInkRatio = contrastRatio(colors[0].hex, colors[4].hex);
  if (surfInkRatio < 4.5) tags.push(`浅底与深字对比度仅 ${surfInkRatio.toFixed(1)}:1（不达 AA 标准，需拉大明暗）`);
  else tags.push(`浅底/深字对比度 ${surfInkRatio.toFixed(1)}:1`);

  return tags.join('；');
}

function diagnoseForgeTokens(tokens) {
  const tags = [];
  const [, lBgS] = rgbToHsl(...hexToRgb(tokens.light.background));
  const [, dBgS] = rgbToHsl(...hexToRgb(tokens.dark.background));
  if (lBgS > 24) tags.push(`浅色背景饱和度 ${lBgS.toFixed(0)}% 偏高（易显染色发脏，建议压回中性浅底）`);
  if (dBgS > 28) tags.push(`深色背景饱和度 ${dBgS.toFixed(0)}% 偏高（易显整屏发蓝/发闷，建议退回中性炭灰）`);

  const lBtnR = contrastRatio(tokens.light.primary, tokens.light.primaryFg);
  const dBtnR = contrastRatio(tokens.dark.primary, tokens.dark.primaryFg);
  const lTxtR = contrastRatio(tokens.light.background, tokens.light.foreground);
  const dTxtR = contrastRatio(tokens.dark.background, tokens.dark.foreground);
  if (lBtnR < 4.5) tags.push(`浅色主按钮对比度 ${lBtnR.toFixed(1)}:1 偏低`);
  if (dBtnR < 4.5) tags.push(`深色主按钮对比度 ${dBtnR.toFixed(1)}:1 偏低`);
  tags.push(`正文对比度 浅${lTxtR.toFixed(1)}:1 / 深${dTxtR.toFixed(1)}:1`);
  return tags.join('；');
}

function avgPaletteDeltaE(oldCols, newCols) {
  let sum = 0;
  const n = Math.min(oldCols.length, newCols.length);
  for (let i = 0; i < n; i++) sum += ciede2000(oldCols[i].lab, newCols[i].lab);
  return n ? sum / n : 0;
}

const AI_CFG_KEY = 'color_atlas_zh_ai_cfg_v1';
const AI_PRESETS = {
  deepseek: { baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-flash' },
  siliconflow: { baseUrl: 'https://api.siliconflow.cn/v1', model: 'Qwen/Qwen2.5-72B-Instruct' },
  dashscope: { baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
  openai: { baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  ollama: { baseUrl: 'http://127.0.0.1:11434/v1', model: 'qwen2.5:7b' }
};

function loadAiCfg() {
  try { const s = localStorage.getItem(AI_CFG_KEY); if (s) return JSON.parse(s); } catch (e) {}
  return { baseUrl: '', model: '', apiKey: '' };
}
let aiCfg = loadAiCfg();

function syncAiButtonState() {
  const btn = document.getElementById('aiSettingsBtn');
  if (!btn) return;
  const ready = Boolean((aiCfg.baseUrl && aiCfg.model) || localLlmReady);
  btn.textContent = ready ? '🤖 AI 已就绪' : '🤖 AI 设置';
  btn.style.borderColor = ready ? '#93c5fd' : '';
  btn.style.color = ready ? '#1d4ed8' : '';
}
function openAiSettings() {
  document.getElementById('aiBaseUrl').value = aiCfg.baseUrl || '';
  document.getElementById('aiModel').value = aiCfg.model || '';
  document.getElementById('aiApiKey').value = aiCfg.apiKey || '';
  document.getElementById('aiPresetSelect').value = '';
  document.getElementById('aiModal').classList.add('open');
}
function closeAiSettings() {
  const m = document.getElementById('aiModal');
  if (m) m.classList.remove('open');
}
function applyAiPreset(key) {
  const p = AI_PRESETS[key];
  if (!p) return;
  document.getElementById('aiBaseUrl').value = p.baseUrl;
  document.getElementById('aiModel').value = p.model;
}
function saveAiSettings() {
  aiCfg = {
    baseUrl: document.getElementById('aiBaseUrl').value.trim().replace(/\/+$/, ''),
    model: document.getElementById('aiModel').value.trim(),
    apiKey: document.getElementById('aiApiKey').value.trim()
  };
  try { localStorage.setItem(AI_CFG_KEY, JSON.stringify(aiCfg)); } catch (e) {}
  syncAiButtonState();
  closeAiSettings();
  showToast('已保存 AI 接口设置（仅存本机浏览器）');
}
function clearAiSettings() {
  aiCfg = { baseUrl: '', model: '', apiKey: '' };
  try { localStorage.removeItem(AI_CFG_KEY); } catch (e) {}
  document.getElementById('aiBaseUrl').value = '';
  document.getElementById('aiModel').value = '';
  document.getElementById('aiApiKey').value = '';
  syncAiButtonState();
  showToast('已清空 AI 设置');
}

async function callAiJson(systemPrompt, userPrompt) {
  // 1. Direct BYOK OpenAI-compatible call from browser
  if (aiCfg.baseUrl && aiCfg.model) {
    const headers = { 'Content-Type': 'application/json' };
    if (aiCfg.apiKey) headers['Authorization'] = `Bearer ${aiCfg.apiKey}`;
    const res = await fetch(`${aiCfg.baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: aiCfg.model,
        temperature: 0.6,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      })
    });
    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = await res.json();
    const content = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || '';
    const m = content.match(/\{[\s\S]*\}/);
    if (!m) throw new Error('模型未返回有效 JSON');
    return JSON.parse(m[0]);
  }
  // 2. Fallback to local_server.py /api/ai-refine (only when local LLM engine is configured)
  if (localLlmReady) {
    const res = await fetch('/api/ai-refine', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ system: systemPrompt, prompt: userPrompt })
    });
    if (!res.ok) throw new Error(`Local API ${res.status}`);
    return await res.json();
  }
  openAiSettings();
  throw new Error('请先配置 AI 接口（DeepSeek / 通义千问 / Ollama 等）或启动本机服务');
}

async function runAiRefine(target) {
  const idMap = {
    palette: ['aiPalInput', 'aiPalBtn', 'aiPalNote'],
    lab: ['aiLabInput', 'aiLabBtn', 'aiLabNote'],
    forge: ['aiForgeInput', 'aiForgeBtn', 'aiForgeNote'],
    cmf: ['aiCmfInput', 'aiCmfBtn', 'aiCmfNote'],
    gradient: ['aiGradInput', 'aiGradBtn', 'aiGradNote'],
    terminal: ['aiTermInput', 'aiTermBtn', 'aiTermNote']
  };
  const [inputId, btnId, noteId] = idMap[target] || idMap.palette;
  const feedback = document.getElementById(inputId).value.trim();
  if (!feedback) { showToast('请先输入一句你想怎么微调的要求'); return; }

  const btn = document.getElementById(btnId);
  const oldLabel = btn.textContent;
  btn.disabled = true;
  btn.textContent = '微调中…';

  const hist = aiHistory[target] || [];
  const histText = hist.length
    ? `\n最近微调记录：\n` + hist.slice(-3).map((h, i) => `${i + 1}. 用户说「${h.q}」→ AI 调整：${h.a}`).join('\n')
    : '';
  const critiqueRule = '重要语义规则：请结合下方「色板体检诊断」辨别中文吐槽与目标需求。当用户感叹现状缺点（如“好雾蒙蒙的啊/好蓝啊/太暗了/好脏/太刺眼/太闷”），且体检显示该特征已偏重时，必须往反方向修正（如“好雾蒙蒙的”→去灰提纯、提高清晰度与对比度；“好蓝啊”→大背景退回中性灰、减少蓝色占比）；只有明确说“想要/改成/偏……一点”时才往该方向加强。';

  try {
    if (target === 'palette' || target === 'lab') {
      const oldPal = activePalette.slice();
      const diag = diagnosePalette(oldPal);
      const cur = oldPal.map((c, i) => ({ role: PAL_ROLES[i], name: c.name, hex: c.hex, locked: palLocks[i] }));
      const sys = `你是专业色彩总监。${critiqueRule} 若某槽位 locked=true，必须原样保留其 hex 不得改动，其余槽位围绕锁定色协调微调。严格返回 JSON：{"hexes":["#HEX1","#HEX2","#HEX3","#HEX4","#HEX5"],"reason":"一句话中文说明调整思路"}。不要输出任何多余文字。`;
      const usr = `当前 5 色方案（浅底/主色/辅色/点缀/深字）：${JSON.stringify(cur)}\n色板体检诊断：${diag}${histText}\n本轮用户反馈：${feedback}`;
      const out = await callAiJson(sys, usr);
      if (Array.isArray(out.hexes) && out.hexes.length === 5) {
        const used = new Set(oldPal.filter((_, i) => palLocks[i]).map(c => c.id));
        activePalette = out.hexes.map((hx, i) => {
          if (palLocks[i]) return oldPal[i];
          const clean = String(hx).trim().toUpperCase();
          if (!/^#[0-9A-F]{6}$/.test(clean)) return activePalette[i];
          if (getActiveGenPoolFilter() === 'FREE') return makeContinuousColor(hexToRgb(clean));
          const near = findNearestInPool(hexToRgb(clean), getPoolCandidates(getActiveGenPoolFilter()), used);
          used.add(near.id);
          return near;
        });
        const deShift = avgPaletteDeltaE(oldPal, activePalette);
        palAnchor = activePalette[1];
        gradColors = [activePalette[1].hex, activePalette[2].hex, activePalette[3].hex];
        forgeAnchorHex = activePalette[1].hex;
        cmfItems = [];
        if (target === 'lab') renderStyleLab();
        else renderGenerator();
        aiHistory[target].push({ q: feedback, a: out.reason || '已更新色板' });
        if (aiHistory[target].length > 3) aiHistory[target].shift();
        const noteEl = document.getElementById(noteId);
        if (noteEl) {
          noteEl.style.display = 'block';
          noteEl.textContent = `🤖 AI 调整：${out.reason || '已完成微调'}（平均色差 ΔE ${deShift.toFixed(1)} · ${diagnosePalette(activePalette)}）`;
        }
        showToast('已完成 5 色方案 AI 微调');
      }
    } else if (target === 'gradient') {
      const sys = `你是视觉渐变设计师。${critiqueRule} 严格返回 JSON：{"colors":["#HEX1","#HEX2","#HEX3"],"angle":135,"type":"linear|radial","reason":"一句话说明"}。`;
      const usr = `当前渐变：colors=${JSON.stringify(gradColors)}, angle=${gradAngle}, type=${gradType}${histText}\n用户反馈：${feedback}`;
      const out = await callAiJson(sys, usr);
      if (Array.isArray(out.colors) && out.colors.length >= 2) {
        gradColors = [out.colors[0], out.colors[1], out.colors[2] || out.colors[1]].map(h => String(h).toUpperCase());
        if (typeof out.angle === 'number') gradAngle = Math.max(0, Math.min(360, Math.round(out.angle)));
        if (out.type === 'radial' || out.type === 'linear') gradType = out.type;
        document.getElementById('gradAngle').value = gradAngle;
        document.getElementById('gradType').value = gradType;
        renderGradients();
        aiHistory.gradient.push({ q: feedback, a: out.reason || '已更新渐变' });
        if (aiHistory.gradient.length > 3) aiHistory.gradient.shift();
        const noteEl = document.getElementById(noteId);
        if (noteEl && out.reason) { noteEl.style.display = 'block'; noteEl.textContent = `🤖 AI 调整：${out.reason}`; }
        showToast('已完成渐变 AI 微调');
      }
    } else if (target === 'terminal') {
      const curT = customTermTheme || buildTerminalTheme(termAnchorHex, termVariant);
      const curRatio = contrastRatio(curT.bg, curT.fg);
      const sys = `你是资深终端配色设计师。${critiqueRule} 确保终端背景与前景对比度 >= 6:1，护眼清晰。严格返回 JSON：{"bg":"#...","fg":"#...","cursor":"#...","ansi":["#0",...共16个HEX],"reason":"一句话说明"}。`;
      const usr = `当前终端主题（底/字对比度 ${curRatio.toFixed(1)}:1）：${JSON.stringify(curT)}${histText}\n用户反馈：${feedback}`;
      const out = await callAiJson(sys, usr);
      if (out.bg && out.fg && Array.isArray(out.ansi) && out.ansi.length === 16) {
        if (contrastRatio(out.bg, out.fg) < 4.5) out.fg = bestInk(out.bg);
        customTermTheme = { bg: out.bg.toUpperCase(), fg: out.fg.toUpperCase(), cursor: (out.cursor || out.ansi[6]).toUpperCase(), ansi: out.ansi.map(x => String(x).toUpperCase()) };
        renderTerminal();
        aiHistory.terminal.push({ q: feedback, a: out.reason || '已更新终端配色' });
        if (aiHistory.terminal.length > 3) aiHistory.terminal.shift();
        const noteEl = document.getElementById(noteId);
        if (noteEl && out.reason) { noteEl.style.display = 'block'; noteEl.textContent = `🤖 AI 调整：${out.reason}（底/字对比度 ${contrastRatio(customTermTheme.bg, customTermTheme.fg).toFixed(1)}:1）`; }
        showToast('已完成终端配色 AI 微调');
      }
    } else if (target === 'forge') {
      const curTokens = customForgeTokens || buildThemeTokens(forgeAnchorHex);
      const diag = diagnoseForgeTokens(curTokens);
      const sys = `你是资深 UI 视觉设计师。${critiqueRule} 确保高可读性与克制高级感，避免整屏高饱和染色。严格返回 JSON：{"light":{"background":"#...","foreground":"#...","card":"#...","primary":"#...","primaryFg":"#...","secondary":"#...","mutedFg":"#...","border":"#..."},"dark":{"background":"#...","foreground":"#...","card":"#...","primary":"#...","primaryFg":"#...","secondary":"#...","mutedFg":"#...","border":"#..."},"reason":"一句话中文说明"}。`;
      const usr = `当前 Theme Forge Token：${JSON.stringify(curTokens)}\n主题体检诊断：${diag}${histText}\n本轮用户反馈：${feedback}`;
      const out = await callAiJson(sys, usr);
      if (out.light && out.dark && out.light.background && out.dark.background) {
        const nextL = { ...curTokens.light, ...out.light };
        const nextD = { ...curTokens.dark, ...out.dark };
        // Post-check guardrail: enforce WCAG readable button foreground
        if (contrastRatio(nextL.primary, nextL.primaryFg) < 4.5) nextL.primaryFg = bestInk(nextL.primary);
        if (contrastRatio(nextD.primary, nextD.primaryFg) < 4.5) nextD.primaryFg = bestInk(nextD.primary);
        customForgeTokens = { light: nextL, dark: nextD };
        renderThemeForge();
        aiHistory.forge.push({ q: feedback, a: out.reason || '已更新主题' });
        if (aiHistory.forge.length > 3) aiHistory.forge.shift();
        const noteEl = document.getElementById(noteId);
        if (noteEl) {
          noteEl.style.display = 'block';
          noteEl.textContent = `🤖 AI 调整：${out.reason || '已完成主题微调'}（${diagnoseForgeTokens(customForgeTokens)}）`;
        }
        showToast('已完成 UI 主题 AI 微调');
      }
    } else if (target === 'cmf') {
      const diag = diagnosePalette(cmfItems.map(it => it.color));
      const cur = cmfItems.map(it => ({ role: it.role, ratio: it.ratio, hex: it.color.hex, material: it.material, finish: it.finish, tex: it.tex, note: it.note }));
      const sys = `你是工业与空间 CMF 设计专家。${critiqueRule} tex 仅限 plaster|wood|weave|velvet|glass|frosted|fluted|brushed|matte|terrazzo|marble|ceramic|leather|paper。严格返回 JSON：{"slots":[{"role":"...","ratio":55,"hex":"#RRGGBB","material":"...","finish":"...","tex":"plaster","note":"..."}],"reason":"一句话说明"}，共5项，ratio总和100。`;
      const usr = `当前领域：${cmfDomain}，色板体检：${diag}\n当前 CMF：${JSON.stringify(cur)}${histText}\n本轮用户反馈：${feedback}`;
      const out = await callAiJson(sys, usr);
      if (Array.isArray(out.slots) && out.slots.length === 5) {
        const used = new Set();
        cmfItems = out.slots.map((sl, i) => {
          const clean = String(sl.hex || '').trim().toUpperCase();
          const c = /^#[0-9A-F]{6}$/.test(clean) ? findNearestInPool(hexToRgb(clean), COLOR_INDEX, used) : cmfItems[i].color;
          used.add(c.id);
          return { color: c, role: sl.role || cmfItems[i].role, ratio: Number(sl.ratio) || cmfItems[i].ratio, material: sl.material || cmfItems[i].material, finish: sl.finish || cmfItems[i].finish, tex: sl.tex || cmfItems[i].tex, note: sl.note || cmfItems[i].note };
        });
        renderCmf();
        aiHistory.cmf.push({ q: feedback, a: out.reason || '已更新 CMF' });
        if (aiHistory.cmf.length > 3) aiHistory.cmf.shift();
        const noteEl = document.getElementById(noteId);
        if (noteEl && out.reason) { noteEl.style.display = 'block'; noteEl.textContent = `🤖 AI 调整：${out.reason}`; }
        showToast('已完成 CMF 方案 AI 微调');
      }
    }
  } catch (e) {
    showToast(e.message || 'AI 微调失败');
  } finally {
    btn.disabled = false;
    btn.textContent = oldLabel;
  }
}

// ======================== Optional Local Server Enhancements ========================
let localApiReady = false;
let localLlmReady = false;
async function detectLocalServer() {
  if (typeof location === 'undefined') return;
  if (!['localhost', '127.0.0.1'].includes(location.hostname)) return;
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.ok) {
      localApiReady = true;
      localLlmReady = Boolean(
        typeof data.llm_ready === 'boolean'
          ? data.llm_ready
          : (data.engine && !String(data.engine).startsWith('offline'))
      );
      const badge = document.getElementById('localBadge');
      if (badge) { badge.style.display = 'inline-block'; badge.textContent = '⚡ 本机增强'; badge.title = `当前本机后端：${data.engine}`; }
      document.querySelectorAll('.local-only').forEach(el => { el.style.display = 'inline-flex'; });
      syncAiButtonState();
    }
  } catch (e) {}
}

async function runSmartSemanticSearch() {
  const q = document.getElementById('searchInput').value.trim();
  if (!q) { showToast('请先输入意境或画面描述，如「王家卫电影里潮湿的霓虹绿」'); return; }
  if (localApiReady && !(aiCfg.baseUrl && aiCfg.model)) { return runLocalSemanticSearch(); }
  showToast('AI 正在解析意境色彩…');
  try {
    const out = await callAiJson(
      '你是色彩学家。将中文画面、电影、情绪或文化意象转为最贴切的一个 HEX 色值。严格返回 JSON：{"hex":"#RRGGBB","reason":"15字内中文解读"}。',
      `描述：${q}`
    );
    if (out.hex && /^#[0-9a-fA-F]{6}$/.test(out.hex)) {
      document.getElementById('searchInput').value = out.hex.toUpperCase();
      renderAtlas();
      showToast(`🧠 意境解析：${out.reason || q} → ${out.hex.toUpperCase()}`);
    }
  } catch (e) { showToast(e.message || '意境解析失败'); }
}

function describeColorForPrompt(r, g, b) {
  const [h, s, l] = rgbToHsl(r, g, b);
  const litDesc = l > 86 ? '极浅/近白' : (l > 68 ? '浅亮' : (l > 42 ? '中等明度' : (l > 22 ? '偏深' : '极深/近黑')));
  const satDesc = s < 12 ? '无彩中性灰' : (s < 32 ? '低饱和灰雾调' : (s < 65 ? '柔和中饱和' : '高饱和鲜明'));
  let hueDesc = '中性色';
  if (s >= 12) {
    if (h < 15 || h >= 345) hueDesc = '正红/绯红';
    else if (h < 35) hueDesc = '暖橘/珊瑚/焦糖';
    else if (h < 62) hueDesc = '明黄/鹅黄/琥珀';
    else if (h < 150) hueDesc = '黄绿/草绿/松绿';
    else if (h < 198) hueDesc = '青绿/湖青/薄荷';
    else if (h < 252) hueDesc = '天蓝/靛蓝/深蓝';
    else if (h < 305) hueDesc = '薰衣草紫/葡萄紫';
    else hueDesc = '玫红/玫瑰粉紫';
  }
  return `HEX ${rgbToHex(r, g, b)}，RGB(${r},${g},${b})，HSL(${h.toFixed(0)}°, ${s.toFixed(0)}%, ${l.toFixed(0)}%)，视觉特征：${litDesc}、${satDesc}的${hueDesc}`;
}

// ======================== Tab 3.2: Dedicated Color Naming Studio ========================
let namingHex = '#4E8B73';
let lastNamingItems = [];
let offlineNamingPage = 0;

function showOfflineNamingBatch(nextPage) {
  if (!NAMING_BANK.length) return;
  if (nextPage) offlineNamingPage = (offlineNamingPage + 1) % 4;
  else offlineNamingPage = 0;
  const rgb = hexToRgb(namingHex);
  const tLab = rgbToLab(...rgb);
  const ranked = NAMING_BANK
    .map(it => {
      const de = ciede2000(tLab, it.lab);
      const sim = Math.max(0, Math.min(100, 100 * Math.exp(-de / 32)));
      return { ...it, de, sim };
    })
    .sort((a, b) => a.de - b.de);
  const batch = ranked.slice(offlineNamingPage * 6, offlineNamingPage * 6 + 6);
  lastNamingItems = batch;
  document.getElementById('namingResultsTitle').textContent = `📚 离线 315 词库匹配（第 ${offlineNamingPage + 1}/4 批 · 点右侧 AI 按钮可现场原创）`;
  document.getElementById('namingResultsGrid').innerHTML = batch.map((it, idx) => {
    const copyVal = `${it.short}｜${it.long}（${namingHex}）`;
    return `<div class="gen-card" onclick="copyText('${escHtml(copyVal)}', '已复制：${escHtml(it.short)}')">
      <div class="gen-dot" style="background:${it.hex}" title="词库锚点色 ${it.hex}"></div>
      <div style="flex:1;min-width:0;">
        <div class="gen-short">
          <span>${escHtml(it.short)}</span>
          <span class="gen-tag">${escHtml(it.tag || '灵感')}</span>
          <span style="font-size:0.72rem;color:var(--muted);font-weight:500;">${it.sim.toFixed(0)}%</span>
          <button type="button" class="act-btn" style="margin-left:auto;" onclick="event.stopPropagation();previewCustomNamedCard(${idx})">🖼️ 色卡</button>
        </div>
        <div class="gen-long">${escHtml(it.long)}</div>
      </div>
    </div>`;
  }).join('');
}

function renderNamingStudio() {
  const rgb = hexToRgb(namingHex);
  const ink = bestInk(namingHex);
  const sw = document.getElementById('namingSwatch');
  if (sw) { sw.style.background = namingHex; sw.style.color = ink; }
  document.getElementById('namingPicker').value = namingHex.toLowerCase();
  document.getElementById('namingHexInput').value = namingHex;
  document.getElementById('namingSwatchHex').textContent = `${namingHex} · RGB(${rgb.join(', ')})`;
  const [h, s, l] = rgbToHsl(...rgb);
  document.getElementById('namingSwatchFeel').textContent = `${rgbToOklch(...rgb)} · HSL(${h.toFixed(0)}°, ${s.toFixed(0)}%, ${l.toFixed(0)}%)`;

  // Show top-3 closest real FELISSIMO 500 colors as live style references
  const tLab = rgbToLab(...rgb);
  const felRefs = FELISSIMO_INDEX.map(c => ({ c, de: ciede2000(tLab, c.lab) })).sort((a, b) => a.de - b.de).slice(0, 3);
  document.getElementById('namingRefBar').innerHTML =
    '同色域芬理希梦真实参考：' + felRefs.map(({ c }) =>
      `<span class="dom-chip" style="margin-left:4px;cursor:default;"><span class="dom-dot" style="background:${c.hex}"></span>${escHtml(c.name)} · ${escHtml(c.desc)}</span>`
    ).join('');
  showOfflineNamingBatch(false);
}

function onNamingColorPick(hexVal) {
  namingHex = hexVal.toUpperCase();
  renderNamingStudio();
}
function onNamingHexInput(val) {
  const rgb = parseColorInput(val);
  if (rgb) {
    namingHex = rgbToHex(...rgb);
    renderNamingStudio();
  }
}
function randomNamingColor() {
  const h = Math.random() * 360, s = 22 + Math.random() * 68, l = 24 + Math.random() * 62;
  namingHex = rgbToHex(...hslToRgb(h, s, l));
  renderNamingStudio();
}

function previewCustomNamedCard(idx) {
  const it = lastNamingItems[idx];
  if (!it) return;
  const rgb = hexToRgb(namingHex);
  const fakeColor = {
    name: it.short,
    alt: it.tag || '原创命名',
    desc: it.long,
    poem: '',
    hex: namingHex,
    rgb,
    pool: 'custom',
    pool_name: '颜色起名工坊',
    sub: it.tag || ''
  };
  const canvas = renderColorCardCanvas(fakeColor);
  document.getElementById('cardModalImg').src = canvas.toDataURL('image/png');
  document.getElementById('cardModalTitle').textContent = `${it.short} · ${namingHex}`;
  document.getElementById('cardModalCopyBtn').textContent = '复制 HEX';
  document.getElementById('cardModalCopyBtn').onclick = () => copyHex(namingHex);
  document.getElementById('cardModalDlBtn').onclick = () => {
    downloadCanvasPNG(canvas, `${it.short}_${namingHex.slice(1)}.png`);
    showToast(`已导出原创色卡：${it.short}_${namingHex.slice(1)}.png`);
  };
  document.getElementById('cardModal').classList.add('open');
}

async function runStudioAiNaming() {
  const rgb = hexToRgb(namingHex);
  const styleSel = document.getElementById('namingStyleSelect');
  const styleKey = styleSel ? styleSel.value : 'felissimo';
  const userCtx = (document.getElementById('namingContextInput').value || '').trim();
  const btn = document.getElementById('namingRunBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'AI 构思中…'; }

  const colorDesc = describeColorForPrompt(...rgb);
  const tLab = rgbToLab(...rgb);
  const felExamples = FELISSIMO_INDEX
    .map(c => ({ c, de: ciede2000(tLab, c.lab) }))
    .sort((a, b) => a.de - b.de)
    .slice(0, 4)
    .map(({ c }) => `- ${c.name}｜${c.desc} (${c.hex})`)
    .join('\n');

  const stylePrompts = {
    felissimo: `你是顶级中文色彩文案总监，精通日本 FELISSIMO（芬理希梦）500 色铅笔 TOKYO SEEDS 的起名美学。
核心心法：
1. 每组输出 short（2–4字凝练简名）、long（带生活微景、感官通感、童话拟人或轻幽默的中文长名，统一以“色”结尾）、tag（2–4字标签，如 生活微景 / 午后切片 / 感官通感 / 童话拟人 / 轻情绪 / 物象诗意）。
2. 6 组长名必须长短错落：2 条精炼短句（5–9字）、2 条中句（10–13字）、2 条画面长句（14–18字）。
3. 严禁空洞陈词滥调（禁用“治愈、温柔、高级感、浪漫、时光、岁月、梦想、星辰大海”等泛滥词），必须落到具体可触的日常物象、食物、天气、器物、声音或俏皮台词。
4. short 与 long 必须 100% 指向同一意象，且绝对忠实于该颜色的真实明度与饱和度（例如浅淡色不能写浓烈意象，灰暗色不能写刺眼荧光）。
同色域芬理希梦官方真实例子（学习神韵与节奏，绝不照抄原词）：
${felExamples}`,
    guofeng: `你是中国传统色彩考据与诗词文案专家。
要求：
1. short 为 2–3 字考究古风色名（取材天然矿物、草木、瓷釉、织造、天象），long 为一句 8–16 字雅致意象释义（无现代网感词），tag 为 2–4 字门类（瓷釉/草木/天象/织造/丹青）。
2. 必须严格贴合颜色真实明度与冷暖。`,
    minimal: `你是现代极简建筑与工业设计 CMF 文案专家。
要求：
1. short 为 2–4 字克制高级质感色名（如 哑光石灰 / 烟熏橡木 / 冷砂岩），long 为 8–15 字材质、光影或空间氛围描述，tag 为 2–4 字领域（建筑/织物/金属/器物/光影）。`,
    dessert: `你是法式甜点与轻快日常色彩文案师（马卡龙 / 咖啡馆美学）。
要求：
1. short 为 2–5 字有食欲感或轻盈画面感的色名，long 为 8–15 字轻快俏皮的感官短句，tag 为 2–4 字标签（甜点/饮品/午后/花果）。`
  };

  try {
    const sys = `${stylePrompts[styleKey] || stylePrompts.felissimo}\n严格返回 JSON：{"items":[{"short":"...","long":"...","tag":"..."}]}，共 6 组，不要输出任何多余文字。`;
    const usr = `请为以下颜色原创 6 组中文色名：\n${colorDesc}` + (userCtx ? `\n用户指定场景/意象：${userCtx}` : '');
    const out = await callAiJson(sys, usr);
    if (Array.isArray(out.items) && out.items.length) {
      lastNamingItems = out.items.slice(0, 6);
      const styleLabel = styleSel ? styleSel.options[styleSel.selectedIndex].text : 'AI';
      document.getElementById('namingResultsTitle').textContent = `✨ 已为 ${namingHex} 原创 ${lastNamingItems.length} 组「${styleLabel}」色名`;
      document.getElementById('namingResultsGrid').innerHTML = lastNamingItems.map((it, idx) => {
        const copyVal = `${it.short}｜${it.long}（${namingHex}）`;
        return `<div class="gen-card" onclick="copyText('${escHtml(copyVal)}', '已复制：${escHtml(it.short)}')">
          <div class="gen-dot" style="background:${namingHex}"></div>
          <div style="flex:1;min-width:0;">
            <div class="gen-short">
              <span>${escHtml(it.short)}</span>
              <span class="gen-tag">${escHtml(it.tag || '原创')}</span>
              <button type="button" class="act-btn" style="margin-left:auto;" onclick="event.stopPropagation();previewCustomNamedCard(${idx})">🖼️ 色卡</button>
            </div>
            <div class="gen-long">${escHtml(it.long)}</div>
          </div>
        </div>`;
      }).join('');
      showToast(`已原创 ${lastNamingItems.length} 组色名`);
    }
  } catch (e) {
    showToast(e.message || 'AI 起名失败');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '✨ AI 原创 6 组色名'; }
  }
}

async function runSmartAiNaming() { return runStudioAiNaming(); }

async function runLocalSemanticSearch() {
  if (!localApiReady) return;
  const q = document.getElementById('searchInput').value.trim();
  if (!q) { showToast('请先输入意境或画面描述，如「王家卫电影里潮湿的霓虹绿」'); return; }
  showToast('正在解析意境色彩…');
  try {
    const res = await fetch('/api/semantic-search', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: q })
    });
    const data = await res.json();
    if (data.hex) {
      document.getElementById('searchInput').value = data.hex;
      renderAtlas();
      showToast(`意境解析：${data.reason} → ${data.hex}`);
    }
  } catch (e) { showToast('本机语义解析失败'); }
}

async function runLocalAiNaming(styleOverride) {
  if (!localApiReady || !lastTargetRgb) return;
  const hx = rgbToHex(...lastTargetRgb);
  const style = styleOverride || (activePool === 'chinese' || activePool === 'palace_384' ? 'guofeng' : 'felissimo');
  showToast('正在现场原创色名…');
  try {
    const res = await fetch('/api/ai-naming', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hex: hx, style })
    });
    const data = await res.json();
    if (data.items && data.items.length) {
      document.getElementById('genTitle').textContent = `🤖 本机 AI 原创色名（${data.engine}）`;
      document.getElementById('genCards').innerHTML = data.items.map(it => {
        const copyVal = `${it.short}｜${it.long}（${hx}）`;
        return `<div class="gen-card" onclick="copyText('${escHtml(copyVal)}', '已复制：${escHtml(it.short)}')">
          <div class="gen-dot" style="background:${hx}"></div>
          <div>
            <div class="gen-short">${escHtml(it.short)} <span class="gen-tag">${escHtml(it.tag || '原创')}</span></div>
            <div class="gen-long">${escHtml(it.long)}</div>
          </div>
        </div>`;
      }).join('');
      showToast(`已生成 ${data.items.length} 组原创色名`);
    }
  } catch (e) { showToast('AI 起名调用失败'); }
}

async function exportViaLocalServer(fmt) {
  if (!localApiReady) return;
  showToast(`正在导出 ${fmt}…`);
  try {
    const payload = {
      name: `palette_${activePalette[1].name}`,
      colors: activePalette.map(c => ({ name: c.name, hex: c.hex, rgb: c.rgb, pool_name: c.pool_name, sub: c.sub, alt: c.alt, desc: c.desc, poem: c.poem || '' }))
    };
    const res = await fetch(`/api/export/${fmt}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('export failed');
    const blob = await res.blob();
    const ext = fmt === 'figma' ? 'figma-tokens.json' : (fmt === 'cards-zip' ? 'cards.zip' : fmt);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `color_atlas_${activePalette[1].hex.slice(1)}.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    showToast(`已导出 .${ext}`);
  } catch (e) { showToast(`导出失败：${e.message}`); }
}

// ======================== Local Photo Picker ========================
let photoCtx = null;
function togglePhotoDrawer() {
  const d = document.getElementById('photoDrawer');
  const open = d.style.display === 'block';
  d.style.display = open ? 'none' : 'block';
  document.getElementById('photoBtn').classList.toggle('active', !open);
}
function closePhotoDrawer() {
  document.getElementById('photoDrawer').style.display = 'none';
  document.getElementById('photoBtn').classList.remove('active');
}
function onPhotoFileChange(ev) {
  const file = ev.target.files && ev.target.files[0];
  if (file) loadImageFile(file);
  ev.target.value = '';
}
function loadImageFile(file) {
  if (!file || !file.type.startsWith('image/')) return;
  switchTab('atlas');
  document.getElementById('photoDrawer').style.display = 'block';
  document.getElementById('photoBtn').classList.add('active');
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    const canvas = document.getElementById('photoCanvas');
    const scale = Math.min(1, 900 / img.naturalWidth, 540 / img.naturalHeight);
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    photoCtx = canvas.getContext('2d', { willReadFrequently: true });
    photoCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    document.getElementById('photoDrop').style.display = 'none';
    document.getElementById('photoGrid').style.display = 'grid';
    document.getElementById('pickMarker').style.display = 'none';
    extractDominantColors(canvas, photoCtx);
  };
  img.src = url;
}
function extractDominantColors(canvas, ctx) {
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const buckets = new Map();
  const step = Math.max(1, Math.floor((canvas.width * canvas.height) / 6000));
  for (let i = 0; i < data.length; i += 4 * step) {
    if (data[i+3] < 128) continue;
    const r = data[i], g = data[i+1], b = data[i+2];
    const key = `${r>>4},${g>>4},${b>>4}`;
    const cur = buckets.get(key) || { count:0, r:0, g:0, b:0 };
    cur.count++; cur.r += r; cur.g += g; cur.b += b;
    buckets.set(key, cur);
  }
  const sorted = Array.from(buckets.values()).sort((a,b) => b.count - a.count);
  const picked = [];
  for (const b of sorted) {
    const rgb = [Math.round(b.r/b.count), Math.round(b.g/b.count), Math.round(b.b/b.count)];
    if (picked.every(p => Math.hypot(p[0]-rgb[0], p[1]-rgb[1], p[2]-rgb[2]) > 36)) {
      picked.push(rgb);
      if (picked.length >= 6) break;
    }
  }
  document.getElementById('dominantBar').innerHTML = '<span>照片主色（点击一键跨库比色）：</span>' + picked.map(rgb => {
    const hex = rgbToHex(rgb[0], rgb[1], rgb[2]);
    return `<button type="button" class="dom-chip" onclick="applyPickedRgb(${rgb[0]},${rgb[1]},${rgb[2]})"><span class="dom-dot" style="background:${hex}"></span>${hex}</button>`;
  }).join('');
}
function applyPickedRgb(r, g, b) {
  document.getElementById('searchInput').value = `rgb(${r}, ${g}, ${b})`;
  renderAtlas();
}

(function initWorkbench() {
  if (typeof document === 'undefined') return;
  const drop = document.getElementById('photoDrop');
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('dragover'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('dragover'));
  drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('dragover'); if (e.dataTransfer.files[0]) loadImageFile(e.dataTransfer.files[0]); });

  const canvas = document.getElementById('photoCanvas');
  canvas.addEventListener('click', e => {
    if (!photoCtx) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(canvas.width-1, Math.floor((e.clientX-rect.left)*(canvas.width/rect.width))));
    const y = Math.max(0, Math.min(canvas.height-1, Math.floor((e.clientY-rect.top)*(canvas.height/rect.height))));
    const x0 = Math.max(0, x-1), y0 = Math.max(0, y-1);
    const w = Math.min(canvas.width-x0, 3), h = Math.min(canvas.height-y0, 3);
    const d = photoCtx.getImageData(x0, y0, w, h).data;
    let rs=0, gs=0, bs=0, n=0;
    for (let i=0; i<d.length; i+=4) { rs+=d[i]; gs+=d[i+1]; bs+=d[i+2]; n++; }
    const [r, g, b] = [Math.round(rs/n), Math.round(gs/n), Math.round(bs/n)];
    const marker = document.getElementById('pickMarker');
    marker.style.left = `${e.clientX - rect.left + canvas.offsetLeft}px`;
    marker.style.top = `${e.clientY - rect.top + canvas.offsetTop}px`;
    marker.style.background = rgbToHex(r, g, b);
    marker.style.display = 'block';
    applyPickedRgb(r, g, b);
  });

  window.addEventListener('paste', e => {
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (const it of items) {
      if (it.type.startsWith('image/')) { loadImageFile(it.getAsFile()); break; }
    }
  });

  window.addEventListener('click', () => {
    document.querySelectorAll('.pool-popover.open').forEach(p => p.classList.remove('open'));
  });

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeCardPreview(); closeAiSettings(); }
    if (activeTab === 'generator' && e.code === 'Space' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      regeneratePalette(true);
    }
  });

  initPools();
  selectPool('ALL');
  updateFavBadge();
  syncAiButtonState();
  loadPaletteFromHash();
  detectLocalServer();
})();
