/* =====================================================================
   Carte vivante du livre d'or — maquette V0.2
   Page de test isolée : messages fictifs, rien n'est envoyé ni lu ailleurs.

   - Fond : pays du monde (Natural Earth 1:50m simplifié, pays.json),
     dessinés sur un canvas en projection azimutale équivalente
     (la même famille que la carte officielle de l'Europe, EPSG:3035).
   - « 3D » : le plateau est incliné en CSS ; les terres ont une épaisseur
     (falaise), un liseré d'eau claire, des montagnes et forêts dessinées.
   - Les pings sont des éléments HTML posés sur le plateau, qui se
     redressent face à l'écran.
   - Cadrage auto : Europe de l'Ouest au minimum, puis la carte s'élargit
     pour englober tous les messages.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- Ambiances (couleurs de la carte) ---------- */
  var THEMES = {
    crepuscule: {
      merHaut: '#16252c', merBas: '#0b1418', vague: 'rgba(229,142,38,0.07)',
      hautFond: 'rgba(229,142,38,0.10)', hautFondFin: 'rgba(255,190,110,0.22)',
      terreA: '#3b3026', terreB: '#4a3a2b', falaise: '#120d09', falaiseClaire: '#5a4330',
      ombreCote: 'rgba(0,0,0,0.55)', lumiere: 'rgba(255,200,140,0.16)', reflet: 'rgba(255,190,120,0.35)',
      frontiere: 'rgba(229,142,38,0.32)', montagne: '#6a5440', montagneOmbre: '#2a2018', neige: '#d9c7a8',
      arbre: '#2e3a26', arbreClair: '#45553a', etiquette: 'rgba(229,170,100,0.45)', grain: 0.05
    },
    parchemin: {
      merHaut: '#7fa9ad', merBas: '#4d7d86', vague: 'rgba(30,60,70,0.16)',
      hautFond: 'rgba(200,230,220,0.28)', hautFondFin: 'rgba(235,245,230,0.5)',
      terreA: '#e8d4a2', terreB: '#d9c08a', falaise: '#6b4a2b', falaiseClaire: '#a37a4d',
      ombreCote: 'rgba(110,70,30,0.45)', lumiere: 'rgba(255,250,230,0.35)', reflet: 'rgba(255,248,225,0.7)',
      frontiere: 'rgba(120,70,30,0.55)', montagne: '#b48d5e', montagneOmbre: '#6e5032', neige: '#fbf4e2',
      arbre: '#6f8a4a', arbreClair: '#8fa860', etiquette: 'rgba(40,60,65,0.55)', grain: 0.09
    },
    emeraude: {
      merHaut: '#2a8fa8', merBas: '#165a72', vague: 'rgba(255,255,255,0.10)',
      hautFond: 'rgba(120,230,220,0.30)', hautFondFin: 'rgba(200,255,240,0.55)',
      terreA: '#7da653', terreB: '#9bb763', falaise: '#4a3622', falaiseClaire: '#8a6a44',
      ombreCote: 'rgba(40,40,10,0.40)', lumiere: 'rgba(255,255,200,0.22)', reflet: 'rgba(255,255,220,0.6)',
      frontiere: 'rgba(60,50,20,0.45)', montagne: '#a08a68', montagneOmbre: '#5e4c34', neige: '#ffffff',
      arbre: '#3f6a2e', arbreClair: '#5f8f3e', etiquette: 'rgba(230,250,255,0.55)', grain: 0.05
    }
  };

  /* ---------- Décor : chaînes de montagnes et forêts (lon, lat) ---------- */
  var MONTAGNES = [
    [[5.8,44.6],[6.6,45.4],[7.2,45.9],[8.2,46.3],[9.2,46.4],[10.3,46.5],[11.4,46.9],[12.5,47.1],[13.6,47.2],[14.8,47.4]], // Alpes
    [[-1.4,43.0],[-0.4,42.8],[0.6,42.7],[1.6,42.6],[2.5,42.5]],                     // Pyrénées
    [[9.8,44.3],[11.3,43.9],[12.6,43.2],[13.6,42.4],[14.8,41.4],[15.8,40.4],[16.2,39.2]], // Apennins
    [[19.2,49.4],[21.0,49.3],[22.8,48.8],[24.2,48.0],[25.4,47.0],[25.6,45.8],[24.0,45.4],[22.6,45.3]], // Carpates
    [[6.8,59.8],[8.4,61.0],[10.0,62.4],[12.6,63.8],[14.8,65.8],[16.8,67.6],[18.8,68.8],[21.0,69.4]], // Alpes scandinaves
    [[15.8,44.6],[17.6,43.8],[19.2,42.9],[20.6,42.2],[22.6,42.4],[24.6,42.7]],     // Balkans
    [[-7.8,31.2],[-6.2,31.9],[-4.6,32.7],[-3.0,33.5],[-1.2,34.2],[1.5,35.2]],      // Atlas
    [[-5.6,40.4],[-4.2,40.7],[-3.3,37.1],[-2.6,37.2]],                             // Espagne centrale
    [[-5.2,56.9],[-4.4,57.3],[-3.6,57.0]],                                         // Highlands
    [[2.8,45.3],[3.1,44.8]],                                                       // Massif central
    [[41.0,43.2],[43.0,42.9],[45.0,42.4],[47.0,41.8]],                             // Caucase
    [[-120,52],[-116,49],[-113,46],[-110,43],[-107,39],[-106,35]],                 // Rocheuses
    [[74,35],[78,33],[82,30],[86,28],[90,28],[94,28]],                             // Himalaya
    [[-77,-2],[-76,-10],[-71,-17],[-69,-24],[-70,-32],[-71,-40]]                   // Andes
  ];
  var FORETS = [
    [5.6,50.1],[5.2,49.9],[8.2,48.2],[7.0,48.1],[-0.8,44.2],[-0.6,44.5],[13.4,49.0],[23.8,52.7],[-2.2,48.0],
    [25,62],[27,64],[28,61.5],[15,60.3],[18,61.5],[14,58.5],[26.5,66],[11,51],[10.5,50.6],[31,56],[36,58],[-74,47],[-71,46]
  ];
  /* Saisons : mêmes dates que Niamh (assistant-bivouac88/js/saison.js), ?saison=hiver pour tester. */
  var SAISONS = {
    printemps: { nom: 'Printemps', teinte: '#4f6a36', force: 0.22, arbres: ['#3f6a2e', '#4b7a34'], arbreClair: '#7aa64e', fleur: '#f2b8c6', neige: 0.32, colline: '#7d9a52' },
    ete:       { nom: 'Été', teinte: '#6b5a2a', force: 0.2, arbres: ['#2f4f24', '#38592a'], arbreClair: '#5a7d3a', neige: 0.22, colline: '#a08a48' },
    automne:   { nom: 'Automne', teinte: '#6a3d1c', force: 0.18, arbres: ['#8a3f14', '#a85a1a', '#6e2e12', '#b7791f'], arbreClair: '#d99a3a', neige: 0.3, colline: '#9a6a3a' },
    hiver:     { nom: 'Hiver', teinte: '#4a4f58', force: 0.28, arbres: ['#23332c', '#2a3a31'], arbreClair: '#3d5246', neige: 0.75, colline: '#8a8e98' }
  };
  function saisonDuJour(date) {
    date = date || new Date();
    var j = (date.getMonth() + 1) * 100 + date.getDate();
    if (j >= 1221 || j < 320) return 'hiver';
    if (j < 621) return 'printemps';
    if (j < 922) return 'ete';
    return 'automne';
  }

  // Grands fleuves (tracés simplifiés à la main).
  var FLEUVES = [
    [[5.6,48.1],[5.4,48.7],[5.2,49.2],[4.9,49.7],[4.85,50.1],[4.87,50.47],[5.6,50.65],[5.7,51.0],[5.9,51.5],[5.4,51.75],[4.5,51.8]], // Meuse
    [[9.3,47.6],[8.6,47.6],[7.6,47.6],[7.6,48.3],[8.1,49.0],[8.4,49.5],[8.3,50.0],[7.6,50.35],[7.0,50.9],[6.8,51.4],[6.3,51.85],[5.5,51.95],[4.4,51.9]], // Rhin
    [[8.5,48.0],[10,48.4],[12.1,49.0],[13.5,48.6],[16.4,48.2],[17.2,48.1],[18.9,47.8],[19.0,47.5],[18.9,45.8],[20.5,44.8],[22.5,44.6],[23.5,43.8],[26,43.9],[28,44.4],[28.2,45.3],[29.6,45.2]], // Danube
    [[4.3,44.9],[4.1,45.8],[3.2,46.8],[2.9,47.3],[1.9,47.9],[1.3,47.4],[0.7,47.4],[-0.5,47.4],[-1.5,47.2],[-2.2,47.3]], // Loire
    [[4.6,47.6],[4.2,48.3],[3.4,48.4],[2.4,48.8],[2.0,49.0],[1.2,49.3],[0.2,49.45]], // Seine
    [[8.0,46.4],[6.9,46.3],[6.1,46.2],[5.4,45.9],[4.85,45.75],[4.8,44.9],[4.7,44.0],[4.6,43.5]], // Rhône
    [[15.5,50.0],[14.4,50.5],[13.7,51.05],[12.0,51.9],[11.6,52.3],[10.8,53.2],[10.0,53.55],[8.8,53.9]], // Elbe
    [[19.0,49.7],[19.9,50.05],[21.0,50.4],[21.0,52.2],[19.5,52.6],[18.6,53.2],[18.8,54.2]], // Vistule
    [[7.6,45.1],[8.8,45.0],[10.0,45.1],[11.5,45.0],[12.3,44.95]], // Pô
    [[-4.0,43.0],[-2.4,42.5],[-1.0,41.7],[0.5,41.0],[0.85,40.7]], // Èbre
    [[-1.9,40.3],[-3.5,40.0],[-4.8,39.9],[-6.5,39.6],[-8.0,39.4],[-9.1,38.7]], // Tage
    [[0.7,42.8],[1.4,43.6],[0.6,44.1],[-0.5,44.8],[-0.8,45.3]] // Garonne
  ];
  var COLLINES = []; // calculées au chargement (points tirés au hasard, gardés s'ils sont sur terre)

  var MERS = [
    { nom: 'Océan Atlantique', lon: -22, lat: 46, taille: 1.3 },
    { nom: 'Mer du Nord', lon: 3.2, lat: 56.2, taille: 0.9 },
    { nom: 'Méditerranée', lon: 5.5, lat: 38.6, taille: 1.0 },
    { nom: 'Mer Baltique', lon: 19.5, lat: 57.2, taille: 0.8 },
    { nom: 'Mer Noire', lon: 34, lat: 43.4, taille: 0.8 },
    { nom: 'Golfe de Gascogne', lon: -5, lat: 45.3, taille: 0.7 }
  ];

  /* ---------- Messages fictifs ---------- */
  var VILLES = {
    namur: { nom: 'Namur', lon: 4.87, lat: 50.47 },
    bruxelles: { nom: 'Bruxelles', lon: 4.35, lat: 50.85 },
    liege: { nom: 'Liège', lon: 5.57, lat: 50.63 },
    lille: { nom: 'Lille', lon: 3.06, lat: 50.63 },
    paris: { nom: 'Paris', lon: 2.35, lat: 48.86 },
    lyon: { nom: 'Lyon', lon: 4.84, lat: 45.76 },
    bordeaux: { nom: 'Bordeaux', lon: -0.58, lat: 44.84 },
    rennes: { nom: 'Rennes', lon: -1.68, lat: 48.11 },
    strasbourg: { nom: 'Strasbourg', lon: 7.75, lat: 48.57 },
    geneve: { nom: 'Genève', lon: 6.14, lat: 46.2 },
    luxembourg: { nom: 'Luxembourg', lon: 6.13, lat: 49.61 },
    amsterdam: { nom: 'Amsterdam', lon: 4.9, lat: 52.37 },
    cologne: { nom: 'Cologne', lon: 6.96, lat: 50.94 },
    barcelone: { nom: 'Barcelone', lon: 2.17, lat: 41.39 },
    lisbonne: { nom: 'Lisbonne', lon: -9.14, lat: 38.72 },
    berlin: { nom: 'Berlin', lon: 13.4, lat: 52.52 },
    // Pour les simulations
    dinant: { nom: 'Dinant', lon: 4.91, lat: 50.26 },
    gand: { nom: 'Gand', lon: 3.72, lat: 51.05 },
    marseille: { nom: 'Marseille', lon: 5.37, lat: 43.3 },
    montreal: { nom: 'Montréal', lon: -73.57, lat: 45.5 },
    dakar: { nom: 'Dakar', lon: -17.45, lat: 14.69 },
    bangkok: { nom: 'Bangkok', lon: 100.5, lat: 13.75 }
  };
  var MESSAGES_DEPART = [
    ['namur', 'Sophie', 'Bonne route Tito ! On suivra chaque coup de pédale depuis la citadelle.', '3 déc.'],
    ['namur', 'Max', 'Hâte de lire le journal. Garde des forces pour les côtes !', '3 déc.'],
    ['namur', 'Léa', 'Fier de toi. Reviens nous raconter (ou pas, c\'est ça la liberté).', '2 déc.'],
    ['namur', 'Julien', 'Un café t\'attend si jamais tu repasses par la Meuse.', '1 déc.'],
    ['namur', 'Mamie Jo', 'Couvre-toi bien la nuit mon grand.', '29 nov.'],
    ['liege', 'Nico', 'Respect. Moi je fais Liège-Bastogne en voiture et j\'ai mal aux jambes.', '2 déc.'],
    ['liege', 'Amandine', 'Ça donne envie de tout plaquer. Belle aventure !', '1 déc.'],
    ['liege', 'Ben', 'Le site est magnifique, bravo pour le boulot.', '30 nov.'],
    ['bruxelles', 'Karim', 'Bon vent, et méfie-toi des pavés.', '3 déc.'],
    ['bruxelles', 'Inès', 'Je découvre via Insta, je suis déjà accro.', '2 déc.'],
    ['lille', 'Claire', 'Passe par Lille, on a une chambre d\'amis !', '1 déc.'],
    ['paris', 'Hugo', 'Cyclo parisien ici. Tu m\'inspires pour l\'été prochain.', '2 déc.'],
    ['paris', 'Anaïs', 'Lost but free, tout est dit. 🌿', '28 nov.'],
    ['lyon', 'Thomas', 'Si tu passes la Saône, je t\'offre une bière.', '30 nov.'],
    ['bordeaux', 'Pauline', 'Les Landes à vélo c\'est plat, profite !', '27 nov.'],
    ['rennes', 'Erwan', 'Kenavo et bonne route depuis la Bretagne.', '29 nov.'],
    ['strasbourg', 'Lucie', 'Le Rhin à vélo, c\'est un rêve. Bon voyage !', '1 déc.'],
    ['geneve', 'Marc', 'Les cols t\'attendent. Courage !', '2 déc.'],
    ['luxembourg', 'Sarah', 'Petit pays, grand soutien. 💛', '30 nov.'],
    ['amsterdam', 'Joris', 'Welkom in Nederland, fietsen is leven!', '28 nov.'],
    ['cologne', 'Lena', 'Gute Reise! Je suis le projet depuis le début.', '27 nov.'],
    ['barcelone', 'Pau', 'Si arribes a Barcelona, avisa\'m! Bon camí.', '26 nov.'],
    ['lisbonne', 'Rita', 'Boa viagem! Le bout de l\'Europe t\'attend.', '25 nov.'],
    ['berlin', 'Felix', 'Respekt. Ton appli de voyage est géniale.', '24 nov.']
  ];
  var SIMULES_PROCHES = [
    ['dinant', 'Chloé', 'Coucou de Dinant ! Super idée cette carte.'],
    ['gand', 'Pieter', 'Goede reis! Je viens de poser mon ping.'],
    ['marseille', 'Yanis', 'Le soleil t\'attend au sud, bonne route !'],
    ['namur', 'Elodie', 'Encore une Namuroise derrière toi !'],
    ['liege', 'Tom', 'Allez, un de plus pour Liège.']
  ];
  var SIMULES_LOIN = [
    ['montreal', 'Gabrielle', 'Salut du Québec ! On te suit de l\'autre côté de l\'Atlantique.'],
    ['dakar', 'Moussa', 'Bonne route depuis Dakar, peut-être qu\'un jour tu descendras jusqu\'ici !'],
    ['bangkok', 'Nok', 'Greetings from Bangkok, ride safe!']
  ];

  /* ---------- État ---------- */
  var messages = [];
  var seuil = 3;
  var theme = 'crepuscule';
  var nbProches = 0, nbLoin = 0;
  var topo, terres, pays, frontieres;
  var projection = d3.geoAzimuthalEqualArea().clipAngle(150).precision(0.4);
  var vue = null;       // { lon, lat, k, x, y } : cadrage courant
  var animation = null;
  var toile = document.getElementById('toile');
  var ctx = toile.getContext('2d');
  var plateau = document.getElementById('plateau');
  var calquePings = document.getElementById('pings');
  var bulle = document.getElementById('bulle');
  var largeur = 0, hauteur = 0, dpr = 1;
  var inclinaison = 30;
  var vie = document.getElementById('vie');
  var saison = saisonDuJour();
  var motifVagues, grain;

  function remplirDepart() {
    messages = MESSAGES_DEPART.map(function (m, i) {
      return { id: 'm' + i, ville: m[0], qui: m[1], texte: m[2], quand: m[3] };
    });
  }

  /* ---------- Outils ---------- */
  function hachage(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function hexVersRvb(h) {
    if (h[0] === '#') { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
    return h.match(/\d+/g).slice(0, 3).map(Number);
  }
  function versHex(rvb) { return '#' + rvb.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''); }
  // Les terres prennent une pointe de la couleur de la saison.
  function teinteSaison(couleur) {
    var S = SAISONS[saison];
    return versHex(hexVersRvb(melange(couleur, S.teinte, S.force)));
  }
  function melange(a, b, t) {
    var x = hexVersRvb(a), y = hexVersRvb(b);
    return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * t); }).join(',') + ')';
  }
  function adoucir(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function echapper(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }

  function fabriquerMotifs() {
    // Vagues : petites lignes ondulées répétées.
    var c = document.createElement('canvas'); c.width = 90; c.height = 60;
    var g = c.getContext('2d');
    g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.lineCap = 'round';
    [[12, 18], [57, 44]].forEach(function (p) {
      g.beginPath();
      g.moveTo(p[0], p[1]);
      g.quadraticCurveTo(p[0] + 5, p[1] - 4, p[0] + 10, p[1]);
      g.quadraticCurveTo(p[0] + 15, p[1] + 4, p[0] + 20, p[1]);
      g.stroke();
    });
    motifVagues = c;
    // Grain de papier.
    var n = document.createElement('canvas'); n.width = n.height = 220;
    var gn = n.getContext('2d'), img = gn.createImageData(220, 220);
    for (var i = 0; i < img.data.length; i += 4) {
      var v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    gn.putImageData(img, 0, 0);
    grain = n;
  }

  /* ---------- Taille et cadrage ---------- */
  /* Le plateau est un grand rectangle incliné (rotateX autour de son bord bas),
     vu avec une perspective de PERSPECTIVE px depuis le haut-centre de l'écran.
     Pour ne jamais voir ses bords, on calcule sa taille à partir de l'inclinaison :
     les coins hauts de l'écran doivent tomber à l'intérieur du plateau. */
  var PERSPECTIVE = 1100;
  var geo = { L: 0, T: 0, W: 0, H: 0, a: 0 };

  // Écran (sx, sy) -> coordonnées dans le plateau (px, py).
  function ecranVersPlateau(sx, sy) {
    var d = PERSPECTIVE, c = Math.cos(geo.a), sn = Math.sin(geo.a), ox = window.innerWidth / 2;
    var u = d * (sy - geo.T - geo.H) / (d * c + sy * sn);         // py - H (négatif vers le fond)
    var px = ox - geo.L + (sx - ox) * (d - u * sn) / d;
    return [px, u + geo.H];
  }

  function mesurer() {
    var vw = window.innerWidth, vh = window.innerHeight;
    geo.a = inclinaison * Math.PI / 180;
    var d = PERSPECTIVE, c = Math.cos(geo.a), sn = Math.sin(geo.a), marge = 60;
    var bas = vh + 30;                                             // bord bas du plateau, juste sous l'écran
    var u0 = d * (-marge - bas) / (d * c + -marge * sn);          // profondeur du haut de l'écran
    geo.H = Math.ceil(-u0 + marge);
    geo.T = bas - geo.H;
    geo.L = Math.floor((vw / 2) * (u0 * sn) / d - marge);
    geo.W = Math.ceil(vw - 2 * geo.L);
    plateau.style.left = geo.L + 'px'; plateau.style.top = geo.T + 'px';
    plateau.style.width = geo.W + 'px'; plateau.style.height = geo.H + 'px';
    largeur = geo.W; hauteur = geo.H;
    // Grand canvas : on plafonne le nombre de pixels pour rester fluide.
    dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(9e6 / (largeur * hauteur)));
    toile.width = Math.round(largeur * dpr); toile.height = Math.round(hauteur * dpr);
    vie.width = Math.round(vw * Math.min(window.devicePixelRatio || 1, 2));
    vie.height = Math.round(vh * Math.min(window.devicePixelRatio || 1, 2));
  }

  // Rectangle du plateau qu'on veut voir rempli par les messages (sous le titre).
  function zoneVisible() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var mobile = vw < 640;
    var haut = mobile ? vh * 0.34 : vh * 0.22;
    var gauche = mobile ? 24 : Math.min(vw * 0.3, 470);   // laisser de la place au titre
    var droite = vw - (mobile ? 24 : 60), basEcran = vh * (mobile ? 0.88 : 0.9);
    var hg = ecranVersPlateau(gauche, haut), hd = ecranVersPlateau(droite, haut);
    var bg = ecranVersPlateau(gauche, basEcran), bd = ecranVersPlateau(droite, basEcran);
    return [[Math.max(hg[0], bg[0]), hg[1]], [Math.min(hd[0], bd[0]), bg[1]]];
  }

  // Cadrage cible : l'Europe de l'Ouest au minimum + tous les messages.
  function cadrageCible() {
    var pts = [[-10, 36], [20, 36], [-10, 58], [20, 58]];
    messages.forEach(function (m) { var v = VILLES[m.ville]; pts.push([v.lon, v.lat]); });
    var multi = { type: 'MultiPoint', coordinates: pts };
    var c = d3.geoCentroid(multi);
    var p = d3.geoAzimuthalEqualArea().clipAngle(150).rotate([-c[0], -c[1]]);
    p.fitExtent(zoneVisible(), multi);
    var t = p.translate();
    return { lon: c[0], lat: c[1], k: p.scale(), x: t[0], y: t[1] };
  }

  function appliquerVue(v) {
    projection.rotate([-v.lon, -v.lat]).scale(v.k).translate([v.x, v.y]);
  }

  // Une animation en cours est interrompue : on termine tout de suite ce qu'elle devait faire.
  function arreterAnimation() {
    if (!animation) return;
    cancelAnimationFrame(animation.id);
    var avant = animation.fini; animation = null;
    if (avant) avant();
  }

  function allerVers(cible, duree, fini) {
    arreterAnimation();
    var depart = vue || cible, t0 = performance.now();
    animation = { fini: fini };
    var interpCentre = d3.geoInterpolate([depart.lon, depart.lat], [cible.lon, cible.lat]);
    function pas(now) {
      var t = Math.min(1, (now - t0) / duree), e = adoucir(t);
      // On dézoome un peu en route pour un effet « caméra » plus vivant.
      var bosse = Math.sin(Math.PI * t) * 0.12;
      var c = interpCentre(e);
      vue = {
        lon: c[0], lat: c[1],
        k: Math.exp(Math.log(depart.k) + (Math.log(cible.k) - Math.log(depart.k)) * e) * (1 - bosse),
        x: depart.x + (cible.x - depart.x) * e, y: depart.y + (cible.y - depart.y) * e
      };
      dessiner(t < 1 ? 'rapide' : 'complet');
      if (t < 1) animation.id = requestAnimationFrame(pas);
      else { animation = null; if (fini) fini(); }
    }
    animation.id = requestAnimationFrame(pas);
  }

  /* ---------- Dessin de la carte ---------- */
  function cheminDe(objet) { return new Path2D(d3.geoPath(projection)(objet) || ''); }

  function dessiner(qualite) {
    if (!topo) return;
    var T = THEMES[theme], complet = qualite !== 'rapide';
    appliquerVue(vue);
    var k = projection.scale();
    var e = Math.max(0.35, Math.min(1.6, k / 1300));   // facteur d'échelle du décor

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1; ctx.filter = 'none';

    // Mer
    var gm = ctx.createLinearGradient(0, 0, 0, hauteur);
    gm.addColorStop(0, T.merHaut); gm.addColorStop(1, T.merBas);
    ctx.fillStyle = gm; ctx.fillRect(0, 0, largeur, hauteur);
    var sphere = cheminDe({ type: 'Sphere' });
    if (k < 700) { // vue du monde : le bord du disque devient un halo
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, largeur, hauteur);
      ctx.fillStyle = gm; ctx.fill(sphere); ctx.restore();
    }
    ctx.save(); ctx.clip(sphere);
    ctx.save(); ctx.fillStyle = ctx.createPattern(motifTeinte(T.vague), 'repeat'); ctx.fillRect(0, 0, largeur, hauteur); ctx.restore();

    var terre = cheminDe(terres);

    // Hauts-fonds : liserés d'eau claire autour des côtes
    if (complet) {
      ctx.save(); ctx.filter = 'blur(' + Math.round(10 * e) + 'px)';
      ctx.strokeStyle = T.hautFond; ctx.lineWidth = 34 * e; ctx.stroke(terre);
      ctx.filter = 'blur(' + Math.round(3 * e) + 'px)';
      ctx.strokeStyle = T.hautFondFin; ctx.lineWidth = 9 * e; ctx.stroke(terre);
      ctx.restore();
      // Ligne de côte pointillée au large, façon carte dessinée
      ctx.save(); ctx.setLineDash([1, 5 * e + 2]); ctx.lineCap = 'round';
      ctx.strokeStyle = T.hautFondFin; ctx.globalAlpha = 0.35; ctx.lineWidth = 22 * e; ctx.stroke(terre);
      ctx.restore();
    } else {
      ctx.strokeStyle = T.hautFond; ctx.lineWidth = 14 * e; ctx.stroke(terre);
    }

    // Épaisseur des terres (falaise), vue légèrement de face grâce à l'inclinaison
    var ep = Math.max(2, Math.round(7 * e));
    for (var i = ep; i >= 1; i--) {
      ctx.save(); ctx.translate(0, i);
      ctx.fillStyle = melange(T.falaise, T.falaiseClaire, 1 - i / ep);
      ctx.fill(terre); ctx.restore();
    }

    // Dessus des terres : chaque pays dans une teinte proche
    ctx.save(); ctx.clip(terre);
    var tA = teinteSaison(T.terreA), tB = teinteSaison(T.terreB);
    ctx.fillStyle = tA; ctx.fill(terre);
    if (complet) {
      pays.features.forEach(function (f) {
        var t = (hachage(f.id || f.properties.name || '') % 100) / 100;
        ctx.fillStyle = melange(tA, tB, t);
        ctx.fill(cheminDe(f));
      });
    }
    // Lumière venue du nord-ouest
    var gl = ctx.createLinearGradient(0, 0, largeur, hauteur);
    gl.addColorStop(0, T.lumiere); gl.addColorStop(0.6, 'rgba(0,0,0,0)'); gl.addColorStop(1, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = gl; ctx.fillRect(0, 0, largeur, hauteur);
    // Biseau : ombre intérieure le long des côtes
    if (complet) {
      ctx.filter = 'blur(' + Math.round(5 * e) + 'px)';
      ctx.strokeStyle = T.ombreCote; ctx.lineWidth = 12 * e;
      ctx.save(); ctx.translate(-2 * e, -3 * e); ctx.stroke(terre); ctx.restore();
      ctx.filter = 'none';
    }
    ctx.restore();
    // Reflet clair sur l'arête des côtes
    ctx.strokeStyle = T.reflet; ctx.lineWidth = 1; ctx.stroke(terre);

    // Frontières
    ctx.save(); ctx.setLineDash([4 * e + 1, 3 * e + 1]);
    ctx.strokeStyle = T.frontiere; ctx.lineWidth = Math.max(0.6, 1.1 * e);
    ctx.stroke(cheminDe(frontieres)); ctx.restore();

    if (complet) {
      if (saison === 'hiver') dessinerNeige(terre, e);
      dessinerFleuves(T, e);
      dessinerCollines(T, e);
      dessinerForets(T, e);
      dessinerMontagnes(T, e);
      dessinerMers(T, e);
      // Grain
      ctx.save(); ctx.globalAlpha = T.grain; ctx.globalCompositeOperation = 'overlay';
      ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, largeur, hauteur);
      ctx.restore();
    }
    ctx.restore(); // clip sphère

    placerPings();
  }

  var motifsTeintes = {};
  function motifTeinte(couleur) {
    // Le motif de vagues est blanc : on le teinte une fois par couleur.
    if (motifsTeintes[couleur]) return motifsTeintes[couleur];
    var c = document.createElement('canvas'); c.width = motifVagues.width; c.height = motifVagues.height;
    var g = c.getContext('2d');
    g.drawImage(motifVagues, 0, 0);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = couleur; g.fillRect(0, 0, c.width, c.height);
    return (motifsTeintes[couleur] = c);
  }

  function visible(p) { return p && p[0] > -40 && p[0] < largeur + 40 && p[1] > -40 && p[1] < hauteur + 40; }

  function dessinerMontagnes(T, e) {
    var pics = [];
    MONTAGNES.forEach(function (chaine) {
      for (var i = 0; i < chaine.length; i++) {
        var a = chaine[i], b = chaine[Math.min(i + 1, chaine.length - 1)];
        for (var s = 0; s < (i < chaine.length - 1 ? 2 : 1); s++) {
          var t = s / 2, lon = a[0] + (b[0] - a[0]) * t, lat = a[1] + (b[1] - a[1]) * t;
          var p = projection([lon, lat]);
          if (!visible(p)) continue;
          var h = hachage(lon.toFixed(2) + lat.toFixed(2));
          pics.push({ x: p[0] + ((h % 9) - 4) * e, y: p[1] + ((h >> 3) % 7 - 3) * e, t: 0.75 + (h % 50) / 100 });
        }
      }
    });
    pics.sort(function (a, b) { return a.y - b.y; }); // du fond vers l'avant
    pics.forEach(function (p) {
      var w = 15 * e * p.t, h = 15 * e * p.t;
      // ombre au sol
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath(); ctx.ellipse(p.x + w * 0.3, p.y + 1, w * 0.9, h * 0.18, 0, 0, Math.PI * 2); ctx.fill();
      // face éclairée
      ctx.fillStyle = T.montagne;
      ctx.beginPath(); ctx.moveTo(p.x - w, p.y); ctx.lineTo(p.x, p.y - h * 1.3); ctx.lineTo(p.x + w * 0.15, p.y); ctx.closePath(); ctx.fill();
      // face à l'ombre
      ctx.fillStyle = T.montagneOmbre;
      ctx.beginPath(); ctx.moveTo(p.x, p.y - h * 1.3); ctx.lineTo(p.x + w, p.y); ctx.lineTo(p.x + w * 0.15, p.y); ctx.closePath(); ctx.fill();
      // neige : simple calotte en été, la montagne presque entière en hiver
      var n = SAISONS[saison].neige;
      ctx.fillStyle = T.neige;
      ctx.beginPath(); ctx.moveTo(p.x, p.y - h * 1.3); ctx.lineTo(p.x - w * n, p.y - h * (1.3 - 1.3 * n));
      ctx.lineTo(p.x - w * n * 0.3, p.y - h * (1.3 - 1.1 * n)); ctx.lineTo(p.x + w * n * 0.25, p.y - h * (1.3 - 1.3 * n));
      ctx.lineTo(p.x + w * n * 0.9, p.y - h * (1.3 - 1.2 * n));
      ctx.closePath(); ctx.fill();
    });
  }

  function dessinerForets(T, e) {
    FORETS.forEach(function (f) {
      var c = projection(f);
      if (!visible(c)) return;
      var h = hachage(f.join(','));
      var arbres = [];
      for (var i = 0; i < 7; i++) {
        var a = (h >> i) % 360 * Math.PI / 180, r = ((h >> (i + 2)) % 10) * 1.6 * e;
        arbres.push([c[0] + Math.cos(a) * r * 1.6, c[1] + Math.sin(a) * r * 0.8]);
      }
      arbres.sort(function (a, b) { return a[1] - b[1]; });
      arbres.forEach(function (p) {
        var r = 4.2 * e;
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath(); ctx.ellipse(p[0] + r * 0.4, p[1] + r * 0.2, r, r * 0.35, 0, 0, Math.PI * 2); ctx.fill();
        var S = SAISONS[saison], k2 = (p[0] * 7 + p[1] * 13) | 0;
        ctx.fillStyle = S.arbres[Math.abs(k2) % S.arbres.length];
        ctx.beginPath(); ctx.arc(p[0], p[1] - r, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = S.arbreClair;
        ctx.beginPath(); ctx.arc(p[0] - r * 0.3, p[1] - r * 1.3, r * 0.5, 0, Math.PI * 2); ctx.fill();
        if (S.fleur && k2 % 3 === 0) { // fleurs des arbres au printemps
          ctx.fillStyle = S.fleur;
          ctx.beginPath(); ctx.arc(p[0] + r * 0.35, p[1] - r * 0.8, r * 0.28, 0, Math.PI * 2); ctx.fill();
        }
        if (saison === 'hiver') { // neige sur la cime
          ctx.fillStyle = 'rgba(240,244,250,0.85)';
          ctx.beginPath(); ctx.ellipse(p[0] - r * 0.1, p[1] - r * 1.55, r * 0.7, r * 0.35, 0, 0, Math.PI * 2); ctx.fill();
        }
      });
    });
  }

  function dessinerFleuves(T, e) {
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var couleur = saison === 'hiver' ? 'rgba(200,220,235,0.55)' : 'rgba(120,170,190,0.5)';
    [[3.2 * e, 'rgba(0,0,0,0.25)'], [1.6 * e, couleur]].forEach(function (trait) {
      ctx.lineWidth = Math.max(0.8, trait[0]); ctx.strokeStyle = trait[1];
      FLEUVES.forEach(function (f) {
        var pts = f.map(function (c) { return projection(c); }).filter(visible);
        if (pts.length < 2) return;
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (var i = 1; i < pts.length - 1; i++) {
          var mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
          ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
        }
        ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
        ctx.stroke();
      });
    });
    ctx.restore();
  }

  function dessinerCollines(T, e) {
    var S = SAISONS[saison];
    var pts = COLLINES.map(function (c) { var p = projection(c); return p && visible(p) ? p : null; })
      .filter(Boolean).sort(function (a, b) { return a[1] - b[1]; });
    pts.forEach(function (p, i) {
      var w = (7 + (i % 4)) * e, h = w * 0.45;
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath(); ctx.ellipse(p[0] + w * 0.25, p[1] + 1, w, h * 0.35, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = melange(teinteSaison(T.terreB), S.colline, 0.55);
      ctx.beginPath(); ctx.moveTo(p[0] - w, p[1]); ctx.quadraticCurveTo(p[0], p[1] - h * 2, p[0] + w, p[1]); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,225,180,0.22)';
      ctx.beginPath(); ctx.moveTo(p[0] - w, p[1]); ctx.quadraticCurveTo(p[0] - w * 0.4, p[1] - h * 1.6, p[0], p[1] - h); ctx.quadraticCurveTo(p[0] - w * 0.3, p[1] - h * 0.3, p[0] - w, p[1]); ctx.fill();
      if (saison === 'hiver') {
        ctx.fillStyle = 'rgba(235,240,248,0.7)';
        ctx.beginPath(); ctx.ellipse(p[0], p[1] - h * 0.85, w * 0.45, h * 0.2, 0, 0, Math.PI * 2); ctx.fill();
      } else if (S.fleur && i % 2 === 0) {
        ctx.fillStyle = S.fleur;
        ctx.beginPath(); ctx.arc(p[0] + w * 0.3, p[1] - h * 0.5, 1.2 * e, 0, Math.PI * 2); ctx.arc(p[0] - w * 0.2, p[1] - h * 0.6, 1.1 * e, 0, Math.PI * 2); ctx.fill();
      }
    });
  }

  // Hiver : le nord se couvre de neige, de plus en plus blanc vers le pôle.
  function dessinerNeige(terre, e) {
    ctx.save(); ctx.clip(terre);
    ctx.filter = 'blur(' + Math.round(22 * e) + 'px)'; // fondu doux entre les bandes
    [[49, 0.1], [52, 0.12], [55, 0.14], [58, 0.16], [61, 0.18], [65, 0.22]].forEach(function (b) {
      var anneau = [];
      for (var lon = -180; lon <= 180; lon += 10) anneau.push([lon, b[0]]);
      for (lon = 180; lon >= -180; lon -= 10) anneau.push([lon, 89.9]);
      anneau.push([-180, b[0]]);
      ctx.fillStyle = 'rgba(235,240,248,' + b[1] + ')';
      ctx.fill(cheminDe({ type: 'Polygon', coordinates: [anneau.reverse()] }));
    });
    ctx.restore();
  }

  function dessinerMers(T, e) {
    ctx.save();
    ctx.fillStyle = T.etiquette; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    MERS.forEach(function (m) {
      var p = projection([m.lon, m.lat]);
      if (!visible(p)) return;
      var taille = Math.max(9, Math.round(15 * e * m.taille));
      ctx.font = 'italic 400 ' + taille + 'px Fraunces, Georgia, serif';
      if ('letterSpacing' in ctx) ctx.letterSpacing = Math.round(taille * 0.25) + 'px';
      ctx.fillText(m.nom.toUpperCase(), p[0], p[1]);
    });
    ctx.restore();
  }

  /* ---------- Pings ---------- */
  function groupes() {
    var parVille = {};
    messages.forEach(function (m) { if (!m.attente) (parVille[m.ville] = parVille[m.ville] || []).push(m); });
    return parVille;
  }

  var elements = {}; // clé -> élément DOM

  function construirePings(nouveauId) {
    calquePings.innerHTML = ''; elements = {};
    var g = groupes();
    Object.keys(g).forEach(function (ville) {
      var liste = g[ville];
      if (liste.length >= seuil) {
        var el = creerPing('groupe', ville, liste, liste.some(function (m) { return m.id === nouveauId; }));
        elements['g:' + ville] = { el: el, ville: ville, dx: 0, dy: 0 };
      } else {
        liste.forEach(function (m, i) {
          // Petits décalages en cercle pour ne pas empiler les points d'une même ville.
          var a = i * 2.4, r = liste.length > 1 ? 11 : 0;
          var el = creerPing('seul', ville, [m], m.id === nouveauId);
          elements['m:' + m.id] = { el: el, ville: ville, dx: Math.cos(a) * r, dy: Math.sin(a) * r * 0.6 };
        });
      }
    });
    majCompteur();
    placerPings();
  }

  function creerPing(type, ville, liste, neuf) {
    var el = document.createElement('div');
    el.className = 'ping ' + type + (neuf ? ' neuf' : '');
    var debout = type === 'groupe'
      ? '<div class="debout" role="button" tabindex="0" aria-label="' + echapper(VILLES[ville].nom + ', ' + liste.length + ' messages') + '">' +
          '<div class="ecusson">' + liste.length + '</div><div class="tige"></div><div class="ville-nom">' + echapper(VILLES[ville].nom) + '</div></div>'
      : '<div class="debout" role="button" tabindex="0" aria-label="' + echapper('Message de ' + liste[0].qui) + '">' +
          '<div class="orbe"></div><div class="tige"></div></div>';
    el.innerHTML = '<div class="lueur"></div><div class="sol"></div><div class="sol deux"></div>' + debout +
      (neuf ? '<div class="choc"></div><div class="rayon"></div>' : '');
    var cible = el.querySelector('.debout');
    function ouvrir(ev) { ev.stopPropagation(); ouvrirBulle(el, ville, liste, type); }
    cible.addEventListener('click', ouvrir);
    cible.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ouvrir(ev); } });
    calquePings.appendChild(el);
    if (neuf) setTimeout(function () { el.classList.remove('neuf'); var r = el.querySelector('.rayon'), c = el.querySelector('.choc'); r && r.remove(); c && c.remove(); }, 1800);
    return el;
  }

  var BATEAUX = [{ lon: -14, lat: 45.5 }, { lon: 4.2, lat: 39.2 }, { lon: 2.5, lat: 55.2 }];
  function construireDecor() {
    BATEAUX.forEach(function (b, i) {
      var el = document.createElement('div');
      el.className = 'ping decor';
      el.innerHTML = '<div class="sillage"></div><div class="debout bateau" style="animation-delay:-' + (i * 1.3) + 's">' +
        '<svg viewBox="0 0 40 40" width="46" height="46" aria-hidden="true">' +
        '<path d="M20 4 L20 28" stroke="#3b2a1c" stroke-width="1.6"/>' +
        '<path d="M21 6 Q31 15 21 25 Z" fill="#efe4cc"/><path d="M19 9 Q12 17 19 24 Z" fill="#d9c9a8"/>' +
        '<path d="M20 4 L26 6 L20 8 Z" fill="#e58e26"/>' +
        '<path d="M7 28 L33 28 L29 34 L11 34 Z" fill="#5a3b22"/><path d="M7 28 L33 28 L32 29.5 L8 29.5 Z" fill="#8a5d36"/>' +
        '</svg></div>';
      el.style.pointerEvents = 'none';
      el.querySelector('.debout').style.pointerEvents = 'none';
      calqueDecor.appendChild(el);
      decor.push({ el: el, lon: b.lon, lat: b.lat });
    });
  }
  var decor = [];
  var calqueDecor = document.getElementById('decor');

  function placerPings() {
    decor.forEach(function (o) {
      var p = d3.geoDistance([o.lon, o.lat], [vue.lon, vue.lat]) < 2.5 ? projection([o.lon, o.lat]) : null;
      if (!visible(p)) { o.el.classList.add('cache'); return; }
      o.el.classList.remove('cache');
      o.el.style.left = p[0] + 'px'; o.el.style.top = p[1] + 'px'; o.el.style.zIndex = 0;
    });
    Object.keys(elements).forEach(function (cle) {
      var o = elements[cle], v = VILLES[o.ville];
      var d = d3.geoDistance([v.lon, v.lat], [vue.lon, vue.lat]);
      var p = d < 2.5 ? projection([v.lon, v.lat]) : null;
      if (!visible(p)) { o.el.classList.add('cache'); return; }
      o.el.classList.remove('cache');
      o.el.style.left = (p[0] + o.dx) + 'px';
      o.el.style.top = (p[1] + o.dy) + 'px';
      o.el.style.zIndex = Math.round(p[1]);
    });
  }

  function majCompteur() {
    var g = groupes(), villes = Object.keys(g);
    var paysVus = {};
    villes.forEach(function (v) {
      var f = pays && pays.features.find(function (p) { return d3.geoContains(p, [VILLES[v].lon, VILLES[v].lat]); });
      if (f) paysVus[f.properties.name] = 1;
    });
    var np = Object.keys(paysVus).length;
    document.getElementById('compteur').textContent =
      messages.filter(function (m) { return !m.attente; }).length + ' messages · ' + villes.length + ' villes · ' + np + ' pays';
  }

  /* ---------- Bulle ---------- */
  var pingActif = null;
  function ouvrirBulle(el, ville, liste, type) {
    if (pingActif) pingActif.classList.remove('actif');
    pingActif = el; el.classList.add('actif');
    var tete = type === 'groupe'
      ? '<strong>' + echapper(VILLES[ville].nom) + '</strong><span>' + liste.length + ' messages</span>'
      : '<strong>' + echapper(VILLES[ville].nom) + '</strong><span>1 message</span>';
    var corps = liste.slice().reverse().map(function (m) {
      return '<div class="msg"><span class="qui">' + echapper(m.qui) + '</span><span class="quand">' + echapper(m.quand) + '</span><p>' + echapper(m.texte) + '</p></div>';
    }).join('');
    bulle.innerHTML = '<div class="b-tete">' + tete + '<button type="button" aria-label="Fermer">×</button></div><div class="b-liste">' + corps + '</div>';
    bulle.hidden = false;
    bulle.querySelector('button').addEventListener('click', fermerBulle);
    // Position : à côté du marqueur, dans l'écran
    var r = el.querySelector('.debout').getBoundingClientRect();
    var bw = bulle.offsetWidth, bh = bulle.offsetHeight;
    var x = r.right + 14, y = r.top + r.height / 2 - bh / 2;
    if (x + bw > window.innerWidth - 12) x = r.left - bw - 14;
    y = Math.max(12, Math.min(window.innerHeight - bh - 12, y));
    bulle.style.left = Math.max(12, x) + 'px'; bulle.style.top = y + 'px';
  }
  function fermerBulle() {
    bulle.hidden = true;
    if (pingActif) { pingActif.classList.remove('actif'); pingActif = null; }
  }
  document.addEventListener('click', function (ev) { if (!bulle.contains(ev.target)) fermerBulle(); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerBulle(); });

  /* ---------- Ajout simulé d'un message ---------- */
  function ajouter(def) {
    fermerBulle();
    var m = { id: 'n' + Date.now() + Math.random(), ville: def[0], qui: def[1], texte: def[2], quand: 'à l\'instant' };
    messages.push(m);
    var cible = cadrageCible();
    var bouge = Math.abs(cible.k - vue.k) / vue.k > 0.03 || d3.geoDistance([cible.lon, cible.lat], [vue.lon, vue.lat]) > 0.01;
    if (bouge) {
      // La carte s'élargit d'abord, puis le ping tombe du ciel.
      // Le message compte déjà pour le cadrage, mais reste invisible jusqu'à l'arrivée.
      m.attente = true;
      construirePings();
      allerVers(cible, 1800, function () { m.attente = false; construirePings(m.id); });
    } else {
      construirePings(m.id);
    }
  }

  /* ---------- Nuages ---------- */
  function semerNuages() {
    var zone = document.getElementById('nuages');
    for (var i = 0; i < 7; i++) {
      var n = document.createElement('div');
      n.className = 'nuage';
      var w = 260 + Math.random() * 360;
      n.style.width = w + 'px'; n.style.height = (w * 0.45) + 'px';
      n.style.top = (Math.random() * 85) + '%';
      n.style.animationDuration = (70 + Math.random() * 70) + 's';
      n.style.animationDelay = (-Math.random() * 140) + 's';
      zone.appendChild(n);
    }
  }

  /* ---------- Réglages ---------- */
  function changerTheme(t) {
    theme = t;
    document.body.className = 'theme-' + t;
    dessiner('complet');
  }
  var minuterieIncl;
  function changerInclinaison(v) {
    inclinaison = +v;
    document.documentElement.style.setProperty('--incl', v + 'deg');
    document.getElementById('v-incl').textContent = v + '°';
    if (!topo) return;
    // Le plateau change de taille avec l'inclinaison : on recadre
    // (et on coupe un mouvement de caméra en cours, qui visait l'ancien cadrage).
    arreterAnimation();
    mesurer(); vue = cadrageCible(); dessiner('rapide');
    clearTimeout(minuterieIncl);
    minuterieIncl = setTimeout(function () { dessiner('complet'); }, 200);
  }

  function brancherReglages() {
    var incl = document.getElementById('r-incl');
    incl.value = window.innerWidth < 640 ? 26 : 30;
    changerInclinaison(incl.value);
    incl.addEventListener('input', function () { changerInclinaison(incl.value); });
    document.getElementById('r-theme').addEventListener('change', function (e) { changerTheme(e.target.value); });
    var rsa = document.getElementById('r-saison');
    var qs = new URLSearchParams(location.search).get('saison');
    if (SAISONS[qs]) saison = qs;
    rsa.value = saison;
    rsa.addEventListener('change', function () { saison = rsa.value; Vie.saison(saison); if (topo) dessiner('complet'); });
    var rs = document.getElementById('r-seuil');
    document.getElementById('v-seuil').textContent = rs.value;
    rs.addEventListener('input', function () {
      seuil = +rs.value; document.getElementById('v-seuil').textContent = rs.value; fermerBulle(); construirePings();
    });
    document.getElementById('r-nuages').addEventListener('change', function (e) {
      document.getElementById('nuages').classList.toggle('coupe', !e.target.checked);
    });
    document.getElementById('r-loin').addEventListener('click', function () {
      ajouter(SIMULES_LOIN[nbLoin++ % SIMULES_LOIN.length]);
    });
    document.getElementById('r-reset').addEventListener('click', function () {
      nbLoin = nbProches = 0; remplirDepart(); fermerBulle(); construirePings(); allerVers(cadrageCible(), 1400);
    });
    document.getElementById('poser').addEventListener('click', function (ev) {
      ev.stopPropagation();
      ajouter(SIMULES_PROCHES[nbProches++ % SIMULES_PROCHES.length]);
    });
    if (window.innerWidth >= 900) document.getElementById('reglages').open = true;
    // Paramètre d'URL pour les captures : ?theme=parchemin
    var q = new URLSearchParams(location.search);
    if (THEMES[q.get('theme')]) { document.getElementById('r-theme').value = q.get('theme'); theme = q.get('theme'); document.body.className = 'theme-' + theme; }
  }

  var minuterie;
  window.addEventListener('resize', function () {
    clearTimeout(minuterie);
    minuterie = setTimeout(function () { mesurer(); vue = cadrageCible(); dessiner('complet'); }, 150);
  });

  function preparerCollines() {
    // Tirage reproductible dans l'Europe, gardé seulement sur terre et loin des montagnes.
    var graine = 7;
    function hasard() { graine = (graine * 16807) % 2147483647; return graine / 2147483647; }
    var montagnes = [];
    MONTAGNES.forEach(function (c) { montagnes = montagnes.concat(c); });
    for (var i = 0; i < 420 && COLLINES.length < 90; i++) {
      var c = [-9 + hasard() * 38, 37 + hasard() * 22];
      if (!d3.geoContains(terres, c)) continue;
      if (montagnes.some(function (m) { return Math.abs(m[0] - c[0]) < 1.6 && Math.abs(m[1] - c[1]) < 1.1; })) continue;
      COLLINES.push(c);
    }
  }

  /* ---------- Vie : oiseaux, courants d'air, reflets, particules de saison ----------
     Un canvas plein écran au-dessus de la carte (coordonnées écran). */
  var Vie = (function () {
    var c2 = vie.getContext('2d'), W = 0, H = 0, r = 1;
    var oiseaux = [], vents = [], reflets = [], grains = [];
    var calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dernier = 0, prochainVol = 2, prochainVent = 1;

    function mer(sx, sy) {
      // Le point d'écran tombe-t-il sur la mer ? (pour les reflets)
      var p = ecranVersPlateau(sx, sy), ll = projection.invert(p);
      return ll && !d3.geoContains(terres, ll);
    }

    function nouveauVol() {
      var gauche = Math.random() < 0.6, n = 3 + Math.floor(Math.random() * 4);
      var y0 = H * (0.25 + Math.random() * 0.5), vx = (gauche ? 1 : -1) * (38 + Math.random() * 22);
      var vy = (Math.random() - 0.5) * 12;
      for (var i = 0; i < n; i++) {
        var rang = Math.ceil(i / 2), cote = i % 2 ? 1 : -1;
        oiseaux.push({
          x: (gauche ? -40 : W + 40) - Math.sign(vx) * rang * 18, y: y0 + cote * rang * 11,
          vx: vx, vy: vy, phase: Math.random() * 6, taille: 5 + Math.random() * 2.5
        });
      }
    }

    function nouveauVent() {
      vents.push({
        x: Math.random() * W * 0.7, y: H * (0.2 + Math.random() * 0.7),
        long: 160 + Math.random() * 220, ampl: 6 + Math.random() * 10, t: 0, duree: 3.2 + Math.random() * 1.8,
        boucle: Math.random() < 0.6
      });
    }

    function grainSaison(init) {
      var s = saison, g = { x: Math.random() * W, y: init ? Math.random() * H : -10, t: Math.random() * 6 };
      if (s === 'hiver') { g.vy = 18 + Math.random() * 22; g.vx = -6 + Math.random() * 10; g.r = 0.8 + Math.random() * 1.8; }
      else if (s === 'automne') { g.vy = 22 + Math.random() * 18; g.vx = 10 + Math.random() * 14; g.r = 3 + Math.random() * 2; g.c = ['#c8641e', '#a8401a', '#d9952e'][Math.floor(Math.random() * 3)]; }
      else if (s === 'printemps') { g.vy = 14 + Math.random() * 12; g.vx = 12 + Math.random() * 12; g.r = 2 + Math.random() * 1.5; g.c = Math.random() < 0.7 ? '#f6c4d2' : '#fff4f6'; }
      else { g.y = init ? Math.random() * H : H * (0.3 + Math.random() * 0.7); g.vy = -4 - Math.random() * 5; g.vx = -3 + Math.random() * 6; g.r = 1.3 + Math.random() * 1.6; g.vie = 0; g.max = 4 + Math.random() * 4; }
      return g;
    }
    function combienDeGrains() {
      var base = { hiver: 90, automne: 26, printemps: 34, ete: 55 }[saison];
      return Math.round(base * Math.min(1, W * H / (1440 * 900)) * (calme ? 0.3 : 1));
    }

    function taille() {
      r = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
    }

    function pas(now) {
      var dt = Math.min(0.05, (now - (dernier || now)) / 1000); dernier = now;
      if (vie.width !== Math.round(W * r)) taille();
      c2.setTransform(r, 0, 0, r, 0, 0);
      c2.clearRect(0, 0, W, H);
      if (!calme) {
        prochainVol -= dt; prochainVent -= dt;
        if (prochainVol <= 0 && topo) { nouveauVol(); prochainVol = 9 + Math.random() * 12; }
        if (prochainVent <= 0) { nouveauVent(); prochainVent = 2.5 + Math.random() * 3.5; }
        if (topo && reflets.length < 26 && Math.random() < 0.25) {
          var sx = Math.random() * W, sy = H * (0.15 + Math.random() * 0.85);
          if (mer(sx, sy)) reflets.push({ x: sx, y: sy, t: 0, d: 1.2 + Math.random() * 1.4 });
        }
      }
      // Reflets sur l'eau : petites étincelles qui naissent et s'éteignent.
      reflets = reflets.filter(function (g) {
        g.t += dt; var k = g.t / g.d; if (k >= 1) return false;
        var a = Math.sin(Math.PI * k) * 0.5, l = 1.5 + 3 * Math.sin(Math.PI * k);
        c2.strokeStyle = 'rgba(255,214,160,' + a + ')'; c2.lineWidth = 1;
        c2.beginPath(); c2.moveTo(g.x - l, g.y); c2.lineTo(g.x + l, g.y); c2.moveTo(g.x, g.y - l * 0.45); c2.lineTo(g.x, g.y + l * 0.45); c2.stroke();
        return true;
      });
      // Courants d'air : une traînée blanche qui file, avec parfois une petite boucle.
      vents = vents.filter(function (v) {
        v.t += dt; var k = v.t / v.duree; if (k >= 1) return false;
        var tete = Math.min(1, k * 1.6), queue = Math.max(0, k * 1.6 - 0.6);
        c2.lineCap = 'round';
        var n = 40, prec = null;
        for (var i = 0; i <= n; i++) {
          var u = queue + (tete - queue) * i / n, p = pointVent(v, u);
          if (prec) {
            c2.strokeStyle = 'rgba(255,240,220,' + (0.32 * (i / n) * Math.sin(Math.PI * Math.min(1, k * 1.2))) + ')';
            c2.lineWidth = 0.6 + 1.6 * (i / n);
            c2.beginPath(); c2.moveTo(prec[0], prec[1]); c2.lineTo(p[0], p[1]); c2.stroke();
          }
          prec = p;
        }
        return true;
      });
      // Particules de saison
      var voulu = combienDeGrains();
      while (grains.length < voulu) grains.push(grainSaison(grains.length < voulu * 0.9 && !grains.ok));
      grains.ok = true;
      grains = grains.filter(function (g) {
        g.t += dt; g.x += (g.vx + Math.sin(g.t * 1.3) * 8) * dt; g.y += g.vy * dt;
        if (saison === 'ete') {
          g.vie += dt; if (g.vie > g.max) return false;
          var a = Math.sin(Math.PI * g.vie / g.max) * (0.5 + 0.5 * Math.sin(g.t * 5));
          c2.fillStyle = 'rgba(255,200,110,' + (a * 0.8) + ')';
          c2.shadowColor = 'rgba(255,170,60,0.9)'; c2.shadowBlur = 8;
          c2.beginPath(); c2.arc(g.x, g.y, g.r, 0, Math.PI * 2); c2.fill();
          c2.shadowBlur = 0;
          return true;
        }
        if (g.y > H + 12 || g.x > W + 20 || g.x < -20) return false;
        if (saison === 'hiver') {
          c2.fillStyle = 'rgba(240,246,255,' + (0.35 + g.r * 0.18) + ')';
          c2.beginPath(); c2.arc(g.x, g.y, g.r, 0, Math.PI * 2); c2.fill();
        } else {
          c2.save(); c2.translate(g.x, g.y); c2.rotate(g.t * (saison === 'automne' ? 2.2 : 1.4)); c2.scale(1, Math.abs(Math.cos(g.t * 2)) * 0.7 + 0.3);
          c2.fillStyle = g.c; c2.globalAlpha = 0.85;
          c2.beginPath(); c2.ellipse(0, 0, g.r * 1.4, g.r * 0.7, 0, 0, Math.PI * 2); c2.fill();
          c2.restore();
        }
        return true;
      });
      // Oiseaux, avec leur ombre sur la carte en dessous.
      oiseaux = oiseaux.filter(function (o) {
        o.x += o.vx * dt; o.y += o.vy * dt; o.phase += dt * 9;
        if (o.x < -80 || o.x > W + 80) return false;
        var bat = Math.sin(o.phase), t = o.taille, sens = Math.sign(o.vx);
        dessinerOiseau(o.x + 26 * sens * 0.2, o.y + 46, t * 0.9, bat, 'rgba(0,0,0,0.22)');
        dessinerOiseau(o.x, o.y, t, bat, 'rgba(250,236,214,0.92)');
        return true;
      });
      requestAnimationFrame(pas);
    }

    function pointVent(v, u) {
      var x = v.x + u * v.long, y = v.y + Math.sin(u * Math.PI * 2) * v.ampl;
      if (v.boucle && u > 0.7) { // petite boucle en fin de traînée
        var a = (u - 0.7) / 0.3 * Math.PI * 2;
        x = v.x + 0.7 * v.long + Math.sin(a) * 14 + (u - 0.7) * v.long * 0.4;
        y = v.y + Math.sin(0.7 * Math.PI * 2) * v.ampl - (1 - Math.cos(a)) * 9;
      }
      return [x, y];
    }

    function dessinerOiseau(x, y, t, bat, couleur) {
      c2.strokeStyle = couleur; c2.lineWidth = 1.5; c2.lineCap = 'round';
      var h = bat * t * 0.75;
      c2.beginPath();
      c2.moveTo(x - t, y - h); c2.quadraticCurveTo(x - t * 0.4, y - h * 0.2 - 1, x, y);
      c2.quadraticCurveTo(x + t * 0.4, y - h * 0.2 - 1, x + t, y - h);
      c2.stroke();
    }

    return {
      demarrer: function () { taille(); requestAnimationFrame(pas); },
      saison: function () { grains = []; },
      volMaintenant: function () { nouveauVol(); }
    };
  })();

  /* ---------- Démarrage ---------- */
  fabriquerMotifs();
  semerNuages();
  brancherReglages();
  remplirDepart();
  fetch('pays.json').then(function (r) { return r.json(); }).then(function (t) {
    topo = t;
    // L'Antarctique est écarté : en projection azimutale, son contour inversé recouvrirait tout le globe.
    var geos = t.objects.countries.geometries.filter(function (g) { return g.id !== '010'; });
    terres = topojson.merge(t, geos);
    pays = topojson.feature(t, { type: 'GeometryCollection', geometries: geos });
    frontieres = topojson.mesh(t, t.objects.countries, function (a, b) { return a !== b; });
    preparerCollines();
    mesurer();
    construireDecor();
    Vie.demarrer();
    var cible = cadrageCible();
    // Arrivée : on part d'un peu plus haut et plus loin, puis la caméra se pose.
    vue = { lon: cible.lon - 6, lat: cible.lat + 4, k: cible.k * 0.55, x: cible.x, y: cible.y };
    construirePings();
    var lancer = function () { allerVers(cible, 2200); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(lancer); else lancer();
  });
})();
