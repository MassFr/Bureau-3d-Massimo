import os
OUT = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(OUT, '..', 'public')
import cv2, sys
for k in ['premier', 'deuxieme', 'troisieme']:
    im = cv2.imread(f'{OUT}/bake_{k}.png', cv2.IMREAD_COLOR)
    out = cv2.fastNlMeansDenoisingColored(im, None, 5, 5, 7, 21)
    cv2.imwrite(f'{OUT}/bake_{k}_clean.png', out)
    print('ok', k)
