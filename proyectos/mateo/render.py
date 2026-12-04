import math, subprocess, sys, re
from PIL import Image, ImageDraw, ImageFont, ImageFilter

AUDIO = sys.argv[1]; OUT = sys.argv[2]
W, H, FPS = 1080, 1920, 30
DUR = 60.45
MONT = {"Black": "/home/user/mateo/fonts/fontsource-montserrat-5.0.17/files/montserrat-latin-900-normal.woff", "ExtraBold": "/home/user/mateo/fonts/fontsource-montserrat-5.0.17/files/montserrat-latin-800-normal.woff"}
POP = "/home/user/mateo/fonts/fontsource-poppins-5.0.8/files/poppins-latin-700-normal.woff"
POPM = "/home/user/mateo/fonts/fontsource-poppins-5.0.8/files/poppins-latin-500-normal.woff"

def mfont(size, w="Black"):
    return ImageFont.truetype(MONT.get(w, MONT["Black"]), size)

BG = (24, 16, 30); GOLD = (255, 196, 60); WHITE = (255, 255, 255); PINK = (255, 92, 150)

# ---------------- narration segments (from pause detection) ----------------
SEG = [
 (0.15, 2.22, "Había una vez un muchacho llamado Mateo,"),
 (2.47, 5.61, "que llegó a la gran ciudad sin nada..."),
 (6.16, 8.17, "solo una mochila y muchos sueños."),
 (8.77, 11.14, "Lavaba platos de noche por unas cuantas monedas."),
 (11.74, 13.73, "Pero Mateo no quería monedas..."),
 (14.28, 15.72, "quería ser el rey de la ciudad."),
 (16.42, 19.22, "Un día, un hombre poderoso le ofreció un trabajo peligroso."),
 (19.72, 20.96, "Y Mateo dijo que sí."),
 (21.66, 22.58, "Subió muy rápido."),
 (23.03, 25.47, "Dinero, carros y una mansión junto al mar."),
 (26.07, 27.09, "Todos lo respetaban..."),
 (27.59, 28.61, "o le tenían miedo."),
 (29.31, 31.94, "Pero entre más tenía, menos confiaba en los demás."),
 (32.54, 33.95, "Le dio la espalda a su madre."),
 (34.45, 35.66, "Traicionó a su mejor amigo."),
 (36.16, 37.24, "Y la mujer que lo amaba..."),
 (37.79, 38.88, "ya no lo reconocía."),
 (39.68, 41.70, "Una noche, en su enorme mansión,"),
 (42.00, 43.44, "Mateo estaba rodeado de oro..."),
 (43.99, 45.13, "y completamente solo."),
 (45.93, 46.75, "Lo tuvo todo..."),
 (47.30, 48.11, "y lo perdió todo."),
 (48.81, 50.06, "Porque el poder sin lealtad..."),
 (50.61, 51.79, "no vale nada."),
 (52.69, 53.73, "Y colorín colorado..."),
 (54.18, 55.45, "esta historia ha terminado."),
 (56.25, 58.73, "¿Tú qué escogerías: el poder o a los tuyos?"),
 (59.23, 59.85, "Coméntalo."),
]
KEY = {"mateo","nada","mochila","sueños","monedas","rey","ciudad","poderoso","peligroso","sí","rápido","dinero","carros","mansión","mar",
       "respetaban","miedo","confiaba","madre","traicionó","amigo","amaba","reconocía","oro","solo","todo","poder","lealtad","nada","colorado",
       "terminado","tuyos","coméntalo","comentalo"}

def chunks():
    out = []
    for s, e, txt in SEG:
        words = txt.upper().split()
        groups, cur = [], []
        for w in words:
            cur.append(w)
            if len(cur) >= 3 or len(" ".join(cur)) >= 15 or w[-1] in ".,?": groups.append(cur); cur = []
        if cur: groups.append(cur)
        tot = sum(len(" ".join(g)) + 3 for g in groups); t = s
        for g in groups:
            d = (e - s) * (len(" ".join(g)) + 3) / tot
            out.append((t, t + d, g)); t += d
    # extend each chunk to the next one's start (no flicker in pauses < 0.8 s)
    res = []
    for i, (s, e, g) in enumerate(out):
        nxt = out[i + 1][0] if i + 1 < len(out) else DUR
        res.append((s, min(nxt, e + 0.8) if nxt - e > 0.8 else nxt, g))
    return res
CH = chunks()

# ---------------- drawing helpers (panel drawn at 2x, 2160x2400) ----------------
PW, PH, S = 1080, 1200, 2
def E(d, cx, cy, rx, ry, fill, outline=None, w=0):
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=fill, outline=outline, width=w)
def R(d, x0, y0, x1, y1, r, fill):
    d.rounded_rectangle([x0, y0, x1, y1], r, fill=fill)

OUT_C = (40, 26, 30)
def dk(c, f=0.72): return tuple(int(v * f) for v in c[:3])
def person(d, x, y, sc=1.0, skin=(232, 190, 150), top=(70, 80, 140), mood="neutral", kind="him", t=0, look=0, raw=False):
    """x,y = feet center in 2x coords (Tres Botellas style)"""
    if not raw:
        x = 1080 + (x - 1080) * 1.6; y = 2700 - (1900 - y) * 1.3; sc = sc * 1.9
    k = sc * 2
    y = y + math.sin(t * 2.0 + x) * 3 * k
    ow = max(2, int(3.5 * k))
    sy = y - 250 * k                      # shoulder line
    hr = 100 * k; hy = sy - 75 * k        # head
    if kind == "her":   # hair behind head, down to shoulders
        R(d, x - hr * 1.12, hy - hr * 1.0, x + hr * 1.12, sy + 40 * k, int(80 * k), (58, 36, 30))
    if kind == "mom":   # grey hair behind, and a bun
        R(d, x - hr * 1.1, hy - hr * .9, x + hr * 1.1, hy + hr * .6, int(70 * k), (175, 170, 175))
        E(d, x, hy - hr * 1.05, hr * .42, hr * .36, (175, 170, 175), outline=(140, 135, 140), w=ow)
    # hoodie / suit body
    d.rounded_rectangle([x - 145 * k, sy, x + 145 * k, y + 120 * k], int(100 * k), fill=top, outline=dk(top), width=ow)
    if kind in ("rich", "boss"):
        d.polygon([(x - 55 * k, sy + 5 * k), (x + 55 * k, sy + 5 * k), (x, sy + 170 * k)], fill=(240, 238, 232))
        d.line([x - 55 * k, sy + 5 * k, x, sy + 170 * k], fill=(15, 15, 18), width=int(10 * k))
        d.line([x + 55 * k, sy + 5 * k, x, sy + 170 * k], fill=(15, 15, 18), width=int(10 * k))
        d.arc([x - 60 * k, sy - 40 * k, x + 60 * k, sy + 110 * k], 25, 155, fill=GOLD, width=int(9 * k))
    else:   # hood collar around neck + arm creases
        E(d, x, sy + 8 * k, 125 * k, 48 * k, dk(top, 0.82), outline=dk(top), w=ow)
        d.arc([x - 145 * k, sy + 60 * k, x - 40 * k, y + 260 * k], 270, 350, fill=dk(top), width=ow)
        d.arc([x + 40 * k, sy + 60 * k, x + 145 * k, y + 260 * k], 190, 270, fill=dk(top), width=ow)
    # head
    E(d, x, hy, hr, hr, skin, outline=dk(skin, 0.78), w=ow)
    fx = look * 10 * k
    if kind == "her":   # bangs
        d.chord([x - hr * 1.02, hy - hr * 1.05, x + hr * 1.02, hy + hr * 0.55], 180, 360, fill=(58, 36, 30))
        R(d, x - hr * 1.06, hy - hr * 0.3, x - hr * 0.7, hy + hr * 0.9, int(25 * k), (58, 36, 30))
        R(d, x + hr * 0.7, hy - hr * 0.3, x + hr * 1.06, hy + hr * 0.9, int(25 * k), (58, 36, 30))
    elif kind == "him":  # beanie
        bc = (60, 115, 185)
        d.chord([x - hr * 1.04, hy - hr * 1.12, x + hr * 1.04, hy + hr * 0.75], 180, 360, fill=bc)
        R(d, x - hr * 1.06, hy - hr * 0.34, x + hr * 1.06, hy - hr * 0.08, int(14 * k), dk(bc, 0.85))
        R(d, x - 22 * k, hy - hr * 1.2, x + 22 * k, hy - hr * 1.02, int(9 * k), dk(bc, 0.85))
    elif kind in ("rich", "boss"):  # slick hair
        d.chord([x - hr * 1.02, hy - hr * 1.08, x + hr * 1.02, hy + hr * 0.25], 180, 360, fill=(22, 18, 18))
        if kind == "boss":   # a fedora and a moustache
            R(d, x - hr * 1.45, hy - hr * .62, x + hr * 1.45, hy - hr * .42, int(10 * k), (35, 30, 30))
            R(d, x - hr * .85, hy - hr * 1.35, x + hr * .85, hy - hr * .5, int(30 * k), (35, 30, 30))
            R(d, x - hr * .85, hy - hr * .72, x + hr * .85, hy - hr * .58, int(6 * k), (150, 30, 40))
    elif kind == "mom":   # grey fringe
        d.chord([x - hr * 1.02, hy - hr * 1.05, x + hr * 1.02, hy + hr * 0.2], 180, 360, fill=(175, 170, 175))
    elif kind == "friend":   # a backwards cap
        bc = (225, 120, 40)
        d.chord([x - hr * 1.04, hy - hr * 1.1, x + hr * 1.04, hy + hr * 0.6], 180, 360, fill=bc)
        R(d, x + hr * .55, hy - hr * .38, x + hr * 1.35, hy - hr * .16, int(10 * k), dk(bc, .8))
    ey = hy + 8 * k; ex = 36 * k
    if kind in ("rich", "boss"):
        R(d, x - 78 * k + fx, ey - 22 * k, x - 6 * k + fx, ey + 18 * k, int(12 * k), (15, 15, 18))
        R(d, x + 6 * k + fx, ey - 22 * k, x + 78 * k + fx, ey + 18 * k, int(12 * k), (15, 15, 18))
        d.line([x - 6 * k + fx, ey - 10 * k, x + 6 * k + fx, ey - 10 * k], fill=(15, 15, 18), width=int(6 * k))
    else:
        for sx in (-1, 1):
            if mood == "happy":
                d.arc([x + sx * ex - 13 * k + fx, ey - 12 * k, x + sx * ex + 13 * k + fx, ey + 12 * k], 200, 340, fill=OUT_C, width=int(6 * k))
            else:
                E(d, x + sx * ex + fx, ey, 10 * k, 16 * k, OUT_C)
            by = ey - 34 * k
            if mood == "sad":
                d.line([x + sx * (ex + 18 * k) + fx, by + 4 * k, x + sx * (ex - 16 * k) + fx, by - 8 * k], fill=OUT_C, width=int(6 * k))
            elif mood == "neutral":
                d.line([x + sx * (ex + 16 * k) + fx, by, x + sx * (ex - 16 * k) + fx, by], fill=OUT_C, width=int(6 * k))
    my = hy + 50 * k
    if mood == "happy":
        d.arc([x - 32 * k + fx, my - 30 * k, x + 32 * k + fx, my + 14 * k], 20, 160, fill=OUT_C, width=int(6 * k))
    elif mood == "sad":
        d.arc([x - 28 * k + fx, my - 4 * k, x + 28 * k + fx, my + 30 * k], 205, 335, fill=OUT_C, width=int(6 * k))
    elif kind in ("rich", "boss"):
        if kind == "boss": d.arc([x - 40 * k + fx, my - 22 * k, x + 40 * k + fx, my + 10 * k], 200, 340, fill=(35, 30, 30), width=int(12 * k))
        d.line([x - 16 * k + fx, my + 4 * k, x + 28 * k + fx, my - 6 * k], fill=OUT_C, width=int(6 * k))
    else:
        d.line([x - 16 * k + fx, my + 2 * k, x + 16 * k + fx, my + 2 * k], fill=OUT_C, width=int(6 * k))
    if kind in ("her", "mom"):   # blush
        E(d, x - 62 * k + fx, my - 8 * k, 14 * k, 8 * k, (245, 160, 150)); E(d, x + 62 * k + fx, my - 8 * k, 14 * k, 8 * k, (245, 160, 150))
    return hy

def tear(d, x, y, t, k=2):
    p = (t * 0.9) % 1.0
    yy = y + p * 90 * k
    E(d, x, yy, 9 * k, 13 * k, (120, 200, 255))

def heart(d, cx, cy, s, fill):
    E(d, cx - s * 0.5, cy - s * 0.2, s * 0.55, s * 0.55, fill); E(d, cx + s * 0.5, cy - s * 0.2, s * 0.55, s * 0.55, fill)
    d.polygon([(cx - s * 1.02, cy - 0.05 * s), (cx + s * 1.02, cy - 0.05 * s), (cx, cy + s * 1.1)], fill=fill)

def watch(d, cx, cy, s, ang=0):
    R(d, cx - s * 0.35, cy - s * 1.2, cx + s * 0.35, cy + s * 1.2, int(s * 0.2), (205, 160, 40))
    E(d, cx, cy, s * 0.75, s * 0.75, GOLD); E(d, cx, cy, s * 0.58, s * 0.58, (255, 250, 235))
    for i in range(12):
        a = i / 12 * 2 * math.pi
        E(d, cx + math.cos(a) * s * 0.66, cy + math.sin(a) * s * 0.66, s * 0.05, s * 0.05, (120, 230, 255))
    d.line([cx, cy, cx + math.cos(ang) * s * 0.4, cy + math.sin(ang) * s * 0.4], fill=(30, 30, 30), width=int(s * 0.07))
    d.line([cx, cy, cx, cy - s * 0.3], fill=(30, 30, 30), width=int(s * 0.07))

def sparkle(d, cx, cy, s, fill=GOLD):
    d.polygon([(cx, cy - s), (cx + s * 0.25, cy - s * 0.25), (cx + s, cy), (cx + s * 0.25, cy + s * 0.25),
               (cx, cy + s), (cx - s * 0.25, cy + s * 0.25), (cx - s, cy), (cx - s * 0.25, cy - s * 0.25)], fill=fill)

# ---------------- backgrounds ----------------
def bg_room():
    im = Image.new("RGB", (PW * S, PH * S), (92, 70, 62)); d = ImageDraw.Draw(im)
    d.rectangle([0, 1700, PW * S, PH * S], fill=(70, 50, 44))
    for x in range(0, PW * S, 180): d.line([x, 1700, x - 300, PH * S], fill=(62, 44, 38), width=6)
    R(d, 1350, 300, 1900, 900, 20, (60, 80, 130)); d.rectangle([1350, 300, 1900, 900], outline=(130, 95, 70), width=24)
    d.line([1625, 300, 1625, 900], fill=(130, 95, 70), width=16); d.line([1350, 600, 1900, 600], fill=(130, 95, 70), width=16)
    E(d, 1780, 420, 50, 50, (245, 240, 200))
    d.line([700, 0, 700, 260], fill=(40, 30, 30), width=8); E(d, 700, 300, 50, 60, (255, 230, 150))
    R(d, 200, 1550, 800, 1720, 30, (130, 90, 65)); R(d, 250, 1480, 420, 1560, 20, (220, 220, 230))  # small bed/table
    return im

def bg_lux():
    im = Image.new("RGB", (PW * S, PH * S), (40, 22, 48)); d = ImageDraw.Draw(im)
    for i in range(9):
        x = 120 + i * 250
        d.rectangle([x, 0, x + 120, 1650], fill=(55, 32, 66))
    for i in range(5):
        cx = 260 + i * 420
        d.line([cx, 0, cx, 140], fill=(200, 170, 90), width=6)
        for j in range(7): E(d, cx - 90 + j * 30, 170 + abs(3 - j) * -12 + 40, 16, 22, (255, 225, 140))
    d.rectangle([0, 1650, PW * S, PH * S], fill=(70, 30, 40))
    for x in range(0, PW * S, 120): d.rectangle([x, 1650, x + 60, PH * S], fill=(80, 36, 46))
    return im

def bg_table():
    im = bg_lux(); d = ImageDraw.Draw(im)
    R(d, 80, 1600, 2080, 1900, 40, (245, 240, 230))
    d.rectangle([80, 1760, 2080, 2400], fill=(120, 30, 40))
    for i, x in enumerate((300, 700, 1460, 1860)):
        E(d, x, 1650, 110, 40, (255, 255, 255), outline=(200, 170, 90), w=8)
        d.polygon([(x + 140, 1560), (x + 200, 1560), (x + 170, 1620)], fill=(255, 220, 160))
        d.line([x + 170, 1620, x + 170, 1680], fill=(220, 220, 220), width=8)
    for x in (550, 1600):
        d.rectangle([x - 12, 1420, x + 12, 1620], fill=(250, 240, 210)); E(d, x, 1400, 14, 26, (255, 200, 80))
    return im

def bg_dark():
    im = Image.new("RGB", (PW * S, PH * S), (28, 22, 44)); d = ImageDraw.Draw(im)
    for i in range(60):
        x = (i * 937) % (PW * S); y = (i * 613) % 1300
        E(d, x, y, 4, 4, (90, 90, 140))
    d.rectangle([0, 1700, PW * S, PH * S], fill=(36, 28, 52))
    E(d, 1080, 1700, 900, 120, (48, 38, 70))
    return im

# ---------------- scenes ----------------
def tag(d, text, x, y, fill, color, rot_dummy=0, pop=1.0):
    if pop <= 0.02: return
    f = mfont(int(110 * pop), "ExtraBold")
    tw = d.textlength(text, font=f); hh = 90 * pop; pad = 50
    im = Image.new("RGBA", (int(tw + 2 * pad + 40), int(2 * hh + 40)), (0, 0, 0, 0)); g = ImageDraw.Draw(im)
    g.rounded_rectangle([20, 20, im.width - 20, im.height - 20], 30, fill=fill, outline=dk(fill, 0.55) if fill != WHITE else (40, 30, 30), width=10)
    g.text((im.width / 2, im.height / 2), text, font=f, fill=color, anchor="mm")
    im = im.rotate(4, resample=Image.BICUBIC, expand=True)
    d._image.paste(im, (int(x - im.width / 2), int(y - im.height / 2)), im)

def popf(t, t0):
    u = max(0, min(1, (t - t0) / 0.35))
    return 0 if u <= 0 else (1 + 0.25 * math.sin(u * math.pi)) * min(1, u * 1.4)

def bg_city():
    im = Image.new("RGB", (PW * S, PH * S), (30, 24, 58)); d = ImageDraw.Draw(im)
    for i in range(50):
        x = (i * 937) % (PW * S); y = (i * 613) % 900
        E(d, x, y, 4, 4, (200, 200, 240))
    E(d, 1750, 380, 110, 110, (250, 240, 200))
    for i in range(12):   # skyline with lit windows
        x = i * 190 - 40; h = 700 + (i * 373) % 600
        d.rectangle([x, 1750 - h, x + 170, 1750], fill=(48, 40, 84))
        for r in range(0, h - 120, 110):
            for c in range(2):
                if (i * 7 + r // 110 + c) % 3: d.rectangle([x + 30 + c * 70, 1750 - h + 60 + r, x + 70 + c * 70, 1750 - h + 110 + r], fill=(255, 210, 120))
    d.rectangle([0, 1750, PW * S, PH * S], fill=(40, 34, 60))
    return im

def bg_kitchen():
    im = Image.new("RGB", (PW * S, PH * S), (70, 96, 104)); d = ImageDraw.Draw(im)
    for x in range(0, PW * S, 160):
        for y in range(0, 1650, 160): d.rectangle([x + 4, y + 4, x + 156, y + 156], fill=(84, 112, 120))
    d.line([700, 0, 700, 240], fill=(40, 30, 30), width=8); E(d, 700, 280, 60, 70, (255, 230, 150))
    d.rectangle([0, 1650, PW * S, PH * S], fill=(150, 150, 160))
    d.rectangle([0, 1650, PW * S, 1700], fill=(190, 190, 200))
    return im

def bg_alley():
    im = Image.new("RGB", (PW * S, PH * S), (22, 20, 30)); d = ImageDraw.Draw(im)
    for y in range(0, 1700, 90):
        for x in range(0 if (y // 90) % 2 else 90, PW * S, 180): d.rectangle([x + 6, y + 6, x + 174, y + 84], fill=(34, 30, 44))
    d.line([1650, 0, 1650, 420], fill=(60, 60, 60), width=10); E(d, 1650, 460, 70, 50, (255, 220, 140))
    d.polygon([(1580, 500), (1720, 500), (2050, 1700), (1250, 1700)], fill=(52, 46, 52))
    d.rectangle([0, 1700, PW * S, PH * S], fill=(30, 28, 36))
    return im

def bg_sea():
    im = Image.new("RGB", (PW * S, PH * S), (255, 160, 110)); d = ImageDraw.Draw(im)
    for i in range(10): d.rectangle([0, i * 120, PW * S, i * 120 + 120], fill=(255 - i * 6, 150 + i * 4, 110 + i * 8))
    E(d, 1600, 1050, 220, 220, (255, 220, 120))
    d.rectangle([0, 1100, PW * S, 1500], fill=(60, 120, 170))
    for y in range(1130, 1500, 60): d.line([0, y, PW * S, y], fill=(90, 150, 200), width=4)
    d.rectangle([200, 700, 1100, 1300], fill=(245, 240, 232)); d.polygon([(150, 720), (650, 480), (1150, 720)], fill=(200, 90, 70))   # the mansion
    for c in range(3): d.rectangle([280 + c * 280, 820, 400 + c * 280, 980], fill=(110, 170, 220))
    d.rectangle([560, 1100, 740, 1300], fill=(140, 90, 60))
    d.rectangle([0, 1500, PW * S, PH * S], fill=(240, 215, 160))
    d.line([1950, 1500, 1880, 800], fill=(120, 80, 50), width=40)   # palm
    for a in range(5):
        ang = -math.pi / 2 + (a - 2) * .55
        d.line([1880, 800, 1880 + math.cos(ang) * 300, 800 + math.sin(ang) * 120 + 80], fill=(60, 140, 70), width=36)
    return im

BGS = {"room": bg_room(), "lux": bg_lux(), "dark": bg_dark(), "city": bg_city(), "kitchen": bg_kitchen(), "alley": bg_alley(), "sea": bg_sea()}

# ---------------- props ----------------
def coin(d, cx, cy, s):
    E(d, cx, cy, s, s, GOLD, outline=(200, 140, 30), w=max(2, int(s * .12))); E(d, cx, cy, s * .6, s * .6, (255, 215, 100))
def crown(d, cx, cy, s, rot=0, broken=False):
    pts = [(-1, .5), (-1, -.4), (-.5, .05), (0, -.6), (.5, .05), (1, -.4), (1, .5)]
    c, sn = math.cos(rot), math.sin(rot)
    P = [(cx + (px * c - py * sn) * s, cy + (px * sn + py * c) * s) for px, py in pts]
    d.polygon(P, fill=GOLD, outline=(200, 140, 30))
    for px in (-1, 0, 1): E(d, cx + (px * c - (-.5 + (.1 if px == 0 else 0)) * sn) * s, cy + (px * sn + (-.5 + (-.1 if px == 0 else 0)) * c) * s, s * .12, s * .12, (255, 80, 110))
    if broken: d.line([cx - s * .1, cy - s * .5, cx + s * .15, cy, cx - s * .05, cy + s * .5], fill=(30, 20, 10), width=int(s * .08))
def bill(d, cx, cy, s, rot):
    w, h = s, s * .5; c, sn = math.cos(rot), math.sin(rot)
    P = [(cx + (px * c - py * sn), cy + (px * sn + py * c)) for px, py in [(-w, -h), (w, -h), (w, h), (-w, h)]]
    d.polygon(P, fill=(110, 190, 110), outline=(60, 120, 60))
    E(d, cx, cy, s * .25, s * .25, (80, 150, 80))
def car(d, cx, cy, s, col=(200, 30, 50)):
    R(d, cx - 2.2 * s, cy - .6 * s, cx + 2.2 * s, cy + .4 * s, int(.3 * s), col)
    R(d, cx - 1.2 * s, cy - 1.2 * s, cx + 1.0 * s, cy - .4 * s, int(.3 * s), col)
    R(d, cx - 1.0 * s, cy - 1.05 * s, cx + .8 * s, cy - .55 * s, int(.2 * s), (170, 220, 255))
    for wx in (-1.4, 1.4): E(d, cx + wx * s, cy + .45 * s, .45 * s, .45 * s, (30, 30, 30)); E(d, cx + wx * s, cy + .45 * s, .2 * s, .2 * s, (180, 180, 180))
def plate(d, cx, cy, s):
    E(d, cx, cy, s, s * .32, (250, 250, 250), outline=(180, 180, 190), w=6); E(d, cx, cy, s * .6, s * .18, (230, 230, 236))
def backpack(d, x, sc=1.0):   # behind Mateo's shoulder (x in person() coords)
    X = 1080 + (x - 1080) * 1.6; k = sc * 1.9 * 2
    R(d, X + 90 * k, 2700 - 330 * k, X + 175 * k, 2700 - 150 * k, int(25 * k), (200, 90, 50))
def straps(d, x, sc=1.0):
    X = 1080 + (x - 1080) * 1.6; k = sc * 1.9 * 2; sy = 2700 - 250 * k
    for sx in (-1, 1): d.line([X + sx * 70 * k, sy + 10 * k, X + sx * 85 * k, sy + 150 * k], fill=(200, 90, 50), width=int(14 * k))

SKIN_M = (205, 150, 110); SUIT = (25, 25, 30)
def scene(t):
    if t < 8.6:   # 1: the big city, at night: a backpack and many dreams
        def f(d):
            backpack(d, 1080)
            person(d, 1080, 1900, 1.0, SKIN_M, (80, 90, 150), "happy" if t > 6.1 else "neutral", "him", t, look=0)
            straps(d, 1080)
            if t > 6.16:
                for i in range(7):
                    ph = t * 2 + i * 1.1; sparkle(d, 250 + i * 280, 500 + 110 * math.sin(ph), 26 + 14 * math.sin(ph * 1.6), GOLD)
                tag(d, "MUCHOS SUEÑOS", 1080, 340, GOLD, (30, 20, 10), pop=max(popf(t, 6.16), .01))
            elif t > 2.47: tag(d, "SIN NADA", 1080, 340, (30, 30, 30), WHITE, pop=max(popf(t, 2.47), .01))
        return "city", f
    if t < 16.35:  # 2: washing dishes at night for a few coins... he wants to be king
        def f(d):
            king = t > 14.28
            person(d, 1080, 1900, 1.0, SKIN_M, (80, 90, 150), "happy" if king else ("sad" if t > 11.7 else "neutral"), "him", t, look=0)
            for i in range(5): plate(d, 600 + (i % 2) * 30, 2250 - i * 60, 230)
            for i in range(4):   # soap bubbles
                ph = t * 1.3 + i; E(d, 1500 + 120 * math.sin(ph), 2100 - (ph * 150) % 700, 26, 26, (220, 240, 255), outline=(170, 200, 230), w=4)
            if t > 8.77 and not king:
                for i in range(3): coin(d, 1500 + i * 110, 1950 - i * 40, 45 * popf(t, 8.9 + i * .25) + .1)
                tag(d, "UNAS MONEDAS", 1080, 340, (30, 30, 30), WHITE, pop=max(popf(t, 8.77), .01))
            if king:
                crown(d, 1080, 760 - 20 * math.sin(t * 3), 150 * popf(t, 14.28) + .1)
                for i in range(5): sparkle(d, 760 + i * 160, 600 + 60 * math.sin(t * 3 + i), 24, GOLD)
                tag(d, "EL REY DE LA CIUDAD", 1080, 340, GOLD, (30, 20, 10), pop=max(popf(t, 14.28), .01) * .85)
        return "kitchen", f
    if t < 21.6:   # 3: a powerful man, a dangerous job... yes
        def f(d):
            person(d, 1380, 1900, 1.1, (225, 175, 135), (40, 40, 48), "neutral", "boss", t, look=-1)
            person(d, 720, 1900, 0.95, SKIN_M, (80, 90, 150), "happy" if t > 19.7 else "neutral", "him", t + 1, look=1)
            if t > 19.72: tag(d, "DIJO QUE SÍ", 1080, 340, WHITE, (30, 20, 10), pop=max(popf(t, 19.72), .01))
            elif t > 16.42: tag(d, "TRABAJO PELIGROSO", 1080, 340, (200, 40, 50), WHITE, pop=max(popf(t, 16.42), .01) * .9)
        return "alley", f
    if t < 29.2:   # 4: up fast: money, cars, a mansion by the sea; respect... or fear
        def f(d):
            fear = t > 27.59; crowd = t > 26.07
            if crowd:
                for i, x in enumerate((300, 1860)):
                    person(d, x, 1700, .62, (190, 150, 130), (90, 80, 110), "sad" if fear else "neutral", "him" if i else "her", t + i, look=1 if x < 1080 else -1)
            person(d, 1080, 1900, 1.0, SKIN_M, SUIT, "neutral", "rich", t, look=0)
            if t > 23.03:
                for i in range(8):
                    ph = (t - 23.03) * .7 + i * .37; y = (ph % 1.6) * 1500 + 200
                    bill(d, 200 + i * 250, y, 60, ph * 3)
            if t > 23.8: car(d, 420, 2180, 120 * popf(t, 23.8) + .1)
            if fear: tag(d, "MIEDO", 1080, 340, (30, 30, 50), WHITE, pop=max(popf(t, 27.59), .01))
            elif crowd: tag(d, "RESPETO", 1080, 340, GOLD, (30, 20, 10), pop=max(popf(t, 26.07), .01))
            elif t > 23.03: tag(d, "DINERO · CARROS · MANSIÓN", 1080, 340, GOLD, (30, 20, 10), pop=max(popf(t, 23.03), .01) * .72)
            elif t > 21.66: tag(d, "SUBIÓ RÁPIDO", 1080, 340, WHITE, (30, 20, 10), pop=max(popf(t, 21.66), .01))
        return "sea", f
    if t < 39.6:   # 5: the more he had, the less he trusted: his mother, his best friend, the woman who loved him
        def f(d):
            if t < 32.45:
                person(d, 1080, 1900, 1.0, SKIN_M, SUIT, "neutral", "rich", t, look=1 if int(t * 1.5) % 2 else -1)
                tag(d, "NO CONFÍA EN NADIE", 1080, 340, (30, 30, 50), WHITE, pop=max(popf(t, 29.31), .01) * .9)
                return
            who = "mom" if t < 34.4 else ("friend" if t < 36.1 else "her")
            top = {"mom": (150, 110, 160), "friend": (60, 150, 120), "her": PINK}[who]
            hy = person(d, 700, 1900, .95, (235, 195, 160) if who != "friend" else (190, 140, 100), top, "sad", who, t + 1, look=1)
            person(d, 1420, 1900, 1.0, SKIN_M, SUIT, "neutral", "rich", t, look=1)   # looking away: his back to them
            if who == "her" and t > 37.8:
                hx = 1080 + (700 - 1080) * 1.6; tear(d, hx - 90, hy + 40, t, 3); tear(d, hx + 90, hy + 40, t + .5, 3)
            label = {"mom": ("LE DIO LA ESPALDA", (30, 30, 50), WHITE, 32.54), "friend": ("TRAICIÓN", (200, 40, 50), WHITE, 34.45), "her": ("YA NO LO RECONOCÍA", (255, 80, 110), WHITE, 36.16)}[who]
            tag(d, label[0], 1080, 340, label[1], label[2], pop=max(popf(t, label[3]), .01) * .88)
        return "room", f
    if t < 48.7:   # 6: one night, in his huge mansion: surrounded by gold... and completely alone
        def f(d):
            lost = t > 47.3
            for i in range(9):
                x = 150 + i * 240; coin(d, x, 2050 + (i % 3) * 60, 70)
                coin(d, x + 60, 1990 + (i % 2) * 50, 60)
            person(d, 1080, 1900, 1.0, SKIN_M, SUIT, "sad", "rich", t, look=0)
            if not lost:
                for i in range(6): sparkle(d, 250 + i * 330, 700 + 80 * math.sin(t * 2 + i), 30, GOLD)
            if lost: tag(d, "LO PERDIÓ TODO", 1080, 340, (30, 30, 50), WHITE, pop=max(popf(t, 47.3), .01))
            elif t > 45.93: tag(d, "LO TUVO TODO", 1080, 340, GOLD, (30, 20, 10), pop=max(popf(t, 45.93), .01))
            elif t > 43.99: tag(d, "SOLO", 1080, 340, (30, 30, 50), WHITE, pop=max(popf(t, 43.99), .01))
            elif t > 42.0: tag(d, "RODEADO DE ORO", 1080, 340, GOLD, (30, 20, 10), pop=max(popf(t, 42.0), .01))
        return "lux", f
    if t < 56.1:   # 7: power without loyalty is worth nothing... and that's the end of the story
        def f(d):
            if t < 52.6:
                fall = max(0, t - 50.61)
                crown(d, 1080, 1100 + min(fall, .8) * 900, 260, rot=min(fall, .8) * .9, broken=fall > .8)
                if t > 50.61: tag(d, "NO VALE NADA", 1080, 340, (30, 30, 50), WHITE, pop=max(popf(t, 50.61), .01))
                else: tag(d, "PODER SIN LEALTAD", 1080, 340, GOLD, (30, 20, 10), pop=max(popf(t, 48.81), .01) * .9)
            else:   # a storybook closing
                p = popf(t, 52.69); w = 700 * p
                R(d, 1080 - w, 900, 1080, 1800, 30, (245, 235, 215)); R(d, 1080, 900, 1080 + w, 1800, 30, (235, 225, 205))
                d.line([1080, 900, 1080, 1800], fill=(150, 120, 90), width=10)
                heart(d, 1080, 1300, 90 * p + .1, (255, 80, 110))
                if t > 54.18: tag(d, "FIN", 1080, 340, WHITE, (30, 20, 10), pop=max(popf(t, 54.18), .01))
                else: tag(d, "COLORÍN COLORADO", 1080, 340, (255, 80, 110), WHITE, pop=max(popf(t, 52.69), .01) * .9)
        return "dark", f
    def f(d):   # 8: power or your own people?
        p1 = popf(t, 56.3); p2 = popf(t, 56.9)
        if p1 > 0:
            R(d, 180, 700 - 220 * p1, 1000, 700 + 220 * p1, 60, GOLD)
            d.text((590, 640), "PODER", font=mfont(int(120 * p1)), fill=(30, 20, 10), anchor="mm")
            crown(d, 590, 800, 70 * p1 + .1)
        if p2 > 0:
            R(d, 1160, 700 - 220 * p2, 1980, 700 + 220 * p2, 60, (255, 80, 110))
            d.text((1570, 640), "LOS TUYOS", font=mfont(int(110 * p2)), fill=WHITE, anchor="mm")
            heart(d, 1570, 790, 60 * p2 + .1, WHITE)
        d.text((1080, 1150), "o", font=mfont(220), fill=WHITE, anchor="mm")
        if t > 59.23: tag(d, "COMÉNTALO", 1080, 1550, WHITE, (30, 20, 10), pop=max(popf(t, 59.23), .01))
    return "dark", f

# ---------------- static frame chrome ----------------
chrome = Image.new("RGB", (W, H), BG); cd = ImageDraw.Draw(chrome)
cd.text((W / 2, 175), "una historia de", font=ImageFont.truetype(POPM, 34), fill=(235, 225, 225), anchor="mm")
tf = mfont(70)
cd.text((W / 2, 245), "EL REY DE LA CIUDAD", font=tf, fill=GOLD, anchor="mm")
cd.text((W / 2, 1600), "EL REY DE LA CIUDAD · historia original", font=ImageFont.truetype(POP, 30), fill=(225, 215, 215), anchor="mm")
cd.text((W / 2, 1648), "@secret2xz", font=ImageFont.truetype(POPM, 28), fill=(170, 160, 170), anchor="mm")
PY = 320
CF = mfont(84)

def caption(img, t):
    cur = None
    for s, e, g in CH:
        if s <= t < e: cur = (s, g); break
    if not cur: return
    s, g = cur
    d = ImageDraw.Draw(img)
    p = min(1, (t - s) / 0.12); sc = 0.85 + 0.15 * p
    f = mfont(int(84 * sc))
    words = g; gap = d.textlength(" ", font=f)
    widths = [d.textlength(w, font=f) for w in words]
    total = sum(widths) + gap * (len(words) - 1)
    if total > 1000:
        f = mfont(int(84 * sc * 1000 / total)); widths = [d.textlength(w, font=f) for w in words]; gap = d.textlength(" ", font=f); total = sum(widths) + gap * (len(words) - 1)
    x = W / 2 - total / 2; y = PY + 1000
    for w, wd in zip(words, widths):
        clean = re.sub(r"[^\wáéíóúñü]", "", w.lower())
        col = GOLD if clean in KEY else WHITE
        d.text((x, y), w, font=f, fill=col, anchor="lm", stroke_width=9, stroke_fill=(10, 8, 12))
        x += wd + gap

# ---------------- render ----------------
if OUT.endswith('.jpg'):
    ims=[]
    for t in [3,7,10,15,18,20.5,24,28,30,33,35,38.5,44.5,50,59.5]:
        key,fn=scene(t); p=BGS[key].copy(); fn(ImageDraw.Draw(p)); p=p.resize((PW,PH))
        fr=chrome.copy(); fr.paste(p,(0,PY)); caption(fr,t); ims.append(fr.resize((270,480)))
    sheet=Image.new('RGB',(270*5,480*3))
    for i,im in enumerate(ims): sheet.paste(im,((i%5)*270,(i//5)*480))
    sheet.save(OUT); sys.exit()

ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                       "-i", AUDIO, "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
                       "-af", "loudnorm=I=-14:TP=-1.5", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT],
                      stdin=subprocess.PIPE)
N = int(DUR * FPS); last_panel = None; prev_key = None; fade_from = None; fade_t = -9
for i in range(N):
    t = i / FPS
    key, fn = scene(t)
    panel = BGS[key].copy(); fn(ImageDraw.Draw(panel))
    # slow zoom
    z = 1.0 + 0.04 * ((t * 0.15) % 1)
    pw, ph = int(PW * S / z), int(PH * S / z)
    panel = panel.crop(((PW * S - pw) // 2, (PH * S - ph) // 2, (PW * S + pw) // 2, (PH * S + ph) // 2)).resize((PW, PH), Image.LANCZOS)
    if prev_key is not None and key != prev_key: fade_t = t; fade_from = last_panel
    if t - fade_t < 0.3 and fade_from is not None: panel = Image.blend(fade_from, panel, (t - fade_t) / 0.3)
    last_panel = panel
    prev_key = key
    frame = chrome.copy(); frame.paste(panel, (0, PY))
    caption(frame, t)
    ff.stdin.write(frame.tobytes())
    if i % 300 == 0: print(i, flush=True)
ff.stdin.close(); ff.wait()
