"""Dessine le masque qui cache la jupe courte de Niamh (robes qui partent de
la taille : hiver, Samhain, Nouvel An). Blanc = visible, noir = caché, même
découpage que la texture de couleur (512 x 512).

La jupe courte = les triangles verts (couleur des feuilles dans la texture
d'origine) entre les hauteurs 0,5 et 1,1 (Niamh mesure 1,7).

Avec --jambes HAUTEUR : cache aussi les jambes (triangles portés par les
os des cuisses et des tibias) au-dessus de HAUTEUR : 0,45 (genou, le bas des
jambes reste visible pour combler l'écart avec l'ourlet : robes longues) ou
0,6 (haut des cuisses : robe courte de Samhain). Les jambes ne passent plus à
travers la robe.

Usage, depuis assistant-bivouac88 :
    node outils/lire-maillage.mjs Assets/Niamh.glb > maillage.json
    python3 outils/masque-jupe.py maillage.json <Ch34_1001_Diffuse.jpg> Assets/saisons/masque-sans-jupe.png
    python3 outils/masque-jupe.py maillage.json <Ch34_1001_Diffuse.jpg> Assets/saisons/masque-sans-jambes.png --jambes 0.45
    python3 outils/masque-jupe.py maillage.json <Ch34_1001_Diffuse.jpg> Assets/saisons/masque-sans-cuisses.png --jambes 0.6
"""
import json
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

maillage, texture, sortie = sys.argv[1:4]
m = json.load(open(maillage))
P = np.array(m['POSITION']).reshape(-1, 3)
UV = np.array(m['TEXCOORD_0']).reshape(-1, 2)
T = np.array(m['indices']).reshape(-1, 3)

hsv = np.array(Image.open(texture).convert('HSV'))
px = (np.clip(UV[:, 0], 0, 0.999) * 512).astype(int)
py = (np.clip(UV[:, 1], 0, 0.999) * 512).astype(int)
c = hsv[py, px]
vert = (c[:, 0] >= 56) & (c[:, 0] < 90) & (c[:, 1] > 50)

masque = Image.new('L', (512, 512), 255)
dessin = ImageDraw.Draw(masque)
for t in T:
    if vert[t].sum() >= 2 and 0.5 < P[t, 1].mean() < 1.1:
        dessin.polygon([(UV[i, 0] * 512, UV[i, 1] * 512) for i in t], fill=0)
# Un peu plus large, pour ne pas laisser de liseré sur les bords.
masque = masque.filter(ImageFilter.MinFilter(5))
if '--jambes' in sys.argv:
    hauteur = float(sys.argv[sys.argv.index('--jambes') + 1])
    J = np.array(m['JOINTS_0']).reshape(-1, 4)
    W = np.array(m['WEIGHTS_0']).reshape(-1, 4)
    jambes = {m['os'].index(n) for n in m['os'] if n.endswith(('UpLeg', 'Leg')) and 'mixamorig' in n}
    sur_jambe = np.array([J[i, np.argmax(W[i])] in jambes for i in range(len(P))])
    dessin = ImageDraw.Draw(masque)
    for t in T:
        if sur_jambe[t].all() and P[t, 1].min() > hauteur:
            dessin.polygon([(UV[i, 0] * 512, UV[i, 1] * 512) for i in t], fill=0)
    masque = masque.filter(ImageFilter.MinFilter(3))
masque.save(sortie)
print('masque :', sortie)
