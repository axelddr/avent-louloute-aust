/* Biome « piscine » : jour 24, la soirée piscine chez les parents d'Axel (d'après les photos de media/J24).
   Coucher de soleil puis nuit : pool house en pierre sèche au toit plat (grande ouverture, bar en mosaïque bleue, Loïs aux platines),
   piscine à débordement aux formes libres, plage en travertin, palmier (Washingtonia), daybed à rideaux blancs sur le gazon,
   maison crépi saumon au toit de tuiles, terrain de pétanque sur la terrasse du haut, pins parasols, collines au loin.
   Loïs mixe de la trance (AV.audio.trance). On joue Océane : les copains commandent des cocktails (✋ pour prendre la commande),
   on les prépare au bar à cocktails (panneau HTML : ingrédients + shaker), on les leur apporte. Puis Axel trinque avec elle,
   et Loïs lui confie les platines : on tape sur le temps pendant la montée → DROP (lasers, feu d'artifice, tout le monde à l'eau).
   Fin : assise au bord de la piscine avec Axel, feu d'artifice en cœur, « Joyeux Noël » → surprise.
   Les copains (prénom, apparence, place, cocktail, répliques) se règlent dans jours.js (cfg.amis). */
window.AV = window.AV || {};
(function (AV) {
  'use strict';

  var CIEL = { haut: '#33408c', bas: '#ff9c62', brouillard: '#c98f80', hemi: ['#ffd8b8', '#4a4058', 0.9], soleil: ['#ffb070', 0.95, [-0.55, 0.22, 0.8]] };
  var NUIT = { haut: '#050818', bas: '#1a2150', brouillard: '#141a36' };
  var PH = { x0: -5, x1: 5, z0: -12, z1: -6.4, h: 3.0 };      // le pool house (ouverture au sud, vers la piscine)
  var OUV = { x0: -3.6, x1: 3.6, h: 2.5 };                    // la grande ouverture
  var BAR = { x0: -2.3, x1: 2.3, z: -6.85, p: 0.55, h: 1.05 }; // le bar en mosaïque bleue = les platines de Loïs
  var DECK = { x0: -10.5, x1: 12.5, z0: -6.4, z1: 6.6 };      // la plage de la piscine (travertin)
  var GAZON = { x0: -12.5, x1: -5.6, z0: -12, z1: -6.4 };     // le gazon du daybed, à gauche (ouest) du pool house
  var E1 = { x: -1.5, z: 1.8, a: 4.6, b: 3.0 }, E2 = { x: 3.6, z: 2.6, a: 3.0, b: 2.3 }; // la piscine = 2 ellipses
  var DAYBED = { x: -8.9, z: -9.2 };
  var PALM = { x: -8.5, z: 2.0 };
  var PARASOL = { x: 8.0, z: 4.6 };
  var STATION = { x: 7.4, z: -7.6 };                           // le bar à cocktails (chariot en teck, à droite / est du pool house)
  var DJ = { x: -0.9, z: -7.75 };                              // la place d'Océane aux platines (à côté de Loïs)

  function lisse(a, b, v) { var t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }
  function auHasard(l) { return l[Math.floor(Math.random() * l.length)]; }
  function dansRect(x, z, r, m) { m = m || 0; return x >= r.x0 - m && x <= r.x1 + m && z >= r.z0 - m && z <= r.z1 + m; }
  function dansEll(x, z, e, m) { var u = (x - e.x) / (e.a + m), v = (z - e.z) / (e.b + m); return u * u + v * v < 1; }
  function dansPiscine(x, z, m) { m = m || 0; return dansEll(x, z, E1, m) || dansEll(x, z, E2, m); }
  function H() { return 0; }
  function autorise(x, z) {
    var m = 0.3;
    if (dansPiscine(x, z, 0.32)) return false;
    // dans le pool house (on passe derrière le bar par les côtés de l'ouverture)
    if (z < PH.z1 + 0.1) {
      if (dansRect(x, z, { x0: PH.x0 + 0.45, x1: PH.x1 - 0.45, z0: PH.z0 + 0.45, z1: PH.z1 + 0.2 })) return z > PH.z1 - 0.3 ? (x > OUV.x0 + m && x < OUV.x1 - m) : true;
      return dansRect(x, z, { x0: GAZON.x0 + m, x1: GAZON.x1 - 0.2, z0: GAZON.z0 + 0.6, z1: GAZON.z1 + 0.2 }) ||
             dansRect(x, z, { x0: PH.x1 + 0.2, x1: DECK.x1 - m, z0: -9.2, z1: DECK.z0 + 0.2 }); // le coin du bar à cocktails
    }
    return dansRect(x, z, { x0: DECK.x0 + m, x1: DECK.x1 - m, z0: DECK.z0 - 0.2, z1: DECK.z1 - 0.45 });
  }

  // ---------- Petits outils (géométries fusionnées) ----------
  var matT = new THREE.MeshLambertMaterial();
  function forme(F, geo, col, x, y, z, ry, rx, rz) {
    var o = new THREE.Mesh(AV.facettes(geo), matT);
    matT.color.set(col); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0);
    F.ajouter(o); o.geometry.dispose();
  }
  function boite(F, l, h, p, col, x, y, z, ry, rx, rz) { forme(F, new THREE.BoxGeometry(l, h, p), col, x, y, z, ry, rx, rz); }
  function cyl(F, r0, r1, h, col, x, y, z, n, rx, rz) { forme(F, new THREE.CylinderGeometry(r0, r1, h, n || 10), col, x, y, z, 0, rx, rz); }
  function bm(l, h, p, c, x, y, z) { var m = AV.maille(new THREE.BoxGeometry(l, h, p), c); m.position.set(x, y, z); return m; }
  function colRect(col, x, z, hx, hz) { col.push({ rect: true, x: x, z: z, hx: hx, hz: hz, a: 0 }); }
  function texCanvas(w, h, dessin, rx, ry) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; dessin(c.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); return t;
  }
  // pierre sèche (comme les murs du pool house et les murets de la piscine)
  function dessinPierre(x, w, h) {
    x.fillStyle = '#8f8676'; x.fillRect(0, 0, w, h);
    var rr = AV.rng(24);
    for (var y = 0; y < h; y += 16 + rr() * 10) {
      var hh = 14 + rr() * 12;
      for (var px = -rr() * 30; px < w; ) {
        var l = 26 + rr() * 44, v = 150 + rr() * 60 | 0, b = v - 14 - (rr() * 10 | 0);
        x.fillStyle = 'rgb(' + v + ',' + (v - 6) + ',' + b + ')';
        x.beginPath();
        x.moveTo(px + 2 + rr() * 4, y + 2 + rr() * 3); x.lineTo(px + l - 2 - rr() * 4, y + 1 + rr() * 4);
        x.lineTo(px + l - 1 - rr() * 3, y + hh - 2 - rr() * 4); x.lineTo(px + 1 + rr() * 5, y + hh - 1 - rr() * 3); x.closePath(); x.fill();
        x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(px + 4, y + 3, l * 0.5, 2);
        px += l;
      }
    }
  }

  // ---------- Le palmier (Washingtonia) et les pins parasols ----------
  function palmier(s) {
    var g = new THREE.Group(), F = new AV.Fusion(), Ht = 4.6 * s;
    for (var i = 0; i < 9; i++) { var r0 = (0.3 - i * 0.012) * s; cyl(F, r0 * 0.96, r0, Ht / 9, i % 2 ? '#7a6248' : '#8a7154', 0, Ht / 9 * (i + 0.5), 0, 9); }
    forme(F, new THREE.ConeGeometry(0.55 * s, 0.9 * s, 10, 1, true), '#8a6a42', 0, Ht - 0.25 * s, 0, 0, Math.PI); // la jupe de palmes sèches
    var tr = F.maille(); tr.castShadow = true; g.add(tr);
    var Fp = new AV.Fusion();
    for (var k = 0; k < 15; k++) {
      var a = k / 15 * Math.PI * 2 + (k % 2) * 0.2;
      var gEv = new THREE.CircleGeometry(1.15 * s, 9, -0.8, 1.6); gEv.rotateX(-Math.PI / 2); gEv.rotateY(-Math.PI / 2); // éventail tourné vers +z, à plat
      var tige = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.9 * s), matT);
      var ev = new THREE.Mesh(AV.facettes(gEv), matT);
      var grp = new THREE.Group(); grp.position.set(0, Ht + 0.15 * s, 0); grp.rotation.y = a;
      var bras = new THREE.Group(); bras.rotation.x = [-0.75, -0.1, 0.5][k % 3]; grp.add(bras);
      tige.position.set(0, 0, 0.45 * s); bras.add(tige);
      ev.position.set(0, 0, 0.85 * s); ev.rotation.x = 0.15; bras.add(ev);
      matT.color.set(k % 2 ? '#56782e' : '#4b6c2a');
      Fp.ajouter(grp);
    }
    var pal = Fp.maille(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); pal.castShadow = true; g.add(pal);
    g.userData.palmes = pal;
    return g;
  }
  function pinParasol(s, rr) {
    var F = new AV.Fusion(), Ht = 6.5 * s, inc = (rr() - 0.5) * 0.25;
    cyl(F, 0.22 * s, 0.34 * s, Ht, '#5a4a3c', 0, Ht / 2, 0, 7, 0, inc);
    var cx = -Math.sin(inc) * Ht / 2, cy = Ht / 2 + Math.cos(inc) * Ht / 2;
    for (var i = 0; i < 6; i++) {
      var a = i / 6 * Math.PI * 2 + rr(), d = (1.0 + rr() * 1.4) * s;
      var o = new THREE.Mesh(AV.facettes(new THREE.SphereGeometry(1.5 * s, 8, 6)), matT); matT.color.set(i % 2 ? '#2f4a2a' : '#355330');
      o.position.set(cx + Math.cos(a) * d, cy + 0.3 * s + rr() * 0.5 * s, Math.sin(a) * d); o.scale.set(1.25, 0.42, 1.25); F.ajouter(o);
    }
    var c = new THREE.Mesh(AV.facettes(new THREE.SphereGeometry(2.2 * s, 9, 6)), matT); matT.color.set('#3a5a34'); c.position.set(cx, cy + 0.6 * s, 0); c.scale.set(1.25, 0.38, 1.25); F.ajouter(c);
    var m = F.maille(); m.castShadow = true; return m;
  }
  function buisson(F, x, y, z, s, col) {
    for (var i = 0; i < 3; i++) { var o = new THREE.Mesh(AV.facettes(new THREE.IcosahedronGeometry(0.55 * s, 0)), matT); matT.color.set(col || (i % 2 ? '#476a33' : '#3d5e2d')); o.position.set(x + (i - 1) * 0.4 * s, y + 0.35 * s + (i % 2) * 0.15, z + (i % 2 - 0.5) * 0.3 * s); F.ajouter(o); }
  }

  // ---------- Le cocktail (verre, liquide, paille, déco) ----------
  var RECETTES = {
    spritz:   { nom: 'Spritz', emoji: '🍊', couleur: '#ff7b2e', ingr: ['prosecco', 'aperitif', 'gazeuse'], deco: 'orange' },
    mojito:   { nom: 'Mojito', emoji: '🌿', couleur: '#d9f2b8', ingr: ['rhum', 'menthe', 'citron', 'sucre', 'gazeuse'], deco: 'menthe' },
    pina:     { nom: 'Piña colada', emoji: '🍍', couleur: '#fff0b8', ingr: ['rhum', 'coco', 'ananas'], deco: 'parasol' },
    sexbeach: { nom: 'Sex on the beach', emoji: '🍑', couleur: '#ff6a5a', ingr: ['vodka', 'peche', 'orange', 'cranberry'], deco: 'orange' },
    tequila:  { nom: 'Tequila sunrise', emoji: '🌅', couleur: '#ff9a3a', ingr: ['tequila', 'orange', 'grenadine'], deco: 'orange' },
    cosmo:    { nom: 'Cosmopolitan', emoji: '🍸', couleur: '#ff4f7a', ingr: ['vodka', 'cranberry', 'citron', 'triple'], deco: 'citron' },
    louloute: { nom: 'Le Louloute', emoji: '🥂', couleur: '#ffb3c8', ingr: ['prosecco', 'peche', 'grenadine'], deco: 'parasol' }
  };
  var INGR = {
    rhum: { n: 'Rhum blanc', e: '🥃', c: '#f4efe4' }, vodka: { n: 'Vodka', e: '🍸', c: '#f0f4f8' }, tequila: { n: 'Tequila', e: '🌵', c: '#f3e6b0' },
    prosecco: { n: 'Prosecco', e: '🍾', c: '#f7e7a0' }, aperitif: { n: 'Apéritif orange', e: '🟠', c: '#ff6a1a' }, triple: { n: 'Triple sec', e: '🍊', c: '#ffe6b0' },
    peche: { n: 'Liqueur de pêche', e: '🍑', c: '#ffb48a' }, menthe: { n: 'Menthe fraîche', e: '🌿', c: '#5fb04a' }, citron: { n: 'Citron vert', e: '🍋', c: '#c8e66a' },
    sucre: { n: 'Sucre de canne', e: '🍬', c: '#f3e9d2' }, gazeuse: { n: 'Eau gazeuse', e: '💧', c: '#e4f4ff' }, coco: { n: 'Crème de coco', e: '🥥', c: '#fbf7ee' },
    ananas: { n: 'Jus d\'ananas', e: '🍍', c: '#ffe066' }, orange: { n: 'Jus d\'orange', e: '🧃', c: '#ffa02a' }, cranberry: { n: 'Jus de cranberry', e: '🍒', c: '#d42a4a' },
    grenadine: { n: 'Grenadine', e: '❤️', c: '#e0203c' }, glacons: { n: 'Glaçons', e: '🧊', c: '#dff4ff' }
  };
  function verre(rec) {
    var g = new THREE.Group(), r = RECETTES[rec] || RECETTES.louloute;
    var vm = new THREE.MeshLambertMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.35, depthWrite: false });
    var v = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.2, 12, 1, true), vm); v.position.y = 0.1; g.add(v);
    var liq = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.047, 0.16, 12), new THREE.MeshLambertMaterial({ color: r.couleur, emissive: r.couleur, emissiveIntensity: 0.25 }));
    liq.position.y = 0.085; g.add(liq);
    var fond = AV.maille(new THREE.CylinderGeometry(0.05, 0.05, 0.015, 12), '#dff0f8'); fond.position.y = 0.007; g.add(fond);
    var paille = AV.maille(new THREE.CylinderGeometry(0.006, 0.006, 0.28, 5), '#ff3a7a'); paille.position.set(0.025, 0.2, 0); paille.rotation.z = -0.25; g.add(paille);
    if (r.deco === 'orange' || r.deco === 'citron') { var t = AV.maille(new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), r.deco === 'orange' ? '#ff9a2a' : '#a8d84a'); t.position.set(-0.05, 0.19, 0); t.rotation.z = Math.PI / 2; g.add(t); }
    if (r.deco === 'menthe') { var f = AV.maille(new THREE.IcosahedronGeometry(0.035, 0), '#4f9a3a'); f.position.set(-0.02, 0.19, 0.01); g.add(f); }
    if (r.deco === 'parasol') { var pm = AV.maille(new THREE.ConeGeometry(0.07, 0.04, 8), '#ff5fa0'); pm.position.set(-0.03, 0.29, 0); g.add(pm); var pt = AV.maille(new THREE.CylinderGeometry(0.003, 0.003, 0.14, 4), '#f4e0c0'); pt.position.set(-0.03, 0.22, 0); g.add(pt); }
    return g;
  }

  AV.biomes = AV.biomes || {};
  AV.biomes.piscine = function (cfg) {
    var rng = AV.rng(2424 + (cfg.graine || cfg.jour));
    var nomLui = cfg.copain || 'Axel', nomElle = cfg.copine || 'Océane';
    var mo = new AV.Monde({
      rayon: 30, hauteur: H, surface: 'pave', ciel: CIEL, brouillard: [60, 320],
      depart: { x: 1.8, z: -3.4, angle: Math.PI }, theme: 'piscine', ambiance: null, autorise: autorise
    });
    mo.loin = 700;
    mo.sansAnimal = true;
    var G = mo.groupe, col = mo.colliders;
    var cielM = AV.ciel(CIEL.haut, CIEL.bas); G.add(cielM);
    var etoiles = AV.etoiles(500, 380); etoiles.material.opacity = 0; G.add(etoiles);
    // le soleil couchant, au sud-ouest, juste au-dessus des collines
    var dS = new THREE.Vector3(-0.55, 0.06, 0.83).normalize();
    var soleilH = AV.halo('#ffb36a', 70); soleilH.position.copy(dS).multiplyScalar(360); G.add(soleilH);
    var soleilD = AV.halo('#fff0c8', 18); soleilD.position.copy(dS).multiplyScalar(355); G.add(soleilD);
    [soleilH, soleilD].forEach(function (s) { s.material.fog = false; });

    // ---------- Terrain : la propriété à plat, la pente vers la vallée au sud, les collines boisées au loin ----------
    var PROPRIO = { x0: -40, x1: 30, z0: -13, z1: 7 }; // le sol proche est dessiné à part (avec le trou de la piscine)
    var JARDIN = { x0: -40, x1: -3, z0: 7, z1: 26 };    // le jardin de la maison, en face du pool house (de l'autre côté de la piscine)
    function hTerrain(x, z) {
      if (dansRect(x, z, PROPRIO) || dansRect(x, z, JARDIN)) return -3;
      var dP = Math.max(0, z - 7) + Math.max(0, x - 18) * 0.6 + Math.max(0, -26 - x) * 0.6;
      var bas = -Math.min(1, dP / 18) * 9;
      var r = Math.sqrt(x * x + z * z), coll = lisse(120, 260, r) * (34 + 22 * Math.sin(Math.atan2(z, x) * 3.3) + 10 * Math.sin(x * 0.02 + z * 0.015));
      var nord = z < -13 ? Math.min(1.3, (-13 - z) * 0.5) : 0; // la terrasse du haut (pétanque)
      return bas + coll * (1 - lisse(-40, -120, z) * 0) + nord - 0.06 + Math.sin(x * 0.11) * Math.cos(z * 0.09) * lisse(30, 80, r) * 2.5;
    }
    var ter = AV.terrain(900, 110, hTerrain, function (x, z, y) {
      var r = Math.sqrt(x * x + z * z);
      if (r > 110) return AV.outils.varier(y > 30 ? '#3c4a3c' : '#2e4430', x, z, 0.2).getStyle();
      if (z < -13 && Math.abs(x) < 30) return AV.outils.varier('#8a8a5a', x, z, 0.15).getStyle();
      return AV.outils.varier(y < -2 ? '#4a5e34' : '#6f7a46', x, z, 0.18).getStyle();
    });
    G.add(ter);
    // pins parasols et chênes verts autour de la propriété, et toute une forêt sur les pentes
    var pins = [[-12, -16, 1.15], [9, -18, 1.25], [17, -12, 1.1], [16, 9, 1.0], [-5, 23, 1.2], [15, 24, 0.9], [-30, -6, 1.3], [24, -2, 1.0], [-4, -22, 1.2], [20, 18, 1.1]];
    pins.forEach(function (p) { var m = pinParasol(p[2], rng); m.position.set(p[0], hTerrain(p[0], p[1]) < -2.9 ? 0 : hTerrain(p[0], p[1]), p[1]); G.add(m); });
    var Fb = new AV.Fusion();
    for (var i = 0; i < 220; i++) {
      var a = rng() * Math.PI * 2, d = 26 + rng() * 140, bx = Math.cos(a) * d, bz = Math.sin(a) * d;
      if (bx > -24 && bx < 16 && bz > -20 && bz < 9) continue;
      buisson(Fb, bx, hTerrain(bx, bz) - 0.2, bz, 1.6 + rng() * 2.2, rng() < 0.5 ? '#2f4a2c' : '#38552f');
    }
    var foret = Fb.maille(); G.add(foret);

    // ---------- Sols : plage en travertin (trou de la piscine), gazon synthétique du daybed ----------
    // contour de la piscine : rayons depuis un point central jusqu'à la frontière des 2 ellipses
    var CP = { x: 0.6, z: 2.2 }, CONT = [];
    for (var k = 0; k < 72; k++) {
      var th = k / 72 * Math.PI * 2, lo = 0, hi = 9;
      for (var it = 0; it < 22; it++) { var mid = (lo + hi) / 2; if (dansPiscine(CP.x + Math.cos(th) * mid, CP.z + Math.sin(th) * mid, 0)) lo = mid; else hi = mid; }
      CONT.push({ x: CP.x + Math.cos(th) * lo, z: CP.z + Math.sin(th) * lo, th: th });
    }
    function forme2D(pts, decal) {
      var s = new THREE.Shape();
      pts.forEach(function (p, i) { var x = p.x + Math.cos(p.th) * (decal || 0), z = p.z + Math.sin(p.th) * (decal || 0); if (i) s.lineTo(x, -z); else s.moveTo(x, -z); });
      return s;
    }
    var texTrav = texCanvas(256, 256, function (x, w, h) {
      x.fillStyle = '#d8c6a4'; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 260; i++) { x.fillStyle = 'rgba(' + (150 + Math.random() * 60 | 0) + ',' + (130 + Math.random() * 50 | 0) + ',90,' + (0.05 + Math.random() * 0.1) + ')'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 2 + Math.random() * 12, 1 + Math.random() * 4, Math.random() * 3, 0, 7); x.fill(); }
      x.strokeStyle = 'rgba(120,100,70,.18)'; x.lineWidth = 2; x.strokeRect(0, 0, w, h); x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke();
    }, 1, 1);
    var sDeck = new THREE.Shape();
    sDeck.moveTo(DECK.x0, -DECK.z0); sDeck.lineTo(DECK.x1, -DECK.z0); sDeck.lineTo(DECK.x1, -DECK.z1); sDeck.lineTo(DECK.x0, -DECK.z1); sDeck.lineTo(DECK.x0, -DECK.z0);
    sDeck.holes.push(forme2D(CONT.slice().reverse(), 0.38));
    var gDeck = new THREE.ShapeGeometry(sDeck); gDeck.rotateX(-Math.PI / 2);
    var uv = gDeck.attributes.uv; for (var u = 0; u < uv.count; u++) uv.setXY(u, uv.getX(u) / 1.6, uv.getY(u) / 1.6);
    var deck = new THREE.Mesh(gDeck, new THREE.MeshLambertMaterial({ map: texTrav })); deck.receiveShadow = true; G.add(deck);
    // la margelle (un peu plus claire), le bassin carrelé, le fond
    var sMarg = forme2D(CONT, 0.38); sMarg.holes.push(forme2D(CONT.slice().reverse(), 0));
    var gMarg = new THREE.ShapeGeometry(sMarg); gMarg.rotateX(-Math.PI / 2);
    var marg = new THREE.Mesh(gMarg, AV.mat('#ece0c6')); marg.position.y = 0.015; marg.receiveShadow = true; G.add(marg);
    var pb = [], PROF = 1.5;
    for (var q = 0; q < CONT.length; q++) {
      var A = CONT[q], B = CONT[(q + 1) % CONT.length];
      pb.push(A.x, 0, A.z, B.x, 0, B.z, B.x, -PROF, B.z, A.x, 0, A.z, B.x, -PROF, B.z, A.x, -PROF, A.z);
    }
    var gBas = new THREE.BufferGeometry(); gBas.setAttribute('position', new THREE.Float32BufferAttribute(pb, 3)); gBas.computeVertexNormals();
    var bassin = new THREE.Mesh(gBas, new THREE.MeshLambertMaterial({ color: '#2f86b8', side: THREE.DoubleSide })); G.add(bassin);
    var gFond = new THREE.ShapeGeometry(forme2D(CONT, 0)); gFond.rotateX(-Math.PI / 2);
    var fondP = new THREE.Mesh(gFond, AV.mat('#58b8e0')); fondP.position.y = -PROF; G.add(fondP);
    // l'eau : turquoise, reflets animés, éclairée de l'intérieur à la nuit
    var gEau = new THREE.ShapeGeometry(forme2D(CONT, 0), 1); gEau.rotateX(-Math.PI / 2);
    var eauU = { t: { value: 0 }, nuit: { value: 0 }, pulse: { value: 0 } };
    var eau = new THREE.Mesh(gEau, new THREE.ShaderMaterial({
      uniforms: eauU, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float t; uniform float nuit; uniform float pulse; varying vec2 vP;' +
        'void main(){ vec2 p = vP * 1.3;' +
        ' float c = sin(p.x * 1.7 + t * 1.1 + sin(p.y * 1.3 + t * 0.7)) + sin(p.y * 2.1 - t * 0.9 + sin(p.x * 1.1 - t * 0.5));' +
        ' c = pow(abs(sin(c * 1.6)), 6.0);' +
        ' vec3 jour = mix(vec3(0.20, 0.72, 0.86), vec3(0.62, 0.95, 1.0), c * 0.55);' +
        ' vec3 soir = mix(vec3(0.05, 0.55, 0.80), vec3(0.45, 1.0, 1.0), c * 0.7) * (1.0 + pulse * 0.35);' +
        ' gl_FragColor = vec4(mix(jour, soir, nuit), mix(0.78, 0.86, nuit)); }'
    }));
    eau.position.y = -0.07; eau.renderOrder = 2; G.add(eau);
    var lPiscine = new THREE.PointLight('#5fe8ff', 0, 14, 1.6); lPiscine.position.set(0.6, -0.3, 2.2); G.add(lPiscine);

    // gazon synthétique (daybed) et bandes de gazon autour
    var gaz = bm(GAZON.x1 - GAZON.x0, 0.04, GAZON.z1 - GAZON.z0, '#5f9f3e', (GAZON.x0 + GAZON.x1) / 2, 0.005, (GAZON.z0 + GAZON.z1) / 2); gaz.castShadow = false; G.add(gaz);
    var gaz2 = bm(9.5, 0.04, 6.4, '#5a933a', DECK.x0 - 4.75 + 0.01, -0.01, -1); gaz2.castShadow = false; G.add(gaz2);
    // le sol proche (herbe sèche), troué à l'endroit de la piscine, et le mur de soutènement au bord de la pente
    var sSol = new THREE.Shape();
    sSol.moveTo(PROPRIO.x0, -PROPRIO.z0); sSol.lineTo(PROPRIO.x1, -PROPRIO.z0); sSol.lineTo(PROPRIO.x1, -PROPRIO.z1); sSol.lineTo(PROPRIO.x0, -PROPRIO.z1); sSol.lineTo(PROPRIO.x0, -PROPRIO.z0);
    sSol.holes.push(forme2D(CONT.slice().reverse(), 0.38));
    var gSol = new THREE.ShapeGeometry(sSol); gSol.rotateX(-Math.PI / 2);
    var solP = new THREE.Mesh(gSol, AV.mat('#7c8048')); solP.position.y = -0.03; solP.receiveShadow = true; G.add(solP);
    var texPierre = texCanvas(512, 256, dessinPierre, 1, 1);
    function murPierre(l, h, x, y, z, ry, ep) {
      var t = texPierre.clone(); t.needsUpdate = true; t.repeat.set(l / 4, h / 2);
      var m = new THREE.Mesh(new THREE.BoxGeometry(l, h, ep || 0.4), new THREE.MeshLambertMaterial({ map: t }));
      m.position.set(x, y, z); m.rotation.y = ry || 0; m.castShadow = true; m.receiveShadow = true; G.add(m); return m;
    }
    murPierre(PROPRIO.x1 - JARDIN.x1, 5, (JARDIN.x1 + PROPRIO.x1) / 2, -2.5, PROPRIO.z1, 0, 0.5); // au bord de la vallée (sud-est)
    var solJ = bm(JARDIN.x1 - JARDIN.x0, 0.04, JARDIN.z1 - JARDIN.z0, '#6f7a42', (JARDIN.x0 + JARDIN.x1) / 2, -0.05, (JARDIN.z0 + JARDIN.z1) / 2); solJ.castShadow = false; G.add(solJ);
    murPierre(JARDIN.z1 - JARDIN.z0, 5, JARDIN.x1, -2.5, (JARDIN.z0 + JARDIN.z1) / 2, Math.PI / 2, 0.5);
    murPierre(JARDIN.x1 - JARDIN.x0, 5, (JARDIN.x0 + JARDIN.x1) / 2, -2.5, JARDIN.z1, 0, 0.5);
    murPierre(PROPRIO.x1 - PROPRIO.x0, 2.2, (PROPRIO.x0 + PROPRIO.x1) / 2, -0.2, PROPRIO.z0 - 0.2, 0, 0.5); // la terrasse du haut
    // muret de pierre sèche à l'est de la piscine, avec des massifs (bougainvillier) dessus
    murPierre(DECK.z1 - DECK.z0, 1.1, DECK.x1 + 0.25, 0.55, (DECK.z0 + DECK.z1) / 2, Math.PI / 2, 0.5);
    var Fm = new AV.Fusion();
    for (var bz = DECK.z0 + 0.6; bz < DECK.z1; bz += 1.3) buisson(Fm, DECK.x1 + 0.6, 1.0, bz, 0.9 + rng() * 0.4, rng() < 0.3 ? '#a8346a' : null);
    // massifs autour du deck (lauriers, yuccas) et pots blancs
    [[-10.0, 4.5], [-9.8, -4.8], [12.2, -11.5], [5.9, -11.6], [-5.6, -11.8], [-10.2, 1.2]].forEach(function (p, i) { buisson(Fm, p[0], 0, p[1], 1.1 + (i % 3) * 0.2, i % 2 ? '#a8346a' : null); });
    var massifs = Fm.maille(); massifs.castShadow = true; G.add(massifs);

    // ---------- Le pool house : murs en pierre sèche, toit plat gravillonné, plafond en lambris blanc, grande ouverture ----------
    var murSO = murPierre(PH.z1 - PH.z0, PH.h, PH.x0 + 0.2, PH.h / 2, (PH.z0 + PH.z1) / 2, Math.PI / 2, 0.4);
    var murSE = murPierre(PH.z1 - PH.z0, PH.h, PH.x1 - 0.2, PH.h / 2, (PH.z0 + PH.z1) / 2, Math.PI / 2, 0.4);
    murPierre(OUV.x0 - PH.x0, PH.h, (PH.x0 + OUV.x0) / 2, PH.h / 2, PH.z1 - 0.2, 0, 0.4);
    murPierre(PH.x1 - OUV.x1, PH.h, (PH.x1 + OUV.x1) / 2, PH.h / 2, PH.z1 - 0.2, 0, 0.4);
    murPierre(PH.x1 - PH.x0, PH.h, (PH.x0 + PH.x1) / 2, PH.h / 2, PH.z0 + 0.2, 0, 0.4);
    colRect(col, PH.x0 + 0.2, (PH.z0 + PH.z1) / 2, 0.25, (PH.z1 - PH.z0) / 2); colRect(col, PH.x1 - 0.2, (PH.z0 + PH.z1) / 2, 0.25, (PH.z1 - PH.z0) / 2);
    colRect(col, (PH.x0 + OUV.x0) / 2, PH.z1 - 0.2, (OUV.x0 - PH.x0) / 2, 0.25); colRect(col, (PH.x1 + OUV.x1) / 2, PH.z1 - 0.2, (PH.x1 - OUV.x1) / 2, 0.25);
    var P = new AV.Fusion();
    boite(P, OUV.x1 - OUV.x0, PH.h - OUV.h, 0.42, '#e6dccb', 0, (PH.h + OUV.h) / 2, PH.z1 - 0.2); // le linteau enduit
    boite(P, 0.12, OUV.h, 0.44, '#e6dccb', OUV.x0 + 0.06, OUV.h / 2, PH.z1 - 0.2); boite(P, 0.12, OUV.h, 0.44, '#e6dccb', OUV.x1 - 0.06, OUV.h / 2, PH.z1 - 0.2);
    // dalle intérieure, meuble du fond (évier, frigo, étagère à bouteilles), canapé
    boite(P, PH.x1 - PH.x0 - 0.8, 0.04, PH.z1 - PH.z0 - 0.6, '#cfc5b4', 0, 0.02, (PH.z0 + PH.z1) / 2);
    boite(P, 5.5, 0.92, 0.62, '#2a2b30', -1.2, 0.46, PH.z0 + 0.72); boite(P, 5.6, 0.05, 0.66, '#d9d4cc', -1.2, 0.94, PH.z0 + 0.72);
    boite(P, 0.75, 1.9, 0.7, '#c9ccd2', 2.4, 0.95, PH.z0 + 0.75); boite(P, 0.02, 1.7, 0.02, '#8a8d94', 2.1, 1.0, PH.z0 + 1.11);
    boite(P, 2.6, 0.05, 0.3, '#8a6a4a', -1.8, 1.75, PH.z0 + 0.55); boite(P, 2.6, 0.05, 0.3, '#8a6a4a', -1.8, 2.15, PH.z0 + 0.55);
    for (var bo = 0; bo < 9; bo++) cyl(P, 0.04, 0.045, 0.28, ['#2f6b3a', '#7a2a3a', '#d8c070', '#3a3a8a'][bo % 4], -2.9 + bo * 0.27, 1.92, PH.z0 + 0.55, 6);
    boite(P, 2.4, 0.42, 0.85, '#e9e4dc', -3.0, 0.21, -9.2, Math.PI / 2); boite(P, 0.25, 0.75, 2.4, '#e9e4dc', -4.4, 0.5, -9.2);
    colRect(col, -1.2, PH.z0 + 0.72, 2.8, 0.4); colRect(col, 2.4, PH.z0 + 0.75, 0.4, 0.4); colRect(col, -3.9, -9.2, 0.75, 1.25);
    var murP = P.maille(); murP.castShadow = true; murP.receiveShadow = true; G.add(murP);
    // le toit (gravillons dessus, lambris blanc dessous avec des spots) : il s'efface quand on entre
    var toit = new THREE.Group(); G.add(toit);
    var mToit = [];
    function partieToit(geo, coul, y) { var m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: coul, transparent: true, opacity: 1 })); m.position.y = y; m.position.z = (PH.z0 + PH.z1) / 2 + 0.25; toit.add(m); mToit.push(m); m.castShadow = true; return m; }
    partieToit(new THREE.BoxGeometry(PH.x1 - PH.x0 + 0.6, 0.28, PH.z1 - PH.z0 + 1.1), '#efece6', PH.h + 0.14);
    partieToit(new THREE.BoxGeometry(PH.x1 - PH.x0 + 0.3, 0.06, PH.z1 - PH.z0 + 0.8), '#a8a196', PH.h + 0.3);
    var spots = [];
    [[-2, -7.3], [0, -7.3], [2, -7.3], [-2, -10], [0, -10], [2, -10]].forEach(function (s) { var h = new THREE.Mesh(new THREE.CircleGeometry(0.07, 10), new THREE.MeshBasicMaterial({ color: '#fff4d8' })); h.rotation.x = Math.PI / 2; h.position.set(s[0], PH.h - 0.01, s[1]); G.add(h); spots.push(h); });
    var lPH = new THREE.PointLight('#ffd9a8', 0.5, 9, 1.5); lPH.position.set(0, 2.5, -8.8); G.add(lPH);
    // le néon « DJ LOÏS » au fond
    var neon = AV.texteSprite('✨ DJ ' + ((cfg.amis || []).filter(function (a) { return a.role === 'dj'; }).map(function (a) { return a.nom; })[0] || 'Loïs').toUpperCase() + ' ✨', { largeur: 3.2, echelle: 0.4, couleur: '#ff7ad8', contour: '#7a1a6a' });
    neon.position.set(-0.9, 2.55, PH.z0 + 0.45); G.add(neon);

    // ---------- Le bar en mosaïque bleue : les platines de Loïs (ordinateur, contrôleur, casque) ----------
    var texMos = texCanvas(256, 64, function (x, w, h) {
      for (var i = 0; i < w; i += 8) for (var j = 0; j < h; j += 8) { var v = Math.random(); x.fillStyle = v < 0.6 ? '#1f3f8f' : v < 0.85 ? '#2a52aa' : '#16306e'; x.fillRect(i, j, 7, 7); }
    }, 1, 1);
    var bar = new THREE.Group(); G.add(bar);
    var bCorps = bm(BAR.x1 - BAR.x0, BAR.h - 0.32, BAR.p, '#1d1e23', 0, (BAR.h - 0.32) / 2, BAR.z); bar.add(bCorps);
    var bBande = new THREE.Mesh(new THREE.BoxGeometry(BAR.x1 - BAR.x0 + 0.04, 0.26, BAR.p + 0.04), new THREE.MeshLambertMaterial({ map: texMos })); bBande.position.set(0, BAR.h - 0.17, BAR.z); bar.add(bBande);
    var tMos2 = texMos.clone(); tMos2.needsUpdate = true; tMos2.repeat.set(4, 0.6);
    var bDessus = new THREE.Mesh(new THREE.BoxGeometry(BAR.x1 - BAR.x0 + 0.1, 0.05, BAR.p + 0.12), new THREE.MeshLambertMaterial({ map: tMos2 })); bDessus.position.set(0, BAR.h - 0.02, BAR.z); bar.add(bDessus);
    colRect(col, 0, BAR.z, (BAR.x1 - BAR.x0) / 2 + 0.05, BAR.p / 2 + 0.05);
    var led = new THREE.Mesh(new THREE.BoxGeometry(BAR.x1 - BAR.x0, 0.03, 0.02), new THREE.MeshBasicMaterial({ color: '#7a5cff' })); led.position.set(0, 0.06, BAR.z + BAR.p / 2 + 0.02); bar.add(led);
    var ordi = new THREE.Group(); ordi.position.set(0.45, BAR.h + 0.01, BAR.z - 0.05); bar.add(ordi);
    ordi.add(bm(0.34, 0.015, 0.24, '#b8bcc4', 0, 0.008, 0));
    var ecran = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.2), new THREE.MeshBasicMaterial({ map: texCanvas(128, 80, function (x, w, h) {
      x.fillStyle = '#0d0f1a'; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 3; i++) { x.strokeStyle = ['#ff5a8a', '#3ad0ff', '#ffd24a'][i]; x.beginPath(); for (var px = 0; px < w; px += 2) x.lineTo(px, 14 + i * 9 + Math.sin(px * 0.4 + i) * 3 * Math.random()); x.stroke(); }
      x.fillStyle = '#3ad0ff'; x.beginPath(); x.arc(34, 58, 14, 0, 7); x.fill(); x.fillStyle = '#ff5a8a'; x.beginPath(); x.arc(94, 58, 14, 0, 7); x.fill();
    }) }));
    ecran.position.set(0, 0.11, -0.12); ecran.rotation.x = -0.25; ecran.rotation.y = Math.PI; ordi.add(ecran);
    ordi.add(bm(0.34, 0.21, 0.01, '#9aa0a8', 0, 0.11, -0.128));
    var ctrl = new THREE.Group(); ctrl.position.set(-0.35, BAR.h + 0.02, BAR.z - 0.08); bar.add(ctrl);
    ctrl.add(bm(0.5, 0.04, 0.26, '#2a2b30', 0, 0, 0));
    var plateaux = [];
    [-0.14, 0.14].forEach(function (dx) { var p = AV.maille(new THREE.CylinderGeometry(0.075, 0.075, 0.015, 16), '#4a4d55'); p.position.set(dx, 0.03, 0); ctrl.add(p); var r = bm(0.012, 0.018, 0.06, '#3ad0ff', 0, 0.01, 0.03); p.add(r); plateaux.push(p); });
    var casque = AV.maille(new THREE.TorusGeometry(0.09, 0.015, 6, 12, Math.PI), '#1d1c22'); casque.position.set(-0.85, BAR.h + 0.05, BAR.z); casque.rotation.y = 0.4; bar.add(casque);
    // les gobelets et bols sur le bar (comme sur les photos)
    [[-1.5, '#ff8aa8'], [1.4, '#f4e0b0'], [-2.0, '#ffd0a0']].forEach(function (v) { var g = verre(v[1] === '#ff8aa8' ? 'louloute' : v[1] === '#f4e0b0' ? 'pina' : 'spritz'); g.position.set(v[0], BAR.h, BAR.z + 0.1); g.scale.setScalar(1.3); bar.add(g); });
    var bol = AV.maille(new THREE.SphereGeometry(0.14, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#3a9a9a'); bol.position.set(1.0, BAR.h + 0.14, BAR.z + 0.05); bar.add(bol);
    // les enceintes sur pied de chaque côté de l'ouverture
    var enceintes = [];
    [-4.3, 4.3].forEach(function (x) {
      var e = new THREE.Group(); e.position.set(x, 0, -5.7); G.add(e);
      e.add(bm(0.03, 1.4, 0.03, '#2a2a30', 0, 0.7, 0));
      var cais = bm(0.48, 0.75, 0.42, '#1d1c22', 0, 1.75, 0); e.add(cais);
      var hp = AV.maille(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 14), '#3a3b42'); hp.rotation.x = Math.PI / 2; hp.position.set(0, 1.62, 0.22); e.add(hp);
      var tw = AV.maille(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 10), '#3a3b42'); tw.rotation.x = Math.PI / 2; tw.position.set(0, 1.97, 0.22); e.add(tw);
      enceintes.push(hp); col.push({ x: x, z: -5.7, r: 0.35 });
    });

    // ---------- Le bar à cocktails (chariot en teck, bouteilles, seau à glace, fruits) ----------
    var S = new AV.Fusion();
    boite(S, 1.7, 0.06, 0.75, '#9a6a3e', STATION.x, 0.92, STATION.z); boite(S, 1.6, 0.04, 0.65, '#8a5e36', STATION.x, 0.35, STATION.z);
    [[-0.78, -0.32], [0.78, -0.32], [-0.78, 0.32], [0.78, 0.32]].forEach(function (p) { boite(S, 0.05, 0.92, 0.05, '#7a5230', STATION.x + p[0], 0.46, STATION.z + p[1]); });
    ['#3a7a3a', '#e8e0c0', '#ff7a2a', '#d8c070', '#7a1a2a', '#f0f4f8', '#ffb48a'].forEach(function (c, i) { cyl(S, 0.045, 0.05, 0.32, c, STATION.x - 0.66 + i * 0.2, 1.11, STATION.z - 0.2, 7); cyl(S, 0.015, 0.02, 0.1, c, STATION.x - 0.66 + i * 0.2, 1.32, STATION.z - 0.2, 5); });
    cyl(S, 0.13, 0.11, 0.22, '#c0c4cc', STATION.x + 0.55, 1.06, STATION.z + 0.12, 12); // seau à glace
    cyl(S, 0.045, 0.055, 0.2, '#d8dce4', STATION.x + 0.2, 1.05, STATION.z + 0.15, 10); // shaker
    [['#ff9a2a', 0], ['#c8e66a', 0.12], ['#ffe066', 0.25]].forEach(function (f) { forme(S, new THREE.SphereGeometry(0.06, 8, 6), f[0], STATION.x - 0.3 + f[1], 0.99, STATION.z + 0.18); });
    buisson(S, STATION.x - 0.2, 0.36, STATION.z + 0.15, 0.2, '#4f9a3a'); // la menthe
    var station = S.maille(); station.castShadow = true; G.add(station);
    colRect(col, STATION.x, STATION.z, 0.9, 0.42);
    var panneauSt = AV.texteSprite('🍹 Cocktails', { fond: 'rgba(27,35,64,.85)', largeur: 2.0, echelle: 0.3, couleur: '#ffe08a' }); panneauSt.position.set(STATION.x, 2.0, STATION.z); G.add(panneauSt);

    // ---------- La maison des parents : crépi saumon, tuiles, volets blancs (en face du pool house, de l'autre côté de la piscine) ----------
    var MA = { x0: -23, x1: -8.5, z0: 11, z1: 20 }, matFen = new THREE.MeshLambertMaterial({ color: '#2a3550', emissive: '#ffcf8a', emissiveIntensity: 0 });
    var mxC = (MA.x0 + MA.x1) / 2, Mh = new AV.Fusion();
    boite(Mh, MA.x1 - MA.x0, 6.2, MA.z1 - MA.z0, '#dc9a7c', mxC, 3.1, (MA.z0 + MA.z1) / 2);
    boite(Mh, MA.x1 - MA.x0 + 0.1, 0.18, MA.z1 - MA.z0 + 0.1, '#e8d8c4', mxC, 3.05, (MA.z0 + MA.z1) / 2); // bandeau
    boite(Mh, 7, 3.4, 7, '#d48e70', -27, 1.7, 15.5); // l'aile basse
    boite(Mh, 2.6, 0.15, 1.1, '#e8d8c4', mxC + 0.2, 3.2, MA.z0 - 0.5); // le balcon
    for (var bb = 0; bb < 9; bb++) boite(Mh, 0.05, 0.9, 0.05, '#f4f1ec', mxC - 1.0 + bb * 0.3, 3.7, MA.z0 - 1.0);
    boite(Mh, 2.6, 0.06, 0.05, '#f4f1ec', mxC + 0.2, 4.15, MA.z0 - 1.0);
    boite(Mh, 6, 0.08, 3, '#d8c6a4', mxC, 0.02, MA.z0 - 1.6); // la terrasse devant la maison
    var fenetres = [[-4.5, 0.3, 1.3], [0.2, 0.0, 2.4], [4.8, 0.3, 1.3], [-4.5, 3.6, 1.2], [0.2, 3.4, 1.6], [4.8, 3.6, 1.2]];
    var Fv = new AV.Fusion();
    fenetres.forEach(function (f) {
      var hF = f[1] < 1 ? 2.3 : 1.7, x = mxC + f[0];
      boite(Mh, f[2] + 0.16, hF + 0.16, 0.12, '#f4f1ec', x, f[1] + hF / 2 + 0.2, MA.z0 - 0.03);
      boite(Fv, f[2], hF, 0.06, '#ffffff', x, f[1] + hF / 2 + 0.2, MA.z0 - 0.08);
      [-1, 1].forEach(function (s) { boite(Mh, f[2] * 0.5, hF, 0.06, '#f1ede6', x + s * (f[2] * 0.75 + 0.05), f[1] + hF / 2 + 0.2, MA.z0 - 0.1); }); // volets ouverts
    });
    var maison = Mh.maille(); maison.castShadow = true; maison.receiveShadow = true; G.add(maison);
    var vitres = Fv.maille(matFen); G.add(vitres);
    // toits de tuiles (4 pans) avec un petit débord
    function toitTuiles(x, y, z, l, p, h) {
      var g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4);
      var m = new THREE.Mesh(AV.facettes(g), AV.mat('#b85c3c')); m.scale.set(l + 0.9, h, p + 0.9); m.position.set(x, y + h / 2, z); m.castShadow = true; G.add(m);
    }
    toitTuiles(mxC, 6.2, (MA.z0 + MA.z1) / 2, MA.x1 - MA.x0, MA.z1 - MA.z0, 2.4);
    toitTuiles(-27, 3.4, 15.5, 7, 7, 1.4);
    // la maison voisine, de l'autre côté de la haie
    var vois = bm(9, 6, 8, '#e6ad84', 22, 3, -16); G.add(vois); toitTuiles(22, 6, -16, 9, 8, 2.2);

    // ---------- Le daybed : pergola en pin, rideaux de lin blanc, matelas rayé ----------
    var D = new AV.Fusion(), dx0 = DAYBED.x - 1.25, dx1 = DAYBED.x + 1.25, dz0 = DAYBED.z - 1.25, dz1 = DAYBED.z + 1.25;
    [[dx0, dz0], [dx1, dz0], [dx0, dz1], [dx1, dz1]].forEach(function (p) { boite(D, 0.12, 2.5, 0.12, '#c89a5a', p[0], 1.25, p[1]); });
    boite(D, 2.62, 0.12, 0.1, '#c89a5a', DAYBED.x, 2.45, dz0); boite(D, 2.62, 0.12, 0.1, '#c89a5a', DAYBED.x, 2.45, dz1);
    boite(D, 0.1, 0.12, 2.62, '#c89a5a', dx0, 2.45, DAYBED.z); boite(D, 0.1, 0.12, 2.62, '#c89a5a', dx1, 2.45, DAYBED.z);
    for (var sl = 0; sl < 7; sl++) boite(D, 0.06, 0.05, 2.5, '#d4a868', dx0 + 0.25 + sl * 0.33, 2.53, DAYBED.z);
    boite(D, 2.5, 0.06, 2.5, '#f4f1ec', DAYBED.x, 2.5, DAYBED.z); // la toile
    boite(D, 2.4, 0.3, 2.4, '#b9734a', DAYBED.x, 0.15, DAYBED.z); // le socle
    for (var ra = 0; ra < 8; ra++) boite(D, 2.3, 0.2, 0.29, ra % 2 ? '#e9e6e0' : '#7d838c', DAYBED.x, 0.4, dz0 + 0.2 + ra * 0.29); // matelas rayé
    boite(D, 0.6, 0.25, 0.4, '#f4f1ec', DAYBED.x - 0.6, 0.62, dz0 + 0.35); boite(D, 0.6, 0.25, 0.4, '#5a6068', DAYBED.x + 0.3, 0.62, dz0 + 0.35);
    var POT = { x: DAYBED.x + 2.5, z: -11.2 }, TABLEB = { x: DAYBED.x + 1.9, z: -7.3 };
    cyl(D, 0.3, 0.26, 0.75, '#f4f1ec', POT.x, 0.38, POT.z, 12); buisson(D, POT.x, 0.75, POT.z, 0.6, '#4f8a3a'); // pot blanc + plante
    cyl(D, 0.3, 0.3, 0.45, '#e9e6e0', TABLEB.x, 0.22, TABLEB.z, 10); // petite table blanche ajourée
    var dayb = D.maille(); dayb.castShadow = true; dayb.receiveShadow = true; G.add(dayb);
    colRect(col, DAYBED.x, DAYBED.z, 1.3, 1.3); col.push({ x: POT.x, z: POT.z, r: 0.4 }); col.push({ x: TABLEB.x, z: TABLEB.z, r: 0.35 });
    var rideaux = [];
    [[dx0, dz1, 0], [dx1, dz1, 0], [dx0, dz0, 1], [dx1, dz0, 1]].forEach(function (c, i) {
      var r = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 2.3, 1, 6), new THREE.MeshLambertMaterial({ color: '#fbfaf6', transparent: true, opacity: 0.88, side: THREE.DoubleSide }));
      r.position.set(c[0] + (i % 2 ? -0.35 : 0.35), 1.28, c[1]); G.add(r); rideaux.push({ m: r, p: i * 1.3 });
    });

    // ---------- Le palmier, le parasol, les transats, les pots ----------
    var palm = palmier(1); palm.position.set(PALM.x, 0, PALM.z); G.add(palm);
    var bac = AV.maille(new THREE.CylinderGeometry(0.75, 0.8, 0.12, 14), '#e0d2b4'); bac.position.set(PALM.x, 0.06, PALM.z); G.add(bac);
    col.push({ x: PALM.x, z: PALM.z, r: 0.55 });
    var par = new THREE.Group(); par.position.set(PARASOL.x, 0, PARASOL.z); G.add(par);
    par.add(bm(0.06, 2.4, 0.06, '#d8d8d8', 0, 1.2, 0)); par.add(bm(0.6, 0.08, 0.6, '#4a4d55', 0, 0.04, 0));
    var toile = AV.maille(new THREE.ConeGeometry(1.5, 0.55, 8, 1, true), '#8d9096'); toile.material = AV.mat('#8d9096', { side: THREE.DoubleSide }); toile.position.y = 2.25; par.add(toile);
    col.push({ x: PARASOL.x, z: PARASOL.z, r: 0.3 });
    var TRANSATS = [{ x: 9.6, z: 1.0, a: -Math.PI / 2 }, { x: 9.6, z: -1.2, a: -Math.PI / 2 }, { x: -7.4, z: 5.3, a: Math.PI / 2 }];
    var Ft = new AV.Fusion();
    TRANSATS.forEach(function (t) {
      var g = new THREE.Group(); g.position.set(t.x, 0, t.z); g.rotation.y = t.a;
      var c1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 1.5), matT); c1.position.set(0, 0.32, 0.2); g.add(c1);
      var c2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.7), matT); c2.position.set(0, 0.55, -0.75); c2.rotation.x = -0.75; g.add(c2);
      [[-0.32, 0.85], [0.32, 0.85], [-0.32, -0.45], [0.32, -0.45]].forEach(function (p) { var pi = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.32, 0.04), matT); pi.position.set(p[0], 0.16, p[1]); g.add(pi); });
      matT.color.set('#2a2b30'); Ft.ajouter(g);
      colRect(col, t.x, t.z, Math.abs(Math.sin(t.a)) > 0.5 ? 1.0 : 0.38, Math.abs(Math.sin(t.a)) > 0.5 ? 0.38 : 1.0);
    });
    G.add(Ft.maille());
    [[-9.6, -5.8], [11.8, 5.8], [-9.6, 5.9]].forEach(function (p) {
      var po = AV.maille(new THREE.CylinderGeometry(0.42, 0.34, 0.8, 12), '#f4f1ec'); po.position.set(p[0], 0.4, p[1]); G.add(po);
      var Fp2 = new AV.Fusion(); for (var y = 0; y < 7; y++) forme(Fp2, new THREE.ConeGeometry(0.06, 1.1, 4), '#5f8a3a', p[0] + Math.cos(y) * 0.12, 1.2, p[1] + Math.sin(y) * 0.12, 0, Math.cos(y * 2.3) * 0.5, Math.sin(y * 2.3) * 0.5);
      G.add(Fp2.maille()); col.push({ x: p[0], z: p[1], r: 0.45 });
    });

    // ---------- La pétanque, sur la terrasse du haut ----------
    var yT = hTerrain(0, -17.5), Pq = new AV.Fusion();
    boite(Pq, 12, 0.08, 3.2, '#d8b888', 0, yT + 0.04, -17.5);
    [[0, -15.9, 12.2, 0.15], [0, -19.1, 12.2, 0.15]].forEach(function (b) { boite(Pq, b[2], 0.2, b[3], '#8a6a42', b[0], yT + 0.1, b[1]); });
    boite(Pq, 0.15, 0.2, 3.2, '#8a6a42', -6.05, yT + 0.1, -17.5); boite(Pq, 0.15, 0.2, 3.2, '#8a6a42', 6.05, yT + 0.1, -17.5);
    [[2, -17.2], [2.3, -17.8], [1.6, -17.6], [-3.5, -17.3]].forEach(function (b, i) { forme(Pq, new THREE.SphereGeometry(i === 3 ? 0.03 : 0.045, 8, 6), i === 3 ? '#e8c040' : '#9a9ca4', b[0], yT + 0.12, b[1]); });
    boite(Pq, 1.8, 0.06, 0.8, '#b8a888', 9, yT + 0.75, -17.6); boite(Pq, 1.8, 0.05, 0.3, '#b8a888', 9, yT + 0.45, -17.0); boite(Pq, 1.8, 0.05, 0.3, '#b8a888', 9, yT + 0.45, -18.2);
    G.add(Pq.maille());

    // ---------- Guirlandes guinguette (du pool house au palmier et au parasol, et au-dessus de la piscine) ----------
    var gPts = [], fils = [];
    function guirlande(a, b, n, creux) {
      var prev = null;
      for (var i = 0; i <= n; i++) {
        var u = i / n, x = AV.lerp(a[0], b[0], u), y = AV.lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * creux, z = AV.lerp(a[2], b[2], u);
        gPts.push(x, y - 0.06, z);
        if (prev) fils.push(prev[0], prev[1], prev[2], x, y, z);
        prev = [x, y, z];
      }
    }
    guirlande([PH.x0 - 0.2, 3.1, PH.z1 + 0.4], [PALM.x, 3.6, PALM.z], 14, 0.6);
    guirlande([PH.x1 + 0.2, 3.1, PH.z1 + 0.4], [PARASOL.x, 2.5, PARASOL.z], 18, 0.7);
    guirlande([PALM.x, 3.5, PALM.z], [PARASOL.x, 2.45, PARASOL.z], 26, 1.1);
    guirlande([dx1, 2.45, dz1], [PH.x0 - 0.2, 3.1, PH.z1 + 0.4], 8, 0.35);
    var gGeo = new THREE.BufferGeometry(); gGeo.setAttribute('position', new THREE.Float32BufferAttribute(gPts, 3));
    var ampoules = new THREE.Points(gGeo, new THREE.PointsMaterial({ color: '#ffd890', size: 0.28, map: AV.textureRonde(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 }));
    G.add(ampoules);
    var fGeo = new THREE.BufferGeometry(); fGeo.setAttribute('position', new THREE.Float32BufferAttribute(fils, 3));
    G.add(new THREE.LineSegments(fGeo, new THREE.LineBasicMaterial({ color: '#2a2a30' })));

    // ---------- Les lasers (pendant le drop) et le feu d'artifice ----------
    var lasers = new THREE.Group(); lasers.visible = false; G.add(lasers);
    var LAS = [];
    ['#3aff7a', '#3ad0ff', '#ff3ad8', '#3aff7a', '#ffe03a', '#3ad0ff'].forEach(function (c, i) {
      var piv = new THREE.Group(); piv.position.set(-2.5 + i, PH.h + 0.35, PH.z1 + 0.3); lasers.add(piv);
      var g = new THREE.CylinderGeometry(0.02, 0.02, 60, 4, 1, true); g.translate(0, 30, 0); g.rotateX(Math.PI / 2);
      var l = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      piv.add(l); LAS.push({ p: piv, l: l, ph: i * 1.1 });
    });
    var lStrobe = new THREE.PointLight('#c8a8ff', 0, 18, 1.5); lStrobe.position.set(0, 2.6, -4); G.add(lStrobe);
    var feux = [];
    function feuArtifice(x, y, z, couleur, coeur) {
      var n = coeur ? 120 : 90, pos = new Float32Array(n * 3), vit = [];
      for (var i = 0; i < n; i++) {
        pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
        if (coeur) { var t = i / n * Math.PI * 2, hx = 16 * Math.pow(Math.sin(t), 3), hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); vit.push(hx * 0.55, hy * 0.55, 0); }
        else { var u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = 9 + Math.random() * 4, rr = Math.sqrt(1 - u * u); vit.push(rr * Math.cos(th) * s, u * s, rr * Math.sin(th) * s); }
      }
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      var p = new THREE.Points(g, new THREE.PointsMaterial({ color: couleur, size: coeur ? 1.6 : 1.3, map: AV.textureRonde(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      p.frustumCulled = false; G.add(p);
      feux.push({ p: p, v: vit, t: 0, vie: coeur ? 3.4 : 2.4, coeur: coeur });
      AV.audio.feuArtifice(0.8);
    }
    function majFeux(dt) {
      for (var i = feux.length - 1; i >= 0; i--) {
        var f = feux[i], a = f.p.geometry.attributes.position.array, fr = f.coeur ? 1.6 : 0.9;
        f.t += dt;
        for (var k = 0; k < f.v.length; k += 3) {
          var amort = Math.exp(-fr * f.t);
          a[k] += f.v[k] * amort * dt; a[k + 1] += (f.v[k + 1] * amort - (f.coeur ? 0.6 : 3.5) * f.t) * dt; a[k + 2] += f.v[k + 2] * amort * dt;
        }
        f.p.geometry.attributes.position.needsUpdate = true;
        f.p.material.opacity = Math.max(0, 1 - Math.pow(f.t / f.vie, 2));
        if (f.t > f.vie) { G.remove(f.p); AV.detruire(f.p); feux.splice(i, 1); }
      }
    }
    var gerbes = []; // éclaboussures quand on saute dans la piscine
    function eclabousser(x, z, n) {
      AV.audio.plouf(1);
      for (var i = 0; i < (n || 14); i++) {
        var s = AV.halo('#e8fbff', 0.35); s.material.blending = THREE.NormalBlending; s.position.set(x, 0, z); G.add(s);
        var a = Math.random() * Math.PI * 2, v = 1 + Math.random() * 2;
        gerbes.push({ s: s, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 3 + Math.random() * 3, t: 0 });
      }
    }

    // ---------- Les copains ----------
    var BOUEE = { x: -2.2, z: 2.2, r: 1.5 }; // le cercle que fait Hugo sur sa bouée flamant
    var PLACES = {
      'platines': { x: 0.45, z: -7.6, a: 0, pose: 'debout', danse: true },
      'piste-1': { x: -1.4, z: -4.6, a: Math.PI, pose: 'debout', danse: true }, 'piste-2': { x: 1.0, z: -4.2, a: Math.PI - 0.3, pose: 'debout', danse: true },
      'piste-3': { x: -0.2, z: -3.4, a: Math.PI + 0.4, pose: 'debout', danse: true },
      'bar': { x: 1.6, z: -6.05, a: Math.PI, pose: 'debout', danse: true },
      'bord-piscine': { x: -1.5, z: -1.6, a: 0, pose: 'bord' }, 'bord-piscine-2': { x: 4.6, z: -0.2, a: 0.3, pose: 'bord' },
      'bouee': { x: BOUEE.x + BOUEE.r, z: BOUEE.z, a: 0, pose: 'bouee' },
      'palmier': { x: -7.6, z: 0.1, a: 1.6, pose: 'debout' },
      'transat': { x: 9.6, z: 1.0, a: -Math.PI / 2, pose: 'allonge' }, 'transat-2': { x: 9.6, z: -1.2, a: -Math.PI / 2, pose: 'allonge' },
      'daybed': { x: DAYBED.x - 0.2, z: DAYBED.z + 0.75, a: -0.4, pose: 'assis', hs: 0.52 }, 'daybed-2': { x: DAYBED.x + 0.5, z: DAYBED.z + 0.75, a: 0.3, pose: 'assis', hs: 0.52 },
      'parasol': { x: 7.0, z: 3.4, a: -2.4, pose: 'debout' }
    };
    var AMIS = (cfg.amis || []).filter(function (f) { return f && f.nom; });
    var gens = [], libres = Object.keys(PLACES);
    AMIS.forEach(function (f, i) {
      var pl = PLACES[f.place] || PLACES[libres[(i + 3) % libres.length]];
      var o = Object.assign({}, f); if (o.torseNu) { o.haut = o.peau || '#e8b896'; o.manches = o.peau || '#e8b896'; }
      var mm = AV.gens.membre(o);
      var p = { f: f, nom: f.nom, m: mm, x: pl.x, z: pl.z, a: pl.a, x0: pl.x, z0: pl.z, a0: pl.a, pose: pl.pose, hs: pl.hs || 0.5, danse: !!pl.danse || f.role === 'dj',
        dj: f.role === 'dj', ph: rng() * 6, label: null, commande: f.cocktail && RECETTES[f.cocktail] ? 'a_prendre' : null, parle: 0, verre: null, saut: null, dansL: 0 };
      G.add(mm.groupe); gens.push(p);
      if (pl.pose !== 'bouee') { p.col = { x: pl.x, z: pl.z, r: pl.pose === 'allonge' ? 0.2 : 0.34 }; col.push(p.col); }
      if (pl.pose === 'bouee') { // la bouée flamant rose
        var bou = new THREE.Group(); var tore = AV.maille(new THREE.TorusGeometry(0.55, 0.22, 8, 16), '#ff8ab8'); tore.rotation.x = Math.PI / 2; bou.add(tore);
        var cou = AV.maille(new THREE.CylinderGeometry(0.09, 0.12, 0.9, 8), '#ff8ab8'); cou.position.set(0, 0.45, 0.55); cou.rotation.x = -0.25; bou.add(cou);
        var tf = AV.maille(new THREE.SphereGeometry(0.15, 10, 8), '#ff8ab8'); tf.position.set(0, 0.9, 0.62); bou.add(tf);
        var be = AV.maille(new THREE.ConeGeometry(0.05, 0.16, 6), '#2a2a30'); be.rotation.x = Math.PI / 2; be.position.set(0, 0.86, 0.78); bou.add(be);
        G.add(bou); p.bouee = bou;
      }
      etiquette(p);
    });
    function etiquette(p) {
      if (p.label) { p.m.groupe.remove(p.label); AV.detruire(p.label); }
      var r = p.commande && RECETTES[p.f.cocktail], t = p.nom;
      if (p.commande === 'a_prendre') t = p.nom + ' 🙋';
      else if (p.commande === 'attente') t = p.nom + ' ' + r.emoji + ' ' + Math.max(0, Math.ceil(p.chrono || 0)) + 's';
      else if (p.commande === 'servi') t = p.nom + ' ' + r.emoji + '✔';
      var urgent = p.commande === 'attente' && p.chrono < 15;
      p.label = AV.texteSprite(t, { fond: p.commande === 'a_prendre' ? 'rgba(214,64,120,.9)' : urgent ? 'rgba(200,40,40,.92)' : 'rgba(27,35,64,.85)', largeur: p.commande === 'attente' ? 1.8 : 1.3, echelle: p.commande === 'attente' ? 0.25 : 0.36, couleur: p.commande === 'a_prendre' || urgent ? '#fff' : '#ffe08a' });
      p.labelS = p.commande === 'attente' ? Math.ceil(p.chrono) : null;
      p.label.position.y = p.pose === 'allonge' ? 1.3 : 2.4; p.m.groupe.add(p.label);
    }
    function poser(p) {
      var g = p.m.groupe, s = p.m.echelle;
      g.position.set(p.x, 0, p.z); g.rotation.set(0, p.a, 0);
      p.m.corps.rotation.set(0, 0, 0);
      p.m.jambes.forEach(function (j) { j.rotation.set(0, 0, 0); });
      if (p.pose === 'assis') { g.position.y = p.hs - 0.8 * s; p.m.jambes.forEach(function (j, i) { j.rotation.set(-1.45, 0, (i ? -1 : 1) * 0.08); }); }
      else if (p.pose === 'bord') { g.position.y = 0.05 - 0.8 * s; p.m.jambes.forEach(function (j, i) { j.rotation.set(-0.35 - i * 0.15, 0, (i ? -1 : 1) * 0.06); }); p.m.corps.rotation.x = -0.12; }
      else if (p.pose === 'allonge') { g.position.y = 0.42 - 0.8 * s; g.position.x += Math.sin(p.a) * 0.2; g.position.z += Math.cos(p.a) * 0.2; p.m.corps.rotation.x = -1.05; p.m.jambes.forEach(function (j) { j.rotation.set(-1.5, 0, 0); }); }
      else if (p.pose === 'bouee') { g.position.y = 0.15 - 0.8 * s; p.m.jambes.forEach(function (j, i) { j.rotation.set(-1.3, 0, (i ? -1 : 1) * 0.2); }); p.m.corps.rotation.x = -0.25; }
      else if (p.pose === 'nage') { g.position.y = -1.25; }
    }
    gens.forEach(poser);
    var loisP = gens.filter(function (q) { return q.dj; })[0];
    var nomDJ = loisP ? loisP.nom : 'Loïs';
    var aServir = gens.filter(function (q) { return q.commande; }), nServis = 0;
    var CHRONO = cfg.chronoCocktail || 50; // secondes pour préparer + apporter chaque cocktail
    function tropTard(p) { // le copain s'impatiente : il faudra reprendre sa commande
      p.rates = (p.rates || 0) + 1; p.commande = 'a_prendre'; p.chrono = 0; etiquette(p);
      if (porte && porte.pour === p) lacher();
      if (prep && prep.p === p) { fermerPanneau(); dire('⏱ Trop tard pour le ' + RECETTES[p.f.cocktail].nom + ' de ' + p.nom + ' !', 3.5); }
      AV.audio.erreur();
      pDit(p, auHasard(['Bon… il arrive ce ' + RECETTES[p.f.cocktail].nom + ' ? 😤 Je recommande !', 'J\'ai eu le temps de faire 10 longueurs 🏊 Tu me le refais ?', 'Le service est lent ce soir 😜 Allez, on recommence !']), 4.5);
    }

    // ---------- Axel : il suit Océane ----------
    var pA = AV.avatars.couleurs.peauA;
    var lui = AV.gens.membre(Object.assign({ qui: 'axel', genre: 'm', peau: pA, haut: pA, manches: pA, bas: '#4a4d55', short: true, chaussures: '#e9e4dc' }, cfg.tenueAxel || {}));
    lui.groupe.scale.setScalar(1.04); G.add(lui.groupe);
    var lP = new THREE.Vector3(mo.depart.x + 1.2, 0, mo.depart.z + 0.8), lAng = Math.PI, lPhase = 0, luiFixe = null, luiParle = 0, luiVerre = null, luiDanse = false;
    function pousser(px, r) {
      col.forEach(function (c) {
        if (c.rect) {
          var dx = px.x - c.x, dz = px.z - c.z, ox = c.hx + r - Math.abs(dx), oz = c.hz + r - Math.abs(dz);
          if (ox > 0 && oz > 0) { if (ox < oz) px.x += (dx < 0 ? -ox : ox); else px.z += (dz < 0 ? -oz : oz); }
        } else {
          var qx = px.x - c.x, qz = px.z - c.z, q = Math.sqrt(qx * qx + qz * qz), mn = c.r + r;
          if (q < mn && q > 1e-4) { px.x = c.x + qx / q * mn; px.z = c.z + qz / q * mn; }
        }
      });
    }
    function majLui(dt, t, jp, temps) {
      var v = 0, g = lui.groupe;
      if (!luiFixe) {
        var dx = jp.x - lP.x, dz = jp.z - lP.z, d = Math.sqrt(dx * dx + dz * dz);
        var vmax = d > 2.4 ? Math.min(6, (d - 1.8) * 2.4) : 0;
        if (d > 10) { lP.x = jp.x - dx / d * 2; lP.z = jp.z - dz / d * 2; if (!autorise(lP.x, lP.z)) { lP.x = jp.x; lP.z = jp.z + 1; } }
        else if (vmax > 0) {
          var ax = lP.x, az = lP.z; v = vmax;
          lP.x += dx / d * v * dt; lP.z += dz / d * v * dt;
          pousser(lP, 0.35);
          if (!autorise(lP.x, lP.z)) { lP.x = ax; lP.z = az; v = 0; }
          lAng = AV.angleLerp(lAng, Math.atan2(dx, dz), Math.min(1, dt * 8));
        } else lAng = AV.angleLerp(lAng, Math.atan2(dx, dz), Math.min(1, dt * 3));
      } else {
        var fx = luiFixe.x - lP.x, fz = luiFixe.z - lP.z, fd = Math.sqrt(fx * fx + fz * fz);
        if (fd <= 0.08 && luiFixe.suite) { luiFixe = luiFixe.suite; fx = luiFixe.x - lP.x; fz = luiFixe.z - lP.z; fd = Math.sqrt(fx * fx + fz * fz); }
        if (fd > 0.08 && luiFixe.marche) { v = Math.min(3.2, fd * 3); lP.x += fx / fd * Math.min(fd, v * dt); lP.z += fz / fd * Math.min(fd, v * dt); lAng = AV.angleLerp(lAng, Math.atan2(fx, fz), Math.min(1, dt * 8)); }
        else { lP.x = luiFixe.x; lP.z = luiFixe.z; lAng = AV.angleLerp(lAng, luiFixe.a, Math.min(1, dt * 4)); }
      }
      lPhase += dt * (4 + v * 1.6); var s = Math.sin(lPhase), k = Math.min(1, v / 4);
      var assis = luiFixe && luiFixe.assis;
      g.position.set(lP.x, assis ? -0.8 * 1.04 + 0.02 : Math.abs(Math.cos(lPhase)) * 0.05 * k + (luiDanse && v < 0.2 ? temps.saut * 0.12 : 0), lP.z); g.rotation.y = lAng;
      if (assis) { lui.jambes[0].rotation.set(-0.5, 0, 0.05); lui.jambes[1].rotation.set(-0.35, 0, -0.05); }
      else { lui.jambes[0].rotation.set(s * 0.8 * k, 0, 0); lui.jambes[1].rotation.set(-s * 0.8 * k, 0, 0); }
      if (luiDanse && v < 0.2) { var bb = temps.bras; lui.bras[0].rotation.set(-2.6 + bb * 0.4, 0, -0.3); lui.bras[1].rotation.set(luiVerre ? -1.0 : -2.6 + bb * 0.4, 0, 0.3); }
      else if (assis) { lui.bras[0].rotation.set(-0.3, 0, -0.35); lui.bras[1].rotation.set(luiFixe.bras || -0.3, 0, luiFixe.bras ? 0.9 : 0.35); }
      else { lui.bras[0].rotation.set(-s * 0.7 * k, 0, -0.08); lui.bras[1].rotation.set(luiVerre ? -1.0 : (luiParle > 0 ? -0.9 + Math.sin(t * 6) * 0.3 : s * 0.7 * k), 0, 0.08); }
      lui.tete.rotation.x = luiParle > 0 ? Math.sin(t * 9) * 0.05 : 0;
    }

    // ---------- Dialogues ----------
    var api = null, phase = 'cocktails', parole = null, coeurs = [], fini = false, nuit = 0, nuitCible = 0, tPhase = 0;
    var porte = null; // le cocktail qu'Océane a dans la main : { rec, pour, g }
    function dire(t, d) { parole = { texte: t, t: d || 4 }; }
    function pDit(p, t, d) { dire('<b>' + p.nom + ' :</b> ' + t, d || 4.6); p.parle = d || 4.6; }
    function luiDit(t, d) { dire('<b>' + nomLui + ' :</b> ' + t, d || 4.2); luiParle = d || 4.2; }
    function sousTitre() {
      if (!api) return;
      var s = phase === 'cocktails' ? '🍹 ' + nServis + ' / ' + aServir.length + ' cocktails servis' :
              phase === 'trinquer' ? '🥂 ' + nomLui + ' a une surprise pour toi' :
              phase === 'trinque' ? '🥂 Santé !' :
              phase === 'dj' || phase === 'platines' || phase === 'montee' ? '🎧 ' + nomDJ + ' te confie les platines !' :
              phase === 'drop' ? '🔥 DROP !' : phase === 'apres' ? '✨ ' + nomLui + ' t\'attend au bord de la terrasse' : '✨ Joyeux Noël';
      api.titre('Jour ' + cfg.jour + ' · ' + cfg.titre, s);
    }
    function coeur(x, y, z, e) {
      var s = AV.texteSprite(e || auHasard(['❤️', '💕', '✨', '🎶']), { largeur: 0.5 });
      s.position.set(x + (Math.random() - 0.5) * 0.5, y, z + (Math.random() - 0.5) * 0.5); G.add(s); coeurs.push({ s: s, t: 0 });
    }
    function tenir(rec) { // Océane prend un verre dans la main droite
      lacher();
      var J = AV.jeu && AV.jeu.joueur ? AV.jeu.joueur() : null; if (!J) return;
      var g = verre(rec); g.scale.setScalar(1.25); g.position.set(0, -0.7, 0.08); J.parts.brasD.add(g);
      porte = { rec: rec, g: g, pour: null };
    }
    function lacher() {
      if (!porte) return;
      if (porte.g.parent) porte.g.parent.remove(porte.g); AV.detruire(porte.g); porte = null;
    }
    function donnerVerre(p, rec) { // le copain tient son cocktail
      if (p.verre) { p.m.bras[1].remove(p.verre); AV.detruire(p.verre); }
      var g = verre(rec); g.position.set(0, -0.66, 0.06); p.m.bras[1].add(g); p.verre = g;
    }

    // ---------- Prendre les commandes, servir ----------
    function parlerA(p) {
      if (p.commande === 'a_prendre') {
        p.rates = p.rates || 0;
        p.chrono = CHRONO + p.rates * 20; // un peu plus de temps à chaque nouvel essai : jamais bloquée
        p.commande = 'attente'; etiquette(p);
        var r = RECETTES[p.f.cocktail];
        pDit(p, (p.f.commande || 'Tu me ferais un ' + r.nom + ' ? 😍') + ' <i>(' + r.emoji + ' ' + r.nom + ' → bar à cocktails, ⏱ ' + p.chrono + ' s !)</i>', 5.5);
        AV.audio.ping(1.2);
        if (!aide.commande) { aide.commande = true; setTimeout(function () { if (phase === 'cocktails' && !porte) luiDit('Le bar à cocktails, c\'est le chariot en bois, à droite du pool house 🍹', 4.5); }, 5800); }
        return;
      }
      if (p.commande === 'attente' && porte && porte.pour === p) { servir(p); return; }
      if (p.commande === 'attente' && porte) { pDit(p, 'Hmm, ça c\'est pour ' + porte.pour.nom + ' 😄 Moi j\'attends mon ' + RECETTES[p.f.cocktail].nom + ' !', 3.8); return; }
      if (p.commande === 'attente') { pDit(p, 'J\'ai hâte de goûter mon ' + RECETTES[p.f.cocktail].nom + ' ' + RECETTES[p.f.cocktail].emoji, 3.2); return; }
      if (p.dj) { pDit(p, auHasard(p.f.bavard || ['Tu entends cette montée ?! 🎧', 'Je garde le meilleur pour la fin 😎', 'Ça te plaît ? C\'est de la trance, la meilleure musique du monde 🔊']), 3.8); return; }
      pDit(p, auHasard(p.f.bavard || ['Quelle soirée ! 🎉', 'L\'eau est trop bonne 🏊', 'Santé ! 🥂']), 3.6);
    }
    function servir(p) {
      var r = RECETTES[p.f.cocktail];
      lacher(); donnerVerre(p, p.f.cocktail);
      p.commande = 'servi'; etiquette(p); nServis++;
      AV.audio.tchin ? AV.audio.tchin() : AV.audio.ping(1.5); AV.confettis(30);
      var gp = p.m.groupe.position; for (var i = 0; i < 5; i++) coeur(gp.x, 2.1, gp.z, auHasard(['🍹', '✨', '❤️', r.emoji]));
      pDit(p, p.f.merci || 'Trop bon ! Tu es la meilleure barmaid 😍', 4.5);
      if (nServis === 1) setTimeout(function () { AV.audio.trance('plein'); }, 400);
      nuitCible = Math.min(0.75, nServis / aServir.length * 0.75);
      sousTitre();
      if (nServis >= aServir.length) setTimeout(versTrinquer, 4800);
    }

    // ---------- Le bar à cocktails (panneau HTML) ----------
    var ui = document.createElement('div');
    ui.style.cssText = 'position:fixed;z-index:40;left:50%;top:50%;transform:translate(-50%,-50%);display:none;width:min(94vw,620px);max-height:92vh;overflow:auto;' +
      'background:linear-gradient(160deg,rgba(40,24,70,.95),rgba(18,40,80,.95));color:#fff;border-radius:22px;padding:14px 14px 12px;font-family:Nunito,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.45);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)';
    document.body.appendChild(ui);
    var prep = null; // { p, rec, mis: [], shake: 0, pret }
    function panneauOuvert() { return ui.style.display === 'block'; }
    function fermerPanneau() { ui.style.display = 'none'; prep = null; }
    function bouton(txt, css, fn) {
      var b = document.createElement('button'); b.innerHTML = txt;
      b.style.cssText = 'border:0;border-radius:14px;padding:8px 10px;font:800 15px Nunito,sans-serif;cursor:pointer;touch-action:manipulation;' + css;
      b.addEventListener('click', function (e) { e.stopPropagation(); this.blur(); fn(this); }); return b;
    }
    function ouvrirBar() {
      var att = gens.filter(function (q) { return q.commande === 'attente'; });
      if (porte) { luiDit('Tu as déjà un ' + RECETTES[porte.rec].nom + ' à la main… pour ' + porte.pour.nom + ' 😉', 3.5); return; }
      if (!att.length) { luiDit(nServis ? 'Plus personne n\'a commandé… va voir les autres 😄' : 'Personne n\'a encore commandé ! Va voir les copains qui lèvent la main 🙋', 4); return; }
      prep = { p: att[0], rec: att[0].f.cocktail, mis: [], shake: 0, pret: false, glace: false };
      dessinerPanneau(att);
    }
    function dessinerPanneau(att) {
      att = att || gens.filter(function (q) { return q.commande === 'attente'; });
      var r = RECETTES[prep.rec];
      ui.innerHTML = '';
      var haut = document.createElement('div'); haut.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px';
      var ti = document.createElement('div'); ti.style.cssText = 'font:900 20px Nunito,sans-serif'; ti.innerHTML = r.emoji + ' ' + r.nom + ' <span style="font-weight:700;opacity:.8">pour ' + prep.p.nom + '</span>';
      var ch = document.createElement('div'); ch.style.cssText = 'margin-left:auto;padding:4px 10px;border-radius:12px;font:900 17px Nunito,sans-serif;background:rgba(255,255,255,.15)';
      ch.textContent = '⏱ ' + Math.ceil(prep.p.chrono || 0) + ' s'; prep.chronoEl = ch;
      haut.appendChild(ti); haut.appendChild(ch); haut.appendChild(bouton('✕', 'background:rgba(255,255,255,.15);color:#fff', fermerPanneau)); ui.appendChild(haut);
      if (att.length > 1) { // plusieurs commandes en attente : on choisit
        var tabs = document.createElement('div'); tabs.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px';
        att.forEach(function (q) { tabs.appendChild(bouton(RECETTES[q.f.cocktail].emoji + ' ' + q.nom, q === prep.p ? 'background:#ffd24a;color:#2b2340' : 'background:rgba(255,255,255,.14);color:#fff', function () { prep = { p: q, rec: q.f.cocktail, mis: [], shake: 0, pret: false, glace: false }; dessinerPanneau(); })); });
        ui.appendChild(tabs);
      }
      var corps = document.createElement('div'); corps.style.cssText = 'display:flex;gap:12px;align-items:flex-start';
      // le verre (dessiné) + la recette
      var gauche = document.createElement('div'); gauche.style.cssText = 'flex:0 0 130px;text-align:center';
      var cv = document.createElement('canvas'); cv.width = 130; cv.height = 170; gauche.appendChild(cv); prep.cv = cv;
      var rc = document.createElement('div'); rc.style.cssText = 'font:700 13px Nunito,sans-serif;text-align:left;background:rgba(255,255,255,.1);border-radius:12px;padding:6px 8px;margin-top:4px';
      rc.innerHTML = '<b>📋 Recette</b><br>' + r.ingr.map(function (k) { return (prep.mis.indexOf(k) >= 0 ? '✅ ' : '▫️ ') + INGR[k].e + ' ' + INGR[k].n; }).join('<br>') + '<br><span style="opacity:.75">+ 🧊 si tu veux</span>';
      gauche.appendChild(rc); corps.appendChild(gauche);
      var droite = document.createElement('div'); droite.style.cssText = 'flex:1;min-width:0';
      var msg = document.createElement('div'); msg.style.cssText = 'min-height:22px;font:800 14px Nunito,sans-serif;color:#ffe08a;margin-bottom:6px'; droite.appendChild(msg); prep.msg = msg;
      var grille = document.createElement('div'); grille.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px';
      Object.keys(INGR).forEach(function (k) {
        var dedans = prep.mis.indexOf(k) >= 0 || (k === 'glacons' && prep.glace);
        grille.appendChild(bouton('<span style="font-size:22px">' + INGR[k].e + '</span><br><span style="font-size:12px">' + INGR[k].n + '</span>',
          (dedans ? 'background:#5fd08a;color:#12301f;' : 'background:rgba(255,255,255,.92);color:#2b2340;') + 'padding:6px 4px;line-height:1.1' + (prep.pret ? ';opacity:.4' : ''),
          function () { ajouter(k); }));
      });
      droite.appendChild(grille);
      var actions = document.createElement('div'); actions.style.cssText = 'display:flex;gap:8px;margin-top:10px;flex-wrap:wrap';
      actions.appendChild(bouton('↺ Vider', 'background:rgba(255,255,255,.15);color:#fff', function () { prep.mis = []; prep.glace = false; prep.shake = 0; prep.pret = false; dessinerPanneau(); }));
      var complet = r.ingr.every(function (k) { return prep.mis.indexOf(k) >= 0; });
      if (!prep.pret) actions.appendChild(bouton('🍸 Shaker ! ' + (complet ? '(' + prep.shake + '/8)' : ''), complet ? 'background:#ff5fa0;color:#fff;flex:1;font-size:17px' : 'background:rgba(255,255,255,.12);color:#9aa;flex:1', function (b) { secouer(b); }));
      else actions.appendChild(bouton('✅ Servir à ' + prep.p.nom, 'background:#ffd24a;color:#2b2340;flex:1;font-size:17px', function () { var p = prep.p, rec = prep.rec; fermerPanneau(); tenir(rec); porte.pour = p; dire('🍹 Apporte le ' + RECETTES[rec].nom + ' à ' + p.nom + ' !', 4); }));
      droite.appendChild(actions); corps.appendChild(droite); ui.appendChild(corps);
      ui.style.display = 'block';
      dessinerVerre();
    }
    function dessinerVerre(secousse) {
      if (!prep || !prep.cv) return;
      var x = prep.cv.getContext('2d'), w = 130, h = 170, r = RECETTES[prep.rec];
      x.clearRect(0, 0, w, h); x.save();
      if (secousse) x.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6);
      var g0 = 22, g1 = 108, top = 22, bas = 160;
      var n = prep.mis.length, hauteur = (bas - top - 10) * Math.min(1, n / Math.max(3, r.ingr.length));
      if (prep.pret) { var gr = x.createLinearGradient(0, bas, 0, bas - hauteur); gr.addColorStop(0, r.couleur); gr.addColorStop(1, '#ffffff'); x.fillStyle = gr; x.fillRect(g0 + 4, bas - hauteur, g1 - g0 - 8, hauteur); }
      else {
        var hh = hauteur / Math.max(1, n);
        prep.mis.forEach(function (k, i) { x.fillStyle = INGR[k].c; x.globalAlpha = 0.9; x.fillRect(g0 + 4, bas - hh * (i + 1), g1 - g0 - 8, hh + 0.5); });
        x.globalAlpha = 1;
      }
      if (prep.glace) { x.fillStyle = 'rgba(230,248,255,.75)'; [[36, 0], [62, 18], [82, 6], [48, 30]].forEach(function (c) { x.fillRect(c[0], bas - 30 - c[1], 18, 16); }); }
      if (prep.pret) { x.font = '28px serif'; x.fillText(r.deco === 'parasol' ? '⛱️' : r.deco === 'menthe' ? '🌿' : '🍊', 80, top + 18); x.strokeStyle = '#ff3a7a'; x.lineWidth = 4; x.beginPath(); x.moveTo(78, top - 10); x.lineTo(56, bas - 20); x.stroke(); }
      x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 3; x.beginPath(); x.moveTo(g0, top); x.lineTo(g0 + 4, bas); x.lineTo(g1 - 4, bas); x.lineTo(g1, top); x.stroke();
      x.restore();
    }
    function ajouter(k) {
      if (!prep || prep.pret) return;
      var r = RECETTES[prep.rec];
      if (k === 'glacons') { prep.glace = true; AV.audio.clochette ? AV.audio.clochette(0.4) : AV.audio.ping(1.6); dessinerPanneau(); return; }
      if (prep.mis.indexOf(k) >= 0) { prep.msg.textContent = 'Il y en a déjà ! 😄'; return; }
      if (r.ingr.indexOf(k) < 0) {
        AV.audio.erreur(); prep.msg.textContent = 'Oups, pas de ' + INGR[k].n.toLowerCase() + ' dans un ' + r.nom + ' 😅';
        ui.animate && ui.animate([{ transform: 'translate(-50%,-50%) translateX(0)' }, { transform: 'translate(-50%,-50%) translateX(-8px)' }, { transform: 'translate(-50%,-50%) translateX(8px)' }, { transform: 'translate(-50%,-50%) translateX(0)' }], { duration: 260 });
        return;
      }
      prep.mis.push(k); AV.audio.verser(); dessinerPanneau();
    }
    function secouer(b) {
      if (!prep || prep.pret) return;
      var r = RECETTES[prep.rec];
      var manque = r.ingr.filter(function (k) { return prep.mis.indexOf(k) < 0; });
      if (manque.length) { AV.audio.erreur(); prep.msg.textContent = 'Il manque encore : ' + manque.map(function (k) { return INGR[k].e + ' ' + INGR[k].n.toLowerCase(); }).join(', '); return; }
      prep.shake++; AV.audio.shaker(); dessinerVerre(true);
      b.innerHTML = '🍸 Shaker ! (' + prep.shake + '/8)'; prep.msg.textContent = prep.shake < 8 ? 'Secoue, secoue ! 💃' : '';
      b.animate && b.animate([{ transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0)' }], { duration: 120 });
      if (prep.shake >= 8) { prep.pret = true; AV.audio.ping(1.4); setTimeout(function () { AV.audio.ping(1.8); }, 120); dessinerPanneau(); prep.msg.textContent = '✨ Parfait ! Un vrai ' + r.nom + ' de pro'; }
    }
    function clavier(e) { // raccourcis : Échap ferme, Espace secoue
      if (!panneauOuvert()) return;
      if (e.key === 'Escape') { fermerPanneau(); return; }
    }
    window.addEventListener('keydown', clavier);

    var aide = {};

    // ---------- Axel trinque avec elle (« Le Louloute ») ----------
    function versTrinquer() {
      if (phase !== 'cocktails') return;
      phase = 'trinquer'; tPhase = 0; sousTitre(); nuitCible = 0.8;
      luiVerre = verre('louloute'); luiVerre.position.set(0, -0.66, 0.06); lui.bras[1].add(luiVerre);
      luiDit('Et nous deux, alors ? Je t\'ai préparé un cocktail rien que pour toi 😏 Viens trinquer !', 5);
    }
    function trinquer() {
      if (phase !== 'trinquer') return;
      phase = 'trinque'; tenir('louloute'); porte.pour = null;
      AV.audio.tchin ? AV.audio.tchin() : AV.audio.ping(1.5);
      for (var i = 0; i < 8; i++) coeur((lP.x + AV.jeu.joueur().position.x) / 2, 2.0, (lP.z + AV.jeu.joueur().position.z) / 2, auHasard(['❤️', '🥂', '✨']));
      luiDit(cfg.toast || 'Le « Louloute » : prosecco, pêche et grenadine… pétillant et doux, comme toi 😘 Santé !', 5.5);
      setTimeout(function () {
        if (phase !== 'trinque') return;
        phase = 'dj'; sousTitre();
        if (loisP) pDit(loisP, (loisP.f.appel || nomElle + ' !! Viens derrière les platines, c\'est TOI qui lances le drop ! 🎧🔥'), 6);
      }, 5600);
    }

    // ---------- Aux platines : la montée, on tape sur le temps, puis le DROP ----------
    var rui = document.createElement('div');
    rui.style.cssText = 'position:fixed;z-index:40;left:50%;bottom:calc(max(18px, env(safe-area-inset-bottom)) + 8px);transform:translateX(-50%);display:none;text-align:center;font-family:Nunito,sans-serif;color:#fff;pointer-events:none';
    var rTxt = document.createElement('div'); rTxt.style.cssText = 'font:900 19px Nunito,sans-serif;text-shadow:0 2px 8px rgba(0,0,0,.6);margin-bottom:8px;min-height:24px';
    var rBtn = document.createElement('button'); rBtn.textContent = '✋';
    rBtn.style.cssText = 'pointer-events:auto;width:118px;height:118px;border-radius:50%;border:5px solid #fff;background:radial-gradient(circle,#ff5fa0,#7a2aff);color:#fff;font:900 42px Nunito,sans-serif;cursor:pointer;touch-action:manipulation;box-shadow:0 0 30px rgba(255,95,160,.6);transition:transform .06s';
    var rPts = document.createElement('div'); rPts.style.cssText = 'margin-top:8px;font-size:15px;letter-spacing:3px;text-shadow:0 1px 4px rgba(0,0,0,.6)';
    rui.appendChild(rTxt); rui.appendChild(rBtn); rui.appendChild(rPts); document.body.appendChild(rui);
    rBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); frappe(); });
    var R = null, ACCORD = 0.19;
    function seuil() { return !R ? 7 : R.essai > 4 ? 0 : R.essai > 2 ? 3 : R.essai > 1 ? 5 : 7; } // de plus en plus indulgent : jamais bloquée
    function prendrePlatines() {
      if (phase !== 'dj') return;
      phase = 'platines'; sousTitre(); camSaut = true;
      mo.pilote = piloteDJ; // (l'interactif « proche » reste : il se met de côté tout seul pendant les platines)
      rui.style.display = 'block'; rBtn.textContent = '▶'; rTxt.textContent = '✋ Lance la montée quand tu es prête !'; rPts.textContent = '';
      if (loisP) pDit(loisP, 'Quand ça monte, tape sur chaque temps (✋)… et au bout : DROP ! 🔥', 5);
    }
    function lancerMontee(debut) {
      phase = 'montee';
      var h = horloge();
      if (debut == null) { var d0 = AV.audio.trance('montee'); debut = h.audio && d0 != null ? d0 : performance.now() / 1000 + 1.2; }
      R = { debut: debut, audio: h.audio, ok: 0, touche: {}, essai: R ? R.essai + 1 : 1, decide: false, reussi: false, parfait: false, flash: 0, flashC: '#5fd08a' };
      rBtn.textContent = '✋';
    }
    function frappe() {
      AV.audio.init && AV.audio.init();
      if (phase === 'platines') { lancerMontee(); return; }
      if (phase !== 'montee' || !R) return;
      var T = horlogeR();
      var k = (T.t - R.debut) / T.noire, n = Math.round(k);
      rBtn.style.transform = 'scale(.92)'; setTimeout(function () { rBtn.style.transform = ''; }, 90);
      J_frappe = 0.25;
      if (R.reussi && k > 14.8) { if (!R.parfait) { R.parfait = true; R.flash = 0.5; R.flashC = '#ffd24a'; } return; }
      if (n >= 0 && n <= 11 && Math.abs(k - n) * T.noire < ACCORD && !R.touche[n]) { R.touche[n] = true; R.ok++; R.flash = 0.25; R.flashC = '#5fd08a'; }
      else if (k > -0.5 && k < 12) { R.flash = 0.25; R.flashC = '#ff5a5a'; }
    }
    var J_frappe = 0;
    function horlogeR() { // l'horloge choisie au lancement de la montée (musique, ou secours)
      if (R && R.audio) { var T = AV.audio.tranceTemps(); if (T) return { t: T.t, noire: T.noire }; }
      return { t: performance.now() / 1000, noire: NOIRE };
    }
    function majRythme(dt) {
      if (!R || phase !== 'montee') return;
      var T = horlogeR();
      var k = (T.t - R.debut) / T.noire, fr = k - Math.floor(k);
      if (R.flash > 0) R.flash -= dt;
      var pulse = k >= 0 && k < (R.reussi ? 17 : 12) ? Math.pow(1 - fr, 3) : 0;
      rBtn.style.boxShadow = '0 0 ' + (20 + pulse * 50) + 'px ' + (R.flash > 0 ? R.flashC : 'rgba(255,95,160,.7)');
      rBtn.style.borderColor = R.flash > 0 ? R.flashC : '#fff';
      if (k < 0) { rTxt.textContent = '🎶 La montée arrive… ' + Math.ceil(-k); rPts.textContent = ''; return; }
      var pts = ''; for (var i = 0; i < 12; i++) pts += R.touche[i] ? '🟢' : i < k - 0.5 ? '⚪' : '·';
      if (k < 12) { rTxt.textContent = 'Tape sur le temps ! ✋ ' + R.ok + ' / ' + seuil(); rPts.textContent = pts; }
      if (k >= 12 && !R.decide) {
        R.decide = true;
        if (R.ok >= seuil()) { R.reussi = true; AV.audio.trance('drop'); }
        else { var d2 = AV.audio.trance('montee'); R.relance = R.audio && d2 != null ? d2 : R.debut + 16 * T.noire; }
      }
      if (R.decide && R.reussi && k < 16) { var c = 16 - Math.floor(k); rTxt.textContent = c > 1 ? '🔥 ' + (c - 1) + '… prépare-toi !' : '🔥 MAINTENANT : DROP !'; rBtn.textContent = c > 1 ? String(c - 1) : 'DROP'; rBtn.style.fontSize = c > 1 ? '42px' : '30px'; }
      if (R.decide && !R.reussi && k < 16) { rTxt.textContent = 'Presque ! (' + R.ok + ' / ' + seuil() + ') On remet la montée 🔁'; }
      if (k >= 16) { if (R.reussi) lancerDrop(); else lancerMontee(R.relance); }
    }
    var tFeu = 0, sauteurs = [];
    function lancerDrop() {
      phase = 'drop'; tPhase = 0; sousTitre(); nuitCible = 1;
      rTxt.textContent = R && R.parfait ? '🔥 PARFAIT !! 🔥' : '🔥 DROP !! 🔥'; rBtn.textContent = '🔥'; rBtn.style.fontSize = '42px';
      setTimeout(function () { rui.style.display = 'none'; }, 2600);
      lasers.visible = true; AV.confettis(220); AV.audio.acclamations();
      luiFixe = { x: -0.6, z: -5.3, a: Math.PI, marche: true }; luiDanse = true;
      // ceux qui dansent sur la terrasse plongent dans la piscine !
      sauteurs = gens.filter(function (q) { return !q.dj && q.pose === 'debout' && !q.f.resteAuSec; }).slice(0, 4);
      sauteurs.forEach(function (q, i) {
        var best = null, bd = 1e9;
        CONT.forEach(function (c) { var ex = c.x + Math.cos(c.th) * 0.7, ez = c.z + Math.sin(c.th) * 0.7, d = (ex - q.x) * (ex - q.x) + (ez - q.z) * (ez - q.z); if (d < bd) { bd = d; best = c; } });
        var bord = { x: best.x + Math.cos(best.th) * 0.6, z: best.z + Math.sin(best.th) * 0.6 }, dedans = { x: best.x - Math.cos(best.th) * 1.6, z: best.z - Math.sin(best.th) * 1.6 };
        q.saut = { t: -0.6 - i * 0.55, bord: bord, dedans: dedans, x0: q.x, z0: q.z };
        if (q.col) q.col.r = 0;
      });
    }
    function majSauteurs(dt, t) {
      sauteurs.forEach(function (q) {
        var s = q.saut; if (!s || s.fini) return;
        s.t += dt; if (s.t < 0) return;
        var g = q.m.groupe, TR = 1.1, TS = 0.75;
        if (s.t < TR) { // il court jusqu'au bord
          var u = s.t / TR; q.x = AV.lerp(s.x0, s.bord.x, u); q.z = AV.lerp(s.z0, s.bord.z, u);
          q.a = Math.atan2(s.bord.x - s.x0, s.bord.z - s.z0); var w = Math.sin(s.t * 16);
          g.position.set(q.x, Math.abs(w) * 0.06, q.z); g.rotation.y = q.a;
          q.m.jambes[0].rotation.x = w * 0.9; q.m.jambes[1].rotation.x = -w * 0.9;
          q.m.bras[0].rotation.set(-w * 0.8, 0, -0.1); q.m.bras[1].rotation.set(w * 0.8, 0, 0.1);
        } else if (s.t < TR + TS) { // la bombe !
          var v = (s.t - TR) / TS; q.x = AV.lerp(s.bord.x, s.dedans.x, v); q.z = AV.lerp(s.bord.z, s.dedans.z, v);
          g.position.set(q.x, Math.sin(v * Math.PI) * 1.3 - v * 1.25, q.z);
          q.m.jambes[0].rotation.x = -1.6; q.m.jambes[1].rotation.x = -1.6; q.m.bras[0].rotation.set(-0.6, 0, -0.9); q.m.bras[1].rotation.set(-0.6, 0, 0.9);
          q.m.corps.rotation.x = 0.3;
        } else {
          s.fini = true; q.pose = 'nage'; q.m.corps.rotation.x = 0; q.m.jambes.forEach(function (j) { j.rotation.set(0, 0, 0); });
          eclabousser(q.x, q.z, 16);
          if (q.verre) q.verre.visible = false;
        }
      });
    }
    // la caméra des platines : depuis le fond du pool house, on voit Océane, le bar, la piscine et le ciel (comme sur les photos)
    var vCam = new THREE.Vector3(), vVise = new THREE.Vector3(), camSaut = false;
    function piloteDJ(dt, e, appui, J, camera, o) {
      J.position.set(DJ.x, 0, DJ.z); J.angle = 0; J.groupe.rotation.y = 0;
      J.ombre.position.set(DJ.x, 0.03, DJ.z);
      if (o.action || o.saut) frappe();
      var b = battement(), pr = J.parts;
      if (J_frappe > 0) J_frappe -= dt;
      pr.jambeG.rotation.x = 0; pr.jambeD.rotation.x = 0;
      pr.corps.position.y = b.saut * 0.05;
      if (phase === 'drop' || phase === 'apres') { pr.brasG.rotation.set(-2.7 + b.bras * 0.4, 0, -0.25); pr.brasD.rotation.set(porte ? -1.0 : -2.7 + b.bras * 0.4, 0, 0.25); }
      else { pr.brasG.rotation.set(-0.9, 0, -0.1); pr.brasD.rotation.set(J_frappe > 0 ? -1.3 : -0.85, 0, 0.1); }
      pr.tete.rotation.x = b.saut * 0.08;
      if (phase === 'drop') { // la caméra sort : le pool house, les lasers, la piscine… et le feu d'artifice derrière
        var u = Math.min(1, tPhase / 14);
        vCam.set(AV.lerp(1.5, 5.5, u), AV.lerp(3.0, 5.2, u), AV.lerp(3.5, 9.5, u));
        vVise.set(-0.5, AV.lerp(2.2, 4.5, u), -7);
        camera.position.lerp(vCam, Math.min(1, dt * (tPhase < 1 ? 6 : 2)));
      } else { // de trois quarts, depuis le fond du pool house : Océane et Loïs aux platines, la piscine devant
        vCam.set(DJ.x + 1.5, 2.6, -10.9); vVise.set(0.2, 0.5, 4);
        if (camSaut) { camera.position.copy(vCam); camSaut = false; } // directement à sa place (sinon elle traverse le toit)
        else camera.position.lerp(vCam, Math.min(1, dt * 3));
      }
      camera.lookAt(vVise);
    }

    // ---------- La fin : au bord de la terrasse avec Axel, feu d'artifice, Joyeux Noël ----------
    var SIT = { x: 0.6, z: 7.18 }, finE = null, ciel3 = null;
    var lFin = new THREE.PointLight('#ffc89a', 0, 6, 1.5); lFin.position.set(SIT.x + 0.5, 2.2, SIT.z - 1.6); G.add(lFin); // une lumière chaude sur eux deux
    function versApres() {
      phase = 'apres'; sousTitre(); lasers.visible = false; luiDanse = false;
      mo.pilote = null;
      if (AV.jeu) { AV.jeu.placer(0.4, -5.2, 0); AV.jeu.camera(0.5, 0.42, 8); }
      // il fait le tour de la piscine par la droite (pas de marche sur l'eau !)
      function etape(x, z, suite) { return { x: x, z: z, a: 0, marche: true, suite: suite }; }
      luiFixe = etape(7.6, -4.4, etape(7.4, 2.6, etape(5.5, 5.9, etape(SIT.x + 0.38, SIT.z - 1.3))));
      AV.audio.trance('plein');
      luiDit('Viens… j\'ai encore un truc à te montrer, au bord de la terrasse ✨', 5);
    }
    function asseoir() {
      if (phase !== 'apres') return;
      phase = 'fin'; sousTitre(); finE = { t: 0, etape: 0 };
      mo.interactifs = [];
      luiFixe = { x: SIT.x + 0.38, z: SIT.z, a: 0, assis: true }; lP.set(luiFixe.x, 0, luiFixe.z);
      AV.audio.trance('calme');
      mo.pilote = piloteFin;
    }
    var LIGNES = null;
    function piloteFin(dt, e, appui, J, camera, o) {
      var pr = J.parts;
      J.position.set(SIT.x - 0.36, -0.6, SIT.z); J.angle = 0; J.groupe.rotation.y = 0; J.ombre.visible = false;
      pr.jambeG.rotation.set(-0.55, 0, 0.04); pr.jambeD.rotation.set(-0.4, 0, -0.04); pr.corps.rotation.x = 0; pr.corps.position.y = 0;
      pr.brasG.rotation.set(-0.35, 0, -0.3); pr.brasD.rotation.set(porte ? -0.9 : -0.35, 0, 0.35);
      pr.tete.rotation.set(finE.etape >= 4 ? -0.15 : -0.08, finE.etape >= 3 ? 0.35 : 0, finE.etape >= 4 ? -0.18 : 0);
      vCam.set(SIT.x + 0.9 + Math.sin(finE.t * 0.05) * 0.6, 2.5, SIT.z - 4.3);
      vVise.set(SIT.x, 2 + Math.min(1, finE.t / 8) * 7, SIT.z + 40);
      camera.position.lerp(vCam, Math.min(1, dt * 2)); camera.lookAt(vVise);
      if (appui && finE.etape < 4 && finE.t > 1.5) finE.prochain = 0; // ✋ : réplique suivante
    }
    function majFin(dt) {
      if (phase !== 'fin' || !finE) return;
      finE.t += dt; if (finE.prochain == null) finE.prochain = 1.6; finE.prochain -= dt;
      LIGNES = LIGNES || cfg.final || [
        'Regarde… le ciel est rien qu\'à nous ce soir ✨',
        '24 jours, 24 souvenirs… et chacun de ces moments avec toi vaut de l\'or ❤',
        'Le plus beau, c\'est que ce n\'est que le début 🥰',
        'Joyeux Noël, ma Louloute 🎄❤'
      ];
      if (Math.random() < dt * (finE.etape >= 3 ? 1.3 : 0.7)) feuArtifice((Math.random() - 0.5) * 60, 18 + Math.random() * 16, 55 + Math.random() * 30, auHasard(['#ff5a8a', '#ffd24a', '#5ad8ff', '#b87aff', '#7aff9a', '#ffffff']), false);
      if (finE.prochain <= 0 && finE.etape < LIGNES.length) {
        luiDit(LIGNES[finE.etape], 5.5); finE.etape++; finE.prochain = 5.2;
        if (finE.etape === LIGNES.length) { // le cœur dans le ciel, « Joyeux Noël »
          feuArtifice(SIT.x, 26, 70, '#ff4f7a', true);
          setTimeout(function () { if (phase === 'fin') feuArtifice(SIT.x, 26, 70.5, '#ffd0dc', true); }, 250);
          ciel3 = AV.texteSprite(cfg.texteCiel || 'Joyeux Noël ❤', { taille: 256, largeur: 44, echelle: 0.26, couleur: '#ffe8a8', contour: '#7a3a1a' });
          ciel3.position.set(SIT.x, 40, 78); ciel3.material.opacity = 0; G.add(ciel3);
        }
      }
      if (ciel3 && ciel3.material.opacity < 1) ciel3.material.opacity = Math.min(1, ciel3.material.opacity + dt * 0.5);
      if (finE.etape >= LIGNES.length && !finE.bisou && finE.prochain < 2.2) {
        finE.bisou = true; luiFixe.a = -0.9; luiFixe.bras = -1.2; AV.audio.bisou();
        for (var i = 0; i < 10; i++) coeur(SIT.x, 1.2 + i * 0.05, SIT.z, auHasard(['❤️', '💕', '💖']));
        setTimeout(function () { if (api && !fini) { fini = true; api.trouver(); } }, 3200);
      }
    }

    // ---------- L'interactif « proche » : la personne la plus proche, le bar, Axel, les platines… ----------
    var itProche = { x: 1e6, z: 1e6, rayon: 1.3, texte: '', fn: null };
    mo.interactifs.push(itProche);
    function dist(ax, az, bx, bz) { return Math.sqrt((ax - bx) * (ax - bx) + (az - bz) * (az - bz)); }
    function majProche(jp) {
      itProche.x = 1e6;
      if (panneauOuvert() || phase === 'platines' || phase === 'montee' || phase === 'drop' || phase === 'fin' || phase === 'trinque') return;
      var pre = parole && parole.t > 0 ? parole.texte + '<br>' : '', cand = null;
      if (phase === 'dj' && dist(jp.x, jp.z, DJ.x, DJ.z) < 1.5) cand = { t: '🎧 ✋ Prendre les platines !', fn: prendrePlatines };
      else if (phase === 'apres' && dist(jp.x, jp.z, SIT.x, SIT.z - 1) < 1.8) cand = { t: '✨ ✋ S\'asseoir à côté de ' + nomLui, fn: asseoir };
      else if (phase === 'trinquer' && dist(jp.x, jp.z, lP.x, lP.z) < 2.0) cand = { t: '🥂 ✋ Trinquer avec ' + nomLui, fn: trinquer };
      else if (phase === 'cocktails' && dist(jp.x, jp.z, STATION.x, STATION.z) < 1.9) cand = { t: '🍹 ✋ Préparer un cocktail', fn: ouvrirBar };
      if (!cand) {
        var best = null, bd = 2.2;
        gens.forEach(function (p) { var d = dist(p.x, p.z, jp.x, jp.z), lim = p.pose === 'bouee' ? 2.8 : 2.2; if (d < lim && d < bd + (lim - 2.2)) { bd = d; best = p; } });
        if (best) {
          var tx = best.commande === 'a_prendre' ? '🙋 ✋ Prendre la commande de ' + best.nom :
                   best.commande === 'attente' && porte && porte.pour === best ? '🍹 ✋ Servir son ' + RECETTES[best.f.cocktail].nom + ' à ' + best.nom :
                   '💬 ✋ Discuter avec ' + best.nom;
          cand = { t: tx, fn: function () { parlerA(best); } };
        } else if (dist(lP.x, lP.z, jp.x, jp.z) < 1.9 && phase === 'cocktails') cand = { t: '💡 ✋ Parler à ' + nomLui, fn: coupDePouce };
      }
      if (!cand) return;
      itProche.x = jp.x; itProche.z = jp.z; itProche.texte = pre + cand.t; itProche.fn = cand.fn;
    }
    function coupDePouce() {
      var aPrendre = gens.filter(function (q) { return q.commande === 'a_prendre'; }), att = gens.filter(function (q) { return q.commande === 'attente'; });
      if (porte && porte.pour) luiDit('Ce ' + RECETTES[porte.rec].nom + ', c\'est pour ' + porte.pour.nom + ' 😉', 3.8);
      else if (att.length) luiDit(att[0].nom + ' attend son ' + RECETTES[att[0].f.cocktail].nom + ' ! Le bar à cocktails, c\'est le chariot en bois 🍹', 4.5);
      else if (aPrendre.length) luiDit(aPrendre.map(function (q) { return q.nom; }).join(', ') + ' lève' + (aPrendre.length > 1 ? 'nt' : '') + ' la main 🙋 Va prendre leur commande !', 4.5);
      else luiDit('Quelle soirée… Merci d\'être là ❤', 3.5);
    }
    mo.astuce = function () {
      if (parole && parole.t > 0) return parole.texte;
      if (phase === 'cocktails') return nServis === 0 && !gens.some(function (q) { return q.commande === 'attente'; }) ? '🍹 Ce soir, c\'est toi la barmaid ! Va voir les copains qui lèvent la main 🙋' : (porte ? '🍹 Apporte le ' + RECETTES[porte.rec].nom + ' à ' + (porte.pour ? porte.pour.nom : '…') : null);
      if (phase === 'trinquer') return '🥂 Va trinquer avec ' + nomLui;
      if (phase === 'dj') return '🎧 Passe derrière le bar (par le côté) et prends les platines !';
      if (phase === 'apres') return '✨ Rejoins ' + nomLui + ' au bord de la terrasse, au sud de la piscine';
      return null;
    };

    // ---------- L'horloge de la musique (ou une horloge de secours si le son est coupé / pas débloqué) ----------
    var NOIRE = 60 / 140;
    function horloge() {
      var T = AV.audio.tranceTemps && AV.audio.tranceTemps();
      if (T && T.etat === 'running' && T.section) return { t: T.t, debut: T.debut, noire: T.noire, audio: true };
      var tt = performance.now() / 1000; return { t: tt, debut: 0, noire: NOIRE, audio: false };
    }
    function battement() {
      var h = horloge(), k = (h.t - h.debut) / h.noire; if (k < 0) k = 0;
      var fr = k - Math.floor(k);
      return { k: k, fr: fr, saut: Math.pow(Math.abs(Math.sin(Math.PI * fr)), 0.6) * (phase === 'drop' ? 1.6 : 1), bras: Math.sin(Math.PI * 2 * fr) };
    }

    // ---------- Chaque image ----------
    var cH = new THREE.Color(CIEL.haut), cB = new THREE.Color(CIEL.bas), cF = new THREE.Color(CIEL.brouillard);
    var nH = new THREE.Color(NUIT.haut), nB = new THREE.Color(NUIT.bas), nF = new THREE.Color(NUIT.brouillard), tmpC = new THREE.Color();
    mo.anime(function (dt, t, jp) {
      tPhase += dt;
      if (parole) parole.t -= dt; if (luiParle > 0) luiParle -= dt;
      majProche(jp);
      if (phase === 'cocktails') gens.forEach(function (q) {
        if (q.commande !== 'attente') return;
        q.chrono -= dt;
        if (q.chrono <= 0) { tropTard(q); return; }
        if (Math.ceil(q.chrono) !== q.labelS) etiquette(q);
        if (prep && prep.p === q && prep.chronoEl) { var s = Math.ceil(q.chrono); prep.chronoEl.textContent = '⏱ ' + s + ' s'; prep.chronoEl.style.background = s < 15 ? '#e03a3a' : 'rgba(255,255,255,.15)'; }
      });
      if (panneauOuvert() && dist(jp.x, jp.z, STATION.x, STATION.z) > 3.2) fermerPanneau();
      var b = battement();
      majLui(dt, t, jp, b);
      majRythme(dt);
      majSauteurs(dt, t);
      majFin(dt);
      // le jour tombe au fil des cocktails ; nuit noire pour le drop
      nuit += (nuitCible - nuit) * Math.min(1, dt * 0.35);
      cielM.material.uniforms.haut.value.copy(cH).lerp(nH, nuit); cielM.material.uniforms.bas.value.copy(cB).lerp(nB, Math.min(1, nuit * 1.1));
      if (api && api.scene) { tmpC.copy(cF).lerp(nF, nuit); if (api.scene.fog) api.scene.fog.color.copy(tmpC); if (api.scene.background) api.scene.background.copy(cielM.material.uniforms.bas.value); }
      if (api && phase !== 'fin') api.eclairage(1 - 0.62 * nuit); else if (api) api.eclairage(0.32);
      soleilH.material.opacity = Math.max(0, 0.85 - nuit * 1.4); soleilD.material.opacity = Math.max(0, 1 - nuit * 1.6);
      soleilH.position.y = soleilD.position.y = 20 - nuit * 40;
      etoiles.material.opacity = Math.max(0, nuit - 0.35) * 1.4;
      eauU.t.value = t; eauU.nuit.value = Math.min(1, nuit * 1.3); eauU.pulse.value = phase === 'drop' ? Math.pow(1 - b.fr, 4) : 0;
      lPiscine.intensity = Math.min(1, nuit * 1.4) * (phase === 'fin' ? 0.5 : 1.5);
      lFin.intensity = phase === 'fin' ? 0.9 : 0;
      matFen.emissiveIntensity = Math.min(1, nuit * 1.5) * 0.85;
      ampoules.material.opacity = 0.3 + Math.min(1, nuit * 1.4) * 0.65 + (phase === 'drop' ? Math.pow(1 - b.fr, 3) * 0.3 : 0);
      lPH.intensity = 0.4 + nuit * 0.8;
      led.material.color.setHSL((t * 0.08) % 1, 0.9, 0.55 + (phase === 'drop' ? Math.pow(1 - b.fr, 3) * 0.3 : 0));
      neon.material.opacity = 0.75 + Math.sin(t * 3) * 0.1 + (phase === 'drop' ? Math.pow(1 - b.fr, 3) * 0.2 : 0);
      plateaux.forEach(function (p, i) { p.rotation.y += dt * (i ? 3.4 : 3.1); });
      enceintes.forEach(function (h) { var s = 1 + Math.pow(1 - b.fr, 6) * (phase === 'drop' ? 0.25 : 0.1); h.scale.set(s, 1, s); });
      // les lasers balaient le ciel ; le stroboscope sur les temps
      if (lasers.visible) {
        LAS.forEach(function (L, i) { L.p.rotation.y = Math.sin(t * 0.9 + L.ph) * 0.9; L.p.rotation.x = 0.06 + Math.sin(t * 1.3 + L.ph * 2) * 0.12 - 0.12; L.l.material.opacity = 0.45 + Math.pow(1 - b.fr, 2) * 0.5; });
        lStrobe.intensity = Math.pow(1 - b.fr, 8) * 3; lStrobe.color.setHSL((Math.floor(b.k) * 0.17) % 1, 0.8, 0.6);
      } else lStrobe.intensity = 0;
      // le feu d'artifice du drop
      if (phase === 'drop') {
        tFeu -= dt;
        if (tFeu <= 0) { tFeu = 0.45 + Math.random() * 0.6; feuArtifice((Math.random() - 0.5) * 60, 16 + Math.random() * 16, -30 - Math.random() * 30, auHasard(['#ff5a8a', '#ffd24a', '#5ad8ff', '#b87aff', '#7aff9a']), false); } // tirés depuis la terrasse du haut
        if (tPhase > 14.5) versApres();
      }
      majFeux(dt);
      for (var gI = gerbes.length - 1; gI >= 0; gI--) { var gb = gerbes[gI]; gb.t += dt; gb.vy -= 12 * dt; gb.s.position.x += gb.vx * dt; gb.s.position.z += gb.vz * dt; gb.s.position.y += gb.vy * dt; gb.s.material.opacity = Math.max(0, 0.9 - gb.t); if (gb.s.position.y < -0.2 || gb.t > 1.2) { G.remove(gb.s); AV.detruire(gb.s); gerbes.splice(gI, 1); } }
      // les rideaux du daybed ondulent, les palmes bougent un peu
      rideaux.forEach(function (r) { r.m.rotation.y = Math.sin(t * 0.8 + r.p) * 0.12; });
      palm.userData.palmes.rotation.y = Math.sin(t * 0.5) * 0.03;
      // les copains
      var etiq = !(phase === 'platines' || phase === 'montee' || phase === 'drop' || phase === 'fin');
      gens.forEach(function (p) {
        var m = p.m, g = m.groupe;
        if (p.label) p.label.visible = etiq;
        if (p.parle > 0) p.parle -= dt;
        if (p.saut && !p.saut.fini && p.saut.t >= 0) return; // il est en train de plonger
        if (p.pose === 'bouee') { // Hugo dérive sur sa bouée… et vient au bord quand on a besoin de lui
          var veut = (p.commande === 'a_prendre' || (porte && porte.pour === p)) && dist(jp.x, jp.z, p.x, p.z) < 7;
          var cx, cz;
          if (veut) { var ddx = CP.x - jp.x, ddz = CP.z - jp.z, dd = Math.sqrt(ddx * ddx + ddz * ddz) || 1; cx = jp.x + ddx / dd * 1.6; cz = jp.z + ddz / dd * 1.6; if (!dansPiscine(cx, cz, -0.7)) { cx = AV.lerp(cx, CP.x, 0.3); cz = AV.lerp(cz, CP.z, 0.3); } }
          else { p.ang = (p.ang || 0) + dt * 0.18; cx = BOUEE.x + Math.cos(p.ang) * BOUEE.r; cz = BOUEE.z + Math.sin(p.ang) * BOUEE.r; }
          var mx = cx - p.x, mz = cz - p.z, md = Math.sqrt(mx * mx + mz * mz);
          if (md > 0.05) { var vv = Math.min(md, (veut ? 1.1 : 0.45) * dt); p.x += mx / md * vv; p.z += mz / md * vv; }
          if (!dansPiscine(p.x, p.z, -0.6)) { p.x = AV.lerp(p.x, CP.x, 0.05); p.z = AV.lerp(p.z, CP.z, 0.05); }
          p.a = AV.angleLerp(p.a, veut ? Math.atan2(jp.x - p.x, jp.z - p.z) : Math.atan2(mx, mz), Math.min(1, dt * 1.5));
          var fl = Math.sin(t * 1.7 + p.ph) * 0.04;
          p.bouee.position.set(p.x, -0.12 + fl, p.z); p.bouee.rotation.y = p.a + Math.PI; p.bouee.rotation.z = Math.sin(t * 1.3) * 0.05;
          g.position.set(p.x, 0.15 - 0.8 * m.echelle + fl, p.z); g.rotation.y = p.a;
          m.bras[0].rotation.set(-0.3, 0, -0.5); m.bras[1].rotation.set(p.verre ? -1.0 : (p.parle > 0 ? -1.6 + Math.sin(t * 6) * 0.3 : -0.3), 0, 0.5);
          if (p.commande === 'a_prendre') m.bras[0].rotation.set(-2.9 + Math.sin(t * 5) * 0.15, 0, -0.2);
          return;
        }
        if (p.pose === 'nage') { // dans l'eau : la tête et les bras qui dépassent, on danse quand même
          g.position.set(p.x, -1.05 + Math.sin(t * 2 + p.ph) * 0.05 + (phase === 'drop' ? b.saut * 0.12 : 0), p.z); g.rotation.y = AV.angleLerp(g.rotation.y, Math.atan2(-p.x, -6 - p.z), dt * 2);
          m.bras[0].rotation.set(-2.7 + b.bras * 0.3, 0, -0.3); m.bras[1].rotation.set(-2.7 - b.bras * 0.3, 0, 0.3);
          return;
        }
        var dx = jp.x - p.x, dz = jp.z - p.z, d = Math.sqrt(dx * dx + dz * dz), cible = 0;
        if (d < 5 && phase !== 'drop') { cible = Math.atan2(dx, dz) - p.a; cible = Math.atan2(Math.sin(cible), Math.cos(cible)); cible = Math.max(-0.95, Math.min(0.95, cible)); }
        m.tete.rotation.y = AV.lerp(m.tete.rotation.y, cible, Math.min(1, dt * 4));
        m.tete.rotation.x = p.parle > 0 ? Math.sin(t * 9 + p.ph) * 0.05 : (p.danse ? b.saut * 0.06 : 0);
        var danse = p.danse || (phase === 'drop' && p.pose === 'debout');
        var brasLeve = p.commande === 'a_prendre';
        if (p.dj) { // Loïs aux platines : une main sur le contrôleur, l'autre en l'air sur les temps
          g.position.y = b.saut * 0.04;
          m.bras[0].rotation.set(-0.95 + Math.sin(t * 7) * 0.08, 0, -0.1);
          m.bras[1].rotation.set(phase === 'drop' ? -2.8 + b.bras * 0.3 : (Math.floor(b.k / 4) % 2 ? -2.6 + b.bras * 0.3 : -0.9), 0, 0.2);
          m.corps.rotation.z = Math.sin(t * Math.PI * 140 / 60 / 2) * 0.05;
          return;
        }
        if (p.pose === 'debout') {
          g.position.y = danse ? b.saut * (phase === 'drop' ? 0.18 : 0.06) : 0;
          m.corps.rotation.z = danse ? Math.sin(b.k * Math.PI) * 0.06 : 0;
          if (danse && phase === 'drop') { m.bras[0].rotation.set(-2.7 + b.bras * 0.35, 0, -0.3); m.bras[1].rotation.set(p.verre ? -1.0 : -2.7 - b.bras * 0.35, 0, 0.3); }
          else if (danse) { m.bras[0].rotation.set(brasLeve ? -2.9 : -0.6 + b.bras * 0.5, 0, -0.25); m.bras[1].rotation.set(p.verre ? -1.0 : -0.6 - b.bras * 0.5, 0, 0.25); }
          else { m.bras[0].rotation.set(brasLeve ? -2.9 + Math.sin(t * 5) * 0.15 : 0, 0, -0.08); m.bras[1].rotation.set(p.verre ? -1.0 : (p.parle > 0 ? -0.9 + Math.sin(t * 6) * 0.3 : 0), 0, 0.08); }
          if (danse) { m.jambes[0].rotation.x = b.saut * 0.25; m.jambes[1].rotation.x = -b.saut * 0.1; }
        } else { // assis, au bord, allongé
          m.bras[0].rotation.set(brasLeve ? -2.9 + Math.sin(t * 5) * 0.15 : (p.pose === 'allonge' ? -0.2 : -0.4), 0, -0.2);
          m.bras[1].rotation.set(p.verre ? -1.0 : (p.parle > 0 ? -1.2 + Math.sin(t * 6) * 0.3 : -0.4), 0, 0.2);
          if (p.pose === 'bord') { m.jambes[0].rotation.x = -0.4 + Math.sin(t * 2 + p.ph) * 0.15; m.jambes[1].rotation.x = -0.5 - Math.sin(t * 2 + p.ph) * 0.15; }
        }
      });
      // Océane tient son verre bien droit
      if (porte && !mo.pilote && AV.jeu) { var J = AV.jeu.joueur(); J.parts.brasD.rotation.x = -0.95; J.parts.brasD.rotation.z = 0.1; }
      // petites notes et cœurs qui s'envolent
      if ((phase === 'drop' || nServis > 0) && Math.random() < dt * (phase === 'drop' ? 4 : 0.6)) coeur(auHasard([-1.5, 0, 1.5]), 2.2, -4.6, auHasard(['🎵', '🎶', '🔊']));
      for (var c = coeurs.length - 1; c >= 0; c--) { var h = coeurs[c]; h.t += dt; h.s.position.y += dt * 0.5; h.s.material.opacity = Math.max(0, 1 - h.t / 2.2); if (h.t > 2.2) { G.remove(h.s); AV.detruire(h.s); coeurs.splice(c, 1); } }
    });
    // le toit du pool house s'efface quand on y entre (vue de dessus)
    var oToit = 1;
    mo.surCamera = function (camera) {
      cielM.position.copy(camera.position); etoiles.position.copy(camera.position);
      var J = AV.jeu && AV.jeu.joueur ? AV.jeu.joueur().position : { x: 0, z: 0 };
      var dedans = J.z < PH.z1 + 0.2 && J.z > PH.z0 && J.x > PH.x0 && J.x < PH.x1, cp0 = camera.position;
      var audessus = cp0.y > PH.h && cp0.z < PH.z1 + 0.6 && cp0.z > PH.z0 - 0.6 && cp0.x > PH.x0 - 0.6 && cp0.x < PH.x1 + 0.6;
      var cible = (dedans && cp0.y > PH.h - 0.05) || audessus ? 0.12 : 1;
      oToit += (cible - oToit) * 0.2;
      mToit.forEach(function (m) { m.material.opacity = oToit; m.material.depthWrite = oToit > 0.9; m.visible = oToit > 0.03; });
      spots.forEach(function (s) { s.visible = oToit > 0.5; });
      // les palmes du palmier disparaissent si la caméra passe dedans
      var cp = camera.position, pdx = cp.x - PALM.x, pdy = cp.y - 4.7, pdz = cp.z - PALM.z;
      palm.userData.palmes.visible = pdx * pdx + pdy * pdy + pdz * pdz > 2.9 * 2.9;
    };
    mo.debut = function (a) {
      api = a; sousTitre();
      if (AV.jeu) AV.jeu.camera(0, 0.36, 7.8);
      AV.audio.trance('intro');
      setTimeout(function () { if (phase === 'cocktails' && nServis === 0) luiDit('Bienvenue à la soirée piscine ! ' + nomDJ + ' est aux platines 🎧 Et ce soir… la barmaid, c\'est toi 😏🍹', 6); }, 900);
    };
    mo.nettoyer = function () {
      phase = 'parti'; fermerPanneau(); lacher();
      window.removeEventListener('keydown', clavier);
      if (ui.parentNode) ui.parentNode.removeChild(ui);
      if (rui.parentNode) rui.parentNode.removeChild(rui);
      AV.audio.trance('off');
      if (AV.jeu) { var J = AV.jeu.joueur(); J.ombre.visible = true; J.parts.corps.position.y = 0; J.parts.tete.rotation.set(0, 0, 0); J.parts.brasD.rotation.set(0, 0, 0.15); J.parts.brasG.rotation.set(0, 0, -0.15); }
    };
    mo.debug = {
      etat: function () { return { phase: phase, servis: nServis + '/' + aServir.length, nuit: +nuit.toFixed(2), porte: porte ? porte.rec : null, R: R ? { ok: R.ok, essai: R.essai, reussi: R.reussi } : null, gens: gens.map(function (q) { return q.nom + ':' + (q.commande || '-'); }) }; },
      commander: function () { gens.forEach(function (q) { if (q.commande === 'a_prendre') parlerA(q); }); },
      bar: function () { if (AV.jeu) AV.jeu.placer(STATION.x, STATION.z + 1.1, Math.PI); ouvrirBar(); },
      preparer: function () { if (!prep) return false; RECETTES[prep.rec].ingr.forEach(ajouter); for (var i = 0; i < 8; i++) secouer(document.createElement('button')); return prep && prep.pret; },
      servirTout: function () { gens.forEach(function (q) { if (q.commande === 'a_prendre') { q.commande = 'attente'; } if (q.commande === 'attente') { tenir(q.f.cocktail); porte.pour = q; servir(q); } }); },
      trinquer: function () { if (phase === 'cocktails') { nServis = aServir.length; versTrinquer(); } trinquer(); },
      dj: function () { if (phase !== 'dj') { phase = 'dj'; } if (AV.jeu) AV.jeu.placer(DJ.x, DJ.z, 0); prendrePlatines(); },
      montee: function () { lancerMontee(); }, frappe: frappe,
      reussir: function () { if (R) { R.ok = 12; } },
      drop: function () { lancerDrop(); }, apres: function () { versApres(); }, asseoir: function () { if (phase !== 'apres') versApres(); asseoir(); },
      nuit: function (k) { nuitCible = nuit = k; }
    };
    return mo;
  };
})(window.AV);
