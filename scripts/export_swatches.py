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
    W, H, pad, swH = 1080, 1440, 64, 880
    img = Image.new("RGB", (W, H), (250, 250, 248))
    draw = ImageDraw.Draw(img)

    rgb = tuple(c.get("rgb") or hex_to_rgb(c["hex"]))
    draw.rectangle([pad, pad, W - pad, pad + swH], fill=rgb)

    lum = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]
    ink = (255, 255, 255) if lum < 145 else (17, 24, 39)

    f_badge = _load_font(28, bold=True)
    f_name = _load_font(68, bold=True)
    f_sub = _load_font(28, bold=False)
    f_hex = _load_font(32, bold=True)

    draw.text((pad + 36, pad + 34), f"{c.get('pool_name', '')} · {c.get('sub', '')}", fill=ink, font=f_badge)
    draw.text((pad, pad + swH + 46), str(c.get("name", "")), fill=(17, 24, 39), font=f_name)
    draw.text((pad, pad + swH + 136), str(c.get("alt", ""))[:44], fill=(107, 114, 128), font=f_sub)
    raw_q = str(c.get("poem") or c.get("desc") or "")
    parts = raw_q.split("——", 1)
    body_txt = parts[0].strip()
    cite_txt = ("—— " + parts[1].strip()) if len(parts) > 1 else ""
    y = pad + swH + 188
    draw.text((pad, y), body_txt[:30], fill=(31, 41, 55), font=f_sub)
    y += 40
    if len(body_txt) > 30:
        draw.text((pad, y), body_txt[30:60], fill=(31, 41, 55), font=f_sub)
        y += 40
    if cite_txt:
        f_cite = _load_font(24)
        bbox = draw.textbbox((0, 0), cite_txt[:38], font=f_cite)
        cw = bbox[2] - bbox[0]
        draw.text((W - pad - cw, y + 4), cite_txt[:38], fill=(107, 114, 128), font=f_cite)
        y += 40
    if c.get("poem") and c.get("desc") and c["desc"] != c["poem"]:
        draw.text((pad, y + 4), str(c["desc"])[:44], fill=(156, 163, 175), font=_load_font(22))

    draw.line([pad, H - 156, W - pad, H - 156], fill=(229, 231, 235), width=2)
    draw.text((pad, H - 124), c["hex"].upper(), fill=(17, 24, 39), font=f_hex)
    draw.text((pad, H - 76), f"RGB({rgb[0]}, {rgb[1]}, {rgb[2]})", fill=(107, 114, 128), font=f_sub)
    draw.text((W - pad - 210, H - 76), "Color Atlas ZH", fill=(156, 163, 175), font=f_sub)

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
