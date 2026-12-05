/* =====================================================================
   Carte vivante du livre d'or — maquette V0.1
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
  var motifVagues, grain;

  function remplirDepart() {
    messages = MESSAGES_DEPART.map(function (m, i) {
      return { id: 'm' + i, ville: m[0], qui: m[1], texte: m[2], quand: m[3] };
    });
  }

  /* ---------- Outils ---------- */
  function hachage(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function hexVersRvb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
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
  function mesurer() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    largeur = plateau.offsetWidth; hauteur = plateau.offsetHeight;
    toile.width = Math.round(largeur * dpr); toile.height = Math.round(hauteur * dpr);
  }

  // Zone du plateau réellement visible (le plateau déborde de l'écran).
  function zoneVisible() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var ox = plateau.offsetLeft, oy = plateau.offsetTop;
    var mobile = vw < 640;
    var haut = mobile ? vh * 0.36 : vh * 0.2;
    var gauche = mobile ? 20 : Math.min(vw * 0.32, 470);   // laisser de la place au titre
    return [[-ox + gauche, -oy + haut], [-ox + vw - 30, -oy + vh * 0.9]];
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

  function allerVers(cible, duree, fini) {
    if (animation) {
      // Une animation en cours est interrompue : on termine tout de suite ce qu'elle devait faire.
      cancelAnimationFrame(animation.id);
      var avant = animation.fini; animation = null;
      if (avant) avant();
    }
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
    ctx.fillStyle = T.terreA; ctx.fill(terre);
    if (complet) {
      pays.features.forEach(function (f) {
        var t = (hachage(f.id || f.properties.name || '') % 100) / 100;
        ctx.fillStyle = melange(T.terreA, T.terreB, t);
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
      // neige
      ctx.fillStyle = T.neige;
      ctx.beginPath(); ctx.moveTo(p.x, p.y - h * 1.3); ctx.lineTo(p.x - w * 0.3, p.y - h * 0.9);
      ctx.lineTo(p.x - w * 0.08, p.y - h * 0.97); ctx.lineTo(p.x + w * 0.08, p.y - h * 0.86); ctx.lineTo(p.x + w * 0.28, p.y - h * 0.92);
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
        ctx.fillStyle = T.arbre;
        ctx.beginPath(); ctx.arc(p[0], p[1] - r, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = T.arbreClair;
        ctx.beginPath(); ctx.arc(p[0] - r * 0.3, p[1] - r * 1.3, r * 0.5, 0, Math.PI * 2); ctx.fill();
      });
    });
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

  function placerPings() {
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
  function changerInclinaison(v) {
    document.documentElement.style.setProperty('--incl', v + 'deg');
    document.getElementById('v-incl').textContent = v + '°';
  }

  function brancherReglages() {
    var incl = document.getElementById('r-incl');
    incl.value = window.innerWidth < 640 ? 18 : 24;
    changerInclinaison(incl.value);
    incl.addEventListener('input', function () { changerInclinaison(incl.value); });
    document.getElementById('r-theme').addEventListener('change', function (e) { changerTheme(e.target.value); });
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
    mesurer();
    var cible = cadrageCible();
    // Arrivée : on part d'un peu plus haut et plus loin, puis la caméra se pose.
    vue = { lon: cible.lon - 6, lat: cible.lat + 4, k: cible.k * 0.55, x: cible.x, y: cible.y };
    construirePings();
    var lancer = function () { allerVers(cible, 2200); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(lancer); else lancer();
  });
})();
