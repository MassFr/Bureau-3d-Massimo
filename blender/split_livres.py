"""Sépare la pile de livres au sol du groupe 'Livres' (étagère des diplômes). UV inchangés -> pas de rebake."""
import bpy, bmesh, sys
from mathutils import Vector
f = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.open_mainfile(filepath=f)
sc = bpy.context.scene
o = sc.objects['Livres']
bpy.ops.object.select_all(action='DESELECT')
sc.view_layers[0].objects.active = o; o.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
bm = bmesh.from_edit_mesh(o.data)
mw = o.matrix_world
for f_ in bm.faces: f_.select = False
for e in bm.edges: e.select = False
for v in bm.verts: v.select = False
for f_ in bm.faces: f_.select = all((mw @ v.co).z < 1.0 for v in f_.verts)
bm.select_flush_mode(); bmesh.update_edit_mesh(o.data)
bpy.ops.mesh.separate(type='SELECTED')
bpy.ops.object.mode_set(mode='OBJECT')
sol = [x for x in sc.objects if x.name.startswith('Livres.')][0]
sol.name = 'LivresSol'; sol['groupe'] = 'LivresSol'
for ob in (o, sol):
    pts = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
    c = Vector((sum(p.x for p in pts) / 8, sum(p.y for p in pts) / 8, min(p.z for p in pts)))
    sc.cursor.location = c
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); sc.view_layers[0].objects.active = ob
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    print('OK', ob.name, ob['groupe'], ob['set'], tuple(round(x, 3) for x in ob.location), len(ob.data.vertices), 'BakeUV' in ob.data.uv_layers)
bpy.ops.wm.save_mainfile(filepath=f)
