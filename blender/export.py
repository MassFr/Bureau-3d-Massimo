"""Après le baking : textures débruitées -> matériaux bakés, UV uniques, export GLB optimisé."""
import bpy, os
OUT = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(OUT, '..', 'public')
DEST = f'{PUB}/chambre.glb'
bpy.ops.wm.open_mainfile(filepath=f'{OUT}/chambre_bake.blend')
scene = bpy.context.scene
SETS = ['premier', 'deuxieme', 'troisieme']
SETOF = {}
for k, gs in {'premier': ['Piece', 'Socle'], 'deuxieme': ['Bureau', 'Ordinateur', 'PC', 'Chaise', 'JeuxVideo', 'Etagere', 'Pegboard', 'Horloge']}.items():
    for g in gs: SETOF[g] = k

setmat = {}
for k in SETS:
    img = bpy.data.images.load(f'{OUT}/bake_{k}_clean.png'); img.name = f'texture_{k}'
    img.colorspace_settings.name = 'sRGB'
    m = bpy.data.materials.new(f'set_{k}'); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = img
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 1.0
    setmat[k] = m

baked_imgs = {f'bake_{k}' for k in SETS}
for o in scene.objects:
    if o.type != 'MESH': continue
    if o.name.endswith('_lumiere'):
        o['cuit'] = 0
        # retirer les nœuds de bake des matériaux lumineux
        continue
    if 'BakeUV' not in o.data.uv_layers:
        print('pas de bake pour', o.name); continue
    k = o.get('set', 'troisieme')
    o.data.materials.clear(); o.data.materials.append(setmat[k])
    for p in o.data.polygons: p.material_index = 0
    for uv in list(o.data.uv_layers):
        if uv.name != 'BakeUV': o.data.uv_layers.remove(uv)
    o.data.uv_layers['BakeUV'].name = 'UVMap'
    o['cuit'] = 1
    o['set'] = k

# nettoyer les nœuds de bake des autres matériaux
for m in bpy.data.materials:
    if m.use_nodes:
        for n in list(m.node_tree.nodes):
            if n.name in ('BAKE_NODE', 'BAKE_UV'): m.node_tree.nodes.remove(n)

for o in bpy.context.selected_objects: o.select_set(False)
for o in scene.objects:
    if o.type == 'MESH': o.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=DEST, export_format='GLB', use_selection=True, export_extras=True,
    export_image_format='WEBP', export_image_quality=88, export_apply=True,
    export_yup=True, export_lights=False, export_cameras=False, export_materials='EXPORT',
    export_draco_mesh_compression_enable=False)
print('EXPORT OK', os.path.getsize(DEST) // 1024, 'Ko')
