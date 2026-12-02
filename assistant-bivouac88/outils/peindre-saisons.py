"""Peint les textures de saison de Niamh à partir de sa texture d'origine.

La texture (512 x 512) est découpée en zones repérées par leur couleur et
leur place : feuilles (jupe, col), ceinture, pierres rouges, haut beige.
Chaque saison recolore ces zones ; la peau, le visage et les cheveux ne
bougent pas.

Usage, depuis assistant-bivouac88 (Python 3 avec Pillow et numpy) :
    python3 outils/peindre-saisons.py <Ch34_1001_Diffuse.jpg> Assets/saisons
La texture d'origine se tire de Assets/Niamh.glb (image Ch34_1001_Diffuse).
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

source, sortie = sys.argv[1], sys.argv[2]
image = Image.open(source).convert('RGB')
rgb = np.array(image).astype(float)
hsv = np.array(image.convert('HSV')).astype(float)
H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
yy, xx = np.mgrid[0:512, 0:512]


def adoucir(masque, rayon=1.0):
    img = Image.fromarray((masque * 255).astype('uint8'))
    return np.array(img.filter(ImageFilter.GaussianBlur(rayon))).astype(float) / 255


def hors_des_yeux(masque):
    # Les deux images d'œil de la texture ont des iris verts.
    for cx, cy in ((255, 120), (90, 495)):
        masque &= (xx - cx) ** 2 + (yy - cy) ** 2 > 24 ** 2
    return masque


ZONES = {
    'feuilles': adoucir(hors_des_yeux((H >= 56) & (H < 90) & (S > 50)), 1.2),
    'ceinture': adoucir((V < 30) & (xx < 200) & (yy >= 30) & (yy < 80), 0.8),
    'pierres': adoucir(((H > 245) | (H < 8)) & (S > 150) & (V > 120), 0.8),
}
_haut = (S < 150) & (V > 70) & (H > 20) & (H < 58)
_boite = np.zeros_like(_haut)
_boite[130:210, 312:420] = True
_boite[215:340, 200:335] = True
_haut = Image.fromarray(((_haut & _boite) * 255).astype('uint8'))
_haut = _haut.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
ZONES['haut'] = adoucir(np.array(_haut) > 127, 1.0)

# Éclairage peint dans la texture (0..~1.2), pour garder le relief.
lumiere = np.clip(V / (np.percentile(V[ZONES['feuilles'] > 0.5], 85) + 1), 0.25, 1.25)


def teinter(couleur, force=1.0):
    """Une couleur unie, ombrée comme la texture d'origine."""
    c = np.array([int(couleur[i:i + 2], 16) for i in (1, 3, 5)], float)
    return c * (lumiere[..., None] ** force)


def tricot(couleur, rayure):
    c = np.array([int(couleur[i:i + 2], 16) for i in (1, 3, 5)], float)
    r = np.array([int(rayure[i:i + 2], 16) for i in (1, 3, 5)], float)
    cotes = 0.82 + 0.18 * np.sin(xx * np.pi / 2.2) ** 2
    rayures = ((yy // 9) % 5 == 0)[..., None]
    lum = np.clip(V / (np.percentile(V[ZONES['haut'] > 0.5], 80) + 1), 0.35, 1.15)
    return np.where(rayures, r, c) * (cotes * lum)[..., None]


def ceinture(couleur):
    # La ceinture est noire dans l'original : couleur unie, léger grain.
    c = np.array([int(couleur[i:i + 2], 16) for i in (1, 3, 5)], float)
    grain = 0.85 + 0.15 * np.sin(xx * 0.9) * np.sin(yy * 0.7)
    return c * grain[..., None]


SAISONS = {
    # Printemps pastel et clair, été profond et chaud : bien distincts.
    'printemps': {'feuilles': teinter('#bfe88f'), 'ceinture': ceinture('#e58fa8'),
                  'pierres': teinter('#f48fb1', 0.5)},
    # Été : pierres rouges d'origine gardées, ceinture rouge assortie.
    'ete': {'feuilles': teinter('#2c7d34'), 'ceinture': ceinture('#b3262b')},
    'automne': {'feuilles': teinter('#d9752b'), 'ceinture': ceinture('#6b3e1f'),
                'pierres': teinter('#f0a020', 0.5)},
    'hiver': {'feuilles': teinter('#cfe3ee'), 'ceinture': ceinture('#7a1e2c'),
              'pierres': teinter('#8fd3ff', 0.5), 'haut': tricot('#962334', '#ebe1cd')},
    # Nouvel An, tenue de soirée : haut bleu nuit satiné, col et ceinture
    # dorés, pierres claires comme des diamants (va avec la robe 'soiree').
    'soiree': {'feuilles': teinter('#d4a53a'), 'ceinture': ceinture('#c99a3c'),
               'pierres': teinter('#eef2ff', 0.4), 'haut': teinter('#26336e', 0.8)},
}

for nom, zones in SAISONS.items():
    resultat = rgb.copy()
    for zone, peinture in zones.items():
        m = ZONES[zone][..., None]
        resultat = resultat * (1 - m) + peinture * m
    Image.fromarray(np.clip(resultat, 0, 255).astype('uint8')).save(
        f'{sortie}/{nom}.jpg', quality=92)
    print(nom, 'ok')
