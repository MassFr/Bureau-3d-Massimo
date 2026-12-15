import os
OUT = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(OUT, '..', 'public')
import cv2, sys
from PIL import Image
for k in sys.argv[1:]:
    im = cv2.imread(f'{OUT}/nuit_{k}.png', cv2.IMREAD_COLOR)
    out = cv2.fastNlMeansDenoisingColored(im, None, 6, 6, 7, 21)
    cv2.imwrite(f'{OUT}/nuit_{k}_clean.png', out)
    Image.open(f'{OUT}/nuit_{k}_clean.png').convert('RGB').save(f'{PUB}/nuit_{k}.webp', 'WEBP', quality=86, method=4)
    print('ok', k)
