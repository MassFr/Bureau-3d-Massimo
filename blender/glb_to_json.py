"""Convertit un GLB en glTF JSON avec le buffer intégré en base64 (le site le recharge en GLB côté navigateur).
Usage : python3 glb_to_json.py entree.glb ../public/chambre.json"""
import struct, json, base64, sys
src, dst = sys.argv[1], sys.argv[2]
b = open(src, 'rb').read(); off = 12; js = binc = None
while off < len(b):
    ln, ty = struct.unpack_from('<II', b, off); ch = b[off + 8:off + 8 + ln]; off += 8 + ln
    if ty == 0x4E4F534A: js = json.loads(ch)
    elif ty == 0x004E4942: binc = ch
js['buffers'][0]['uri'] = 'data:application/octet-stream;base64,' + base64.b64encode(binc).decode()
open(dst, 'w').write(json.dumps(js, separators=(',', ':')))
print('OK', dst)
