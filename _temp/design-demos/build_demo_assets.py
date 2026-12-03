import ast
import base64
import glob
import io
import json
import os
import re
from collections import defaultdict

from PIL import Image

ROOT = r"g:/AIDevlop/agent-vibercoding/kong-htop"
OUT = os.path.join(ROOT, "_temp", "design-demos", "assets")
os.makedirs(OUT, exist_ok=True)


def b64(path):
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("ascii")


logo = b64(os.path.join(ROOT, "exampleSite", "static", "images", "logo.png"))
fonts = os.path.join(ROOT, "static", "fonts")
faces = [
    ("Abril Fatface", "abril-fatface-v19-latin-regular", "400", "normal"),
    ("Fira Sans", "fira-sans-v16-latin-300", "300", "normal"),
    ("Fira Sans", "fira-sans-v16-latin-regular", "400", "normal"),
    ("Fira Sans", "fira-sans-v16-latin-italic", "400", "italic"),
    ("Fira Sans", "fira-sans-v16-latin-300italic", "300", "italic"),
]
css = [
    "/* Generated from the theme's real font files and logo — no invented assets. */",
    ":root { --brand-logo: url('data:image/png;base64,%s'); }" % logo,
]
for family, stem, weight, style in faces:
    path = os.path.join(fonts, stem + ".woff2")
    if not os.path.exists(path):
        continue
    css.append(
        "@font-face{font-family:'%s';font-style:%s;font-weight:%s;font-display:swap;"
        "src:url('data:font/woff2;base64,%s') format('woff2');}"
        % (family, style, weight, b64(path))
    )
with open(os.path.join(OUT, "demo-assets.css"), "w", encoding="utf-8") as f:
    f.write("\n".join(css) + "\n")

# Transparent version of the real logo: white paper removed, original #FFCE63 ink kept.
logo_img = Image.open(os.path.join(ROOT, "exampleSite", "static", "images", "logo.png")).convert("RGBA")
box = logo_img.getchannel('A').getbbox()
if box:
    logo_img = logo_img.crop(box)
logo_img.save(os.path.join(OUT, "logo-mark.png"))


def scalar(value):
    value = value.strip()
    try:
        parsed = ast.literal_eval(value)
        if isinstance(parsed, (list, tuple)):
            return [str(x) for x in parsed]
        return str(parsed)
    except Exception:
        return value.strip(' "\'')


def first_sentence(body):
    lines = body.splitlines()
    for line in lines:
        s = line.strip()
        if not s or s.startswith(("#", ">", "!", "-", "*", "|", "`", "```", "---", "[")):
            continue
        if re.match(r"^\d+\.", s):
            continue
        s = re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", s)
        s = re.sub(r"[*_`#~]", "", s)
        s = re.sub(r"\s+", " ", s).strip()
        if len(s) >= 20:
            m = re.search(r"[。！？.!?]", s[12:])
            return (s[: m.start() + 13] if m else s[:96]).strip() + ("…" if len(s) > 96 else "")
    return ""


by_year = defaultdict(list)
for path in glob.glob(os.path.join(ROOT, "exampleSite", "content", "posts", "**", "*.md"), recursive=True):
    text = open(path, encoding="utf-8").read().strip()
    if not text.startswith("---"):
        continue
    parts = text.split("---", 2)
    if len(parts) < 3:
        continue
    fm, body = parts[1], parts[2]
    meta = {}
    for line in fm.splitlines():
        m = re.match(r"^([A-Za-z_]+):\s*(.*)$", line.strip())
        if m:
            meta[m.group(1)] = scalar(m.group(2))
    title = meta.get("title", "")
    dates = re.search(r"(\d{4})-(\d{2})-(\d{2})", str(meta.get("date", "")))
    if not title or not dates:
        continue
    year, month, day = dates.groups()
    tags = meta.get("tags", [])
    if isinstance(tags, str):
        tags = [tags]
    cats = meta.get("categories", [])
    if isinstance(cats, str):
        cats = [cats]
    desc = meta.get("description", "")
    excerpt = desc if isinstance(desc, str) and len(desc) > 12 else first_sentence(body)
    by_year[year].append(
        {
            "id": os.path.splitext(os.path.basename(path))[0],
            "title": title,
            "date": "%s-%s-%s" % (year, month, day),
            "year": year,
            "month": month,
            "day": day,
            "tags": tags[:4],
            "category": cats[0] if cats else "",
            "excerpt": excerpt[:110],
            "url": "/posts/" + os.path.splitext(os.path.basename(path))[0] + "/",
        }
    )

quota = {"2026": 7, "2025": 5, "2024": 5, "2023": 4, "2022": 3, "2021": 3, "2020": 3}
posts = []
for year in sorted(quota, reverse=True):
    items = sorted(by_year.get(year, []), key=lambda p: p["date"], reverse=True)
    posts.extend(items[: quota[year]])
posts.sort(key=lambda p: p["date"], reverse=True)

js = "/* Real post metadata extracted from exampleSite/content/posts — no invented posts. */\n"
js += "window.DEMO_POSTS = " + json.dumps(posts, ensure_ascii=False, indent=2) + ";\n"
with open(os.path.join(OUT, "demo-data.js"), "w", encoding="utf-8") as f:
    f.write(js)
print("posts:", len(posts), "years:", sorted({p["year"] for p in posts}))
print("css bytes:", os.path.getsize(os.path.join(OUT, "demo-assets.css")))
