#!/usr/bin/env python3
"""
Color Atlas ZH · Designer Swatch & Batch HD Card Exporter
Supports:
  - Adobe Swatch Exchange (.ase) for Photoshop / Illustrator / InDesign
  - Adobe Photoshop Color Swatch (.aco v1+v2)
  - Figma Variables / Design Tokens JSON
  - Batch 1080x1440 HD Color Cards ZIP (via Pillow)

CLI Usage:
  python scripts/export_swatches.py --pool dunhuang --format ase -o dunhuang.ase
  python scripts/export_swatches.py --pool morandi --format aco -o morandi.aco
  python scripts/export_swatches.py --pool macaron --format figma -o macaron.tokens.json
  python scripts/export_swatches.py --pool dunhuang --format zip -o dunhuang_cards.zip
"""
import argparse, io, json, pathlib, struct, zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
ALL_COLORS = json.loads((ROOT / "data" / "all_colors.json").read_text(encoding="utf-8"))

def hex_to_rgb(h):
    h = h.strip().lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))

def build_ase_bytes(colors, group_name="Color Atlas ZH"):
    """Encode a list of {name, hex} dicts into Adobe Swatch Exchange (.ase) binary."""
    blocks = []

    # Group start block (0xC001)
    g_utf16 = (group_name + "\x00").encode("utf-16-be")
    g_body = struct.pack(">H", len(group_name) + 1) + g_utf16
    blocks.append(struct.pack(">HI", 0xC001, len(g_body)) + g_body)

    for c in colors:
        name = str(c.get("name", c["hex"]))[:60]
        r, g, b = c.get("rgb") or hex_to_rgb(c["hex"])
        n_utf16 = (name + "\x00").encode("utf-16-be")
        body = (
            struct.pack(">H", len(name) + 1)
            + n_utf16
            + b"RGB "
            + struct.pack(">fff", r / 255.0, g / 255.0, b / 255.0)
            + struct.pack(">H", 0)  # global color
        )
        blocks.append(struct.pack(">HI", 0x0001, len(body)) + body)

    # Group end block (0xC002)
    blocks.append(struct.pack(">HI", 0xC002, 0))

    header = b"ASEF" + struct.pack(">HHI", 1, 0, len(blocks))
    return header + b"".join(blocks)

def build_aco_bytes(colors):
    """Encode a list of {name, hex} dicts into Photoshop .aco (v1 + v2 with Unicode names)."""
    count = len(colors)
    # Version 1
    out = [struct.pack(">HH", 1, count)]
    for c in colors:
        r, g, b = c.get("rgb") or hex_to_rgb(c["hex"])
        out.append(struct.pack(">HHHHH", 0, r * 257, g * 257, b * 257, 0))
    # Version 2
    out.append(struct.pack(">HH", 2, count))
    for c in colors:
        name = str(c.get("name", c["hex"]))[:60]
        r, g, b = c.get("rgb") or hex_to_rgb(c["hex"])
        n_utf16 = (name + "\x00").encode("utf-16-be")
        out.append(struct.pack(">HHHHHI", 0, r * 257, g * 257, b * 257, 0, len(name) + 1) + n_utf16)
    return b"".join(out)

def build_figma_tokens(colors, collection="Color Atlas ZH"):
    """Build W3C Design Tokens / Figma Variables compatible JSON."""
    tokens = {collection: {}}
    for idx, c in enumerate(colors, 1):
        key = f"{idx:03d}_{c.get('name', c['hex'])}".replace("/", "-")
        tokens[collection][key] = {
            "$value": c["hex"].upper(),
            "$type": "color",
            "$description": f"{c.get('pool_name', '')} · {c.get('desc', '')}".strip(" ·")
        }
    return json.dumps(tokens, ensure_ascii=False, indent=2).encode("utf-8")

def _load_font(size, bold=False):
    from PIL import ImageFont
    candidates = [
        r"C:\Windows\Fonts\msyhbd.ttc" if bold else r"C:\Windows\Fonts\msyh.ttc",
        r"C:\Windows\Fonts\simhei.ttf",
        r"/System/Library/Fonts/PingFang.ttc",
        r"/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc" if bold else r"/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    ]
    for fp in candidates:
        if pathlib.Path(fp).exists():
            try:
                return ImageFont.truetype(fp, size)
            except Exception:
                pass
    return ImageFont.load_default()

def render_card_png_bytes(c):
    from PIL import Image, ImageDraw
    W, H, pad, swH = 1080, 1440, 56, 820
    img = Image.new("RGB", (W, H), (250, 249, 246))
    draw = ImageDraw.Draw(img)

    rgb = tuple(c.get("rgb") or hex_to_rgb(c["hex"]))
    draw.rectangle([pad, pad, W - pad, pad + swH], fill=rgb)

    lum = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]
    ink = (255, 255, 255) if lum < 145 else (17, 24, 39)

    f_badge = _load_font(24, bold=False)
    name = str(c.get("name", ""))
    f_name = _load_font(52 if len(name) > 7 else 62, bold=True)
    f_alt = _load_font(24, bold=False)
    f_quote = _load_font(30, bold=False)
    f_cite = _load_font(23, bold=False)
    f_hex = _load_font(28, bold=True)
    f_rgb = _load_font(23, bold=False)

    pool = c.get("pool", "")
    swatch_label = c.get("pool_name", "")
    if pool == "palace_384":
        swatch_label = f"{swatch_label} · {c.get('sub', '')}"
    elif pool == "felissimo":
        swatch_label = f"{swatch_label} · {c.get('code', '')}"
    elif pool in ("theorists", "pantone_coy"):
        swatch_label = f"{swatch_label} · {c.get('sub', '')}"

    title_y = pad + swH + 46
    draw.text((pad, title_y), name, fill=(17, 24, 39), font=f_name)
    alt = str(c.get("alt", "")).strip()
    if alt:
        alt_short = alt[:30]
        ab = draw.textbbox((0, 0), alt_short, font=f_alt)
        draw.text((W - pad - (ab[2] - ab[0]), title_y + 24), alt_short, fill=(156, 163, 175), font=f_alt)

    raw_q = str(c.get("poem") or c.get("desc") or "")
    parts = raw_q.split("——", 1)
    body_txt = parts[0].strip()
    cite_txt = ("—— " + parts[1].strip()) if len(parts) > 1 else ""
    y = pad + swH + 178
    draw.text((pad, y), body_txt[:28], fill=(39, 39, 42), font=f_quote)
    y += 46
    if len(body_txt) > 28:
        draw.text((pad, y), body_txt[28:56], fill=(39, 39, 42), font=f_quote)
        y += 46
    if cite_txt:
        cb = draw.textbbox((0, 0), cite_txt[:38], font=f_cite)
        draw.text((W - pad - (cb[2] - cb[0]), y + 8), cite_txt[:38], fill=(113, 113, 122), font=f_cite)

    draw.line([pad, H - 122, W - pad, H - 122], fill=(230, 228, 223), width=2)
    hx = c["hex"].upper()
    draw.text((pad, H - 88), hx, fill=(24, 24, 27), font=f_hex)
    hb = draw.textbbox((0, 0), hx, font=f_hex)
    draw.text((pad + (hb[2] - hb[0]) + 24, H - 84), f"RGB {rgb[0]}, {rgb[1]}, {rgb[2]}", fill=(156, 163, 175), font=f_rgb)
    foot_r = f"COLOR ATLAS ZH · {swatch_label}"
    fb = draw.textbbox((0, 0), foot_r, font=f_rgb)
    draw.text((W - pad - (fb[2] - fb[0]), H - 84), foot_r, fill=(161, 161, 170), font=f_rgb)

    buf = io.BytesIO()
    img.save(buf, format="PNG", optimize=True)
    return buf.getvalue()

def build_cards_zip_bytes(colors):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for idx, c in enumerate(colors, 1):
            safe_name = "".join(ch for ch in str(c.get("name", c["hex"])) if ch not in r'\/:*?"<>|')[:30]
            fname = f"{idx:03d}_{safe_name}_{c['hex'].lstrip('#')}.png"
            zf.writestr(fname, render_card_png_bytes(c))
    return buf.getvalue()

def main():
    ap = argparse.ArgumentParser(description="Export Color Atlas ZH pools to .ase / .aco / Figma JSON / HD PNG ZIP")
    ap.add_argument("--pool", default="dunhuang", help="Pool ID (or ALL)")
    ap.add_argument("--format", choices=["ase", "aco", "figma", "zip"], required=True)
    ap.add_argument("-o", "--output", required=True, help="Output file path")
    ap.add_argument("--limit", type=int, default=0, help="Optional max color count (0 = all)")
    args = ap.parse_args()

    cols = ALL_COLORS if args.pool == "ALL" else [c for c in ALL_COLORS if c["pool"] == args.pool]
    if args.limit > 0:
        cols = cols[:args.limit]
    if not cols:
        raise SystemExit(f"No colors found for pool: {args.pool}")

    if args.format == "ase":
        data = build_ase_bytes(cols, f"Color Atlas - {args.pool}")
    elif args.format == "aco":
        data = build_aco_bytes(cols)
    elif args.format == "figma":
        data = build_figma_tokens(cols, f"Color Atlas - {args.pool}")
    else:
        data = build_cards_zip_bytes(cols)

    out = pathlib.Path(args.output)
    out.write_bytes(data)
    print(f"Exported {len(cols)} colors -> {out} ({len(data):,} bytes)")

if __name__ == "__main__":
    main()
