#!/usr/bin/env python3
"""
Color Atlas ZH · Zero-dependency Local CLI Tool
Usage:
  python scripts/color_cli.py "#4E8B73"              # CIEDE2000 closest colors across 12 pools
  python scripts/color_cli.py "241,140,75"           # RGB closest colors
  python scripts/color_cli.py "月白"                 # Keyword search (name / pinyin / EN / desc)
  python scripts/color_cli.py --pool dunhuang        # List a color pool
  python scripts/color_cli.py --pools                # List all 12 color pools
  python scripts/color_cli.py --daily                # Today's daily color
"""
import argparse, datetime, json, math, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
COLORS = json.loads((ROOT / "data" / "all_colors.json").read_text(encoding="utf-8"))
POOLS = json.loads((ROOT / "data" / "pools.json").read_text(encoding="utf-8"))

def hex_to_rgb(h):
    h = h.strip().lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))

def rgb_to_lab(r, g, b):
    def lin(c):
        c /= 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    sr, sg, sb = lin(r), lin(g), lin(b)
    x = (sr * 0.4124564 + sg * 0.3575761 + sb * 0.1804375) / 0.95047
    y = (sr * 0.2126729 + sg * 0.7151522 + sb * 0.0721750) / 1.00000
    z = (sr * 0.0193339 + sg * 0.1191920 + sb * 0.9503041) / 1.08883
    f = lambda t: t ** (1/3) if t > 0.008856 else (7.787 * t + 16 / 116)
    fx, fy, fz = f(x), f(y), f(z)
    return (116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz))

def ciede2000(lab1, lab2):
    L1, a1, b1 = lab1
    L2, a2, b2 = lab2
    rad, deg = math.pi / 180.0, 180.0 / math.pi
    C1, C2 = math.hypot(a1, b1), math.hypot(a2, b2)
    Cbar7 = ((C1 + C2) / 2.0) ** 7
    G = 0.5 * (1.0 - math.sqrt(Cbar7 / (Cbar7 + 25.0 ** 7)))
    a1p, a2p = (1.0 + G) * a1, (1.0 + G) * a2
    C1p, C2p = math.hypot(a1p, b1), math.hypot(a2p, b2)
    hp = lambda a, b: 0.0 if (a == 0 and b == 0) else (math.atan2(b, a) * deg) % 360.0
    h1p, h2p = hp(a1p, b1), hp(a2p, b2)
    dLp, dCp = L2 - L1, C2p - C1p
    if C1p * C2p == 0:
        dhp = 0.0
    else:
        diff = h2p - h1p
        dhp = diff if abs(diff) <= 180 else (diff - 360 if diff > 180 else diff + 360)
    dHp = 2.0 * math.sqrt(C1p * C2p) * math.sin((dhp / 2.0) * rad)
    Lbarp, Cbarp = (L1 + L2) / 2.0, (C1p + C2p) / 2.0
    if C1p * C2p == 0:
        hbarp = h1p + h2p
    elif abs(h1p - h2p) <= 180:
        hbarp = (h1p + h2p) / 2.0
    elif h1p + h2p < 360:
        hbarp = (h1p + h2p + 360.0) / 2.0
    else:
        hbarp = (h1p + h2p - 360.0) / 2.0
    T = (1 - 0.17 * math.cos((hbarp - 30) * rad) + 0.24 * math.cos(2 * hbarp * rad)
         + 0.32 * math.cos((3 * hbarp + 6) * rad) - 0.20 * math.cos((4 * hbarp - 63) * rad))
    dTheta = 30.0 * math.exp(-(((hbarp - 275.0) / 25.0) ** 2))
    Cbarp7 = Cbarp ** 7
    RC = 2.0 * math.sqrt(Cbarp7 / (Cbarp7 + 25.0 ** 7))
    L50sq = (Lbarp - 50.0) ** 2
    SL = 1.0 + (0.015 * L50sq) / math.sqrt(20.0 + L50sq)
    SC = 1.0 + 0.045 * Cbarp
    SH = 1.0 + 0.015 * Cbarp * T
    RT = -math.sin(2.0 * dTheta * rad) * RC
    return math.sqrt((dLp / SL) ** 2 + (dCp / SC) ** 2 + (dHp / SH) ** 2 + RT * (dCp / SC) * (dHp / SH))

def parse_rgb_query(q):
    s = q.strip()
    m6 = re.match(r"^#?([0-9a-fA-F]{6})$", s)
    if m6:
        return hex_to_rgb(m6.group(1))
    m_rgb = re.match(r"^(?:rgb\s*\(\s*)?(\d{1,3})\s*[,\s，]+\s*(\d{1,3})\s*[,\s，]+\s*(\d{1,3})\s*\)?$", s, re.I)
    if m_rgb:
        vals = tuple(int(m_rgb.group(i)) for i in (1, 2, 3))
        if all(0 <= v <= 255 for v in vals):
            return vals
    return None

def swatch(rgb):
    r, g, b = rgb
    return f"\033[48;2;{r};{g};{b}m    \033[0m"

def print_color(c, extra=""):
    rgb = c.get("rgb") or list(hex_to_rgb(c["hex"]))
    print(f"{swatch(rgb)} {c['hex']}  {c['name']}  [{c['pool_name']} · {c.get('sub','')}] {extra}")
    if c.get("desc"):
        print(f"      {c['desc']}")

def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="Color Atlas ZH · 13 大色池本地命令行查色工具")
    ap.add_argument("query", nargs="?", help="HEX (#4E8B73)、RGB (78,139,115) 或关键词 (月白)")
    ap.add_argument("--pool", help="限定色池 ID（如 chinese / palace_384 / felissimo / nippon / dunhuang / morandi）")
    ap.add_argument("--pools", action="store_true", help="列出全部 13 个色池")
    ap.add_argument("--daily", action="store_true", help="查看今日推荐色")
    ap.add_argument("-n", "--limit", type=int, default=10, help="最多显示条数（默认 10）")
    args = ap.parse_args()

    if args.pools:
        for p in POOLS:
            print(f"{p['id']:12s} | {p['name']} ({p['count']} 色) — {p['desc']}")
        return

    if args.daily:
        d = datetime.date.today()
        seed = d.year * 10000 + d.month * 100 + d.day
        idx = ((seed * 2654435761) & 0xFFFFFFFF) % len(COLORS)
        print(f"=== 今日一色 ({d.isoformat()}) ===")
        print_color(COLORS[idx])
        return

    pool_list = [c for c in COLORS if not args.pool or c["pool"] == args.pool]
    if not args.query:
        for c in pool_list[:args.limit]:
            print_color(c)
        return

    rgb = parse_rgb_query(args.query)
    if rgb:
        t_lab = rgb_to_lab(*rgb)
        ranked = []
        for c in pool_list:
            crgb = c.get("rgb") or list(hex_to_rgb(c["hex"]))
            de = ciede2000(t_lab, rgb_to_lab(*crgb))
            sim = max(0.0, min(100.0, 100.0 * math.exp(-de / 32.0)))
            ranked.append((de, sim, c))
        ranked.sort(key=lambda x: x[0])
        print(f"Target {swatch(rgb)} RGB{rgb} · Top {args.limit} across {len(pool_list)} colors (CIEDE2000):")
        for idx, (de, sim, c) in enumerate(ranked[:args.limit], 1):
            print_color(c, f"  (#{idx} {sim:.1f}% ΔE={de:.2f})")
    else:
        q = args.query.strip().lower()
        hits = [
            c for c in pool_list
            if q in f"{c['name']} {c.get('alt','')} {c.get('desc','')} {c.get('sub','')} {c['hex']}".lower()
        ]
        print(f"Found {len(hits)} matches for '{args.query}':")
        for c in hits[:args.limit]:
            print_color(c)

if __name__ == "__main__":
    main()
