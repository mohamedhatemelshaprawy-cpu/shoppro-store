import os
OUT = '/downloads/shoppro/public/assets/img/'
os.makedirs(OUT, exist_ok=True)

TINT = {'phones': '#3B82F6', 'laptops': '#6366F1', 'watches': '#22D3EE',
        'audio': '#8B5CF6', 'accessories': '#F59E0B'}
# dark-theme device palette (metal on navy)
BODY = '#2C3752'; BODY2 = '#3A4768'; EDGE = '#57678F'; GLASS = '#111A2E'


def wrap(inner, tint, uid, glow=0.30, accent=None, platform=True):
    accent = accent or tint
    plat = ''
    if platform:
        plat = (f'<ellipse cx="400" cy="500" rx="210" ry="34" fill="url(#plat{uid})"/>'
                f'<ellipse cx="400" cy="500" rx="120" ry="16" fill="{accent}" opacity="0.30" filter="url(#soft{uid})"/>')
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
<defs>
<linearGradient id="bg{uid}" x1="0" y1="0" x2="0.6" y2="1">
<stop offset="0" stop-color="#0E1730"/><stop offset="0.55" stop-color="#0A1020"/><stop offset="1" stop-color="#0C1428"/>
</linearGradient>
<radialGradient id="glow{uid}" cx="0.5" cy="0.42" r="0.5">
<stop offset="0" stop-color="{accent}" stop-opacity="{glow}"/>
<stop offset="0.6" stop-color="{accent}" stop-opacity="{glow*0.25}"/>
<stop offset="1" stop-color="{accent}" stop-opacity="0"/>
</radialGradient>
<radialGradient id="plat{uid}" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="{accent}" stop-opacity="0.55"/>
<stop offset="0.55" stop-color="{accent}" stop-opacity="0.16"/>
<stop offset="1" stop-color="{accent}" stop-opacity="0"/>
</radialGradient>
<linearGradient id="scr{uid}" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#101A30"/><stop offset="0.5" stop-color="#1A2745"/><stop offset="1" stop-color="#0C1322"/>
</linearGradient>
<linearGradient id="met{uid}" x1="0" y1="0" x2="1" y2="0.2">
<stop offset="0" stop-color="{EDGE}"/><stop offset="0.4" stop-color="{BODY2}"/><stop offset="1" stop-color="#222C45"/>
</linearGradient>
<linearGradient id="accent{uid}" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="{accent}"/><stop offset="1" stop-color="#22D3EE"/>
</linearGradient>
<filter id="soft{uid}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
</defs>
<rect width="800" height="600" fill="url(#bg{uid})"/>
<rect width="800" height="600" fill="url(#glow{uid})"/>
{plat}
{inner}
</svg>'''


def phone(tint, uid, variant=0):
    t = f'url(#met{uid})'; s = f'url(#scr{uid})'
    if variant == 0:
        cam = ('<rect x="330" y="126" width="118" height="86" rx="24" fill="#0A1122" opacity="0.95"/>'
               f'<circle cx="362" cy="152" r="17" fill="{BODY2}"/><circle cx="362" cy="152" r="7" fill="#05080F"/>'
               f'<circle cx="362" cy="190" r="17" fill="{BODY2}"/><circle cx="362" cy="190" r="7" fill="#05080F"/>'
               '<rect x="404" y="142" width="22" height="22" rx="7" fill="#E8EEFF" opacity="0.55"/>'
               '<circle cx="415" cy="192" r="6" fill="#05080F" opacity="0.8"/>')
    elif variant == 1:
        cam = ('<rect x="330" y="128" width="60" height="104" rx="18" fill="#0A1122" opacity="0.95"/>'
               f'<circle cx="360" cy="152" r="15" fill="{BODY2}"/><circle cx="360" cy="152" r="6" fill="#05080F"/>'
               f'<circle cx="360" cy="190" r="15" fill="{BODY2}"/><circle cx="360" cy="190" r="6" fill="#05080F"/>'
               f'<circle cx="360" cy="220" r="9" fill="{BODY2}" opacity="0.8"/>'
               '<rect x="406" y="142" width="20" height="20" rx="6" fill="#E8EEFF" opacity="0.5"/>')
    else:
        cam = ('<rect x="334" y="130" width="46" height="84" rx="14" fill="#0A1122" opacity="0.95"/>'
               f'<circle cx="357" cy="152" r="13" fill="{BODY2}"/><circle cx="357" cy="152" r="5" fill="#05080F"/>'
               f'<circle cx="357" cy="192" r="13" fill="{BODY2}"/><circle cx="357" cy="192" r="5" fill="#05080F"/>'
               '<rect x="396" y="146" width="16" height="16" rx="5" fill="#E8EEFF" opacity="0.45"/>')
    return f'''<g>
<rect x="286" y="86" width="228" height="424" rx="42" fill="{t}"/>
<rect x="292" y="92" width="216" height="412" rx="38" fill="{GLASS}"/>
<rect x="300" y="100" width="200" height="396" rx="32" fill="{s}"/>
<rect x="300" y="100" width="200" height="396" rx="32" fill="url(#accent{uid})" opacity="0.16"/>
{cam}
<rect x="330" y="116" width="46" height="10" rx="5" fill="#05080F"/>
<rect x="320" y="250" width="120" height="12" rx="6" fill="#93A4CC" opacity="0.35"/>
<rect x="320" y="278" width="160" height="12" rx="6" fill="#93A4CC" opacity="0.22"/>
<rect x="320" y="306" width="88" height="12" rx="6" fill="#93A4CC" opacity="0.22"/>
<rect x="320" y="366" width="160" height="44" rx="14" fill="url(#accent{uid})" opacity="0.95"/>
<rect x="514" y="176" width="6" height="46" rx="3" fill="{EDGE}"/>
<rect x="514" y="238" width="6" height="30" rx="3" fill="{EDGE}"/>
</g>'''


def laptop(tint, uid):
    return f'''<g>
<rect x="196" y="112" width="408" height="278" rx="18" fill="url(#met{uid})"/>
<rect x="206" y="122" width="388" height="252" rx="12" fill="url(#scr{uid})"/>
<rect x="206" y="122" width="388" height="252" rx="12" fill="url(#accent{uid})" opacity="0.14"/>
<rect x="240" y="160" width="150" height="10" rx="5" fill="#93A4CC" opacity="0.38"/>
<rect x="240" y="188" width="240" height="10" rx="5" fill="#93A4CC" opacity="0.24"/>
<rect x="240" y="216" width="196" height="10" rx="5" fill="#93A4CC" opacity="0.24"/>
<rect x="240" y="286" width="120" height="40" rx="12" fill="url(#accent{uid})" opacity="0.9"/>
<path d="M150 396 H650 L628 436 H172 Z" fill="url(#met{uid})"/>
<path d="M150 396 H650 L646 404 H154 Z" fill="{EDGE}" opacity="0.55"/>
<rect x="356" y="404" width="88" height="8" rx="4" fill="#05080F" opacity="0.5"/>
</g>'''


def watch(tint, uid):
    return f'''<g>
<path d="M360 92 h80 a26 26 0 0 1 26 26 v44 h-132 v-44 a26 26 0 0 1 26 -26 z" fill="{BODY2}"/>
<path d="M334 434 h132 v44 a26 26 0 0 1 -26 26 h-80 a26 26 0 0 1 -26 -26 z" fill="{BODY2}"/>
<rect x="322" y="158" width="156" height="268" rx="46" fill="url(#met{uid})"/>
<rect x="332" y="168" width="136" height="248" rx="38" fill="{GLASS}"/>
<rect x="340" y="176" width="120" height="232" rx="32" fill="url(#scr{uid})"/>
<rect x="340" y="176" width="120" height="232" rx="32" fill="url(#accent{uid})" opacity="0.20"/>
<circle cx="400" cy="264" r="42" fill="none" stroke="url(#accent{uid})" stroke-width="8" opacity="0.95"/>
<path d="M400 240 v26 l18 12" stroke="#EAF0FF" stroke-width="7" stroke-linecap="round" fill="none"/>
<rect x="360" y="336" width="80" height="10" rx="5" fill="#93A4CC" opacity="0.35"/>
<rect x="478" y="226" width="10" height="34" rx="5" fill="{EDGE}"/>
<rect x="478" y="272" width="8" height="22" rx="4" fill="{EDGE}"/>
</g>'''


def earbuds(tint, uid):
    a = f'url(#accent{uid})'
    bud = f'''<g>
<ellipse cx="0" cy="0" rx="34" ry="40" fill="{BODY2}"/>
<rect x="-11" y="26" width="22" height="86" rx="11" fill="{BODY}"/>
<ellipse cx="-8" cy="-6" rx="13" ry="16" fill="{EDGE}" opacity="0.6"/>
<circle cx="0" cy="96" r="5" fill="{EDGE}" opacity="0.85"/>
</g>'''
    return f'''<g>
<g transform="translate(316,196) rotate(-9)">{bud}</g>
<g transform="translate(486,196) rotate(9)">{bud}</g>
<rect x="316" y="330" width="168" height="126" rx="40" fill="url(#met{uid})"/>
<rect x="316" y="330" width="168" height="52" rx="26" fill="{BODY2}" opacity="0.75"/>
<rect x="316" y="378" width="168" height="5" fill="#05080F" opacity="0.5"/>
<circle cx="400" cy="366" r="7" fill="{a}" opacity="0.95"/>
</g>'''


def headphones(tint, uid):
    return f'''<g>
<path d="M256 356 v-92 a144 144 0 0 1 288 0 v92" fill="none" stroke="url(#met{uid})" stroke-width="34" stroke-linecap="round"/>
<path d="M256 330 v-66 a144 144 0 0 1 288 0 v66" fill="none" stroke="{EDGE}" stroke-width="6" opacity="0.4"/>
<rect x="212" y="316" width="86" height="140" rx="40" fill="url(#met{uid})"/>
<rect x="502" y="316" width="86" height="140" rx="40" fill="url(#met{uid})"/>
<rect x="226" y="334" width="58" height="104" rx="29" fill="{BODY2}" opacity="0.85"/>
<rect x="516" y="334" width="58" height="104" rx="29" fill="{BODY2}" opacity="0.85"/>
<circle cx="255" cy="386" r="16" fill="url(#accent{uid})" opacity="0.85"/>
<circle cx="545" cy="386" r="16" fill="url(#accent{uid})" opacity="0.45"/>
</g>'''


def powerbank(tint, uid):
    return f'''<g>
<rect x="316" y="128" width="168" height="352" rx="34" fill="url(#met{uid})"/>
<rect x="330" y="142" width="140" height="324" rx="24" fill="{BODY2}" opacity="0.5"/>
<g fill="url(#accent{uid})">
<circle cx="352" cy="184" r="7"/><circle cx="376" cy="184" r="7"/><circle cx="400" cy="184" r="7" opacity="0.6"/><circle cx="424" cy="184" r="7" opacity="0.3"/>
</g>
<rect x="348" y="232" width="104" height="10" rx="5" fill="#93A4CC" opacity="0.35"/>
<rect x="348" y="258" width="72" height="10" rx="5" fill="#93A4CC" opacity="0.22"/>
<rect x="352" y="404" width="42" height="18" rx="6" fill="#05080F"/>
<rect x="406" y="404" width="42" height="18" rx="6" fill="#05080F"/>
<rect x="352" y="440" width="96" height="8" rx="4" fill="#93A4CC" opacity="0.28"/>
</g>'''


def mouse(tint, uid):
    return f'''<g>
<path d="M400 128 c86 0 128 74 128 168 c0 108 -58 176 -128 176 c-70 0 -128 -68 -128 -176 c0 -94 42 -168 128 -168 z" fill="url(#met{uid})"/>
<path d="M400 150 c70 0 106 64 106 146 c0 96 -48 156 -106 156 c-58 0 -106 -60 -106 -156 c0 -82 36 -146 106 -146 z" fill="{BODY2}" opacity="0.55"/>
<rect x="386" y="176" width="28" height="74" rx="14" fill="#05080F" opacity="0.85"/>
<rect x="392" y="188" width="16" height="50" rx="8" fill="url(#accent{uid})" opacity="0.95"/>
<path d="M330 300 h140" stroke="#93A4CC" stroke-width="3" opacity="0.25"/>
</g>'''


def charger(tint, uid):
    return f'''<g>
<rect x="322" y="184" width="156" height="212" rx="30" fill="url(#met{uid})"/>
<rect x="336" y="198" width="128" height="184" rx="22" fill="{BODY2}" opacity="0.45"/>
<rect x="352" y="356" width="34" height="14" rx="5" fill="#05080F"/>
<rect x="414" y="356" width="34" height="14" rx="5" fill="#05080F"/>
<rect x="360" y="232" width="80" height="10" rx="5" fill="#93A4CC" opacity="0.35"/>
<circle cx="400" cy="300" r="26" fill="none" stroke="url(#accent{uid})" stroke-width="7" opacity="0.9"/>
<path d="M400 284 v16 l12 8" stroke="#EAF0FF" stroke-width="5" stroke-linecap="round" fill="none"/>
<rect x="356" y="150" width="20" height="40" rx="6" fill="{EDGE}"/>
<rect x="424" y="150" width="20" height="40" rx="6" fill="{EDGE}"/>
</g>'''


def tablet(tint, uid):
    return f'''<g>
<rect x="238" y="112" width="324" height="392" rx="34" fill="url(#met{uid})"/>
<rect x="248" y="122" width="304" height="372" rx="26" fill="url(#scr{uid})"/>
<rect x="248" y="122" width="304" height="372" rx="26" fill="url(#accent{uid})" opacity="0.14"/>
<rect x="286" y="166" width="150" height="10" rx="5" fill="#93A4CC" opacity="0.35"/>
<rect x="286" y="194" width="228" height="10" rx="5" fill="#93A4CC" opacity="0.22"/>
<rect x="286" y="222" width="120" height="10" rx="5" fill="#93A4CC" opacity="0.22"/>
<rect x="286" y="272" width="110" height="86" rx="14" fill="url(#accent{uid})" opacity="0.4"/>
<rect x="410" y="272" width="110" height="86" rx="14" fill="#93A4CC" opacity="0.14"/>
<rect x="286" y="376" width="234" height="86" rx="14" fill="#93A4CC" opacity="0.12"/>
</g>'''


KIND = {'phone': phone, 'laptop': laptop, 'watch': watch, 'earbuds': earbuds,
        'headphones': headphones, 'powerbank': powerbank, 'mouse': mouse,
        'charger': charger, 'tablet': tablet}

PRODUCTS = [
 ('iphone-16-pro', 'phones', 'phone', 0, '#3B82F6'),
 ('galaxy-s25', 'phones', 'phone', 1, '#6366F1'),
 ('redmi-note-14-pro', 'phones', 'phone', 2, '#22C55E'),
 ('macbook-air-m3', 'laptops', 'laptop', 0, '#3B82F6'),
 ('ideapad-slim-3', 'laptops', 'laptop', 0, '#0EA5E9'),
 ('ipad-air-m2', 'laptops', 'tablet', 0, '#818CF8'),
 ('watch-series-10', 'watches', 'watch', 0, '#22D3EE'),
 ('galaxy-watch7', 'watches', 'watch', 0, '#14B8A6'),
 ('airpods-pro-2', 'audio', 'earbuds', 0, '#94A3B8'),
 ('sony-wh1000xm5', 'audio', 'headphones', 0, '#8B5CF6'),
 ('jbl-tune-770nc', 'audio', 'headphones', 0, '#F59E0B'),
 ('anker-737', 'accessories', 'powerbank', 0, '#22D3EE'),
 ('mx-master-3s', 'accessories', 'mouse', 0, '#A3E635'),
 ('anker-nano-65w', 'accessories', 'charger', 0, '#F0A11B'),
]

n = 0
for pid, cat, kind, variant, acc in PRODUCTS:
    tint = TINT[cat]; uid = pid.replace('-', '')
    fn = KIND[kind]
    art = fn(tint, uid, variant) if kind == 'phone' else fn(tint, uid)
    open(OUT + f'{pid}-1.svg', 'w').write(wrap(art, tint, uid, 0.30, acc))
    inner = f'<g transform="translate(400,290) scale(1.45) translate(-400,-290)">{art}</g>'
    open(OUT + f'{pid}-2.svg', 'w').write(wrap(inner, tint, uid, 0.18, acc, platform=False))
    box = f'''<g>
<rect x="470" y="186" width="146" height="266" rx="14" fill="#131C33" stroke="{acc}" stroke-opacity="0.5" stroke-width="2"/>
<rect x="492" y="218" width="102" height="8" rx="4" fill="{acc}" opacity="0.7"/>
<rect x="492" y="238" width="62" height="8" rx="4" fill="#93A4CC" opacity="0.3"/>
<rect x="492" y="404" width="40" height="6" rx="3" fill="#93A4CC" opacity="0.2"/>
<g transform="translate(196,270) scale(0.74)">{art}</g>
</g>'''
    open(OUT + f'{pid}-3.svg', 'w').write(wrap(box, tint, uid, 0.20, acc, platform=False))
    n += 3

# ---------- hero composition: four devices on a glowing platform ----------
def hero():
    global BODY, BODY2, EDGE, GLASS
    keep = (BODY, BODY2, EDGE, GLASS)
    BODY, BODY2, EDGE, GLASS = '#42527A', '#53638C', '#7183B0', '#101B32'
    uid = 'hero'
    art = ''
    for name, fn, cx, sc in (
        ('headphones', headphones, 210, 0.60),
        ('earbuds', earbuds, 452, 0.58),
        ('phone', phone, 690, 0.86),
        ('watch', watch, 966, 0.58),
    ):
        if name == 'phone':
            g = fn('#3B82F6', uid, 0)
            bottom = 510
        else:
            g = fn('#7C89AE', uid)
            bottom = {'headphones': 456, 'earbuds': 456, 'watch': 504}[name]
        tx = cx - 400 * sc
        ty = 672 - bottom * sc
        art += '<g transform="translate(%.1f,%.1f) scale(%s)">%s</g>' % (tx, ty, sc, g)
    BODY, BODY2, EDGE, GLASS = keep
    return """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 780" width="1200" height="780">
<defs>
<linearGradient id="bghero" x1="0" y1="0" x2="0.4" y2="1">
<stop offset="0" stop-color="#101B36"/><stop offset="0.5" stop-color="#0A1020"/><stop offset="1" stop-color="#080D1A"/>
</linearGradient>
<radialGradient id="glowhero" cx="0.55" cy="0.42" r="0.52">
<stop offset="0" stop-color="#2F6BFF" stop-opacity="0.45"/>
<stop offset="0.55" stop-color="#3B82F6" stop-opacity="0.13"/>
<stop offset="1" stop-color="#3B82F6" stop-opacity="0"/>
</radialGradient>
<radialGradient id="plathero" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="#3B82F6" stop-opacity="0.7"/>
<stop offset="0.5" stop-color="#3B82F6" stop-opacity="0.22"/>
<stop offset="1" stop-color="#3B82F6" stop-opacity="0"/>
</radialGradient>
<linearGradient id="scrhero" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#101A30"/><stop offset="0.5" stop-color="#1A2745"/><stop offset="1" stop-color="#0C1322"/>
</linearGradient>
<linearGradient id="methero" x1="0" y1="0" x2="1" y2="0.2">
<stop offset="0" stop-color="#7183B0"/><stop offset="0.4" stop-color="#53638C"/><stop offset="1" stop-color="#2C3752"/>
</linearGradient>
<linearGradient id="accenthero" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#3B82F6"/><stop offset="1" stop-color="#22D3EE"/>
</linearGradient>
<filter id="softhero" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26"/></filter>
</defs>
<rect width="1200" height="780" fill="url(#bghero)"/>
<rect width="1200" height="780" fill="url(#glowhero)"/>
<ellipse cx="600" cy="690" rx="480" ry="54" fill="url(#plathero)"/>
<ellipse cx="600" cy="690" rx="260" ry="24" fill="#3B82F6" opacity="0.3" filter="url(#softhero)"/>
""" + art + """
</svg>"""


open(OUT + 'hero.svg', 'w').write(hero())
n = 0
print('product art files:', n, '+ hero.svg')

ids = [p[0] for p in PRODUCTS]
cells = ''.join(f'<figure><img src="public/assets/img/{i}-1.svg"><figcaption>{i}</figcaption></figure>' for i in ids)
open('/downloads/shoppro/sheet.html', 'w').write(f'''<!doctype html><meta charset="utf-8"><style>
body{{margin:0;background:#070b18;font:12px system-ui;color:#8b94ad;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:10px}}
figure{{margin:0;background:#0e1424;border:1px solid rgba(255,255,255,.08);border-radius:12px;overflow:hidden}} img{{width:100%;display:block}} figcaption{{padding:6px 8px}}
</style>{cells}''')
print('sheet ok')
