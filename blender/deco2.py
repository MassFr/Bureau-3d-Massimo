# Détails supplémentaires pour une chambre plus vivante (exécuté dans build_v2.py)
import random
random.seed(7)
def m2(name, c, r=.6, **k): return mat(name, c, r, **k)
X = dict(
    lambris=m2('Lambris', '#B9C8DA', .8), lambris2=m2('Lambris2', '#AEBFD3', .8),
    rideau=m2('Rideau', '#F0E3CF', .95), tringle=m2('Tringle', '#3A3F4C', .4),
    pouf=m2('PoufRouge', '#D9363E', .9), poufB=m2('PoufBlanc', '#F3F1EC', .9),
    jaune=m2('NoteJaune', '#FFD45C', .7), rose=m2('NoteRose', '#F49AC1', .7), vertN=m2('NoteVerte', '#8FD694', .7),
    canette=m2('Canette', '#2F6FE0', .3, metal=.5), argent=m2('Argent', '#C9CED6', .3, metal=.6),
    terre=m2('TerreCuite', '#D98A62', .7), feuille2=m2('Feuille2', '#4C9A3E', .6), feuille3=m2('Feuille3', '#8CC66B', .6),
    fleurR=m2('FleurRouge', '#F06A6A', .6), fleurJ=m2('FleurJaune', '#FFD45C', .6), fleurB=m2('FleurBlanche', '#FFFFFF', .6), fleurV=m2('FleurViolette', '#A98BEA', .6),
    tige=m2('Tige', '#5B9E43', .7), liege=m2('Liege', '#C99A6B', .9), papier=m2('Papier', '#FBF8F2', .9),
    lampeAbat=m2('AbatJour', '#F4E6CC', .8), lampeLum=m2('LampeLum', '#FFD9A0', .4, emit=4),
)
img2 = lambda n, w, h, f: img(n, w, h, f)
def poster_game(d, w, h):
    d.rectangle([0, 0, w, h], fill='#F2C14E')
    d.rounded_rectangle([40, 120, 220, 220], 40, fill='#2E3A55')
    d.ellipse([70, 150, 100, 180], fill='#F2C14E'); d.ellipse([170, 140, 190, 160], fill='#D9363E'); d.ellipse([185, 165, 205, 185], fill='#4FE3F5')
    d.rectangle([62, 160, 108, 170], fill='#F2C14E'); d.rectangle([80, 142, 90, 188], fill='#F2C14E')
    f = ImageFont.truetype(FONT, 34); d.text((52, 40), 'PLAYER', font=f, fill='#2E3A55'); d.text((92, 250), '1', font=ImageFont.truetype(FONT, 50), fill='#D9363E')
def poster_city(d, w, h):
    d.rectangle([0, 0, w, h], fill='#9FD3F0'); d.ellipse([170, 30, 230, 90], fill='#FFE08A')
    d.polygon([(0, 260), (60, 150), (120, 230), (190, 120), (260, 240), (260, 320), (0, 320)], fill='#5A8FC2')
    d.rectangle([0, 260, w, h], fill='#2E6FA8')
    for x in range(10, 250, 38): d.rectangle([x, 230 - (x * 7) % 60, x + 24, 280], fill='#F4F2EE')
    f = ImageFont.truetype(FONT, 28); d.text((60, 285), 'RIVIERA', font=f, fill='#F4F2EE')
def photo(d, w, h):
    d.rectangle([0, 0, w, h], fill='#FFFFFF'); d.rectangle([12, 12, w - 12, h - 40], fill='#7FB8E3')
    d.rectangle([12, h - 90, w - 12, h - 40], fill='#3BA55C'); d.ellipse([w / 2 - 14, h - 110, w / 2 + 14, h - 82], fill='#FFFFFF')
X['posterGame'] = mat('PosterGame', '#ffffff', .8, img=img2('tex_poster_game', 260, 320, poster_game))
X['posterCity'] = mat('PosterCity', '#ffffff', .8, img=img2('tex_poster_city', 260, 320, poster_city))
X['posterTech'] = M['poster']
X['photo'] = mat('Photo', '#ffffff', .8, img=img2('tex_photo', 160, 200, photo))

# ---------- murs : soubassement en lambris + cimaise ----------
CUR[0] = 'Piece'
box('LambrisFond', (2.5, 0.012, 0.66), (0, 1.236, 0.42), X['lambris'], 0.002)
box('LambrisGauche', (0.012, 2.5, 0.66), (-1.236, 0, 0.42), X['lambris2'], 0.002)
for i in range(13):
    box('LatteFond', (0.012, 0.016, 0.64), (-1.2 + i * 0.2, 1.229, 0.42), X['lambris2'], 0.002)
    box('LatteGauche', (0.016, 0.012, 0.64), (-1.229, -1.2 + i * 0.2, 0.42), X['lambris'], 0.002)
box('CimaiseFond', (2.5, 0.03, 0.035), (0, 1.226, 0.76), M['blanc'], 0.008)
box('CimaiseGauche', (0.03, 2.5, 0.035), (-1.226, 0, 0.76), M['blanc'], 0.008)

# ---------- fenêtre : rideaux + plantes sur le rebord ----------
CUR[0] = 'Deco'
cyl('Tringle', 0.012, 0.86, (0.88, 1.17, 1.96), X['tringle'], 12, 0, rot=(0, math.pi / 2, 0))
for x0 in (0.53, 1.2):
    for k in range(4):
        box('Rideau', (0.035, 0.05, 0.86), (x0 - 0.03 + k * 0.022, 1.16 + (k % 2) * 0.02, 1.52), X['rideau'], 0.017)
    cyl('Embrasse', 0.035, 0.03, (x0, 1.16, 1.4), M['rouge'], 16, 0.005)
for (x, kind) in [(0.68, 'cactus'), (0.86, 'succulente'), (1.07, 'fleur')]:
    cyl('PotRebord', 0.04, 0.07, (x, 1.08, 1.185), X['terre'], 20, 0.006, r2=0.05)
    if kind == 'cactus':
        sph('Cactus', 0.035, (x, 1.08, 1.265), X['feuille2'], 2, (1, 1, 1.9))
        sph('CactusBras', 0.017, (x + 0.035, 1.08, 1.27), X['feuille2'], 2, (1, 1, 1.6))
    elif kind == 'succulente':
        for a in range(7):
            t = a * 2 * math.pi / 7
            sph('Succulente', 0.02, (x + 0.025 * math.cos(t), 1.08 + 0.025 * math.sin(t), 1.235), X['feuille3'], 2, (1.4, 0.7, 0.6))
        sph('SucculenteCoeur', 0.02, (x, 1.08, 1.245), X['feuille2'], 2)
    else:
        for a in range(5):
            t = a * 2 * math.pi / 5
            cyl('Tige', 0.003, 0.12, (x + 0.02 * math.cos(t), 1.08 + 0.02 * math.sin(t), 1.27), X['tige'], 6, 0)
            sph('Fleur', 0.018, (x + 0.02 * math.cos(t), 1.08 + 0.02 * math.sin(t), 1.335 + 0.01 * (a % 2)), X[['fleurR', 'fleurJ', 'fleurV', 'fleurB', 'fleurR'][a]], 2)

# ---------- bureau : petits objets ----------
CUR[0] = 'Bureau'
box('Carnet', (0.16, 0.22, 0.02), (-0.92, 0.74, 0.795), M['rouge'], 0.006, rot=(0, 0, 0.25))
box('CarnetPages', (0.15, 0.21, 0.012), (-0.918, 0.74, 0.799), X['papier'], 0.003, rot=(0, 0, 0.25))
cyl('Stylo', 0.006, 0.15, (-0.86, 0.77, 0.812), M['bleu'], 8, 0, rot=(math.pi / 2, 0, 0.9))
cyl('PotCrayons', 0.035, 0.1, (0.3, 0.86, 0.83), M['sombre'], 16, 0.004)
for k, c in enumerate([M['rouge'], X['jaune'], M['bleu'], X['vertN']]):
    cyl('Crayon', 0.005, 0.16, (0.3 + 0.012 * math.cos(k * 1.6), 0.86 + 0.012 * math.sin(k * 1.6), 0.9), c, 6, 0, rot=(0.15 * math.cos(k), 0.15 * math.sin(k), 0))
cyl('Canette', 0.026, 0.1, (0.32, 0.72, 0.83), X['canette'], 20, 0.004)
cyl('CanetteHaut', 0.022, 0.006, (0.32, 0.72, 0.882), X['argent'], 20, 0)
cyl('PotPlanteBureau', 0.035, 0.06, (-0.05, 1.0, 0.81), M['blanc'], 16, 0.005)
for a in range(6):
    t = a * math.pi / 3
    sph('PlanteBureau', 0.028, (-0.05 + 0.018 * math.cos(t), 1.0 + 0.018 * math.sin(t), 0.865 + 0.01 * (a % 2)), M['feuille'], 2, (1, 1, 1.4))
for k, (dx, dz, c) in enumerate([(0.04, 0.05, 'jaune'), (0.04, -0.05, 'rose'), (0.04, 0.0, 'vertN')]):
    box('PostIt', (0.05, 0.004, 0.05), (0.02, 1.117, 1.2 + dz), X[c], 0.002, rot=(0, 0.1 * (k - 1), 0))
# tableau en liège au-dessus de l'écran, à gauche
box('Liege', (0.36, 0.02, 0.26), (-0.16, 1.232, 1.5), X['liege'], 0.008)
for (dx, dz, c, rz) in [(-0.11, 0.04, 'jaune', 0.1), (0.0, 0.05, 'papier', -0.08), (0.11, 0.03, 'rose', 0.05), (-0.06, -0.06, 'vertN', -0.1)]:
    box('Note', (0.08, 0.004, 0.09), (-0.16 + dx, 1.219, 1.5 + dz), X[c], 0.002, rot=(0, rz, 0))
plane('Photo', 0.07, 0.09, (-0.07, 1.216, 1.44), X['photo'], (math.pi / 2, 0.08, 0))

# ---------- murs : posters et cadres ----------
CUR[0] = 'Deco'
for (name, y, z, w, h, m) in [('PosterTech', -1.07, 1.66, 0.24, 0.3, 'posterTech'), ('PosterGame', 0.02, 1.68, 0.28, 0.34, 'posterGame')]:
    box(name + 'Cadre', (0.025, w + 0.04, h + 0.04), (-1.228, y, z), M['sombre'], 0.006)
    plane(name, w, h, (-1.214, y, z), X[m], (math.pi / 2, 0, math.pi / 2))
box('PosterCityCadre', (0.3, 0.025, 0.37), (0.95, 1.228, 2.12) if False else (-1.0 + 0.0, 1.228, 0.0), M['blanc'], 0.006) if False else None

# ---------- étagère au-dessus de la télé ----------
box('EtagereTV', (0.2, 0.5, 0.025), (-1.14, -0.62, 1.4), M['bois'], 0.006)
for k, c in enumerate(['rouge', 'bleu', 'sombre', 'blanc', 'rouge', 'gris']):
    box('BoiteJeu', (0.13, 0.025, 0.17), (-1.15, -0.84 + k * 0.032, 1.5), M[c], 0.004)
box('Figurine', (0.06, 0.06, 0.06), (-1.15, -0.55, 1.445), M['grisC'], 0.015)
sph('FigurineTete', 0.04, (-1.15, -0.55, 1.51), M['blanc'], 2)
for dy in (-0.015, 0.015):
    sph('FigurineOeil', 0.008, (-1.112, -0.55 + dy, 1.515), M['cyan'], 1)
cyl('PlanteTVPot', 0.04, 0.06, (-1.15, -0.44, 1.443), X['terre'], 16, 0.005)
for k in range(7):
    t = k / 6
    sph('Lierre', 0.022, (-1.11 - 0.02 * math.sin(t * 6), -0.44 + 0.03 * math.sin(t * 9), 1.48 - t * 0.38), X['feuille3' if k % 2 else 'feuille2'], 1, (1, 1.2, 0.8))

# ---------- sol : pouf, pile de jeux, lampe sur pied ----------
CUR[0] = 'Deco'
sph('Pouf', 0.28, (-0.66, -0.42, 0.2), X['pouf'], 3, (1, 1, 0.62))
sph('PoufHaut', 0.2, (-0.64, -0.4, 0.32), X['pouf'], 3, (1, 1, 0.45))
box('PoufBande', (0.5, 0.06, 0.02), (0.82, -0.74, 0.37), X['poufB'], 0.01, rot=(0, 0, 0.6)) if False else None
for k, c in enumerate(['bleu', 'rouge', 'sombre', 'blanc']):
    box('PileJeux', (0.15, 0.2, 0.03), (1.08, -0.2, 0.068 + k * 0.032), M[c], 0.005, rot=(0, 0, 0.15 * k))
cyl('LampePied', 0.012, 1.25, (1.1, 0.62, 0.69), M['sombre'], 12, 0)
cyl('LampeSocle', 0.12, 0.03, (1.1, 0.62, 0.065), M['sombre'], 32, 0.008)
cyl('LampeAbat', 0.16, 0.2, (1.1, 0.62, 1.33), X['lampeAbat'], 32, 0.01, r2=0.11)
sph('LampeAmpoule', 0.05, (1.1, 0.62, 1.27), X['lampeLum'], 2)
lp = bpy.data.lights.new('LampeSurPied', 'POINT'); lp.energy = 18; lp.color = (1, 0.82, 0.6); lp.shadow_soft_size = 0.15
lo = bpy.data.objects.new('LampeSurPied', lp); scene.collection.objects.link(lo); lo.location = (1.1, 0.62, 1.22)
# chaussures (baskets) près du pouf
for dy in (0, 0.13):
    box('Basket', (0.24, 0.09, 0.07), (-0.2, -1.1 + dy, 0.09), M['blanc'], 0.03, rot=(0, 0, 0.2))
    box('BasketSemelle', (0.25, 0.095, 0.025), (-0.2, -1.1 + dy, 0.065), M['rouge'], 0.01, rot=(0, 0, 0.2))

# ---------- extérieur : fleurs et buissons sur l'île ----------
CUR[0] = 'Herbe'
spots = [(-1.6, -1.6), (-0.5, -1.72), (0.95, -1.62), (1.62, -1.25), (1.65, 0.55), (1.6, 1.5), (-1.62, 1.0), (-1.65, -0.2), (0.6, 1.7), (-1.0, 1.72)]
cols = ['fleurR', 'fleurJ', 'fleurB', 'fleurV']
for i, (x, y) in enumerate(spots):
    for k in range(3):
        dx, dy = random.uniform(-0.07, 0.07), random.uniform(-0.07, 0.07)
        h = random.uniform(0.1, 0.18)
        cyl('TigeFleur', 0.006, h, (x + dx, y + dy, -0.21 + h / 2), X['tige'], 6, 0)
        sph('FleurExt', 0.03, (x + dx, y + dy, -0.21 + h), X[cols[(i + k) % 4]], 2, (1, 1, 0.7))
CUR[0] = 'Socle'
for (x, y, s) in [(-1.72, -1.72, 1.0), (1.72, 1.2, 0.9), (1.2, -1.75, 0.8)]:
    for k in range(3):
        sph('Buisson', 0.11 * s, (x + 0.07 * math.cos(k * 2.1), y + 0.07 * math.sin(k * 2.1), -0.15), X['feuille3' if k % 2 else 'feuille2'], 2, (1, 1, 0.8))
