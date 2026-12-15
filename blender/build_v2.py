import os, math
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib.py')).read())
from PIL import Image, ImageDraw, ImageFont
import bmesh

FONT = '/usr/share/fonts/truetype/google-fonts/ofl/archivoblack/ArchivoBlack-Regular.ttf'
if not os.path.exists(FONT):
    import glob; FONT = glob.glob('/usr/share/fonts/truetype/google-fonts/ofl/archivoblack/*.ttf')[0]

def img(name, w, h, draw):
    p = f'{OUT}/{name}.png'; im = Image.new('RGB', (w, h)); draw(ImageDraw.Draw(im), w, h); im.save(p); return p

def rug(d, w, h):
    # tapis classique : champ crème, bordures terracotta et bleu, médaillon central, franges
    d.rectangle([0, 0, w, h], fill='#EADFC8')
    d.rectangle([14, 10, w - 14, h - 10], fill='#B5563C')
    d.rectangle([34, 28, w - 34, h - 28], fill='#EFE6D2')
    d.rectangle([46, 40, w - 46, h - 40], outline='#2E3A55', width=6)
    for x in range(60, w - 50, 34):
        d.polygon([(x, 18), (x + 10, 8 + 10), (x, 28), (x - 10, 18)], fill='#EFE6D2')
        d.polygon([(x, h - 18), (x + 10, h - 18), (x, h - 28), (x - 10, h - 18)], fill='#EFE6D2')
    cx, cy = w / 2, h / 2
    d.polygon([(cx - 150, cy), (cx, cy - 95), (cx + 150, cy), (cx, cy + 95)], fill='#2E3A55')
    d.polygon([(cx - 115, cy), (cx, cy - 72), (cx + 115, cy), (cx, cy + 72)], fill='#B5563C')
    d.polygon([(cx - 70, cy), (cx, cy - 44), (cx + 70, cy), (cx, cy + 44)], fill='#E8B65A')
    d.ellipse([cx - 16, cy - 16, cx + 16, cy + 16], fill='#2E3A55')
    for (x, y) in [(110, 90), (w - 110, 90), (110, h - 90), (w - 110, h - 90)]:
        d.polygon([(x - 30, y), (x, y - 22), (x + 30, y), (x, y + 22)], fill='#2E3A55')
        d.ellipse([x - 7, y - 7, x + 7, y + 7], fill='#E8B65A')
    for y in range(6, h - 6, 9):
        d.line([(0, y), (12, y)], fill='#F4EEDF', width=3); d.line([(w - 12, y), (w, y)], fill='#F4EEDF', width=3)
def code(d, w, h):
    d.rectangle([0, 0, w, h], fill='#1C2130')
    d.rectangle([0, 0, 70, h], fill='#232A3D')
    cols = ['#6FA8FF', '#5DD6C0', '#F28B6B', '#C8D3E6', '#FFD166']
    for i in range(12):
        x = 90 + (i % 4) * 24
        d.rounded_rectangle([x, 22 + i * 26, x + 60 + (i * 47) % 260, 34 + i * 26], 5, fill=cols[i % 5])
    for i, v in enumerate([.35, .55, .45, .7, .6, .85]):
        d.rounded_rectangle([480 + i * 30, h - 40 - v * 200, 500 + i * 30, h - 40], 4, fill='#5DD6C0')
def tvimg(d, w, h):
    d.rectangle([0, 0, w, h], fill='#3BA55C')
    d.rectangle([0, 0, w, 24], fill='#2B8A4A')
    d.line([(w / 2, 0), (w / 2, h)], fill='#EAF7EE', width=4)
    d.ellipse([w / 2 - 40, h / 2 - 40, w / 2 + 40, h / 2 + 40], outline='#EAF7EE', width=4)
    d.rectangle([0, h / 2 - 60, 50, h / 2 + 60], outline='#EAF7EE', width=4)
    d.rectangle([w - 50, h / 2 - 60, w, h / 2 + 60], outline='#EAF7EE', width=4)
    for x, y, c in [(110, 80, '#E2383F'), (180, 140, '#E2383F'), (240, 90, '#3D6BE0'), (210, 60, '#3D6BE0')]:
        d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=c)
    d.ellipse([w / 2 + 20, h / 2 - 5, w / 2 + 30, h / 2 + 5], fill='#ffffff')
def jersey(d, w, h):
    d.rectangle([0, 0, w, h], fill='#E8ECF2')
    poly = [(70, 40), (110, 20), (146, 20), (186, 40), (240, 95), (205, 130), (188, 115), (188, 300), (68, 300), (68, 115), (51, 130), (16, 95)]
    d.polygon(poly, fill='#FFFFFF', outline='#B9C0CC')
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).polygon(poly, fill=255)
    red = Image.new('RGB', (w, h), '#D9363E'); rm = Image.new('L', (w, h), 0)
    ImageDraw.Draw(rm).polygon([(0, 0), (w, 0), (w, 110), (0, 260)], fill=255)
    from PIL import ImageChops
    d._image.paste(red, (0, 0), ImageChops.multiply(m, rm))
    f = ImageFont.truetype(FONT, 46); d.text((108, 150), '9', font=f, fill='#D9363E')
def poster(d, w, h):
    d.rectangle([0, 0, w, h], fill='#1F2A44')
    d.ellipse([60, 50, 200, 190], fill='#5DD6C0')
    d.rounded_rectangle([85, 95, 175, 165], 18, fill='#E9EEF5')
    d.ellipse([105, 115, 125, 135], fill='#1F2A44'); d.ellipse([135, 115, 155, 135], fill='#1F2A44')
    f = ImageFont.truetype(FONT, 30); d.text((48, 225), 'FUTURE', font=f, fill='#E9EEF5'); d.text((70, 262), 'TECH', font=f, fill='#5DD6C0')

P = dict(rug=img('tex_tapis', 760, 360, rug), code=img('tex_code', 760, 300, code), tv=img('tex_tv', 400, 230, tvimg),
         jersey=img('tex_maillot2', 256, 320, jersey), poster=img('tex_poster', 260, 320, poster))

M = dict(
    murExt=mat('MurExt', '#F4F2EE', .8), murInt=mat('MurInt', '#D5DEE8', .9), murInt2=mat('MurInt2', '#CBD5E1', .9),
    plinthe=mat('Plinthe', '#F4F2EE', .6), sol1=mat('Lame1', '#D59A60', .6), sol2=mat('Lame2', '#C98D55', .6),
    socle=mat('SocleBlanc', '#EFEDE8', .7), pierre1=mat('Pierre1', '#C9C5BC', .85), pierre2=mat('Pierre2', '#B3AEA4', .9),
    eau=mat('Eau', '#7FB8E3', .25), herbe1=mat('Herbe1', '#78B957', .6), herbe2=mat('Herbe2', '#5B9E43', .6),
    galet=mat('Galet', '#EDEDE6', .7), mousse=mat('Mousse', '#9CCB6B', .8),
    toit1=mat('Toit1', '#C2834F', .55), toit2=mat('Toit2', '#DBA06A', .5),
    bois=mat('BoisClair', '#DDB283', .55), blanc=mat('BlancMeuble', '#F3F1EC', .5), sombre=mat('Sombre', '#2B2F3A', .45),
    gris=mat('GrisMetal', '#8D95A3', .4, metal=.3), grisC=mat('GrisClair', '#D9DDE4', .35, metal=.15),
    rouge=mat('Rouge', '#D9363E', .5), bleu=mat('BleuNuit', '#2E3A55', .6),
    cyan=mat('LEDCyan', '#4FE3F5', .3, emit=6), violet=mat('LEDViolet', '#8C6CFF', .3, emit=6), rougeLED=mat('LEDRouge', '#FF4A55', .3, emit=5),
    ciel=mat('Ciel', '#CFE8FF', .2, emit=1.2), lampe=mat('Lampe', '#FFE2A8', .4, emit=5),
    ecran=mat('EcranCode', '#ffffff', .3, emit=1.1, img=P['code']), tv=mat('EcranTV', '#ffffff', .3, emit=1.1, img=P['tv']),
    tapis=mat('Tapis', '#ffffff', .95, img=P['rug']), maillot=mat('Maillot', '#ffffff', .8, img=P['jersey']),
    poster=mat('Poster', '#ffffff', .8, img=P['poster']),
    feuille=mat('Feuille', '#5FA845', .6), pot=mat('Pot', '#3E4554', .6), or_=mat('Or', '#E9B23C', .3, metal=.7),
    noirBalle=mat('NoirBalle', '#2B2F3A', .5), blancBalle=mat('BlancBalle', '#F7F7F4', .5),
)

# ================= MATÉRIAUX BOIS (grain procédural, cuit dans les textures) =================
def wood(name, base, dark, axis='X', grain=3.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']; b.inputs['Roughness'].default_value = 0.55
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1.2, 28, 28) if axis == 'X' else ((28, 1.2, 28) if axis == 'Y' else (28, 28, 1.2))
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = grain; nz.inputs['Detail'].default_value = 6
    nz.inputs['Distortion'].default_value = 1.2
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = 0.38; cr.color_ramp.elements[0].color = hexc(dark)
    cr.color_ramp.elements[1].position = 0.62; cr.color_ramp.elements[1].color = hexc(base)
    L.new(tc.outputs['Object'], mp.inputs['Vector']); L.new(mp.outputs['Vector'], nz.inputs['Vector'])
    L.new(nz.outputs['Fac'], cr.inputs['Fac']); L.new(cr.outputs['Color'], b.inputs['Base Color'])
    return m
M['sol1'] = wood('Parquet1', '#E3A56B', '#C9874F'); M['sol2'] = wood('Parquet2', '#DE9E62', '#C27F48')
M['toitX'] = wood('ToitBoisX', '#D99A5E', '#B97842'); M['toitY'] = wood('ToitBoisY', '#D99A5E', '#B97842', 'Y')
M['toitClairX'] = wood('ToitClairX', '#E8B57E', '#CF9763'); M['toitClairY'] = wood('ToitClairY', '#E8B57E', '#CF9763', 'Y')
M['bois'] = wood('BoisClairGrain', '#E6C091', '#CDA270')
M['eau'] = mat('EauClaire', '#9DCBEF', .3)
M['pierre1'] = mat('Pierre1b', '#DAD7D0', .85); M['pierre2'] = mat('Pierre2b', '#C7C3BB', .9)
M['herbe1'] = mat('Herbe1b', '#86C451', .55); M['herbe2'] = mat('Herbe2b', '#5FAA3E', .55)
M['galet'] = mat('Galetb', '#F1F0EA', .75); M['mousse'] = mat('Mousseb', '#A9D46E', .85)

# ================= ÎLE FLOTTANTE =================
CUR[0] = 'Socle'
M['gazon'] = mat('Gazon', '#8DCB5F', .8); M['gazonBord'] = mat('GazonBord', '#77B94E', .8)
M['terre'] = mat('Terre', '#9C7556', .9); M['roche1'] = mat('Roche1', '#AD927A', .9); M['roche2'] = mat('Roche2', '#8E745F', .9)
M['source'] = mat('Source', '#8FCDF0', .2)
box('Gazon', (4.0, 4.0, 0.24), (0, 0, -0.33), M['gazon'], 0.11)
box('Terre', (3.9, 3.9, 0.36), (0, 0, -0.6), M['terre'], 0.12)
box('SocleBlanc', (2.92, 2.92, 0.22), (0, 0, -0.1), M['socle'], 0.06)
import random as _r
_r.seed(11)
for k in range(16):
    a = k * 2 * math.pi / 16 + _r.uniform(-.15, .15); rr = _r.uniform(0.9, 1.55)
    o = cyl('Rocher', _r.uniform(.5, .85), _r.uniform(1.1, 2.0), (rr * math.cos(a), rr * math.sin(a), -1.25), M['roche1' if k % 2 else 'roche2'], 7, 0.04, r2=0.06)
    o.rotation_euler = (math.pi, 0, a)
o = cyl('Pointe', 1.35, 2.9, (0, 0, -2.0), M['roche2'], 9, 0.05, r2=0.06); o.rotation_euler = (math.pi, 0, 0.3)
# source de la cascade (bord avant)
cyl('Source', 0.26, 0.03, (0.75, -1.72, -0.2), M['source'], 32, 0.01)
box('SourceLit', (0.34, 0.32, 0.03), (0.75, -1.93, -0.2), M['source'], 0.01)
# lianes qui pendent des bords
for (x, y, n) in [(-1.98, -0.9, 7), (-1.98, 0.7, 5), (-1.2, -1.98, 6), (1.98, -1.3, 6), (1.98, 0.5, 8), (-0.3, -1.98, 5)]:
    CUR[0] = 'Lianes'
    for k in range(n):
        sph('Liane', 0.045 - 0.002 * k, (x + 0.01 * math.sin(k), y + 0.01 * math.cos(k), -0.42 - k * 0.085), M['herbe2' if 'herbe2' in M else 'gazonBord'] if False else M['gazonBord'], 2, (1, 1, 1.3))
CUR[0] = 'Socle'
# champignons
for (x, y, s) in [(-1.6, -1.75, 1.0), (-1.75, -1.55, .7), (1.7, 1.65, .9)]:
    CUR[0] = 'Champignons'
    cyl('PiedChampi', .035 * s, .1 * s, (x, y, -0.16 + .05 * s), mat('PiedChampi', '#F4EEE4', .7), 12, .005)
    sph('Champi', .08 * s, (x, y, -0.1 + .1 * s), mat('ChapeauChampi', '#E2463F', .5), 3, (1, 1, .55))
    for k in range(4):
        a = k * 1.6
        sph('PoisChampi', .013 * s, (x + .045 * s * math.cos(a), y + .045 * s * math.sin(a), -0.1 + .13 * s), mat('PoisChampi', '#FFFFFF', .6), 1)
CUR[0] = 'Socle'
def leaves(name, x, y, s=1.0, n=4):
    for k in range(n):
        a = k * 2 * math.pi / n + _r.uniform(-0.4, 0.4)
        h = _r.uniform(0.18, 0.28) * s
        o = sph(name, 1.0, (x + 0.05 * s * math.cos(a), y + 0.05 * s * math.sin(a), -0.21 + h * 0.85), M['herbe1' if k % 2 else 'herbe2'], 3, (0.06 * s, 0.02 * s, h))
        o.rotation_euler = (0.32 * math.sin(a) * -1, 0.32 * math.cos(a), a)
def pebble(name, x, y, s=1.0):
    sph(name, 1.0, (x, y, -0.21), M['galet'], 3, (0.16 * s, 0.12 * s, 0.05 * s))
    sph(name + 'Mousse', 1.0, (x + .02 * s, y, -0.17), M['mousse'], 2, (0.05 * s, 0.04 * s, 0.014 * s))
CUR[0] = 'Herbe'
for (x, y, s) in [(-1.75, -1.15, 1.0), (-1.2, -1.78, .9), (0.1, -1.8, .8), (1.45, -1.75, 1.0), (1.78, -0.6, 1.1), (1.75, 1.0, .9), (-1.78, 0.3, .85), (-1.75, 1.5, .8), (1.3, 1.78, .7), (-0.4, 1.78, .8)]:
    leaves('Herbe', x, y, s, _r.choice([3, 4, 5]))
CUR[0] = 'Socle'
for (x, y, s) in [(-0.8, -1.75, 1.0), (1.75, -1.6, .9), (1.75, 0.1, .8), (-1.72, -0.4, .8)]:
    pebble('Galet', x, y, s)
# mini-îles flottantes (animées séparément)
for k, (x, y, z, s) in enumerate([(-3.0, -1.6, -0.9, 1.0), (3.1, -0.5, -1.5, 0.8), (2.4, 2.3, -0.45, 0.65)]):
    CUR[0] = f'MiniIle{k + 1}'
    box('MiniGazon', (0.7 * s, 0.7 * s, 0.1), (x, y, z), M['gazon'], 0.045)
    o = cyl('MiniRoche', 0.36 * s, 0.75 * s, (x, y, z - 0.42 * s), M['roche2'], 6, 0.025, r2=0.03); o.rotation_euler = (math.pi, 0, k)
    o = sph('Herbe', 1.0, (x + .1 * s, y, z + .12 * s), M['herbe1'], 3, (.04 * s, .015 * s, .14 * s))
    cyl('MiniFleurTige', 0.005, 0.12 * s, (x - .12 * s, y + .05, z + .1 * s), M['herbe2'], 6, 0)
    sph('MiniFleur', 0.03 * s, (x - .12 * s, y + .05, z + .16 * s), mat('MiniFleur' + str(k), ['#F6A9C6', '#FFD45C', '#A98BEA'][k], .5), 2)
CUR[0] = 'Socle'

# ================= PIÈCE =================
CUR[0] = 'Piece'
box('MurFondExt', (2.9, 0.22, 2.3), (0, 1.35, 1.15), M['murExt'], 0.06)
box('MurGaucheExt', (0.22, 2.9, 2.3), (-1.35, 0, 1.15), M['murExt'], 0.06)
box('MurFondInt', (2.5, 0.01, 2.24), (0, 1.236, 1.15), M['murInt'], 0)
box('MurGaucheInt', (0.01, 2.5, 2.24), (-1.236, 0, 1.15), M['murInt2'], 0)
box('PlintheFond', (2.5, 0.03, 0.09), (0, 1.22, 0.09), M['plinthe'], 0.008)
box('PlintheGauche', (0.03, 2.5, 0.09), (-1.22, 0, 0.09), M['plinthe'], 0.008)
# parquet : lames décalées, joints visibles
for i in range(10):
    y = -1.25 + 0.125 + i * 0.25
    cut = _r.uniform(-0.6, 0.6)
    for (x0, x1) in [(-1.25, cut - 0.006), (cut + 0.006, 1.27)]:
        box('Lame', (x1 - x0, 0.238, 0.05), ((x0 + x1) / 2, y, 0.025), M['sol1' if (i + (x0 > -1)) % 2 else 'sol2'], 0.012)
# toit : chapeau en bois + débord en pente, comme la référence
box('ToitFond', (3.2, 0.46, 0.14), (0, 1.36, 2.36), M['toitClairX'], 0.03)
box('ToitFondPente', (3.42, 0.44, 0.13), (0.0, 1.67, 2.26), M['toitX'], 0.03, rot=(-0.55, 0, 0))
box('ToitGauche', (0.46, 3.2, 0.14), (-1.36, 0, 2.361), M['toitClairY'], 0.03)
box('ToitGauchePente', (0.44, 3.42, 0.13), (-1.67, 0.0, 2.26), M['toitY'], 0.03, rot=(0, -0.55, 0))
box('ToitCoin', (0.5, 0.5, 0.1), (-1.6, 1.6, 2.28), M['toitX'], 0.04)
box('ToitBordFond', (2.6, 0.05, 0.06), (0.05, 1.15, 2.31), M['toitX'], 0.015)
box('ToitBordGauche', (0.05, 2.6, 0.06), (-1.15, -0.05, 2.311), M['toitY'], 0.015)

CUR[0] = 'Piece'
box('LEDFond', (2.45, 0.02, 0.025), (0, 1.235, 2.2), M['violet'], 0)
box('LEDGauche', (0.02, 2.45, 0.025), (-1.235, 0, 2.2), M['violet'], 0)
# fenêtre (mur du fond, à droite)
box('FenetreCadre', (0.6, 0.06, 0.72), (0.88, 1.235, 1.5), M['bois'], 0.015)
plane('FenetreCiel', 0.5, 0.62, (0.88, 1.2, 1.5), M['ciel'], (math.pi / 2, 0, 0))
box('FenetreCroix', (0.025, 0.03, 0.62), (0.88, 1.2, 1.5), M['bois'], 0.004)
box('FenetreRebord', (0.62, 0.28, 0.04), (0.9, 1.1, 1.13), M['bois'], 0.01)
for i in range(6):
    box('Store', (0.56, 0.02, 0.03), (0.88, 1.19, 1.82 - i * 0.035), M['blanc'], 0.005)

# ================= BUREAU =================
CUR[0] = 'Bureau'
box('Plateau', (1.95, 0.6, 0.05), (-0.27, 0.94, 0.76), M['bois'], 0.015)
box('Caisson', (0.4, 0.55, 0.72), (-1.0, 0.95, 0.38), M['blanc'], 0.02)
for z in (0.2, 0.42, 0.62):
    box('Tiroir', (0.34, 0.01, 0.16), (-1.0, 0.67, z), M['blanc'], 0.008)
    box('Poignee', (0.1, 0.015, 0.015), (-1.0, 0.66, z + 0.04), M['sombre'], 0.004)
for y in (0.7, 1.18):
    box('PiedBureau', (0.04, 0.04, 0.74), (0.66, y, 0.4), M['sombre'], 0.008)
box('PiedBarre', (0.04, 0.5, 0.04), (0.66, 0.94, 0.12), M['sombre'], 0.008)
box('Ecran', (0.95, 0.04, 0.4), (-0.42, 1.14, 1.15), M['sombre'], 0.02)
plane('EcranImage', 0.9, 0.355, (-0.42, 1.118, 1.15), M['ecran'], (math.pi / 2, 0, 0))
box('EcranPied', (0.06, 0.05, 0.18), (-0.42, 1.17, 0.87), M['sombre'], 0.01)
box('EcranSocle', (0.28, 0.16, 0.015), (-0.42, 1.15, 0.79), M['sombre'], 0.006)
box('LEDEcran', (0.9, 0.01, 0.015), (-0.42, 1.165, 0.96), M['cyan'], 0)
box('Clavier', (0.46, 0.15, 0.022), (-0.42, 0.8, 0.795), M['sombre'], 0.007)
box('ClavierLED', (0.44, 0.13, 0.004), (-0.42, 0.8, 0.808), M['violet'], 0)
box('TapisSouris', (0.32, 0.26, 0.004), (0.0, 0.82, 0.786), M['bleu'], 0.002)
sph('Souris', 0.032, (0.02, 0.82, 0.797), M['sombre'], 2, (1, 1.5, 0.55))
cyl('Tasse', 0.035, 0.085, (0.2, 1.05, 0.83), M['rouge'], 24, 0.005)
torus('TasseAnse', 0.024, 0.007, (0.237, 1.05, 0.83), M['rouge'], rot=(math.pi / 2, 0, 0))
# support casque
box('SupportCasque', (0.08, 0.08, 0.012), (-1.05, 0.95, 0.79), M['sombre'], 0.004)
cyl('SupportTige', 0.01, 0.26, (-1.05, 0.95, 0.92), M['sombre'], 10, 0)
torus('Casque', 0.085, 0.014, (-1.05, 0.95, 1.0), M['sombre'], rot=(0, math.pi / 2, 0))
for y in (0.87, 1.03):
    cyl('Ecouteur', 0.04, 0.035, (-1.05, y, 0.93), M['rouge'], 20, 0.006, rot=(math.pi / 2, 0, 0))
# tour PC
box('TourPC', (0.24, 0.46, 0.46), (0.48, 1.0, 1.015), M['sombre'], 0.02)
box('TourVitre', (0.004, 0.4, 0.4), (0.602, 1.0, 1.015), M['violet'], 0)
for z in (0.92, 1.1):
    torus('Ventilo', 0.07, 0.009, (0.606, 1.0, z), M['cyan'], rot=(0, math.pi / 2, 0))
    CUR[0] = 'Ventilo1' if z < 1 else 'Ventilo2'
    cyl('MoyeuVentilo', 0.018, 0.01, (0.608, 1.0, z), M['sombre'], 16, 0, rot=(0, math.pi / 2, 0))
    for k in range(5):
        a = k * 2 * math.pi / 5
        box('PaleVentilo', (0.006, 0.05, 0.022), (0.608, 1.0 + 0.032 * math.cos(a), z + 0.032 * math.sin(a)), M['grisC'], 0.003, rot=(a + math.pi / 2 + 0.35, 0, 0))
    CUR[0] = 'Bureau'
# étagère au-dessus du bureau
box('Etagere', (0.8, 0.2, 0.03), (-0.75, 1.14, 1.68), M['bois'], 0.008)
cyl('TropheeSocle', 0.05, 0.05, (-1.0, 1.14, 1.72), M['sombre'], 16, 0.005)
cyl('TropheeCoupe', 0.025, 0.13, (-1.0, 1.14, 1.81), M['or_'], 24, 0.005, r2=0.07)
for k, c in enumerate(['rouge', 'bleu', 'gris', 'sombre', 'rouge']):
    box('Livre', (0.03, 0.14, 0.19 - 0.015 * (k % 3)), (-0.78 + k * 0.035, 1.14, 1.79 - 0.0075 * (k % 3)), M[c], 0.004)
# mini drone
box('Drone', (0.12, 0.12, 0.035), (-0.48, 1.14, 1.72), M['grisC'], 0.012)
for dx in (-0.08, 0.08):
    for dy in (-0.08, 0.08):
        cyl('Helice', 0.035, 0.005, (-0.48 + dx, 1.14 + dy, 1.745), M['sombre'], 16, 0)
sph('DroneOeil', 0.012, (-0.48, 1.075, 1.72), M['cyan'], 1)

# ================= CHAISE (rouge et blanc) =================
CUR[0] = 'Chaise'
cx, cy = -0.4, 0.32
box('Assise', (0.48, 0.46, 0.09), (cx, cy, 0.5), M['rouge'], 0.035)
box('Dossier', (0.48, 0.09, 0.74), (cx, cy - 0.26, 0.92), M['rouge'], 0.05, rot=(0.12, 0, 0))
box('DossierBande', (0.13, 0.095, 0.68), (cx, cy - 0.262, 0.93), M['blanc'], 0.03, rot=(0.12, 0, 0))
box('Coussin', (0.28, 0.07, 0.13), (cx, cy - 0.205, 1.16), M['blanc'], 0.035, rot=(0.12, 0, 0))
for x in (cx - 0.27, cx + 0.27):
    box('Accoudoir', (0.055, 0.3, 0.035), (x, cy, 0.67), M['sombre'], 0.012)
    box('AccoudoirPied', (0.035, 0.035, 0.15), (x, cy - 0.04, 0.585), M['sombre'], 0.008)
cyl('Verin', 0.028, 0.34, (cx, cy, 0.29), M['gris'], 16, 0)
for k in range(5):
    a = k * 2 * math.pi / 5 + 0.3
    box('Branche', (0.28, 0.045, 0.03), (cx + 0.14 * math.cos(a), cy + 0.14 * math.sin(a), 0.1), M['sombre'], 0.01, rot=(0, 0, a))
    sph('Roulette', 0.03, (cx + 0.27 * math.cos(a), cy + 0.27 * math.sin(a), 0.08), M['sombre'], 2)

# ================= JEUX VIDÉO (mur gauche) =================
CUR[0] = 'JeuxVideo'
box('MeubleTV', (0.36, 1.0, 0.38), (-1.05, -0.45, 0.24), M['blanc'], 0.02)
for y in (-0.7, -0.2):
    box('PorteMeuble', (0.01, 0.46, 0.3), (-0.868, y, 0.24), M['bois'], 0.006)
box('TV', (0.045, 0.95, 0.55), (-1.215, -0.45, 1.0), M['sombre'], 0.015)
plane('TVImage', 0.9, 0.5, (-1.191, -0.45, 1.0), M['tv'], (math.pi / 2, 0, math.pi / 2))
box('Console', (0.2, 0.28, 0.055), (-1.02, -0.2, 0.46), M['blanc'], 0.018)
box('ConsoleLED', (0.004, 0.24, 0.006), (-0.918, -0.2, 0.47), M['cyan'], 0)
def manette(name, loc, rz, m):
    box(name, (0.13, 0.07, 0.03), loc, m, 0.012, rot=(0, 0, rz))
    for s in (-1, 1):
        sph(name + 'Poignee', 0.03, (loc[0] + s * 0.055 * math.cos(rz), loc[1] + s * 0.055 * math.sin(rz), loc[2] - 0.006), m, 2)
manette('Manette', (-1.02, -0.62, 0.45), 0.4, M['sombre'])
manette('Manette2', (-1.0, -0.8, 0.45), -0.2, M['rouge'])
# horloge + étagère jeux
cyl('Horloge', 0.12, 0.03, (-1.228, -0.62, 1.88), M['blanc'], 32, 0.008, rot=(0, math.pi / 2, 0))
box('Aiguille', (0.006, 0.008, 0.08), (-1.21, -0.62, 1.91), M['sombre'], 0)
box('Aiguille2', (0.006, 0.06, 0.008), (-1.21, -0.59, 1.88), M['sombre'], 0)
# pegboard tech
box('Pegboard', (0.03, 0.62, 0.55), (-1.225, 0.55, 1.52), M['sombre'], 0.01)
for i in range(5):
    for j in range(4):
        sph('Trou', 0.008, (-1.208, 0.3 + i * 0.12, 1.31 + j * 0.13), M['gris'], 1)
box('PegEtagere', (0.14, 0.4, 0.02), (-1.16, 0.55, 1.4), M['bois'], 0.005)
cyl('PegPot', 0.04, 0.07, (-1.15, 0.42, 1.445), M['blanc'], 16, 0.004)
sph('PegPlante', 0.06, (-1.15, 0.42, 1.51), M['feuille'], 2)
box('MiniRobot', (0.08, 0.07, 0.07), (-1.15, 0.62, 1.445), M['grisC'], 0.02)
box('MiniRobotTete', (0.09, 0.08, 0.065), (-1.15, 0.62, 1.515), M['blanc'], 0.022)
for dy in (-0.017, 0.017):
    sph('MiniRobotOeil', 0.011, (-1.103, 0.62 + dy, 1.52), M['cyan'], 1)
torus('Cable', 0.06, 0.008, (-1.2, 0.73, 1.66), M['rouge'], rot=(0, math.pi / 2, 0))
# poster tech au mur gauche
box('PosterCadre', (0.03, 0.36, 0.44), (-1.228, -0.05, 1.62), M['sombre'], 0.008) if False else None
plane('Poster', 0.32, 0.4, (-1.235, 0.08, 1.98 - 0.36), M['poster'], (math.pi / 2, 0, math.pi / 2)) if False else None

# ================= FOOT / MONACO =================
CUR[0] = 'Foot'
box('CadreMaillot', (0.42, 0.04, 0.52), (0.27, 1.225, 1.62), M['sombre'], 0.012)
plane('Maillot', 0.36, 0.46, (0.27, 1.203, 1.62), M['maillot'], (math.pi / 2, 0, 0))
# écharpe sous le toit
for i in range(8):
    box('Echarpe', (0.11, 0.01, 0.12), (-0.12 + i * 0.11 - 0.3, 1.224, 2.05), M['rouge' if i % 2 == 0 else 'blanc'], 0.004)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.11, location=(0.3, -1.0, 0.16))
ball = bpy.context.object; ball.name = 'Ballon'
ball.data.materials.append(M['blancBalle']); ball.data.materials.append(M['noirBalle'])
bm = bmesh.new(); bm.from_mesh(ball.data)
oc = [v.co.copy() for v in bm.verts if len(v.link_edges) == 5]
bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True)
for v in bm.verts: v.co = v.co.normalized() * 0.11
for f in bm.faces:
    c = f.calc_center_median(); f.material_index = 1 if min((c - o).length for o in oc) < 0.045 else 0
bm.to_mesh(ball.data); bm.free()
for p in ball.data.polygons: p.use_smooth = False
link(ball)

# ================= ROBOT (tech / IA) =================
CUR[0] = 'Robot'
rx, ry = 0.85, 0.15
box('RobotCorps', (0.3, 0.24, 0.3), (rx, ry, 0.36), M['grisC'], 0.06)
box('RobotEcranVentre', (0.16, 0.01, 0.1), (rx, ry - 0.122, 0.38), M['sombre'], 0.012)
box('RobotJauge', (0.12, 0.006, 0.018), (rx, ry - 0.128, 0.38), M['cyan'], 0)
box('RobotTete', (0.34, 0.27, 0.24), (rx, ry, 0.66), M['blanc'], 0.075)
box('RobotVisage', (0.26, 0.01, 0.14), (rx, ry - 0.132, 0.66), M['sombre'], 0.04)
for s in (-1, 1):
    sph('RobotOeil', 0.027, (rx + s * 0.06, ry - 0.14, 0.67), M['cyan'], 2, (1, 0.5, 1.25))
    cyl('RobotOreille', 0.045, 0.04, (rx + s * 0.18, ry, 0.66), M['rouge'], 20, 0.008, rot=(0, math.pi / 2, 0))
    if s > 0: CUR[0] = 'RobotBras'
    cyl('RobotBras', 0.03, 0.22, (rx + s * 0.19, ry, 0.36), M['gris'], 16, 0.01, rot=(0, s * 0.25, 0))
    sph('RobotMain', 0.04, (rx + s * 0.22, ry, 0.24), M['grisC'], 2)
    CUR[0] = 'Robot'
    cyl('RobotJambe', 0.04, 0.17, (rx + s * 0.07, ry, 0.135), M['gris'], 16, 0.01)
    box('RobotPied', (0.09, 0.13, 0.045), (rx + s * 0.07, ry - 0.02, 0.07), M['sombre'], 0.018)
cyl('RobotAntenne', 0.007, 0.1, (rx, ry, 0.83), M['gris'], 8, 0)
sph('RobotAntenneBoule', 0.026, (rx, ry, 0.89), M['rougeLED'], 2)

# ================= DÉCO / SOL =================
CUR[0] = 'Deco'
plane('Tapis', 1.12, 0.52, (0.05, -0.5, 0.058), M['tapis'], (0, 0, 0))
box('TapisBord', (1.16, 0.55, 0.006), (0.05, -0.5, 0.05), M['bleu'], 0.003)
# tabouret + casque VR
cyl('Tabouret', 0.15, 0.05, (-0.55, -0.98, 0.36), M['bois'], 32, 0.015)
for a in range(3):
    t = a * 2 * math.pi / 3 + 0.4
    cyl('TabouretPied', 0.018, 0.34, (-0.55 + 0.1 * math.cos(t), -0.98 + 0.1 * math.sin(t), 0.19), M['bois'], 10, 0.004)
box('CasqueVR', (0.17, 0.1, 0.085), (-0.55, -0.98, 0.43), M['sombre'], 0.03, rot=(0, 0, 0.5))
box('CasqueVRFace', (0.15, 0.01, 0.06), (-0.55 + 0.05 * math.sin(0.5) * 0, -0.98, 0.43), M['blanc'], 0.0) if False else None
torus('SangleVR', 0.09, 0.012, (-0.55, -0.98, 0.43), M['grisC'], rot=(math.pi / 2, 0, 0.5 + math.pi / 2))
# plante au coin
cyl('PotPlante', 0.1, 0.24, (-1.02, -1.07, 0.17), M['pot'], 32, 0.015, r2=0.13)
for (dx, dy, z, r) in [(0, 0, 0.42, 0.15), (0.06, -0.04, 0.56, 0.11), (-0.06, 0.04, 0.58, 0.1)]:
    sph('PlanteFeuille', r, (-1.02 + dx, -1.07 + dy, z), M['feuille'], 2)


# guirlande lumineuse
CUR[0] = 'Piece'
mw = mat('Fil', '#4A4F5C', .6)
N = 13
for i in range(N):
    t = i / (N - 1); x = -1.15 + t * 1.75; z = 2.02 - 0.09 * math.sin(math.pi * t * 2) ** 2
    sph('Ampoule', 0.022, (x, 1.215, z - 0.03), M['lampe'], 2)
    if i < N - 1:
        t2 = (i + 1) / (N - 1); x2 = -1.15 + t2 * 1.75; z2 = 2.02 - 0.09 * math.sin(math.pi * t2 * 2) ** 2
        L = math.hypot(x2 - x, z2 - z); ang = math.atan2(z2 - z, x2 - x)
        cyl('Fil', 0.004, L, ((x + x2) / 2, 1.225, (z + z2) / 2), mw, 6, 0, rot=(0, math.pi / 2 - ang, 0))
# enceintes
CUR[0] = 'Bureau'
for x in (-1.02 + 0.25, 0.17):
    pass
for x in (-0.98, 0.14):
    box('Enceinte', (0.1, 0.1, 0.17), (x + (0.18 if x < 0 else 0), 1.1, 0.87), M['sombre'], 0.02)
    cyl('EnceinteHP', 0.03, 0.01, (x + (0.18 if x < 0 else 0), 1.048, 0.89), M['gris'], 20, 0, rot=(math.pi / 2, 0, 0))
# pile de livres + manette au sol
CUR[0] = 'Deco'
for k, c in enumerate(['bleu', 'rouge', 'blanc']):
    box('LivreSol', (0.24 - k * 0.02, 0.17, 0.045), (0.3, 0.55 + k * 0.005, 0.075 + k * 0.045), M[c], 0.008, rot=(0, 0, 0.2 * k))


exec(open(os.path.join(OUT, 'deco2.py')).read())

# ================= CHATS =================
# chats retirés à la demande de Massimo
# exec(open(os.path.join(OUT, 'cats.py')).read())

# ================= LUMIÈRES / CAMÉRA =================
w = bpy.data.worlds.new('Monde'); scene.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = hexc('#E4ECF7'); bg.inputs[1].default_value = 1.05
sun = bpy.data.lights.new('Soleil', 'SUN'); sun.energy = 2.4; sun.angle = math.radians(18); sun.color = (1, 0.95, 0.88)
so = bpy.data.objects.new('Soleil', sun); scene.collection.objects.link(so); so.rotation_euler = (math.radians(48), 0, math.radians(-30))
ar = bpy.data.lights.new('Remplissage', 'AREA'); ar.energy = 90; ar.size = 2.5; ar.color = (0.92, 0.95, 1)
ao = bpy.data.objects.new('Remplissage', ar); scene.collection.objects.link(ao); ao.location = (0.6, -0.6, 2.15)
pl = bpy.data.lights.new('LumierePC', 'POINT'); pl.energy = 12; pl.color = (0.6, 0.5, 1); pl.shadow_soft_size = 0.2
po = bpy.data.objects.new('LumierePC', pl); scene.collection.objects.link(po); po.location = (0.75, 0.9, 1.0)
cam = bpy.data.cameras.new('Camera'); cam.lens = 36
co = bpy.data.objects.new('Camera', cam); scene.collection.objects.link(co); scene.camera = co
co.location = (7.4, -7.0, 4.0)
tgt = bpy.data.objects.new('Cible', None); scene.collection.objects.link(tgt); tgt.location = (-0.1, -0.2, 0.15)
c = co.constraints.new('TRACK_TO'); c.target = tgt; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/chambre_massimo.blend')
print('OK', len(bpy.data.objects))
