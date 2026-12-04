"""Build Offility app icons from coral pin mark."""
from PIL import Image
from pathlib import Path

src = Path(r"C:\work\rentalapp\apps\assets\images\offility-pin.png")
out_dir = Path(r"C:\work\rentalapp\apps\assets\images")
NAVY = (29, 53, 87)
WHITE = (248, 249, 250)

img = Image.open(src).convert("RGBA")
px = img.load()
w, h = img.size


def is_content(x: int, y: int) -> bool:
    r, g, b, a = px[x, y]
    if a < 20:
        return False
    return not (r > 240 and g > 240 and b > 240)


minx, miny, maxx, maxy = w, h, 0, 0
found = False
for y in range(h):
    for x in range(w):
        if is_content(x, y):
            found = True
            minx = min(minx, x)
            miny = min(miny, y)
            maxx = max(maxx, x)
            maxy = max(maxy, y)

if not found:
    raise SystemExit("no pin content")

cropped = img.crop((minx, miny, maxx + 1, maxy + 1))
clean = Image.new("RGBA", cropped.size, (0, 0, 0, 0))
cpx = cropped.load()
opx = clean.load()
cw, ch = cropped.size
for y in range(ch):
    for x in range(cw):
        r, g, b, a = cpx[x, y]
        if a > 20 and not (r > 240 and g > 240 and b > 240):
            opx[x, y] = (r, g, b, a)

SIZE = 1024
SAFE = int(SIZE * 0.58)
scale = min(SAFE / cw, SAFE / ch)
nw, nh = max(1, int(cw * scale)), max(1, int(ch * scale))
mark = clean.resize((nw, nh), Image.Resampling.LANCZOS)

icon_rgba = Image.new("RGBA", (SIZE, SIZE), (*WHITE, 255))
icon_rgba.paste(mark, ((SIZE - nw) // 2, (SIZE - nh) // 2), mark)
icon = icon_rgba.convert("RGB")
icon.save(out_dir / "icon.png", "PNG", optimize=True)
icon.save(out_dir / "offility-app-icon.png", "PNG", optimize=True)

fg = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
fg.paste(mark, ((SIZE - nw) // 2, (SIZE - nh) // 2), mark)
fg.save(out_dir / "android-icon-foreground.png", "PNG", optimize=True)
Image.new("RGB", (SIZE, SIZE), NAVY).save(
    out_dir / "android-icon-background.png", "PNG", optimize=True
)

mono = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
mpx = mark.load()
white = Image.new("RGBA", (nw, nh), (255, 255, 255, 0))
wpx = white.load()
for y in range(nh):
    for x in range(nw):
        r, g, b, a = mpx[x, y]
        if a > 20:
            wpx[x, y] = (255, 255, 255, a)
mono.paste(white, ((SIZE - nw) // 2, (SIZE - nh) // 2), white)
mono.save(out_dir / "android-icon-monochrome.png", "PNG", optimize=True)
icon.resize((48, 48), Image.Resampling.LANCZOS).save(
    out_dir / "favicon.png", "PNG", optimize=True
)
print(f"pin icons ok {nw}x{nh}")
