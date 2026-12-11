#!/usr/bin/env python3
"""
Color Atlas ZH · Local Enhanced Workbench Server (Zero External Dependencies)
Run:
  python scripts/local_server.py
  python scripts/local_server.py --port 8765 --llm-cli codex
Then open http://127.0.0.1:8765 in your browser.

Unlocks local-only capabilities automatically while keeping GitHub Pages 100% static:
  - GET  /api/health            -> server status & available LLM backend
  - POST /api/semantic-search   -> cultural / cinematic / mood semantic color search
  - POST /api/ai-naming         -> live AI poetic color naming (Felissimo / Guofeng / Minimal)
  - POST /api/export/ase        -> Adobe Swatch Exchange (.ase) binary download
  - POST /api/export/aco        -> Photoshop Color Swatch (.aco) binary download
  - POST /api/export/figma      -> Figma Variables / W3C Design Tokens JSON
  - POST /api/export/cards-zip  -> Batch 1080x1440 HD Color Cards PNG ZIP
"""
import argparse, http.server, json, os, pathlib, re, shutil, subprocess, sys, urllib.request
from socketserver import ThreadingMixIn

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import export_swatches as exp

ALL_COLORS = exp.ALL_COLORS
LLM_CLI = None  # optional: 'codex' or 'claude'

# Built-in offline cultural / cinematic / mood semantic anchor bank (works 100% offline)
SEMANTIC_CONCEPTS = [
    (["王家卫", "重庆森林", "堕落天使", "潮湿", "港风", "霓虹绿"], "#2D6A5B", "港风潮湿霓虹暗绿"),
    (["花样年华", "旗袍", "暗红", "暧昧", "酒廊"], "#7A1F2B", "花样年华复古酒红"),
    (["韦斯安德森", "布达佩斯", "大饭店", "童话粉"], "#E8A2B0", "布达佩斯大饭店复古粉"),
    (["宫崎骏", "夏日", "草地", "龙猫", "千与千寻"], "#6BA368", "宫崎骏夏日晴空草绿"),
    (["汝窑", "雨过天青", "宋代", "青瓷", "天青"], "#8FB2B3", "宋代汝窑雨过天青"),
    (["故宫", "宫墙", "紫禁城", "朱门", "明清"], "#9E2A22", "故宫朱砂宫墙红"),
    (["敦煌", "莫高窟", "飞天", "石绿", "壁画"], "#4E8B73", "敦煌莫高窟矿物石绿"),
    (["青金石", "千里江山", "青绿山水", "石青"], "#2B4C7E", "青绿山水青金石蓝"),
    (["京都", "初雪", "清晨", "枯山水", "禅意"], "#DCE3E6", "京都初雪清晨冷白"),
    (["银杏", "秋天", "傍晚", "落叶", "秋日"], "#D9A436", "秋日傍晚银杏金黄"),
    (["梅雨", "江南", "烟雨", "雾蒙蒙", "青瓦"], "#7E919B", "江南梅雨烟青灰蓝"),
    (["高级", "冷淡", "极简", "水泥", "包豪斯灰", "克制"], "#8E9398", "冷淡高级中性灰"),
    (["胶片", "复古", "柯达", "富士", "怀旧", "老照片"], "#C29B6B", "复古胶片暖棕调"),
    (["赛博", "雨夜", "科幻", "未来", "全息"], "#00D8E8", "赛博雨夜全息电青"),
    (["暗黑", "哥特", "午夜", "神秘", "深渊"], "#1A1626", "哥特午夜深紫黑"),
    (["治愈", "温柔", "奶油", "软糯", "午睡", "羊绒"], "#F2DFCE", "温柔奶油羊绒米"),
    (["地中海", "圣托里尼", "爱琴海", "海岛", "夏天"], "#2D7FB8", "地中海晴朗海蓝"),
    (["森林", "苔藓", "露营", "松针", "木屋"], "#3E5C45", "深林苔藓松针绿"),
    (["樱花", "春风", "初恋", "少女", "花瓣"], "#F6C8D3", "春日初绽樱花粉"),
    (["抹茶", "京都茶室", "茶道", "微苦"], "#7B9056", "宇治抹茶沉静绿"),
    (["热红酒", "圣诞", "壁炉", "肉桂", "冬夜"], "#6E232C", "冬夜壁炉热红酒"),
    (["咖啡", "美式", "烘焙", "焦糖", "秋冬"], "#6B4226", "深烘焦糖美式棕"),
    (["极光", "冰岛", "冰川", "寒夜"], "#5EC2B7", "冰岛极光冰青绿"),
    (["沙漠", "落日", "戈壁", "晚霞", "撒哈拉"], "#C86D44", "大漠落日赤陶橘"),
]

def _call_external_llm(prompt):
    """Try optional local Ollama, OPENAI_API_KEY, or local CLI (codex/claude)."""
    ollama_model = os.environ.get("OLLAMA_MODEL")
    if ollama_model:
        try:
            req = urllib.request.Request(
                os.environ.get("OLLAMA_HOST", "http://127.0.0.1:11434") + "/api/generate",
                data=json.dumps({"model": ollama_model, "prompt": prompt, "stream": False}).encode("utf-8"),
                headers={"Content-Type": "application/json"},
            )
            with urllib.request.urlopen(req, timeout=20) as resp:
                return json.loads(resp.read().decode("utf-8")).get("response", "")
        except Exception:
            pass

    api_key = os.environ.get("OPENAI_API_KEY")
    if api_key:
        try:
            base = os.environ.get("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
            req = urllib.request.Request(
                f"{base}/chat/completions",
                data=json.dumps({
                    "model": os.environ.get("OPENAI_MODEL", "gpt-4o-mini"),
                    "messages": [{"role": "user", "content": prompt}],
                    "temperature": 0.7,
                }).encode("utf-8"),
                headers={"Content-Type": "application/json", "Authorization": f"Bearer {api_key}"},
            )
            with urllib.request.urlopen(req, timeout=20) as resp:
                return json.loads(resp.read().decode("utf-8"))["choices"][0]["message"]["content"]
        except Exception:
            pass

    if LLM_CLI and shutil.which(LLM_CLI):
        try:
            cmd = [LLM_CLI, "exec", prompt] if LLM_CLI == "codex" else [LLM_CLI, "-p", prompt]
            r = subprocess.run(cmd, capture_output=True, text=True, timeout=25, encoding="utf-8", errors="ignore")
            if r.returncode == 0 and r.stdout.strip():
                return r.stdout.strip()
        except Exception:
            pass
    return None

def semantic_search(query):
    q = query.strip()
    # 1. Try external LLM if configured
    prompt = (
        f"You are a color expert. Convert this Chinese mood/scene/aesthetic description into ONE best matching HEX color "
        f"and a short Chinese explanation (<=18 chars). Reply strictly as JSON: {{\"hex\":\"#RRGGBB\",\"reason\":\"...\"}}.\n"
        f"Description: {q}"
    )
    llm_out = _call_external_llm(prompt)
    if llm_out:
        m = re.search(r"\{[\s\S]*?\}", llm_out)
        if m:
            try:
                obj = json.loads(m.group(0))
                if re.match(r"^#[0-9a-fA-F]{6}$", str(obj.get("hex", ""))):
                    return {"hex": obj["hex"].upper(), "reason": obj.get("reason", q), "engine": "llm"}
            except Exception:
                pass

    # 2. Built-in offline cultural & mood concept matching
    best_score, best_item = 0, None
    for kws, hx, reason in SEMANTIC_CONCEPTS:
        score = sum(len(kw) * 3 for kw in kws if kw in q)
        if score == 0:
            score = sum(1 for kw in kws for ch in kw if ch in q)
        if score > best_score:
            best_score, best_item = score, (hx, reason)

    if best_item and best_score >= 2:
        return {"hex": best_item[0], "reason": best_item[1], "engine": "local-semantic"}

    # 3. Fallback: search across all 1,774 color descriptions by character overlap
    q_chars = [ch for ch in q if not ch.isspace()]
    top_c, top_s = None, 0
    for c in ALL_COLORS:
        blob = f"{c['name']} {c.get('desc', '')} {c.get('sub', '')}"
        s = sum(1 for ch in q_chars if ch in blob)
        if s > top_s:
            top_s, top_c = s, c
    if top_c and top_s > 0:
        return {"hex": top_c["hex"], "reason": f"意象关联：{top_c['name']}", "engine": "local-corpus"}
    return {"hex": "#7E919B", "reason": "默认诗意中性灰蓝", "engine": "fallback"}

def ai_naming(hex_code, style="felissimo"):
    hx = hex_code.strip().upper()
    r, g, b = exp.hex_to_rgb(hx)
    mx, mn = max(r, g, b) / 255.0, min(r, g, b) / 255.0
    l = (mx + mn) / 2.0
    d = mx - mn
    s = 0 if d == 0 else d / (2 - mx - mn if l > 0.5 else mx + mn)
    if d == 0:
        h = 0
    elif mx == r / 255.0:
        h = ((g - b) / 255.0 / d + (6 if g < b else 0)) * 60
    elif mx == g / 255.0:
        h = ((b - r) / 255.0 / d + 2) * 60
    else:
        h = ((r - g) / 255.0 / d + 4) * 60

    style_desc = {
        "felissimo": "芬理希梦500色铅笔风（2-4字简名 + 短/中/长句错落、以“色”结尾的画面感长名，如 晨潮｜晨潮涨落色、时髦小青虫｜爱打扮的小青虫色、沉默寡言的深夜26点色）",
        "guofeng": "中国古典传统色名风（2-3字雅致古风色名 + 8-15字意象释义，取材草木矿物器物天象）",
        "minimal": "现代极简建筑与工业材质风（2-4字克制高级色名 + 材质光影描述）",
        "dessert": "法式甜点与轻快日常风（2-5字食欲感或轻快画面色名 + 轻盈俏皮短句）",
    }.get(style, "芬理希梦风")

    prompt = (
        f"你是顶级色彩文案总监。请为颜色 {hx}（RGB {r},{g},{b}，HSL {h:.0f}°, {s*100:.0f}%, {l*100:.0f}%）原创 6 组中文色名，风格：{style_desc}。"
        "简名与长名必须严格指向同一意象且贴合明度与饱和度。"
        '严格返回 JSON 数组：[{"short":"...","long":"...","tag":"..."}]，不要输出其他文字。'
    )
    llm_out = _call_external_llm(prompt)
    if llm_out:
        m = re.search(r"\[[\s\S]*\]", llm_out)
        if m:
            try:
                arr = json.loads(m.group(0))
                if isinstance(arr, list) and arr and "short" in arr[0]:
                    return {"items": arr[:6], "engine": "llm"}
            except Exception:
                pass

    tone = "极浅雾" if l > 0.82 else ("深邃夜" if l < 0.25 else ("柔灰调" if s < 0.28 else "明润"))
    fam = "绯红" if (h < 18 or h >= 340) else ("琥珀橘" if h < 45 else ("明黄" if h < 72 else ("青绿" if h < 165 else ("湖青" if h < 205 else ("晴蓝" if h < 255 else "丁香紫")))))

    if style == "guofeng":
        items = [
            {"short": f"烟{fam[0]}", "long": f"江南雨后远山微染的{tone}{fam}", "tag": "古风山水"},
            {"short": f"素{fam[-1]}", "long": f"宣纸轻拓一笔不张扬的{fam}", "tag": "文房器物"},
            {"short": f"晓{fam[0]}", "long": f"破晓时分映在瓷釉上的{tone}光晕", "tag": "宋瓷釉色"},
            {"short": f"暮{fam[-1]}", "long": f"日落长街收拢余温的古旧{fam}", "tag": "岁时节令"},
            {"short": f"清{fam[0]}", "long": f"竹影摇窗下沉静如水的{fam}", "tag": "园林清供"},
            {"short": f"绛{fam[-1]}", "long": f"古卷封皮历经岁月包浆的{tone}色", "tag": "典籍书画"},
        ]
    elif style == "minimal":
        items = [
            {"short": f"静{fam[-1]}", "long": f"适合大面积留白的{tone}{fam}墙面质感", "tag": "空间建筑"},
            {"short": f"哑光{fam[-1]}", "long": f"低反射微磨砂材质的克制{fam}", "tag": "工业材质"},
            {"short": f"织物{fam[0]}", "long": f"亚麻与粗纺羊绒交织的柔和{fam}", "tag": "家居织物"},
            {"short": f"晨雾{fam[-1]}", "long": f"清晨百叶窗透出的冷静{tone}光", "tag": "光影层次"},
            {"short": f"陶釉{fam[0]}", "long": f"手工粗陶窑变生成的自然{fam}", "tag": "器物手作"},
            {"short": f"纸韵{fam[-1]}", "long": f"美术特种纸微带纤维感的{fam}", "tag": "平面印刷"},
        ]
    else:
        items = [
            {"short": f"微光{fam[-1]}", "long": f"推开窗遇见的第一缕{tone}{fam}色", "tag": "生活微景"},
            {"short": f"糖霜{fam[0]}", "long": f"午后甜点盘边舍不得吃掉的{fam}色", "tag": "午后切片"},
            {"short": f"旧信{fam[-1]}", "long": f"夹在旧书页里依然鲜活的{tone}回忆色", "tag": "轻情绪"},
            {"short": f"云端{fam[0]}", "long": f"傍晚抬头撞见的一片温柔{fam}云色", "tag": "物象诗意"},
            {"short": f"玻璃{fam[-1]}", "long": f"阳光穿过汽水瓶折射出的{tone}色", "tag": "感官通感"},
            {"short": f"私藏{fam[0]}", "long": f"想悄悄装进口袋带回家的{fam}色", "tag": "童话拟人"},
        ]
    return {"items": items, "engine": "local-composer"}

def generate_cmf_brief(brief, domain="interior"):
    prompt = (
        f"你是工业与空间 CMF 设计专家。请根据需求「{brief}」（领域：{domain}）生成 5 组 CMF 方案，"
        '严格返回 JSON 对象：{"slots":[{"role":"...","hex":"#RRGGBB","ratio":55,"material":"...","finish":"...","tex":"plaster|wood|weave|velvet|glass|frosted|fluted|brushed|matte|terrazzo|marble|ceramic|leather|paper","note":"..."}]}，5项 ratio 之和为 100。'
    )
    llm_out = _call_external_llm(prompt)
    if llm_out:
        m = re.search(r"\{[\s\S]*\}", llm_out)
        if m:
            try:
                obj = json.loads(m.group(0))
                if isinstance(obj.get("slots"), list) and len(obj["slots"]) == 5:
                    return {"slots": obj["slots"], "engine": "llm"}
            except Exception:
                pass

    # Offline semantic CMF fallback grounded in our semantic resolver
    sem = semantic_search(brief)
    anchor_hex = sem["hex"]
    return {
        "engine": "local-semantic",
        "slots": [
            {"role": "大面积基底", "hex": "#F5F2EB", "ratio": 55, "material": "微水泥 / 肌理漆", "finish": "哑光手批肌理", "tex": "plaster", "note": f"呼应「{brief}」的轻盈基底"},
            {"role": "主体材质", "hex": anchor_hex, "ratio": 24, "material": "天然布艺 / 阳极氧化铝", "finish": "低反光柔触哑面", "tex": "velvet" if domain in ("interior", "furniture") else "brushed", "note": f"核心视觉色：{sem['reason']}"},
            {"role": "辅助材质", "hex": "#C8B69E", "ratio": 11, "material": "天然白橡木 / 藤编", "finish": "开放漆保留木纹", "tex": "weave", "note": "引入自然手作温度与肌理层次"},
            {"role": "点缀工艺", "hex": "#B85D43", "ratio": 5, "material": "窑变釉瓷 / 拉丝黄铜", "finish": "半哑柔光 / 细拉丝", "tex": "ceramic", "note": "小面积工艺点缀，提升精致度"},
            {"role": "结构收口", "hex": "#2E2B28", "ratio": 5, "material": "深胡桃木 / 细砂金属", "finish": "木蜡油 / 喷砂哑黑", "tex": "wood", "note": "收束轮廓并稳住整体视觉重心"},
        ],
    }

class ThreadingHTTPServer(ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True

class AtlasHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        super().end_headers()

    def _send_json(self, obj, code=200):
        raw = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _send_binary(self, data, mime, filename):
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Disposition", f'attachment; filename="{filename}"')
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _read_json(self):
        n = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(n) if n > 0 else b"{}"
        return json.loads(body.decode("utf-8"))

    def do_GET(self):
        if self.path.split("?")[0] == "/api/health":
            llm_name = (
                f"ollama:{os.environ['OLLAMA_MODEL']}" if os.environ.get("OLLAMA_MODEL")
                else ("openai-api" if os.environ.get("OPENAI_API_KEY")
                      else (f"cli:{LLM_CLI}" if LLM_CLI else "offline-semantic"))
            )
            self._send_json({
                "ok": True,
                "engine": llm_name,
                "llm_ready": llm_name != "offline-semantic",
                "colors": len(ALL_COLORS),
            })
            return
        super().do_GET()

    def do_POST(self):
        path = self.path.split("?")[0]
        try:
            payload = self._read_json()
        except Exception:
            self._send_json({"error": "Invalid JSON"}, 400)
            return

        if path == "/api/semantic-search":
            q = str(payload.get("query", "")).strip()
            if not q:
                self._send_json({"error": "Empty query"}, 400)
                return
            self._send_json(semantic_search(q))
            return

        if path == "/api/ai-naming":
            hx = str(payload.get("hex", "#4E8B73"))
            style = str(payload.get("style", "felissimo"))
            self._send_json(ai_naming(hx, style))
            return

        if path == "/api/cmf-brief":
            brief = str(payload.get("brief", "")).strip()
            domain = str(payload.get("domain", "interior"))
            self._send_json(generate_cmf_brief(brief, domain))
            return

        if path == "/api/ai-refine":
            sys_p = str(payload.get("system", ""))
            usr_p = str(payload.get("prompt", ""))
            llm_out = _call_external_llm(f"{sys_p}\n\n{usr_p}")
            if llm_out:
                m = re.search(r"\{[\s\S]*\}", llm_out)
                if m:
                    try:
                        self._send_json(json.loads(m.group(0)))
                        return
                    except Exception:
                        pass
            self._send_json({"error": "本机未配置外部大模型（请用 --llm-cli codex/claude、设置 OLLAMA_MODEL / OPENAI_API_KEY，或在网页右上角「AI 设置」中填入 API Key）"}, 400)
            return

        if path in ("/api/export/ase", "/api/export/aco", "/api/export/figma", "/api/export/cards-zip"):
            colors = payload.get("colors")
            pool = payload.get("pool")
            name = str(payload.get("name", pool or "color_atlas"))
            if not colors:
                colors = ALL_COLORS if pool == "ALL" else [c for c in ALL_COLORS if c["pool"] == pool]
            if not colors:
                self._send_json({"error": "No colors provided"}, 400)
                return
            safe = re.sub(r"[^a-zA-Z0-9_-]", "_", name) or "color_atlas"
            if path == "/api/export/ase":
                self._send_binary(exp.build_ase_bytes(colors, name), "application/octet-stream", f"{safe}.ase")
            elif path == "/api/export/aco":
                self._send_binary(exp.build_aco_bytes(colors), "application/octet-stream", f"{safe}.aco")
            elif path == "/api/export/figma":
                self._send_binary(exp.build_figma_tokens(colors, name), "application/json", f"{safe}.figma-tokens.json")
            else:
                self._send_binary(exp.build_cards_zip_bytes(colors[:100]), "application/zip", f"{safe}_cards.zip")
            return

        self._send_json({"error": "Not found"}, 404)

def main():
    global LLM_CLI
    ap = argparse.ArgumentParser(description="Color Atlas ZH Local Enhanced Server")
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--llm-cli", choices=["codex", "claude"], default=None, help="Optional local CLI for semantic search & AI naming")
    args = ap.parse_args()
    LLM_CLI = args.llm_cli

    srv = ThreadingHTTPServer((args.host, args.port), AtlasHandler)
    print(f"Color Atlas ZH Local Server running at http://{args.host}:{args.port}")
    print(f"LLM backend: {LLM_CLI or os.environ.get('OLLAMA_MODEL') or ('OpenAI API' if os.environ.get('OPENAI_API_KEY') else 'Built-in offline semantic engine')}")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")

if __name__ == "__main__":
    main()
