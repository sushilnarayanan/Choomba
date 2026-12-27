"""Choomba, the site's mascot: a small pixel-art robot with a glowing visor, an antenna light and an office ID badge.
Each frame is a 16x16 grid: one letter per pixel, "." is transparent. svg() turns frames into crisp SVG
(runs of the same colour merged into one <rect>), png() draws them for the OG images and favicons."""

PAL = {
    "K": "#121014",  # outline
    "G": "#3A3550",  # gunmetal shell
    "M": "#5C5578",  # mid metal
    "S": "#9A92BE",  # top highlight
    "V": "#1B1830",  # visor glass
    "C": "#39F5E8",  # eye glow
    "B": "#C8FFFB",  # eye glint
    "P": "#FF5C8A",  # antenna light / error eyes
    "L": "#B48CFF",  # side bolts (brand lavender)
    "Y": "#FFD43B",  # ID badge
}

IDLE = [
    "......KPPK......",
    ".......KK.......",
    "...KKKKKKKKKK...",
    "..KSSSSSSSSSSK..",
    ".KMGGGGGGGGGGMK.",
    "KLKVVVVVVVVVVKLK",
    "KLKVBCVVVVCBVKLK",
    "KLKVCCVVVVCCVKLK",
    ".KMVVVVVVVVVVMK.",
    ".KGGGGGGGGGGGGK.",
    ".KGGMKMKKMKMGGK.",
    "..KGGGGGGGGGGK..",
    "...KKKGGGGKKK...",
    "..KMMMKYYKMMMK..",
    ".KMGGGKYYKGGGMK.",
    ".KKKKKKKKKKKKKK.",
]

def _swap(frame, rows):
    f = list(frame)
    for i, r in rows.items():
        f[i] = r
    return f

BLINK = _swap(IDLE, {6: "KLKVVVVVVVVVVKLK", 7: "KLKVCCVVVVCCVKLK"})
SAD = _swap(IDLE, {0: "......KMMK......", 6: "KLKVVVVVVVVVVKLK", 7: "KLKVPPVVVVPPVKLK", 10: ".KGGGKKKKKKGGGK."})
HAPPY = _swap(IDLE, {6: "KLKVVCVVVVCVVKLK", 7: "KLKVCVCVVCVCVKLK", 10: ".KGGMKKKKKKMGGK."})
ANT_OFF = ["......KMMK......"] + ["................"] * 15   # antenna light switched off (blinks)

# favicon: just the head, centred, so it still reads at 16px
HEAD = ["." * 16] * 2 + IDLE[:12] + ["." * 16] * 2
FRAMES = {"idle": IDLE, "blink": BLINK, "sad": SAD, "happy": HAPPY, "head": HEAD}


def rects(frame, ox=0, oy=0):
    out = []
    for y, row in enumerate(frame):
        x = 0
        while x < len(row):
            c = row[x]
            if c == ".":
                x += 1
                continue
            start = x
            while x < len(row) and row[x] == c:
                x += 1
            out.append(f'<rect x="{start + ox}" y="{y + oy}" width="{x - start}" height="1" fill="{PAL[c]}"/>')
    return "".join(out)


def svg(frame="idle", cls="", title="Choomba", extra=""):
    f = FRAMES[frame] if isinstance(frame, str) else frame
    t = f"<title>{title}</title>" if title else ""
    return (f'<svg class="{cls}" viewBox="0 0 16 16" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{title}">'
            f'{t}{rects(f)}{extra}</svg>')


def animated_svg(cls="pal", title="Choomba"):
    """Idle and blink frames stacked; CSS shows one at a time (blink every few seconds)."""
    return (f'<svg class="{cls}" viewBox="0 0 16 16" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{title}">'
            f'<g class="f-idle">{rects(IDLE)}</g><g class="f-blink">{rects(BLINK)}</g><g class="f-ant">{rects(ANT_OFF)}</g></svg>')


def png(path, size=512, frame="idle", bg=None, pad=0):
    from PIL import Image, ImageDraw
    f = FRAMES[frame]
    n = 16 + 2 * pad
    img = Image.new("RGBA", (n, n), bg or (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for y, row in enumerate(f):
        for x, c in enumerate(row):
            if c != ".":
                d.point((x + pad, y + pad), fill=PAL[c])
    img.resize((size, size), Image.NEAREST).save(path)
    return img


def paste(img, frame="idle", xy=(0, 0), scale=10):
    """Draw the mascot onto a Pillow image (used by the OG image generator)."""
    from PIL import ImageDraw
    d = ImageDraw.Draw(img)
    for y, row in enumerate(FRAMES[frame]):
        for x, c in enumerate(row):
            if c != ".":
                d.rectangle([xy[0] + x * scale, xy[1] + y * scale, xy[0] + (x + 1) * scale - 1, xy[1] + (y + 1) * scale - 1], fill=PAL[c])


if __name__ == "__main__":
    for k in FRAMES:
        png(f"/tmp/choomba-{k}.png", 256, k)
    print("ok")
