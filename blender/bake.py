"""Nettoyage + UV + baking + export GLB, à la manière du tuto (texture sets bakés)."""
import bpy, os, sys, math, time
OUT = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
RES = int(args[0]) if args else 2048
SAMPLES = int(args[1]) if len(args) > 1 else 96
bpy.ops.wm.open_mainfile(filepath=f'{OUT}/chambre_massimo.blend')
scene = bpy.context.scene
vl = bpy.context.view_layer

def deselect():
    for o in bpy.context.selected_objects: o.select_set(False)

# ---------- 1. appliquer modificateurs et convertir en maillages ----------
meshes = [o for o in scene.objects if o.type == 'MESH']
deselect()
for o in meshes: o.select_set(True)
vl.objects.active = meshes[0]
bpy.ops.object.make_single_user(object=True, obdata=True)
bpy.ops.object.convert(target='MESH')
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

def is_emissive(m):
    if not m or not m.use_nodes: return False
    b = m.node_tree.nodes.get('Principled BSDF')
    return bool(b and b.inputs['Emission Strength'].default_value > 0.5)

PREFIX = [
    # (préfixes de nom d'objet, groupe animé)
    (('EcranImage',), 'EcranCode'), (('TVImage',), 'EcranTV'),
    (('Ecran', 'LEDEcran', 'PostIt'), 'Ecran'), (('Clavier',), 'Clavier'), (('TapisSouris', 'Souris'), 'Souris'),
    (('Tasse',), 'Tasse'), (('SupportCasque', 'SupportTige', 'Casque', 'Ecouteur'), 'Casque'),
    (('Enceinte',), 'Enceintes'), (('Carnet', 'Stylo'), 'Carnet'), (('PotCrayons', 'Crayon'), 'Crayons'),
    (('Canette',), 'Canette'), (('PotPlanteBureau', 'PlanteBureau'), 'PlanteBureau'), (('Liege', 'Note', 'Photo'), 'Liege'),
    (('TropheeSocle', 'TropheeCoupe'), 'Trophee'), (('LivreSol',), 'LivresSol'), (('Livre',), 'Livres'), (('Helice',), 'Helices'), (('Drone',), 'Drone'),
    (('LampePied', 'LampeSocle', 'LampeAbat', 'LampeAmpoule'), 'Lampadaire'),
    (('MeubleTV', 'PorteMeuble'), 'MeubleTV'), (('TV',), 'TV'), (('Console',), 'Console'), (('Manette',), 'Manettes'),
    (('Aiguille2',), 'AiguilleM'), (('Aiguille',), 'AiguilleH'), (('Horloge',), 'Horloge'),
    (('MiniRobot',), 'MiniRobot'), (('Pegboard', 'Trou', 'PegEtagere', 'PegPot', 'PegPlante', 'Cable'), 'Pegboard'),
    (('Figurine',), 'Figurine'), (('PlanteTVPot', 'Lierre'), 'Lierre'), (('EtagereTV', 'BoiteJeu'), 'EtagereTV'),
    (('PosterTech',), 'PosterTech'), (('PosterGame',), 'PosterGame'), (('CadreMaillot', 'Maillot'), 'Maillot'),
    (('Echarpe',), 'Fanions'), (('Ballon',), 'Ballon'),
    (('Tabouret',), 'Tabouret'), (('CasqueVR', 'SangleVR'), 'CasqueVR'), (('PotPlante', 'PlanteFeuille'), 'Plante'),
    (('Pouf',), 'Pouf'), (('Basket',), 'Baskets'), (('PileJeux',), 'PileJeux'), (('Rideau', 'Embrasse'), 'Rideaux'),
    (('PotRebord', 'Cactus', 'Succulente', 'Tige', 'Fleur'), 'PlantesFenetre'),
    (('Ampoule', 'Fil'), 'Guirlande'), (('Tapis',), 'Tapis'),
    (('Plateau', 'Caisson', 'Tiroir', 'Poignee', 'PiedBureau', 'PiedBarre'), 'Bureau'),
    (('Assise', 'Dossier', 'Coussin', 'Accoudoir', 'Verin', 'Branche', 'Roulette'), 'Chaise'),
    (('Etagere',), 'Etagere'),
]
def group_of(o):
    n = o.name; g = o.get('groupe', 'Deco')
    if g in ('Ventilo1', 'Ventilo2', 'RobotBras', 'Lianes', 'Champignons', 'Herbe') or g.startswith('MiniIle'): return g
    if n.startswith(('Herbe', 'TigeFleur', 'FleurExt')): return 'Herbe'
    if g in ('Piece', 'Socle'): return g
    if n.startswith(('TourPC', 'TourVitre', 'Ventilo')): return 'PC'
    if g == 'Robot': return 'Robot'
    for pre, grp in PREFIX:
        if n.startswith(pre): return grp
    return g

def set_of_cur(g):
    if g in ('Piece', 'Socle', 'Herbe', 'Lianes', 'Champignons') or str(g).startswith('MiniIle'): return 'premier'
    if g in ('Bureau', 'Chaise', 'JeuxVideo', 'Ventilo1', 'Ventilo2'): return 'deuxieme'
    return 'troisieme'

groups = {}
for o in [o for o in scene.objects if o.type == 'MESH']:
    emit = all(is_emissive(s.material) for s in o.material_slots) and len(o.material_slots) > 0
    key = (group_of(o), emit)
    o['set'] = set_of_cur(o.get('groupe', 'Deco'))
    groups.setdefault(key, []).append(o)

# ---------- 2. fusion par groupe (moins d'appels de rendu, clic par objet) ----------
joined = {}
for (g, emit), objs in groups.items():
    deselect()
    for o in objs: o.select_set(True)
    vl.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = vl.objects.active
    o.name = g + ('_lumiere' if emit else '')
    o.data.name = o.name
    o['groupe'] = g
    from collections import Counter
    o['set'] = Counter(x.get('set', 'troisieme') for x in objs).most_common(1)[0][0] if False else o.get('set', 'troisieme')
    # origine au centre-bas de l'objet (utile pour les animations de survol)
    bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
    mn = min((o.matrix_world @ v.co).z for v in o.data.vertices)
    c = o.location.copy(); off = c.z - mn
    bpy.context.scene.cursor.location = (c.x, c.y, mn)
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    # nettoyage : sommets doublons
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=0.0002)
    bpy.ops.object.mode_set(mode='OBJECT')
    joined[(g, emit)] = o
print('objets après fusion :', len(joined))

# ---------- 3. texture sets ----------
baked = {'premier': [], 'deuxieme': [], 'troisieme': []}
for (g, e), o in joined.items():
    if not e: baked[o.get('set', 'troisieme')].append(o)
print({k: len(v) for k, v in baked.items()})

# images déjà texturées : forcer leur UV d'origine
for m in bpy.data.materials:
    if not m.use_nodes: continue
    for n in list(m.node_tree.nodes):
        if n.type == 'TEX_IMAGE' and not n.inputs['Vector'].is_linked:
            uv = m.node_tree.nodes.new('ShaderNodeUVMap'); uv.uv_map = 'UVMap'
            m.node_tree.links.new(uv.outputs['UV'], n.inputs['Vector'])

for k, objs in baked.items():
    for o in objs:
        if 'UVMap' not in o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
        uv = o.data.uv_layers.new(name='BakeUV'); o.data.uv_layers.active = uv
    deselect()
    for o in objs: o.select_set(True)
    vl.objects.active = objs[0]
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.002, area_weight=0.0, scale_to_bounds=False)
    bpy.ops.uv.pack_islands(rotate=True, margin=0.0025)
    bpy.ops.object.mode_set(mode='OBJECT')

# ---------- 4. baking ----------
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = SAMPLES
scene.cycles.max_bounces = 6
scene.render.bake.use_pass_direct = True
scene.render.bake.use_pass_indirect = True
scene.render.bake.use_pass_diffuse = True
scene.render.bake.use_pass_glossy = False
scene.render.bake.use_pass_transmission = False
scene.render.bake.use_pass_emit = True
scene.render.bake.margin = 6
scene.view_settings.view_transform = 'AgX'
try: scene.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass

for k, objs in baked.items():
    R = int(RES * 1.5) if k == 'premier' else RES
    img = bpy.data.images.new(f'bake_{k}', R, R, float_buffer=True)
    mats = set(s.material for o in objs for s in o.material_slots if s.material)
    for m in mats:
        nt = m.node_tree
        n = nt.nodes.get('BAKE_NODE') or nt.nodes.new('ShaderNodeTexImage'); n.name = 'BAKE_NODE'
        n.image = img
        uvn = nt.nodes.get('BAKE_UV') or nt.nodes.new('ShaderNodeUVMap'); uvn.name = 'BAKE_UV'; uvn.uv_map = 'BakeUV'
        if not n.inputs['Vector'].is_linked: nt.links.new(uvn.outputs['UV'], n.inputs['Vector'])
        for x in nt.nodes: x.select = False
        n.select = True; nt.nodes.active = n
    deselect()
    for o in objs: o.select_set(True)
    vl.objects.active = objs[0]
    t = time.time()
    bpy.ops.object.bake(type='COMBINED')
    img.filepath_raw = f'{OUT}/bake_{k}_raw.png'
    img.save_render(f'{OUT}/bake_{k}.png', scene=scene)   # applique AgX -> valeurs d'affichage sRGB
    print('baked', k, round(time.time() - t), 's')

bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/chambre_bake.blend')
print('BAKE OK')
