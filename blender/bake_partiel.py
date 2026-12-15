"""Baking de nuit : mêmes UV que le jour, éclairage d'ambiance nocturne."""
import bpy, os, sys, math, time
OUT = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
RES = int(args[0]) if args else 2048
SAMPLES = int(args[1]) if len(args) > 1 else 48
SUFFIX = args[2] if len(args) > 2 else ''
ONLY = args[3].split(',') if len(args) > 3 else None
MODE = os.environ.get('MODE', 'nuit')
bpy.ops.wm.open_mainfile(filepath=f'{OUT}/chambre_bake_jour.blend')
for o in bpy.data.objects:
    if os.environ.get('EMPTY') and o.type == 'MESH' and o.get('set') != 'premier':
        o.visible_shadow = False; o.visible_diffuse = False; o.visible_glossy = False
    if o.name.startswith(('Robot', 'Ballon')):
        o.visible_shadow = False; o.visible_diffuse = False; o.visible_glossy = False
    if o.name.startswith(('AiguilleH', 'AiguilleM')):
        o.visible_shadow = False; o.visible_diffuse = False; o.visible_glossy = False
scene = bpy.context.scene; vl = bpy.context.view_layer

def hexc(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c] + [1]

# ---------- éclairage de nuit ----------
if MODE == 'nuit':
    w = scene.world; bg = w.node_tree.nodes['Background']
    bg.inputs[0].default_value = hexc('#22304F'); bg.inputs[1].default_value = 0.22
    for name, e in [('Soleil', 0.0), ('Remplissage', 0.0)]:
        if name in bpy.data.objects: bpy.data.objects[name].data.energy = e
    moon = bpy.data.lights.new('Lune', 'SUN'); moon.energy = 0.45; moon.color = (0.62, 0.72, 1.0); moon.angle = math.radians(8)
    mo = bpy.data.objects.new('Lune', moon); scene.collection.objects.link(mo); mo.rotation_euler = (math.radians(55), 0, math.radians(-25))
    if 'LampeSurPied' in bpy.data.objects: bpy.data.objects['LampeSurPied'].data.energy = 55
    if 'LumierePC' in bpy.data.objects: bpy.data.objects['LumierePC'].data.energy = 22

    def area(name, loc, rot, size, energy, color):
        l = bpy.data.lights.new(name, 'AREA'); l.energy = energy; l.color = color; l.shape = 'RECTANGLE'
        l.size, l.size_y = size
        o = bpy.data.objects.new(name, l); scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    area('LueurEcran', (-0.42, 1.05, 1.15), (math.radians(-90), 0, 0), (0.85, 0.34), 14, (0.6, 0.72, 1.0))
    area('LueurTV', (-1.12, -0.45, 1.0), (0, math.radians(90), 0), (0.85, 0.48), 10, (0.55, 0.95, 0.65))
    area('LueurFenetre', (0.88, 1.12, 1.5), (math.radians(-100), 0, 0), (0.5, 0.6), 12, (0.55, 0.68, 1.0))
    p = bpy.data.lights.new('Guirlande', 'POINT'); p.energy = 10; p.color = (1, 0.85, 0.55); p.shadow_soft_size = 0.5
    po = bpy.data.objects.new('Guirlande', p); scene.collection.objects.link(po); po.location = (-0.3, 1.1, 1.9)

    boost = {'LEDViolet': 14, 'LEDCyan': 10, 'LEDRose': 8, 'LEDRouge': 8, 'Lampe': 22, 'LampeLum': 16, 'EcranCode': 2.4, 'EcranTV': 2.4, 'Ciel': 2.0}
    for m in bpy.data.materials:
        if m.name in boost and m.use_nodes:
            b = m.node_tree.nodes.get('Principled BSDF')
            if b: b.inputs['Emission Strength'].default_value = boost[m.name]
    if 'Ciel' in bpy.data.materials:
        b = bpy.data.materials['Ciel'].node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = hexc('#4A6EA8'); b.inputs['Emission Color'].default_value = hexc('#5D82C2')


# ---------- baking (mêmes objets, mêmes UV) ----------
SETS = {
    'premier': ['Piece', 'Socle'],
    'deuxieme': ['Bureau', 'Ordinateur', 'PC', 'Chaise', 'JeuxVideo', 'Etagere', 'Pegboard', 'Horloge'],
}
def set_of(o):
    return o.get('set', 'troisieme')
baked = {}
for o in scene.objects:
    if o.type == 'MESH' and not o.name.endswith('_lumiere') and 'BakeUV' in o.data.uv_layers:
        baked.setdefault(set_of(o), []).append(o)

scene.cycles.samples = SAMPLES
scene.view_settings.view_transform = 'AgX'
scene.view_settings.exposure = 0.35 if MODE == 'nuit' else 0.0
scene.cycles.samples = SAMPLES if MODE == 'nuit' else 40
try: scene.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
for k, objs in baked.items():
    if ONLY and k not in ONLY: continue
    R = int(RES * 1.5) if k == 'premier' else RES
    img = bpy.data.images.new(f'{MODE}_{k}', R, R, float_buffer=True)
    for m in set(s.material for o in objs for s in o.material_slots if s.material):
        n = m.node_tree.nodes.get('BAKE_NODE')
        if not n: continue
        n.image = img
        for x in m.node_tree.nodes: x.select = False
        n.select = True; m.node_tree.nodes.active = n
    for o in bpy.context.selected_objects: o.select_set(False)
    for o in objs: o.select_set(True)
    vl.objects.active = objs[0]
    t = time.time()
    bpy.ops.object.bake(type='COMBINED')
    img.save_render(f'{OUT}/' + (f'nuit_{k}{SUFFIX}.png' if MODE == 'nuit' else f'bake_{k}{SUFFIX}.png'), scene=scene)
    print('nuit', k, round(time.time() - t), 's')
print('NUIT OK')
