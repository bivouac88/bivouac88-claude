import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/+esm';

// Accessoires de saison de Niamh : petits objets 3D fabriqués ici, en
// code (pas de fichier à télécharger), et accrochés à un os de son
// squelette. Ils suivent donc tous ses mouvements.
//
// Chaque accessoire est dessiné dans un repère simple : 1 = la hauteur de
// sa tête, l'origine à la base du crâne (os Head) ou du cou (os Neck),
// y vers le haut, z vers l'avant (vers le visiteur), x vers sa gauche.

function matiere(couleur, options = {}) {
  return new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.9, metalness: 0, ...options });
}

// Texture de tricot : côtes verticales, deux couleurs en rayures.
function texteTricot(couleur, rayure) {
  const toile = document.createElement('canvas');
  toile.width = 64;
  toile.height = 64;
  const ctx = toile.getContext('2d');
  for (let y = 0; y < 64; y++) {
    ctx.fillStyle = (Math.floor(y / 16) % 2 === 0) ? couleur : rayure;
    ctx.fillRect(0, y, 64, 1);
  }
  // Côtes : bandes plus sombres
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 0; x < 64; x += 8) ctx.fillRect(x, 0, 3, 64);
  const texture = new THREE.CanvasTexture(toile);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export const FABRIQUES = {
  // Bonnet en laine à pompon.
  bonnet({ couleur = '#9b2335', rayure = '#f3ead8', pompon = '#f3ead8' } = {}) {
    const groupe = new THREE.Group();
    const tricot = texteTricot(couleur, rayure);
    tricot.repeat.set(6, 1);
    const calotte = new THREE.Mesh(
      new THREE.SphereGeometry(0.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      matiere(0xffffff, { map: tricot, side: THREE.DoubleSide })
    );
    calotte.scale.set(1, 0.95, 1.12);
    groupe.add(calotte);
    const revers = new THREE.Mesh(
      new THREE.TorusGeometry(0.57, 0.075, 12, 32),
      matiere(rayure)
    );
    revers.rotation.x = Math.PI / 2;
    revers.scale.set(1, 1.12, 1);
    groupe.add(revers);
    const boule = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), matiere(pompon));
    boule.position.y = 0.6;
    groupe.add(boule);
    return groupe;
  },

  // Écharpe : un tour de cou et un pan qui tombe devant.
  echarpe({ couleur = '#9b2335', rayure = '#f3ead8' } = {}) {
    const groupe = new THREE.Group();
    const tricot = texteTricot(couleur, rayure);
    const tour = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.14, 12, 32),
      matiere(0xffffff, { map: tricot.clone() })
    );
    tour.material.map.repeat.set(1, 4);
    tour.rotation.x = Math.PI / 2;
    tour.scale.set(1, 0.9, 1);
    groupe.add(tour);
    const pan = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.9, 0.08),
      matiere(0xffffff, { map: tricot })
    );
    pan.position.set(0.18, -0.4, 0.38);
    pan.rotation.z = 0.12;
    pan.rotation.x = -0.15;
    groupe.add(pan);
    return groupe;
  },
};

// Où se met chaque accessoire : l'os, et la place dans le repère de l'os
// (unités : hauteur de la tête).
export const EMPLACEMENTS = {
  bonnet: { os: 'mixamorigHead', position: [0, 0.42, -0.05], rotation: [-0.25, 0, 0], echelle: 1.05 },
  echarpe: { os: 'mixamorigNeck', position: [0, 0.05, 0.03], echelle: 1.1 },
};

// Rotation et échelle d'un os par rapport au personnage entier, dans sa
// pose de repos (reposLocaux : rotation de repos de chaque os, par nom).
function cadreAuRepos(os, racine, reposLocaux) {
  const rotation = new THREE.Quaternion();
  let echelle = 1;
  for (let courant = os; courant && courant !== racine; courant = courant.parent) {
    rotation.premultiply(reposLocaux.get(courant.name) || courant.quaternion);
    echelle *= courant.scale.x;
  }
  return { rotation, echelle };
}

// Fabrique l'accessoire `type` et l'accroche à son os. Renvoie l'objet
// accroché (à retirer avec .removeFromParent()), ou null.
export function accrocher(type, racine, reposLocaux, reglages = {}) {
  const fabrique = FABRIQUES[type];
  const place = { ...EMPLACEMENTS[type], ...reglages };
  const os = place.os && racine.getObjectByName(place.os);
  const sommet = racine.getObjectByName('mixamorigHeadTop_End');
  if (!fabrique || !os || !sommet) return null;

  const cadreOs = cadreAuRepos(os, racine, reposLocaux);
  const cadreTete = cadreAuRepos(sommet.parent, racine, reposLocaux);
  const hauteurTete = sommet.position.length() * cadreTete.echelle;

  // Repère : axes du personnage, 1 unité = hauteur de la tête.
  const repere = new THREE.Group();
  repere.name = 'accessoire-' + type;
  repere.quaternion.copy(cadreOs.rotation).invert();
  repere.scale.setScalar(hauteurTete / cadreOs.echelle);

  const objet = fabrique(place.options);
  objet.position.fromArray(place.position || [0, 0, 0]);
  if (place.rotation) objet.rotation.set(...place.rotation);
  if (place.echelle) objet.scale.setScalar(place.echelle);
  repere.add(objet);
  os.add(repere);
  return repere;
}
