---
name: color-atlas-designer
description: Use the 13-pool Color Atlas ZH dataset (2,158 named colors across Chinese Traditional, Palace 384 Solar Terms, FELISSIMO 500, Nippon, Sanzo Wada, Dunhuang, Morandi, Macaron, Dopamine, Maillard, Cyberpunk, Color Theorists, Pantone) plus the 315-entry naming reference bank to look up exact colors, build WCAG-compliant 5-color palettes, design CMF boards, and export Light/Dark UI or terminal themes.
---

# Color Atlas ZH Designer Skill

When the user asks for color lookup, palette design, East Asian traditional colors, poetic color naming, CMF planning, or UI/terminal theming, use the local dataset and CLI in this repository instead of inventing HEX codes.

## Quick Commands

```bash
# List all 13 color pools
python scripts/color_cli.py --pools

# Match any HEX or RGB across all 2,158 colors via CIEDE2000
python scripts/color_cli.py "#4E8B73" -n 8

# Match within a single pool (chinese, palace_384, felissimo, nippon, sanzo_wada, dunhuang, morandi, macaron, dopamine, maillard, cyberpunk, theorists, pantone_coy)
python scripts/color_cli.py "#4E8B73" --pool chinese -n 5

# Search by Chinese name, pinyin, English, or Japanese
python scripts/color_cli.py "月白"
```

## Workflow Guidelines

1. **Always ground colors in `data/all_colors.json`** (or `data/inspiration_bank.json` for poetic naming) so every HEX, name, and cultural source is verifiable.
2. **Assign clear roles for UI palettes**: Surface (light neutral), Primary (anchor), Secondary (harmonious support), Accent (high-focus highlight), and Ink (dark text with WCAG AA ≥ 4.5:1 contrast on Surface).
3. **Verify readability**: Always report WCAG contrast ratios when proposing text-on-background or button combinations.
