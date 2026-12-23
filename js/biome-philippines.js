/* Biome « philippines » : le 25 décembre. On y va par l'hydravion amarré au village (visible seulement ce jour-là).
   1. le vol : les nuages, l'eau turquoise, l'atterrissage devant l'île (✋ pour passer) ;
   2. la plage : il l'attend au bout du ponton → câlin de retrouvailles ;
   3. le bateau (une « bangka », le bateau à balanciers philippin) : elle prend la barre, des dauphins l'accompagnent ;
   4. sous l'eau : nager à côté des 3 requins-baleines (la maman, le géant, le petit), puis main dans la main → la surprise.
   Fournit aussi AV.deco.hydravion et AV.deco.ponton, utilisés par le village (js/biomes.js). */
window.AV = window.AV || {};
(function (AV) {
  'use strict';

  var CIEL = { haut: '#2f86dc', bas: '#d3f0ff', brouillard: '#cdebf7', hemi: ['#ffffff', '#a89a72', 0.68], soleil: ['#fff1d2', 0.82, [35, 55, 30]] };
  var MER = { haut: '#7fe6ee', bas: '#0a4a7c', fog: '#1273a6' };
  AV.audio.themes.philippines = { base: 62, gamme: [0, 2, 4, 7, 9, 12, 14, 16], tempo: 98, onde: 'triangle', grelots: true };
  AV.audio.themes.requins = { base: 55, gamme: [0, 2, 4, 7, 9, 11, 14, 16, 19], tempo: 50, onde: 'sine', grelots: true };

  function lisse(a, b, v) { var t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }
  function auHasard(l) { return l[Math.floor(Math.random() * l.length)]; }
  function borne(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function boite(g, l, h, p, c, x, y, z, ombre) { var m = AV.maille(new THREE.BoxGeometry(l, h, p), c, ombre); m.position.set(x, y, z); g.add(m); return m; }
  function cyl(g, r1, r2, h, c, x, y, z, n) { var m = AV.maille(new THREE.CylinderGeometry(r1, r2, h, n || 7), c); m.position.set(x, y, z); g.add(m); return m; }

  // ---------- Volume « lofté » : sections [z, demi-largeur, haut, bas] de l'avant (z+) vers l'arrière ----------
  function loft(st, n, uv) {
    var P = [], U = [], I = [], i, k;
    for (i = 0; i < st.length; i++) for (k = 0; k <= n; k++) {
      var f = k / n * Math.PI * 2, s = st[i], yc = (s[2] + s[3]) / 2, yh = (s[2] - s[3]) / 2;
      P.push(s[1] * Math.sin(f), yc - yh * Math.cos(f), s[0]);
      U.push(uv ? uv(s[0]) : i / (st.length - 1), k / n);
    }
    for (i = 0; i < st.length - 1; i++) for (k = 0; k < n; k++) { var a = i * (n + 1) + k, c = a + n + 1; I.push(a, c, a + 1, a + 1, c, c + 1); }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I); g.computeVertexNormals();
    return g;
  }

  // =====================================================================
  //  L'hydravion « Louloute Airlines » (nez vers +z, ligne de flottaison à y = 0)
  // =====================================================================
  AV.deco.hydravion = function () {
    var g = new THREE.Group(), blanc = '#fbf6ec', corail = '#ff6f61', bleu = '#2f7fc4', gris = '#c9d2da';
    // coque : le nez + le bas de la cabine, puis la queue
    g.add(AV.maille(loft([[3.35, 0.3, 1.95, 1.4], [3.0, 0.52, 2.08, 1.2], [2.1, 0.74, 2.12, 1.05], [0.6, 0.8, 2.12, 1.0], [-1.1, 0.78, 2.12, 1.02]], 12), blanc));
    g.add(AV.maille(loft([[-1.0, 0.76, 2.98, 1.02], [-2.4, 0.56, 2.86, 1.3], [-4.0, 0.3, 2.68, 1.8], [-5.3, 0.1, 2.56, 2.2]], 12), blanc));
    var cloison = AV.maille(new THREE.CircleGeometry(0.74, 14), gris); cloison.position.set(0, 2.0, -1.0); g.add(cloison);
    [-1, 1].forEach(function (s) { boite(g, 0.04, 0.16, 3.9, corail, s * 0.79, 1.72, 0.7, false).scale.set(1, 1, 0.85); });
    // cabine vitrée
    [[-0.62, 1.85], [0.62, 1.85], [-0.66, 0.45], [0.66, 0.45]].forEach(function (p) { boite(g, 0.06, 0.9, 0.06, blanc, p[0], 2.5, p[1]); });
    var vitre = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.86, 2.85), new THREE.MeshPhongMaterial({ color: '#bfe9ff', transparent: true, opacity: 0.22, shininess: 120, depthWrite: false }));
    vitre.position.set(0, 2.5, 0.42); g.add(vitre);
    boite(g, 1.44, 0.12, 3.1, blanc, 0, 2.98, 0.42);
    // ailes hautes, haubans, empennage
    boite(g, 12.6, 0.17, 1.75, blanc, 0, 3.12, 0.55);
    [-1, 1].forEach(function (s) {
      boite(g, 1.5, 0.19, 1.78, corail, s * 5.6, 3.12, 0.55);
      var h = boite(g, 0.09, 2.75, 0.16, gris, s * 1.75, 2.35, 0.55); h.rotation.z = -s * 0.98;
      var feu = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), AV.matBrillant(s > 0 ? '#ff5a5a' : '#5aff8a', 1)); feu.position.set(s * 6.35, 3.12, 0.9); g.add(feu);
    });
    boite(g, 4.2, 0.1, 0.95, blanc, 0, 2.62, -4.75);
    [-1, 1].forEach(function (s) { boite(g, 0.6, 0.12, 0.97, corail, s * 1.85, 2.62, -4.75); });
    var der = new THREE.Shape(); der.moveTo(0, 0); der.lineTo(1.75, 0); der.lineTo(1.95, 1.75); der.lineTo(1.2, 1.75); der.lineTo(0, 0);
    var derive = AV.maille(new THREE.ExtrudeGeometry(der, { depth: 0.1, bevelEnabled: false }), corail); derive.rotation.y = Math.PI / 2; derive.position.set(-0.05, 2.6, -3.6); g.add(derive);
    var coeur = AV.texteSprite('❤️', { largeur: 1.3 }); coeur.position.set(0, 3.75, -4.95); g.add(coeur);
    // flotteurs
    [-1, 1].forEach(function (s) {
      var fl = AV.maille(loft([[3.3, 0.06, 0.5, 0.36], [2.7, 0.3, 0.52, 0.0], [1.4, 0.38, 0.48, -0.22], [-0.6, 0.38, 0.46, -0.24], [-2.6, 0.24, 0.42, 0.0], [-3.3, 0.06, 0.4, 0.26]], 8), bleu); fl.position.x = s * 1.5; g.add(fl);
      [1.5, -0.7].forEach(function (z) { var j = boite(g, 0.09, 1.25, 0.12, gris, s * 1.12, 0.85, z); j.rotation.z = s * 0.62; });
    });
    [1.5, -0.7].forEach(function (z) { boite(g, 3.0, 0.08, 0.1, gris, 0, 0.45, z); });
    // hélice
    var helice = new THREE.Group(); helice.position.set(0, 1.68, 3.42); g.add(helice);
    var cone = AV.maille(new THREE.ConeGeometry(0.3, 0.5, 10), corail); cone.rotation.x = Math.PI / 2; cone.position.z = 0.18; helice.add(cone);
    for (var i = 0; i < 3; i++) { var pv = new THREE.Group(); pv.rotation.z = i * Math.PI * 2 / 3; boite(pv, 0.17, 1.15, 0.05, '#3a4048', 0, 0.62, 0.04); helice.add(pv); }
    var flou = new THREE.Mesh(new THREE.CircleGeometry(1.2, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); flou.position.z = 0.06; helice.add(flou);
    // le nom de la compagnie sur les flancs
    var c = document.createElement('canvas'); c.width = 512; c.height = 96; var x = c.getContext('2d');
    x.font = '700 64px Caveat, Nunito, cursive'; x.fillStyle = corail; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Louloute Airlines ❤', 256, 50);
    var nomTex = new THREE.CanvasTexture(c);
    [-1, 1].forEach(function (s) {
      var p = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.5), new THREE.MeshBasicMaterial({ map: nomTex, transparent: true, depthWrite: false }));
      p.position.set(s * 0.62, 2.22, -2.35); p.rotation.y = s * (Math.PI / 2 + 0.14); g.add(p);
    });
    // le pilote : un quokka de Perth, en bonnet de Noël
    var pilote = new AV.Animal('quokka'); pilote.groupe.position.set(0, 1.72, 1.15); pilote.groupe.scale.multiplyScalar(0.95); g.add(pilote.groupe);
    var bonnet = AV.bonnetNoel(0.9); bonnet.position.set(0, 0.2, 0); pilote.m.tete.add(bonnet);
    g.userData.rayon = 2.4;
    g.userData.pilote = pilote;
    g.userData.tourner = function (dt, k) { helice.rotation.z += dt * 26 * k; flou.material.opacity = 0.2 * k; };
    return g;
  };

  // Ponton de bois : longueur le long de z (centré), dessus à y = 0
  AV.deco.ponton = function (long, larg, prof) {
    var F = new AV.Fusion(), g = new THREE.Group(), n = Math.round(long / 0.42), i;
    for (i = 0; i < n; i++) boite(g, larg + (i % 3 === 0 ? 0.12 : 0), 0.1, 0.36, ['#b98d5c', '#a97e50', '#c39a69'][i % 3], 0, -0.05, -long / 2 + (i + 0.5) * long / n);
    for (i = 0; i <= Math.round(long / 3.2); i++) [-1, 1].forEach(function (s) { cyl(g, 0.11, 0.13, prof + 0.75, '#7d5d3c', s * (larg / 2 + 0.05), 0.7 - (prof + 0.75) / 2, -long / 2 + 0.3 + i * (long - 0.6) / Math.round(long / 3.2), 6); });
    F.ajouter(g); var m = F.maille(); m.castShadow = m.receiveShadow = true; AV.detruire(g);
    return m;
  };

  // =====================================================================
  //  Le requin-baleine
  // =====================================================================
  function peauRequin() {
    var c = document.createElement('canvas'); c.width = 1024; c.height = 512; var x = c.getContext('2d'), r = AV.rng(77), i, j;
    var gr = x.createLinearGradient(0, 0, 0, 512);
    [[0, '#f2f6f7'], [0.15, '#e3ebee'], [0.23, '#6c8698'], [0.36, '#48627a'], [0.5, '#3a5268'], [0.64, '#48627a'], [0.77, '#6c8698'], [0.85, '#e3ebee'], [1, '#f2f6f7']].forEach(function (s) { gr.addColorStop(s[0], s[1]); });
    x.fillStyle = gr; x.fillRect(0, 0, 1024, 512);
    x.strokeStyle = 'rgba(214,230,238,.34)'; x.lineWidth = 4;
    [0.5, 0.415, 0.585, 0.33, 0.67].forEach(function (v) { x.beginPath(); x.moveTo(60, v * 512); x.lineTo(820, v * 512); x.stroke(); }); // carènes du dos
    x.fillStyle = 'rgba(236,245,249,.9)';
    for (i = 0; i < 18; i++) { // le damier : bandes claires et rangées de points
      var px = 40 + i * 42;
      x.fillStyle = 'rgba(214,230,238,.3)'; x.fillRect(px, 118, 5, 276);
      x.fillStyle = 'rgba(238,246,250,.92)';
      for (j = 0; j < 9; j++) { x.beginPath(); x.arc(px + 23 + (r() - 0.5) * 7, 130 + j * 31.5 + (r() - 0.5) * 7, 4.5 + r() * 3.5, 0, 7); x.fill(); }
    }
    for (i = 0; i < 170; i++) { x.beginPath(); x.arc(810 + r() * 205, 122 + r() * 268, 2 + r() * 2.8, 0, 7); x.fill(); } // la tête : une pluie de petits points
    x.strokeStyle = 'rgba(30,44,58,.75)'; x.lineWidth = 5;
    for (i = 0; i < 5; i++) [150, 316].forEach(function (y) { x.beginPath(); x.moveTo(748 + i * 17, y); x.lineTo(742 + i * 17, y + 46); x.stroke(); }); // ouïes
    x.fillStyle = '#1c2630'; x.fillRect(0, 0, 26, 26); x.fillRect(0, 486, 26, 26); // coin sombre : l'intérieur de la gueule
    return new THREE.CanvasTexture(c);
  }
  function requin(echelle, tex) {
    var st = [[5.0, 0.98, 0.24, -0.2], [4.8, 1.14, 0.38, -0.36], [4.2, 1.25, 0.58, -0.56], [3.2, 1.28, 0.82, -0.74], [1.9, 1.22, 0.99, -0.87], [0.6, 1.1, 1.0, -0.88], [-0.6, 0.93, 0.9, -0.76], [-1.7, 0.7, 0.72, -0.57], [-2.8, 0.45, 0.5, -0.38], [-3.8, 0.24, 0.3, -0.22], [-4.6, 0.12, 0.2, -0.14]];
    var N = 22, g = loft(st, N, function (z) { return borne((z + 5) / 10, 0.004, 0.996); });
    var P = Array.prototype.slice.call(g.attributes.position.array), U = Array.prototype.slice.call(g.attributes.uv.array), I = Array.prototype.slice.call(g.index.array);
    // la gueule, large et entrouverte
    var c0 = P.length / 3; P.push(0, 0.0, 4.35); U.push(0.01, 0.01);
    for (var k = 0; k <= N; k++) { P.push(P[k * 3] * 0.97, P[k * 3 + 1] * 0.9, 4.99); U.push(0.01, 0.01); if (k < N) I.push(c0, c0 + 1 + k, c0 + 2 + k); }
    // nageoires : polygones [x, y, z] avec leurs triangles
    function nageoire(pts, tris) { var b = P.length / 3; pts.forEach(function (p) { P.push(p[0], p[1], p[2]); U.push(borne((p[2] + 5) / 10, 0.05, 0.95), 0.32 + Math.abs(p[0]) * 0.1 + Math.max(0, p[1]) * 0.07); }); tris.forEach(function (t) { I.push(b + t[0], b + t[1], b + t[2]); }); }
    [-1, 1].forEach(function (s) {
      nageoire([[s * 1.05, -0.4, 2.3], [s * 0.98, -0.45, 0.8], [s * 3.2, -1.05, -0.5], [s * 2.35, -0.78, 1.15]], [[0, 3, 1], [3, 2, 1]]);
      nageoire([[s * 0.5, -0.45, -1.7], [s * 0.36, -0.42, -2.3], [s * 0.95, -0.8, -2.6]], [[0, 2, 1]]);
    });
    nageoire([[0, 0.85, -0.5], [0, 0.6, -2.15], [0, 1.95, -2.1], [0, 1.6, -1.35]], [[0, 3, 1], [3, 2, 1]]);
    nageoire([[0, 0.45, -3.0], [0, 0.28, -3.7], [0, 0.95, -3.8]], [[0, 2, 1]]);
    nageoire([[0, 0.17, -4.3], [0, 2.25, -6.2], [0, 0.2, -5.35], [0, -1.2, -5.75], [0, -0.12, -4.3], [0, 1.15, -5.1]], [[0, 5, 2], [5, 1, 2], [0, 2, 4], [4, 2, 3]]);
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I); geo.computeVertexNormals();
    var m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, emissive: '#16384c', emissiveIntensity: 0.45 })), grp = new THREE.Group();
    m.frustumCulled = false; grp.add(m);
    [-1, 1].forEach(function (s) {
      var o = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), AV.mat('#10161c')); o.position.set(s * 1.17, 0.02, 4.5); grp.add(o);
      var e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), AV.matBasique('#ffffff')); e.position.set(s * 1.25, 0.06, 4.54); grp.add(e);
    });
    grp.scale.setScalar(echelle);
    var base = Float32Array.from(P), arr = geo.attributes.position.array, ph = Math.random() * 6;
    return {
      groupe: grp, s: echelle,
      nager: function (dt, vite) { // l'ondulation part de la tête et grandit vers la queue
        ph += dt * (1.5 + vite * 0.35) / Math.sqrt(echelle);
        for (var i = 0; i < base.length; i += 3) { var z = base[i + 2], f = Math.pow((5 - z) / 10, 1.9); arr[i] = base[i] + 0.85 * f * Math.sin(ph + z * 0.42); }
        geo.attributes.position.needsUpdate = true;
      }
    };
  }

  // ---------- Dauphin, tortue ----------
  function dauphin() {
    var g = new THREE.Group();
    g.add(AV.maille(loft([[1.15, 0.03, 0.02, -0.04], [0.85, 0.08, 0.06, -0.08], [0.72, 0.17, 0.2, -0.14], [0.2, 0.25, 0.28, -0.24], [-0.5, 0.18, 0.2, -0.18], [-1.1, 0.05, 0.05, -0.05]], 9), '#6f8ea6'));
    var v = AV.maille(new THREE.SphereGeometry(0.2, 8, 6), '#dfe9ef', false); v.scale.set(0.9, 0.6, 2.6); v.position.set(0, -0.12, 0.15); g.add(v);
    var d = AV.maille(new THREE.ConeGeometry(0.14, 0.35, 4), '#5f7d95'); d.position.set(0, 0.36, -0.05); d.rotation.x = -0.5; d.scale.x = 0.4; g.add(d);
    [-1, 1].forEach(function (s) {
      var q = boite(g, 0.42, 0.04, 0.2, '#5f7d95', s * 0.18, 0.02, -1.2); q.rotation.y = s * 0.5;
      var n = boite(g, 0.4, 0.04, 0.17, '#5f7d95', s * 0.32, -0.12, 0.35); n.rotation.set(0, s * 0.6, -s * 0.5);
      var o = AV.maille(new THREE.SphereGeometry(0.025, 5, 4), '#111', false); o.position.set(s * 0.165, 0.05, 0.72); g.add(o);
    });
    return g;
  }
  function tortue() {
    var g = new THREE.Group(), pattes = [];
    var c = AV.maille(new THREE.SphereGeometry(0.6, 9, 6), '#6b7a3a'); c.scale.set(0.95, 0.42, 1.15); g.add(c);
    var v = AV.maille(new THREE.SphereGeometry(0.56, 9, 6), '#d9cf9a'); v.scale.set(0.9, 0.32, 1.1); v.position.y = -0.07; g.add(v);
    var t = AV.maille(new THREE.IcosahedronGeometry(0.2, 1), '#7d9a5a'); t.position.set(0, 0.03, 0.86); g.add(t);
    [-1, 1].forEach(function (s) {
      var o = AV.maille(new THREE.SphereGeometry(0.035, 5, 4), '#111', false); o.position.set(s * 0.15, 0.09, 0.96); g.add(o);
      [[0.45, 0.4, 0.95], [-0.55, 0.3, 0.5]].forEach(function (p, i) { var pv = new THREE.Group(); pv.position.set(s * 0.42, 0, p[0]); var a = boite(pv, p[2], 0.05, p[1] * 0.8, '#7d9a5a', s * p[2] / 2, 0, -0.1); a.rotation.y = s * 0.5; g.add(pv); pattes.push({ g: pv, s: s, i: i }); });
    });
    return { groupe: g, pattes: pattes };
  }

  // ---------- La bangka (proue vers +z) ----------
  function bangka() {
    var g = new THREE.Group(), n = 14, L = 4.6, P = [], I = [], i;
    for (i = 0; i <= n; i++) {
      var u = 1 - 2 * i / n, au = Math.abs(u), w = 0.66 * Math.pow(1 - Math.pow(au, 2.6), 0.75) + 0.03, h = 0.62 + 0.75 * Math.pow(au, 3.2), b = -0.32 + 0.5 * Math.pow(au, 4);
      P.push(-w, h, u * L, -w * 0.55, b, u * L, w * 0.55, b, u * L, w, h, u * L);
    }
    for (i = 0; i < n; i++) for (var k = 0; k < 3; k++) { var a = i * 4 + k, c = a + 4; I.push(a, c, a + 1, a + 1, c, c + 1); }
    var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I);
    var coque = new THREE.Mesh(AV.facettes(geo), AV.mat('#fdf8ee', { side: THREE.DoubleSide })); coque.castShadow = true; g.add(coque);
    [-1, 1].forEach(function (s) {
      boite(g, 0.05, 0.13, 5.4, '#ff6f61', s * 0.68, 0.56, 0); boite(g, 0.05, 0.1, 5.2, '#2fa7b5', s * 0.655, 0.4, 0);
      var o = AV.maille(new THREE.SphereGeometry(0.1, 8, 6), '#ffffff', false); o.position.set(s * 0.33, 0.72, 3.75); g.add(o); // l'œil peint à la proue
      var p = AV.maille(new THREE.SphereGeometry(0.05, 6, 5), '#1b2340', false); p.position.set(s * 0.39, 0.72, 3.8); g.add(p);
      var ba = cyl(g, 0.1, 0.1, 7.4, '#d9b36a', s * 2.7, 0.08, 0, 8); ba.rotation.x = Math.PI / 2; // balancier en bambou
      [2.2, 0, -2.2].forEach(function (z) {
        var br = cyl(g, 0.06, 0.06, 2.3, '#c99f58', s * 1.65, 0.52, z, 6); br.rotation.z = Math.PI / 2 + s * 0.2;
        cyl(g, 0.045, 0.045, 0.3, '#c99f58', s * 2.7, 0.22, z, 5);
      });
    });
    boite(g, 1.02, 0.06, 5.4, '#b98d5c', 0, 0.12, 0);
    [-2.3, 1.7].forEach(function (z) { boite(g, 1.16, 0.07, 0.42, '#c39a69', 0, 0.5, z); });
    // mât, fanions et lanterne étoilée
    cyl(g, 0.04, 0.05, 2.7, '#8a6a45', 0, 1.6, 2.65, 6);
    var et = parol(0.42, '#ffd24a'); et.position.set(0, 3.1, 2.65); g.add(et);
    for (i = 0; i < 9; i++) { var f = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 3), AV.matBasique(['#ff5a5a', '#ffd24a', '#3fb6e8', '#7dd66a'][i % 4])); f.rotation.x = Math.PI; f.scale.x = 0.3; f.position.set(0, 2.72 - i * 0.12 - Math.sin(i / 8 * Math.PI) * 0.12, 2.75 + i * 0.2); g.add(f); }
    var mot = cyl(g, 0.12, 0.14, 0.4, '#3a4048', 0, 0.85, -4.25, 8); mot.rotation.x = 0.3;
    cyl(g, 0.025, 0.025, 1.3, '#3a4048', 0, 1.0, -3.6, 5).rotation.x = Math.PI / 2 - 0.12; // barre
    return g;
  }

  // Parol : la lanterne étoilée de Noël des Philippines
  function parol(r, couleur) {
    var g = new THREE.Group(), s = new THREE.Shape();
    for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? r * 0.42 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
    var e = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }), AV.matBrillant(couleur, 0.85)); e.position.z = -0.04; g.add(e);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * 0.05, 5, 24), AV.matBrillant('#ffffff', 0.7)));
    [-1, 1].forEach(function (k) { var q = new THREE.Mesh(new THREE.ConeGeometry(r * 0.16, r * 0.75, 5), AV.matBrillant('#ff6fa8', 0.7)); q.rotation.x = Math.PI; q.position.set(k * r * 0.6, -r * 1.25, 0); g.add(q); });
    var h = AV.halo(couleur, r * 5); h.material.opacity = 0.35; g.add(h);
    return g;
  }

  // ---------- Axel ----------
  function axel3D() {
    var g = new THREE.Group(), corps = new THREE.Group(); g.add(corps);
    var peau = '#eec29a', jambes = [], bras = [];
    [-1, 1].forEach(function (s) {
      var j = new THREE.Group(); j.position.set(s * 0.115, 0.78, 0); g.add(j); jambes.push(j);
      boite(j, 0.19, 0.4, 0.21, '#2f6fb5', 0, -0.16, 0); boite(j, 0.13, 0.42, 0.15, peau, 0, -0.52, 0); boite(j, 0.14, 0.07, 0.25, peau, 0, -0.75, 0.04);
      var b = new THREE.Group(); b.position.set(s * 0.29, 1.36, 0); corps.add(b); bras.push(b);
      cyl(b, 0.085, 0.08, 0.24, '#f4f1ea', 0, -0.1, 0, 7); cyl(b, 0.062, 0.055, 0.5, peau, 0, -0.34, 0, 7);
      var m = AV.maille(new THREE.IcosahedronGeometry(0.068, 0), peau); m.position.y = -0.6; b.add(m);
    });
    cyl(corps, 0.22, 0.235, 0.66, '#f4f1ea', 0, 1.1, 0, 10); cyl(corps, 0.075, 0.09, 0.14, peau, 0, 1.45, 0, 7);
    var ep = AV.maille(new THREE.SphereGeometry(0.235, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#f4f1ea'); ep.scale.y = 0.4; ep.position.y = 1.36; corps.add(ep);
    var tete = new THREE.Group(); tete.position.y = 1.64; corps.add(tete);
    tete.add(AV.maille(new THREE.IcosahedronGeometry(0.17, 1), peau));
    AV.avatars.coiffer(tete, 'axel', {});
    // collier de fleurs de sampaguita
    var fleurs = new THREE.Group(); corps.add(fleurs);
    for (var i = 0; i < 16; i++) { var a = i / 16 * Math.PI * 2, f = AV.maille(new THREE.IcosahedronGeometry(0.052, 0), ['#ffffff', '#ff8fb8', '#fff3c4'][i % 3], false); f.position.set(Math.sin(a) * 0.24, 1.36 - (Math.cos(a) + 1) * 0.1, Math.cos(a) * 0.235 + 0.02); fleurs.add(f); }
    return { groupe: g, corps: corps, tete: tete, brasG: bras[0], brasD: bras[1], jambeG: jambes[0], jambeD: jambes[1], fleurs: fleurs, ph: 0 };
  }
  // masque + tuba, pour une tête de rayon r ; palmes au bout des jambes
  function masque(r, couleur) {
    var g = new THREE.Group(), k = r / 0.27;
    boite(g, 0.42 * k, 0.19 * k, 0.1 * k, couleur, 0, 0.03 * k, 0.25 * k);
    var v = new THREE.Mesh(new THREE.BoxGeometry(0.35 * k, 0.13 * k, 0.02), new THREE.MeshPhongMaterial({ color: '#aee9ff', shininess: 120, emissive: '#2f7fa5' })); v.position.set(0, 0.03 * k, 0.305 * k); g.add(v);
    var s = AV.maille(new THREE.TorusGeometry(0.3 * k, 0.022 * k, 5, 18), '#22262b'); s.rotation.x = Math.PI / 2; s.position.y = 0.04 * k; g.add(s);
    cyl(g, 0.028 * k, 0.028 * k, 0.62 * k, couleur, 0.33 * k, 0.3 * k, 0.05 * k, 7); cyl(g, 0.032 * k, 0.032 * k, 0.1 * k, '#ffffff', 0.33 * k, 0.62 * k, 0.05 * k, 7);
    return g;
  }
  function palme(couleur, y) { var g = new THREE.Group(); boite(g, 0.24, 0.52, 0.035, couleur, 0, y - 0.3, 0.02); boite(g, 0.15, 0.14, 0.2, '#22262b', 0, y, 0.03); return g; }

  // =====================================================================
  AV.biomes.philippines = function (cfg) {
    var rng = AV.rng(2525), nomLui = cfg.copain || 'Axel', nomElle = cfg.copine || 'Océane', i, k;
    // ---------- L'île (centre 0,0) ; le ponton et l'hydravion au sud (+z) ----------
    function R(th) { return 46 + 5 * Math.sin(2 * th + 1) + 3 * Math.sin(5 * th); }
    function H(x, z) {
      var d = R(Math.atan2(z, x)) - Math.sqrt(x * x + z * z);
      if (d < 0) return Math.max(-5, d * 0.14) - 0.05;
      return Math.min(1.6, d * 0.11) - 0.05 + lisse(14, 32, d) * 1.1 + lisse(3, 12, d) * 0.12 * Math.sin(x * 0.5) * Math.cos(z * 0.43);
    }
    var PZ1 = 37.5, PZ2 = 60, PY = 0.92; // ponton : z de début / fin, hauteur
    function surPonton(x, z) { return (Math.abs(x) < 1.25 && z > PZ1 - 1.6 && z < PZ2) || (x > -1.3 && x < 7.7 && z > 57 && z < PZ2); }
    function HP(x, z) { var h = H(x, z); return surPonton(x, z) ? Math.max(h, AV.lerp(h, PY, lisse(PZ1 - 1.6, PZ1 + 0.4, z))) : h; }
    var mo = new AV.Monde({
      rayon: 9999, hauteur: HP, surface: 'sable', ciel: CIEL, brouillard: [240, 950], depart: { x: 0, z: 56.5, angle: Math.PI },
      theme: 'philippines', ambiance: 'vagues', autorise: function (x, z) { return HP(x, z) > -0.42; }, surfaceA: function (x, z) { return surPonton(x, z) && z > PZ1 ? 'bois' : H(x, z) < 0 ? 'eau' : 'sable'; }
    });
    mo.loin = 1700; mo.sansAnimal = true; mo.ciel = CIEL;
    var G = mo.groupe, TERRE = new THREE.Group(), FOND = new THREE.Group(); G.add(TERRE, FOND); FOND.visible = false;
    var domeAir = AV.ciel(CIEL.haut, CIEL.bas), domeMer = AV.ciel(MER.haut, MER.bas); TERRE.add(domeAir); FOND.add(domeMer);

    // ---------- La mer : vagues calculées par la carte graphique, turquoise près de l'île ----------
    var uT = { value: 0 };
    var eauMat = new THREE.MeshPhongMaterial({ color: '#ffffff', transparent: true, opacity: 0.88, flatShading: true, shininess: 45, specular: '#1f3a46' });
    eauMat.onBeforeCompile = function (s) {
      s.uniforms.uT = uT;
      s.vertexShader = 'uniform float uT; varying vec2 vMonde;\n' + s.vertexShader.replace('#include <begin_vertex>',
        'vec3 transformed = vec3(position); vec4 mdl = modelMatrix * vec4(position, 1.0); vMonde = mdl.xz;' +
        'transformed.y += sin(mdl.x * 0.31 + uT * 1.25) * 0.13 + cos(mdl.z * 0.37 + uT * 1.05) * 0.13 + sin((mdl.x + mdl.z) * 0.09 + uT * 0.8) * 0.12;');
      s.fragmentShader = 'varying vec2 vMonde;\n' + s.fragmentShader.replace('#include <color_fragment>',
        'float dI = length(vMonde); vec3 lag = vec3(0.20, 0.66, 0.66); vec3 large = vec3(0.04, 0.36, 0.60);' +
        'diffuseColor.rgb = mix(lag, large, smoothstep(50.0, 135.0, dI)); diffuseColor.a = mix(0.6, 0.94, smoothstep(44.0, 90.0, dI));');
    };
    var PAS = 8, mer = new THREE.Mesh(new THREE.PlaneGeometry(960, 960, 120, 120), eauMat); mer.geometry.rotateX(-Math.PI / 2); mer.frustumCulled = false; mer.receiveShadow = true; TERRE.add(mer);
    var large = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000), new THREE.MeshLambertMaterial({ color: '#1273ae' })); large.rotation.x = -Math.PI / 2; large.position.y = -5.4; TERRE.add(large);

    // ---------- Terrain, falaises de calcaire, îles au loin ----------
    TERRE.add(AV.terrain(150, 100, H, function (x, z, y) {
      if (y < -1.5) return AV.outils.varier('#3fb2b4', x, z, 0.05);
      if (y < -0.1) return AV.outils.varier('#d9e4c2', x, z, 0.05);
      if (y < 1.45) return AV.outils.varier('#ecd8aa', x, z, 0.05);
      return AV.outils.varier(Math.sin(x * 0.4) * Math.cos(z * 0.5) > 0.1 ? '#6fa550' : '#82b25e', x, z, 0.12);
    }));
    var F = new AV.Fusion(), tmp = new THREE.MeshLambertMaterial();
    function pose(geo, col, x, y, z, sx, sy, sz, ry, rx, rz) { var o = new THREE.Mesh(AV.facettes(geo), tmp); tmp.color.set(col); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx || 0, ry || 0, rz || 0); F.ajouter(o); o.geometry.dispose(); }
    function karst(x, y, z, l, h) { // piton calcaire coiffé de jungle
      for (var q = 0; q < 4; q++) pose(new THREE.DodecahedronGeometry(1, 0), AV.choisir(rng, ['#a9aca2', '#969b92', '#b9b9ac']), x + (rng() - 0.5) * l * 0.7, y + h * (0.12 + q * 0.18), z + (rng() - 0.5) * l * 0.7, l * (1 - q * 0.17), h * 0.34, l * (1 - q * 0.17), rng() * 3, 0.1, 0.1);
      for (q = 0; q < 5; q++) pose(new THREE.IcosahedronGeometry(1, 0), AV.choisir(rng, ['#3f8a48', '#4f9a50', '#357a42']), x + (rng() - 0.5) * l * 0.9, y + h * (0.62 + rng() * 0.33), z + (rng() - 0.5) * l * 0.9, l * 0.5, h * 0.14, l * 0.5, rng() * 3);
    }
    [[-24, -22, 11, 30], [-6, -33, 13, 38], [15, -27, 10, 27], [29, -12, 8, 19], [-34, -4, 7, 16]].forEach(function (p) { karst(p[0], H(p[0], p[1]) - 1, p[1], p[2], p[3]); });
    for (i = 0; i < 13; i++) {
      var ai = Math.PI / 2 + 0.55 + i / 12 * (Math.PI * 2 - 1.1), di = AV.entre(rng, 230, 560), xi = Math.cos(ai) * di, zi = Math.sin(ai) * di, li = AV.entre(rng, 14, 30);
      pose(new THREE.CylinderGeometry(1, 1.15, 1, 12), '#f1e0b6', xi, 0.1, zi, li * 1.6, 1.2, li * 1.5, 0);
      karst(xi, 0, zi, li * 0.8, AV.entre(rng, 26, 62)); if (rng() < 0.6) karst(xi + li, 0, zi + li * 0.5, li * 0.5, AV.entre(rng, 15, 34));
    }
    // palmiers, paillotes, buissons
    var palmiers = [];
    for (i = 0; i < 260 && palmiers.length < 30; i++) {
      var ap = rng() * Math.PI * 2, dp = R(ap) - AV.entre(rng, 6, 26), xp = Math.cos(ap) * dp, zp = Math.sin(ap) * dp;
      if ((Math.abs(xp) < 5.5 && zp > 14) || (xp > 4 && xp < 31 && zp > 28)) continue;
      if (palmiers.some(function (q) { return Math.hypot(q[0] - xp, q[1] - zp) < 4.2; }) || Math.hypot(xp + 15, zp - 24) < 5 || Math.hypot(xp - 13, zp - 21) < 5) continue;
      palmiers.push([xp, zp]); var pa = AV.outils.palmier(rng, AV.entre(rng, 1.15, 1.7)); F.ajouter(pa, AV.matrice(xp, H(xp, zp) - 0.1, zp, rng() * 6)); AV.detruire(pa);
      mo.colliders.push({ x: xp, z: zp, r: 0.45 });
      if (rng() < 0.6) pose(new THREE.IcosahedronGeometry(1, 0), '#5fa84e', xp + 1.3, H(xp, zp) + 0.3, zp + 0.8, 0.9, 0.6, 0.9, rng() * 3);
    }
    [[-15, 24, 0.55], [13, 21, -0.5]].forEach(function (p) { // bahay kubo : la maison de bambou sur pilotis
      var g = new THREE.Group(), y = H(p[0], p[1]);
      [[-1.7, -1.4], [1.7, -1.4], [-1.7, 1.4], [1.7, 1.4]].forEach(function (q) { cyl(g, 0.11, 0.13, 1.4, '#8a6a45', q[0], 0.6, q[1], 6); });
      boite(g, 4.0, 0.14, 3.4, '#a97e50', 0, 1.25, 0); boite(g, 3.4, 1.7, 2.7, '#d9b878', 0, 2.15, -0.15); boite(g, 0.8, 1.35, 0.08, '#6b4a32', 0.7, 2.0, 1.22); boite(g, 0.9, 0.7, 0.08, '#5b4430', -0.8, 2.3, 1.22);
      for (var b = 0; b < 8; b++) boite(g, 0.05, 1.7, 0.04, '#c09a5a', -1.6 + b * 0.46, 2.15, 1.22);
      var t = AV.maille(new THREE.ConeGeometry(3.3, 1.9, 4), '#b08a50'); t.rotation.y = Math.PI / 4; t.position.y = 3.85; g.add(t); var t2 = AV.maille(new THREE.ConeGeometry(2.2, 1.3, 4), '#9a7642'); t2.rotation.y = Math.PI / 4; t2.position.y = 4.35; g.add(t2);
      for (b = 0; b < 3; b++) boite(g, 1.1, 0.08, 0.3, '#a97e50', 0.7, 0.3 + b * 0.36, 2.35 - b * 0.3);
      F.ajouter(g, AV.matrice(p[0], y, p[1], p[2])); AV.detruire(g); mo.colliders.push({ x: p[0], z: p[1], r: 2.5 });
    });
    // coquillages et étoiles de mer
    for (i = 0; i < 30; i++) { var ac = AV.entre(rng, 0.7, 2.4), dc = R(ac) - AV.entre(rng, 1, 9), xc = Math.cos(ac) * dc, zc = Math.sin(ac) * dc; pose(new THREE.DodecahedronGeometry(1, 0), AV.choisir(rng, ['#ff9a7a', '#ffd9c2', '#ffffff', '#f2b5c4']), xc, H(xc, zc) + 0.03, zc, 0.12, 0.06, 0.12, rng() * 3); }
    var decor = F.maille(); decor.castShadow = decor.receiveShadow = true; decor.frustumCulled = false; TERRE.add(decor);

    // ponton, bannière, lanternes et guirlandes de Noël
    var po = AV.deco.ponton(PZ2 - PZ1 + 0.6, 2.5, 3.4); po.position.set(0, PY, (PZ1 + PZ2) / 2 - 0.3); TERRE.add(po);
    var po2 = AV.deco.ponton(6.5, 3, 3.4); po2.rotation.y = Math.PI / 2; po2.position.set(4.5, PY - 0.005, 58.5); TERRE.add(po2);
    var ban = new THREE.Group(); [-2.6, 2.6].forEach(function (x) { cyl(ban, 0.09, 0.11, 4.3, '#c99f58', x, 2.15, 0, 7); });
    var tissu = AV.outils.panneau('MABUHAY ' + nomElle.toUpperCase() + ' ! 🌴❤️', '#ffd24a', '#c0392b', 5, 0.85); tissu.position.y = 3.75; ban.add(tissu);
    ban.position.set(0, H(0, 36), 36); TERRE.add(ban); mo.colliders.push({ x: -2.6, z: 36, r: 0.2 }, { x: 2.6, z: 36, r: 0.2 });
    var pts = [], couleursP = ['#ffd24a', '#ff6f9f', '#5ad0ff', '#8dff9a', '#ffa04a', '#c39bff'], parols = [];
    [-1, 1].forEach(function (s, iS) {
      var prec = null;
      [34, 28, 22].forEach(function (z, j) {
        var x = s * (4.2 + j * 0.5), y = H(x, z), p = cyl(TERRE, 0.06, 0.08, 3.2, '#8a6a45', x, y + 1.6, z, 6); p.castShadow = true;
        var e = parol(0.5, couleursP[iS * 3 + j]); e.position.set(x, y + 3.5, z); TERRE.add(e); parols.push(e); mo.colliders.push({ x: x, z: z, r: 0.2 });
        if (prec) pts = pts.concat(AV.outils.guirlandeEntre(prec, [x, y + 3.1, z], 16, 0.7)); prec = [x, y + 3.1, z];
      });
    });
    var guir = AV.outils.guirlande(pts, ['#ff5a5a', '#ffd24a', '#5ab0ff', '#7dff9a', '#ff8af0']); guir.material.size = 0.34; TERRE.add(guir);

    // nuages (pour le vol)
    var N = new AV.Fusion();
    for (i = 0; i < 46; i++) {
      var nx = (rng() < 0.5 ? -1 : 1) * AV.entre(rng, 20, 190), nz = AV.entre(rng, 430, 980), ny = AV.entre(rng, 30, 56), ns = AV.entre(rng, 5, 13);
      for (k = 0; k < 4; k++) { var o = new THREE.Mesh(AV.facettes(new THREE.IcosahedronGeometry(1, 1)), tmp); tmp.color.set('#ffffff'); o.position.set(nx + (k - 1.5) * ns * 0.8, ny + (rng() - 0.5) * ns * 0.3, nz + (rng() - 0.5) * ns); o.scale.set(ns * AV.entre(rng, 0.7, 1.1), ns * AV.entre(rng, 0.35, 0.5), ns * AV.entre(rng, 0.6, 0.9)); N.ajouter(o); o.geometry.dispose(); }
    }
    var nuages = N.maille(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#9fb4c8', emissiveIntensity: 0.55 })); nuages.frustumCulled = false; TERRE.add(nuages);
    var mouettes = []; for (i = 0; i < 4; i++) { var mt = AV.outils.mouette(); TERRE.add(mt); mouettes.push(mt); }

    // ---------- Hydravion, bateau, Axel ----------
    var avion = AV.deco.hydravion(); TERRE.add(avion); var AX = 10, AZ = 60;
    mo.colliders.push({ x: AX, z: AZ, r: 2.2 });
    var bateau = bangka(); TERRE.add(bateau);
    var bp = new THREE.Vector3(23.5, 0, 42), ba = 0.19, bv = 0, BUT = new THREE.Vector3(78, 0, 330);
    var ax = axel3D(), aPos = new THREE.Vector3(0, 0, 31.5), aAng = 0, aCol = { x: 0, z: 31.5, r: 0.3 }; G.add(ax.groupe); mo.colliders.push(aCol);
    var dauphins = [0, 1, 2].map(function (n) { var d = dauphin(); d.visible = false; TERRE.add(d); return { g: d, t: -1 - n * 0.7, c: n === 1 ? 1 : -1, d: n }; });
    // au large : la zone des requins-baleines (bouée lumineuse + grandes ombres sous la surface)
    var balise = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 90, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); balise.position.set(BUT.x, 45, BUT.z); balise.visible = false; balise.renderOrder = 3; TERRE.add(balise);
    var formeR = new THREE.Shape(); [[0, 5], [1.1, 4.7], [1.3, 3.2], [1.2, 2.2], [3.1, -0.4], [1.0, 0.9], [0.5, -2.8], [0.15, -4.6], [0.5, -6], [-0.5, -6], [-0.15, -4.6], [-0.5, -2.8], [-1.0, 0.9], [-3.1, -0.4], [-1.2, 2.2], [-1.3, 3.2], [-1.1, 4.7]].forEach(function (p, j) { formeR[j ? 'lineTo' : 'moveTo'](p[0], p[1]); });
    var ombres = [1, 1.35, 0.5].map(function (s, j) {
      var geo = new THREE.ShapeGeometry(formeR); geo.rotateX(Math.PI / 2);
      var m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#06304f', transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide })); m.scale.setScalar(s * 1.15); m.renderOrder = 2; TERRE.add(m); return { m: m, r: [11, 19, 8][j], v: [0.17, -0.11, 0.2][j], ph: j * 2 };
    });

    // ---------- Sous l'eau ----------
    var RF = 58, YF = -26;
    function HF(x, z) { var d = Math.sqrt(x * x + z * z); return YF + 1.6 * Math.sin(x * 0.11) * Math.cos(z * 0.13) + lisse(34, 66, d) * (15 + 4 * Math.sin(Math.atan2(z, x) * 5)); }
    FOND.add(AV.terrain(190, 60, HF, function (x, z, y) { return AV.outils.varier(y > -17 ? '#a8b89a' : '#e8dcb4', x, z, 0.1); }));
    var C = new AV.Fusion(); F = C; // « pose » dessine maintenant dans le récif
    for (i = 0; i < 210; i++) {
      var aR = rng() * Math.PI * 2, dR = AV.entre(rng, 14, 64), xR = Math.cos(aR) * dR, zR = Math.sin(aR) * dR, yR = HF(xR, zR), cR = AV.choisir(rng, ['#ff7f6a', '#ff9fc2', '#ffc857', '#b48be0', '#5fd0b5', '#ff6b8a']), sR = AV.entre(rng, 0.6, 1.9), typ = rng();
      if (typ < 0.35) for (k = 0; k < 5; k++) pose(new THREE.CylinderGeometry(0.08, 0.16, 1, 5), cR, xR + (rng() - 0.5) * sR * 0.7, yR + sR * 0.6, zR + (rng() - 0.5) * sR * 0.7, sR, sR * 1.4, sR, 0, (rng() - 0.5) * 0.9, (rng() - 0.5) * 0.9);
      else if (typ < 0.6) pose(new THREE.IcosahedronGeometry(1, 1), cR, xR, yR + sR * 0.2, zR, sR, sR * 0.7, sR, rng() * 3);
      else if (typ < 0.75) { pose(new THREE.CylinderGeometry(0.12, 0.2, 1, 6), '#c9a27a', xR, yR + sR * 0.4, zR, sR, sR, sR); pose(new THREE.CylinderGeometry(1.1, 0.4, 0.18, 9), cR, xR, yR + sR * 0.95, zR, sR, sR, sR); }
      else pose(new THREE.DodecahedronGeometry(1, 0), '#8f9a94', xR, yR + 0.2, zR, sR * 1.4, sR, sR * 1.2, rng() * 3);
    }
    FOND.add(C.maille());
    // la surface vue d'en dessous et les rayons du soleil
    var cc = document.createElement('canvas'); cc.width = cc.height = 256; var xx = cc.getContext('2d'); xx.fillStyle = '#000'; xx.fillRect(0, 0, 256, 256); xx.lineCap = 'round';
    for (i = 0; i < 90; i++) { var ox = rng() * 256, oy = rng() * 256, rr = 9 + rng() * 17; xx.strokeStyle = 'rgba(255,255,255,' + (0.18 + rng() * 0.4) + ')'; xx.lineWidth = 1.5 + rng() * 3; [-256, 0, 256].forEach(function (a) { [-256, 0, 256].forEach(function (b) { xx.beginPath(); xx.ellipse(ox + a, oy + b, rr, rr * 0.6, i, 0, 7); xx.stroke(); }); }); }
    function reflets(rep) { var t = new THREE.CanvasTexture(cc); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t; }
    function disque() { // la lumière de la surface s'éteint doucement au loin (sinon on voit le bord)
      var g = new THREE.RingGeometry(0.01, 120, 40, 14), p = g.attributes.position, col = new Float32Array(p.count * 3);
      for (var j = 0; j < p.count; j++) { var f = Math.pow(1 - lisse(12, 88, Math.hypot(p.getX(j), p.getY(j))), 1.3); col[j * 3] = 0.8 * f; col[j * 3 + 1] = 0.97 * f; col[j * 3 + 2] = f; }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
    }
    var tex1 = reflets(12), tex2 = reflets(7), surfaces = [[tex1, 0, 0.5], [tex2, 0.25, 0.42]].map(function (q) { var m = new THREE.Mesh(disque(), new THREE.MeshBasicMaterial({ map: q[0], vertexColors: true, transparent: true, opacity: q[2], blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, fog: false })); m.rotation.x = Math.PI / 2; m.position.y = q[1]; FOND.add(m); return m; });
    var rayons = []; for (i = 0; i < 11; i++) { var ry = new THREE.Mesh(new THREE.CylinderGeometry(0.7 + rng(), 2.8 + rng() * 2.6, 30, 10, 1, true), new THREE.MeshBasicMaterial({ color: '#c8f7ff', transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, fog: false })); ry.position.set(AV.entre(rng, -34, 34), -13, AV.entre(rng, -34, 34)); ry.rotation.z = 0.28; FOND.add(ry); rayons.push(ry); }
    var coque = bangka(); coque.position.set(6, 0.1, 5); coque.rotation.y = 0.7; FOND.add(coque);
    // les trois requins-baleines
    var peau = peauRequin(), requins = [
      { nom: 'la maman', art: 'La maman', s: 1.0, r: 17, y: -9, v: 1.9, th: 0.6, sens: 1, fait: '« Les taches d\'un requin-baleine sont uniques, comme une empreinte digitale »' },
      { nom: 'le géant', art: 'Le géant', s: 1.4, r: 28, y: -14.5, v: 2.1, th: 3.4, sens: -1, fait: '« C\'est le plus gros poisson du monde… et il ne mange presque que du plancton »' },
      { nom: 'le petit', art: 'Le petit', s: 0.45, r: 11.5, y: -5.5, v: 1.5, th: 1.6, sens: 1, fait: '« Ici, on l\'appelle le butanding »' }
    ];
    requins.forEach(function (q) { q.m = requin(q.s, peau); FOND.add(q.m.groupe); q.pos = new THREE.Vector3(); q.a = 0; q.jauge = 0; q.ok = false; });
    // bancs de poissons, tortue
    var geoP = new THREE.OctahedronGeometry(0.16, 0); geoP.scale(0.45, 0.9, 1.7);
    var bancs = [['#ffd24a', -8, 14, 0.24], ['#ff8f5a', -13, 23, -0.19], ['#8fe3ff', -5, 19, 0.21]].map(function (b) {
      var m = new THREE.InstancedMesh(geoP, new THREE.MeshLambertMaterial({ color: b[0], emissive: b[0], emissiveIntensity: 0.25 }), 55), l = []; m.frustumCulled = false; FOND.add(m);
      for (var j = 0; j < 55; j++) l.push([(rng() - 0.5) * 5, (rng() - 0.5) * 2.6, (rng() - 0.5) * 0.32, rng() * 6]); return { m: m, l: l, y: b[1], r: b[2], v: b[3] };
    });
    var tor = tortue(); FOND.add(tor.groupe);
    // plancton (autour d'elle), bulles, gouttes
    var NP = 320, pP = new Float32Array(NP * 3); for (i = 0; i < NP * 3; i++) pP[i] = (rng() - 0.5) * 30;
    var gP = new THREE.BufferGeometry(); gP.setAttribute('position', new THREE.BufferAttribute(pP, 3));
    var plancton = new THREE.Points(gP, new THREE.PointsMaterial({ color: '#dffaff', size: 0.07, map: AV.textureRonde(), transparent: true, opacity: 0.6, depthWrite: false })); plancton.frustumCulled = false; FOND.add(plancton);
    function particules(parent, n, taille, couleur) {
      var P = new Float32Array(n * 3), l = [], g = new THREE.BufferGeometry(), nxt = 0; for (var j = 0; j < n; j++) { l.push({ p: new THREE.Vector3(0, -90, 0), v: new THREE.Vector3(), t: 0 }); P[j * 3 + 1] = -90; }
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); var pt = new THREE.Points(g, new THREE.PointsMaterial({ color: couleur, size: taille, map: AV.textureRonde(), transparent: true, depthWrite: false })); pt.frustumCulled = false; pt.renderOrder = 4; parent.add(pt);
      return {
        lancer: function (x, y, z, vx, vy, vz, t) { var q = l[nxt]; nxt = (nxt + 1) % n; q.p.set(x, y, z); q.v.set(vx, vy, vz); q.t = t; },
        maj: function (dt, grav, plafond) { for (var j = 0; j < n; j++) { var q = l[j]; if (q.t > 0) { q.t -= dt; q.v.y += grav * dt; if (grav > 0) { q.v.y = Math.min(q.v.y, 1.6); q.p.x += Math.sin(q.t * 7 + j) * 0.25 * dt; } q.p.addScaledVector(q.v, dt); if (grav > 0 ? q.p.y > plafond : q.p.y < plafond) q.t = 0; } P[j * 3] = q.p.x; P[j * 3 + 1] = q.t > 0 ? q.p.y : -90; P[j * 3 + 2] = q.p.z; } g.attributes.position.needsUpdate = true; }
      };
    }
    var gouttes = particules(TERRE, 220, 0.34, '#f2fdff'), bulles = particules(FOND, 170, 0.17, '#eafcff');

    // ---------- État ----------
    var etat = 'vol', tE = 0, T = 0, api = null, J = null, parole = null, vivant = true, enFondu = false, coeurs = [], tC = 0, fini = false, equipee = false, inactif = 0, dit = {};
    var camL = 0, camT = 0.3, tDrag = 0, regard = new THREE.Vector3(), regardOk = false, mP = null, palmes = [], mA = null;
    var S = { p: new THREE.Vector3(0, -2.2, 0), a: 0.4, t: -0.12, v: 2 }, SA = { p: new THREE.Vector3(-1.8, -2.4, -1), a: 0.4, t: 0 }, elan = 0, tBulle = 1, nbOk = 0, stop = 0;
    var v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3();
    function dire(t, d) { parole = { texte: t, t: d || 3.5 }; }
    function lui(t, d) { dire('💙 ' + nomLui + ' : « ' + t + ' »', d); }
    function aller(e) { etat = e; tE = 0; sousTitre(); }
    function sousTitre() {
      if (!api) return;
      var s = { vol: '✈️ Perth → Philippines', plage: '🏝️ Quelqu\'un t\'attend sur la plage…', calin: '❤', versBateau: '⛵ Suis ' + nomLui + ' jusqu\'au bateau', bateau: '⛵ Cap sur la lumière, au large', arrive: '🤿 Des ombres immenses sous le bateau…', saut: '🤿', plongee: '🦈 Requins-baleines : ' + nbOk + ' / 3', finale: '❤', libre: '❤ Nage encore avec eux si tu veux · 🏠 pour rentrer au village' }[etat];
      api.titre('Jour ' + cfg.jour + ' · ' + cfg.titre, s);
    }
    function fondre(cb) {
      if (enFondu) return; enFondu = true;
      var f = document.getElementById('fondu'); f.classList.add('noir');
      setTimeout(function () { if (!vivant) return; cb(); setTimeout(function () { enFondu = false; if (vivant) f.classList.remove('noir'); }, 220); }, 540);
    }
    function coeurEn(x, y, z, parent) { var c = AV.texteSprite(auHasard(['❤️', '💕', '💗', '💖']), { largeur: 0.75 }); c.position.set(x + (Math.random() - 0.5) * 0.7, y, z + (Math.random() - 0.5) * 0.4); parent.add(c); coeurs.push({ s: c, t: 0, p: parent }); }
    function gerbe(x, z, n, f) { for (var j = 0; j < n; j++) { var a = Math.random() * 6.28, v = f * (0.4 + Math.random()); gouttes.lancer(x + Math.cos(a) * 0.4, 0.2, z + Math.sin(a) * 0.4, Math.cos(a) * v * 0.6, 1.6 + Math.random() * f, Math.sin(a) * v * 0.6, 2); } }
    function pose0(g) { g.rotation.order = 'XYZ'; g.rotation.set(0, g.rotation.y, 0); }
    function membres(dt, qui, v) { // marche d'Axel
      qui.ph += dt * (4 + v * 1.7); var s = Math.sin(qui.ph) * Math.min(1, v / 3);
      qui.jambeG.rotation.x = s * 0.85; qui.jambeD.rotation.x = -s * 0.85; qui.brasG.rotation.set(-s * 0.7, 0, -0.08); qui.brasD.rotation.set(s * 0.7, 0, 0.08); qui.corps.rotation.set(0, 0, 0);
    }

    mo.debut = function (a) {
      api = a; sousTitre(); AV.audio.drone(true); AV.audio.souffle(true);
      document.getElementById('hud-aide-clavier').textContent = 'ZQSD / flèches : bouger · Espace : sauter / accélérer · E : ✋ action · glisser : caméra';
    };
    mo.astuce = function () {
      if (enFondu) return null;
      if (parole && parole.t > 0) return parole.texte;
      var tact = document.body.classList.contains('tactile');
      if (etat === 'vol') return T < 5.4 ? '✈️ « Ici votre capitaine quokka : direction les Philippines, et joyeux Noël ! » 🎄' : T < 11 ? '🏝️ Regarde en bas… l\'eau turquoise, les îles… on y est presque !' : '🌊 On se pose sur l\'eau, accroche-toi !';
      if (etat === 'plage') return tE < 7 ? '🇵🇭 Bienvenue aux Philippines ! Va voir qui t\'attend au bout du ponton…' : null;
      if (etat === 'versBateau') return '⛵ Rejoins ' + nomLui + ' au bateau';
      if (etat === 'bateau') { var d = Math.hypot(BUT.x - bp.x, BUT.z - bp.z); return (tE < 9 ? (tact ? '⛵ Joystick : à toi la barre ! · ' : '⛵ ZQSD / flèches : à toi la barre ! · ') : '⛵ Cap sur la lumière · ') + Math.round(d) + ' m'; }
      if (etat === 'arrive') return '🤿 ✋ Mettre les masques et sauter à l\'eau';
      if (etat === 'plongee') {
        var q = proche(); if (!q) return null;
        if (q.d < 5) return '💙 Tu nages avec ' + q.r.nom + ' ' + '●●●●●●●●'.slice(0, Math.round(q.r.jauge * 8)) + '○○○○○○○○'.slice(0, 8 - Math.round(q.r.jauge * 8));
        if (tE < 9) return tact ? '🤿 Joystick : tourner, monter, descendre · ⤒ : coup de palmes' : '🤿 Flèches : tourner, monter, descendre · Espace : coup de palmes';
        var rel = AV.angleLerp(0, Math.atan2(q.r.pos.x - S.p.x, q.r.pos.z - S.p.z) - S.a, 1), fl = Math.abs(rel) < 0.45 ? '⬆️' : Math.abs(rel) > 2.4 ? '↩️' : rel > 0 ? '⬅️' : '➡️', dy = q.r.pos.y - S.p.y;
        return '🦈 ' + q.r.art + ' : ' + fl + ' ' + Math.round(q.d) + ' m' + (dy < -3 ? ' · plus bas' : dy > 3 ? ' · plus haut' : '');
      }
      return null;
    };

    // ---------- Les étapes à pied (contrôles normaux du jeu) ----------
    function marcher(e) {
      mo.pilote = null; pose0(J.groupe); J.groupe.visible = J.ombre.visible = true; J.parts.tete.rotation.set(0, 0, 0); J.parts.corps.position.set(0, 0, 0); J.parts.corps.rotation.set(0, 0, 0); J.parts.brasG.rotation.set(0, 0, -0.15); J.parts.brasD.rotation.set(0, 0, 0.15); aller(e);
    }
    function debarquer() {
      if (etat !== 'vol') return;
      T = 18; placerAvion(T); AV.audio.drone(false); AV.audio.souffle(false);
      J.groupe.scale.set(1, 1, 1); J.placer(0, 56.5, Math.PI, mo); marcher('plage');
      mo.interactifs = [{ x: aPos.x, z: aPos.z, rayon: 3.8, texte: '✋ Lui sauter dans les bras ❤', fn: function () { mo.interactifs = []; J.vitesse.set(0, 0, 0); regardOk = false; mo.pilote = pilote; aller('calin'); AV.audio.bisou(); } }];
      if (AV.jeu) AV.jeu.camera(Math.PI * 2, 0.3, 6.5);
    }
    function versBateau() {
      J.placer(1.0, 32.2, 0.4, mo); marcher('versBateau'); if (AV.jeu) AV.jeu.camera(Math.PI + 0.5, 0.32, 6.5);
      ax.fleurs.visible = false; J.parts.corps.add(ax.fleurs); ax.fleurs.visible = true; ax.fleurs.scale.set(1.08, 1, 1.08); ax.fleurs.position.set(0, 0.02, 0); // il lui passe le collier de fleurs
      lui('Et maintenant… viens, le bateau nous attend ! ⛵', 5);
      mo.interactifs = [{ x: 22.5, z: 38.5, rayon: 4.6, texte: '⛵ ✋ Monter à bord', fn: function () { mo.interactifs = []; fondre(function () { mo.pilote = pilote; regardOk = false; balise.visible = true; camL = 0; camT = 0.32; AV.audio.drone(true); AV.audio.droneVitesse(0); aller('bateau'); lui('À toi la barre, capitaine ! Vise la lumière, là-bas ✨', 4.5); }); } }];
    }
    function plonger() {
      TERRE.visible = false; FOND.visible = true; balise.visible = false; AV.audio.drone(false); AV.audio.ambiance('riviere'); AV.audio.theme('requins');
      var sc = api.scene; sc.background.set(MER.bas); sc.fog.color.set(MER.fog); sc.fog.near = 7; sc.fog.far = 74;
      sc.children.forEach(function (o) { if (o.isHemisphereLight) { o.color.set('#d6f6ff'); o.groundColor.set('#2a7aa5'); o.intensity = 0.95; } });
      equiper(); S.p.set(2.5, -2.2, 1.5); SA.p.set(0.6, -2.5, 0.5); regardOk = false; camL = 0; camT = 0.22; J.ombre.visible = false; aller('plongee');
      for (var j = 0; j < 60; j++) bulles.lancer(S.p.x + (Math.random() - 0.5) * 3, -1 - Math.random() * 4, S.p.z + (Math.random() - 0.5) * 3, 0, 0.4, 0, 4);
    }
    function equiper() {
      if (equipee) return; equipee = true;
      if (ax.fleurs.parent) ax.fleurs.parent.remove(ax.fleurs);
      J.habiller({ type: 'ensemble', haut: '#ff6f61', bas: '#26304a', basType: 'short', manches: 'longues', chaussures: '#22262b' });
      mP = masque(0.27, '#ffd24a'); J.parts.tete.add(mP);
      [J.parts.jambeG, J.parts.jambeD].forEach(function (j) { var p = palme('#ffd24a', -0.6); j.add(p); palmes.push(p); });
      mA = masque(0.17, '#3fb6e8'); ax.tete.add(mA); [ax.jambeG, ax.jambeD].forEach(function (j) { j.add(palme('#3fb6e8', -0.78)); });
    }

    // ---------- Le vol ----------
    function placerAvion(t) {
      var z = t < 11 ? AZ + 180 + (11 - t) * 60 : AZ + 180 * Math.pow(1 - Math.min(1, (t - 11) / 6), 2), y = 62 * (1 - lisse(4.6, 11.2, t));
      avion.position.set(AX, y + (t > 11 ? Math.sin(T * 1.9) * 0.06 : Math.sin(T * 1.3) * 0.5 * Math.min(1, y / 20)), z);
      avion.rotation.set(t < 11.2 ? 0.16 * lisse(4.6, 7, t) * (1 - lisse(9.6, 11.2, t)) - 0.07 * lisse(9.8, 11, t) : -0.07 * (1 - lisse(11.2, 13, t)), Math.PI, Math.sin(T * 0.9) * 0.05 * Math.min(1, y / 15));
    }
    function assise() { // Océane sur le siège derrière le pilote
      v1.set(0, 0.98, -0.25); avion.localToWorld(v1); J.position.copy(v1); J.groupe.quaternion.copy(avion.quaternion); J.ombre.visible = false;
      var p = J.parts; p.jambeG.rotation.x = p.jambeD.rotation.x = -1.5; p.corps.position.set(0, 0, 0); p.corps.rotation.set(0, 0, 0); p.tete.rotation.set(0.1, -0.7 + Math.sin(T * 0.7) * 0.4, 0); p.brasG.rotation.set(-0.5, 0, -0.1); p.brasD.rotation.set(T < 5.5 ? -2.7 : -0.5, 0, T < 5.5 ? -0.1 + Math.sin(T * 8) * 0.25 : 0.1);
    }
    function vol(dt, appui, camera) {
      placerAvion(T); avion.updateMatrixWorld(true); assise();
      AV.audio.droneVitesse(T < 11 ? 0.9 : Math.max(0, 0.9 - (T - 11) / 6)); AV.audio.souffleVitesse(T < 11 ? 0.7 : 0.1);
      var a = avion.position;
      if (T < 5.6) { v2.set(a.x + 8.5 - T * 0.5, a.y + 3.2 - T * 0.12, a.z - 9.5 + T * 1.4); v3.set(a.x, a.y + 2.1, a.z + 0.4); }
      else if (T < 11) { var q = lisse(5.6, 7.4, T); v2.set(a.x + 5.7 + q * 0.8, a.y + 2.5 + q * 3.4, a.z - 1.7 + q * 16.5); v3.set(a.x * (1 - q), a.y + 2.1 - q * 6, a.z + 0.4 - q * 36); }
      else { v2.set(-3.4, 3.4, 53.5); v3.set(a.x * 0.8, a.y + 1.6, a.z); if (T < 11.1) { regardOk = false; } }
      if (!regardOk) { camera.position.copy(v2); regard.copy(v3); regardOk = true; }
      camera.position.lerp(v2, 1 - Math.exp(-dt * 9)); regard.lerp(v3, 1 - Math.exp(-dt * 9));
      if (T < 11) { camera.position.z += -60 * dt * Math.exp(-dt * 9); regard.z += -60 * dt * Math.exp(-dt * 9); } // la caméra vole avec l'avion
      camera.lookAt(regard);
      if (T > 11.1 && T < 16) { var f = 1 - (T - 11.1) / 5; if (!dit.eau) { dit.eau = true; AV.audio.plouf(1); } for (var j = 0; j < 5; j++) { var s = j % 2 ? 1.5 : -1.5; gouttes.lancer(a.x + s, 0.2, a.z + 2, s * (1 + Math.random() * 2) * f, (2 + Math.random() * 4) * f, 4 * Math.random(), 1.4); } }
      if (T > 17.2 || (appui && T > 1.2)) fondre(debarquer);
    }

    // ---------- Le câlin ----------
    function calin(dt, camera) {
      var c = v1.set(0, H(0, 31.9), 31.9), w = lisse(0.6, 3.6, tE) * Math.PI * 4, leve = lisse(0.5, 1, tE) * (1 - lisse(3.2, 3.8, tE)), d = 0.31;
      var aj = 0 + w, p = J.parts;
      J.position.set(c.x + Math.sin(aj) * d, c.y + leve * 0.4, c.z + Math.cos(aj) * d); J.groupe.rotation.y = aj + Math.PI; J.ombre.visible = false;
      aPos.set(c.x - Math.sin(aj) * d, 0, c.z - Math.cos(aj) * d); aAng = aj;
      p.brasG.rotation.set(-1.75, 0, 0.45); p.brasD.rotation.set(-1.75, 0, -0.45); p.jambeG.rotation.set(0.9 * leve, 0, 0); p.jambeD.rotation.set(0.35 * leve, 0, 0); p.corps.position.set(0, 0, 0); p.corps.rotation.set(0, 0, 0); p.tete.rotation.set(0.05, 0, 0.18);
      ax.brasG.rotation.set(-1.25, 0, 0.5); ax.brasD.rotation.set(-1.25, 0, -0.5); ax.jambeG.rotation.x = ax.jambeD.rotation.x = 0; ax.corps.rotation.set(-0.08 * leve, 0, 0); ax.tete.rotation.set(0, 0, -0.18);
      tC -= dt; if (tE > 0.8 && tC <= 0) { tC = 0.3; coeurEn(c.x, c.y + 2.3, c.z, TERRE); }
      if (tE > 0.4 && !dit.la) { dit.la = true; lui('Tu es là !! Joyeux Noël mon amour ❤', 4); }
      if (tE > 4.4 && !dit.la2) { dit.la2 = true; AV.audio.bisou(); lui('J\'ai une surprise pour toi… et elle est énorme 🤭', 4); }
      var o = 0.75 + tE * 0.14; v2.set(c.x + Math.sin(o) * 4.6, c.y + 2.1, c.z + Math.cos(o) * 4.6); v3.set(c.x, c.y + 1.35, c.z); suivre(camera, dt, 3);
      if (tE > 8.2) fondre(versBateau);
    }
    function suivre(camera, dt, k) { if (!regardOk) { regard.copy(v3); regardOk = true; } camera.position.lerp(v2, 1 - Math.exp(-dt * k)); regard.lerp(v3, 1 - Math.exp(-dt * k * 1.4)); camera.lookAt(regard); }

    // ---------- Le bateau ----------
    function surBateau(x, y, z, out) { return out.set(bp.x + Math.cos(ba) * x + Math.sin(ba) * z, bateau.position.y + y, bp.z - Math.sin(ba) * x + Math.cos(ba) * z); }
    function conduire(dt, e, r, camera, appui) {
      var arr = etat !== 'bateau', d = Math.hypot(BUT.x - bp.x, BUT.z - bp.z), gx = e.x, gy = e.y;
      inactif = Math.abs(gx) + Math.abs(gy) > 0.1 ? 0 : inactif + dt;
      if (!arr && inactif > 6) { // il l'aide si elle lâche la barre
        if (!dit.barre) { dit.barre = true; lui('Je t\'aide un peu avec la barre 😉', 3); }
        gx = borne(-AV.angleLerp(0, Math.atan2(BUT.x - bp.x, BUT.z - bp.z) - ba, 1) * 1.6, -1, 1); gy = 0.85;
      }
      var vc = arr ? 0 : Math.max(-0.25, gy) * 15.5; if (!arr && d < 45) vc = Math.min(vc, 5 + d * 0.2);
      bv = AV.lerp(bv, vc, Math.min(1, dt * (arr ? 1.1 : 0.75))); ba -= gx * dt * (0.35 + Math.min(1, Math.abs(bv) / 6) * 0.45) * (arr ? 0 : 1);
      var nx = bp.x + Math.sin(ba) * bv * dt, nz = bp.z + Math.cos(ba) * bv * dt;
      if (H(nx, nz) > -0.28) { bv *= -0.35; nx = bp.x; nz = bp.z; if (H(bp.x, bp.z) > -0.28) { nx += bp.x * 0.02; nz += bp.z * 0.02; } }
      var da = Math.hypot(nx - AX, nz - AZ); if (da < 10.5) { nx = AX + (nx - AX) * 10.5 / da; nz = AZ + (nz - AZ) * 10.5 / da; } // on glisse autour de l'hydravion
      if (Math.abs(nx) < 4 && nz < 64) nx = nx < 0 ? -4 : 4;
      var dl = Math.hypot(nx - BUT.x, nz - BUT.z); if (dl > 420) { nx = BUT.x + (nx - BUT.x) * 420 / dl; nz = BUT.z + (nz - BUT.z) * 420 / dl; }
      bp.x = nx; bp.z = nz; AV.audio.droneVitesse(Math.abs(bv) / 16);
      placerBateau(gx);
      surBateau(0, 0.16, -2.55, J.position); J.groupe.rotation.set(0, ba, 0); J.ombre.visible = false;
      var p = J.parts; p.jambeG.rotation.set(0.12, 0, -0.08); p.jambeD.rotation.set(-0.12, 0, 0.08); p.corps.position.set(0, 0, 0); p.corps.rotation.set(0.04, 0, gx * 0.06); p.tete.rotation.set(0, -gx * 0.3, 0); p.brasG.rotation.set(0.75, 0, -0.1 + gx * 0.2); p.brasD.rotation.set(arr ? -0.2 : 0.1, 0, 0.2);
      surBateau(0, 0.0, 1.55, v1); aPos.copy(v1); aAng = ba; ax.groupe.position.set(v1.x, bateau.position.y - 0.18, v1.z); ax.groupe.rotation.set(0, ba, 0); // assis à l'avant
      ax.jambeG.rotation.x = ax.jambeD.rotation.x = -1.45; ax.corps.rotation.set(0.03, 0, 0); var vers = AV.angleLerp(0, Math.atan2(BUT.x - bp.x, BUT.z - bp.z) - ba, 1);
      ax.brasD.rotation.set(arr ? -0.7 : -1.45, 0, 0.1); ax.brasD.rotation.y = 0; ax.brasG.rotation.set(-0.5, 0, -0.15); ax.tete.rotation.set(0, borne(vers, -0.9, 0.9), 0);
      if (Math.abs(bv) > 3) for (var j = 0; j < 2; j++) { surBateau(j ? 0.6 : -0.6, 0.1, 3.6, v1); gouttes.lancer(v1.x, 0.2, v1.z, Math.cos(ba) * (j ? 2.4 : -2.4) + (Math.random() - 0.5), 1 + Math.random() * Math.abs(bv) * 0.16, -Math.sin(ba) * (j ? 2.4 : -2.4) + (Math.random() - 0.5), 1.1); surBateau((Math.random() - 0.5) * 0.7, 0.1, -4.6, v1); gouttes.lancer(v1.x, 0.1, v1.z, (Math.random() - 0.5) * 1.6, 0.7 + Math.random(), (Math.random() - 0.5) * 1.6, 1); }
      // dauphins
      dauphins.forEach(function (q) {
        if (Math.abs(bv) > 6 && tE > 5) q.t += dt; else if (q.t > 0) q.t += dt;
        var ph = q.t % 2.5, dedans = q.t > 0 && ph < 1.25; q.g.visible = dedans; if (!dedans) { q.s = false; return; }
        if (!q.s) { q.s = true; q.x = q.c * (5.5 + Math.random() * 3); q.z = 3 + q.d * 2.2 + Math.random() * 3; surBateau(q.x, 0, q.z, v1); q.o = v1.clone(); q.w = ba; q.vv = Math.max(8, bv + 1); gerbe(v1.x, v1.z, 8, 2.4); if (!dit.dau) { dit.dau = true; dire('🐬 Des dauphins !!', 3); AV.audio.couinement(0.5); } }
        var u = ph / 1.25, l = q.vv * ph; q.g.position.set(q.o.x + Math.sin(q.w) * l, -0.5 + Math.sin(u * Math.PI) * 2.3, q.o.z + Math.cos(q.w) * l); q.g.rotation.set(-Math.cos(u * Math.PI) * 0.95, q.w, 0, 'YXZ'); if (u > 0.93 && !q.p) { q.p = true; gerbe(q.g.position.x, q.g.position.z, 10, 2.6); AV.audio.plouf(0.25); } if (u < 0.5) q.p = false;
      });
      if (etat === 'bateau' && d < 17) { aller('arrive'); AV.audio.etoile(); lui('Regarde sous le bateau… ils sont là 😱', 4.5); }
      if (etat === 'arrive' && appui && tE > 0.8) { aller('saut'); }
      if (etat === 'saut') {
        var u2 = Math.min(1, tE / 0.95), ar = Math.sin(u2 * Math.PI) * 1.3;
        surBateau(AV.lerp(0, 3.6, u2), 0.16 + ar - u2 * 1.6, -2.4, J.position); J.groupe.rotation.set(0, ba + Math.PI / 2, 0); p.brasG.rotation.set(-2.7, 0, 0); p.brasD.rotation.set(-2.7, 0, 0);
        surBateau(AV.lerp(0, 3.6, u2), ar - u2 * 1.6, 0.6, v1); ax.groupe.position.copy(v1); ax.groupe.rotation.y = ba + Math.PI / 2; ax.jambeG.rotation.x = -0.5; ax.jambeD.rotation.x = 0.4; ax.brasG.rotation.set(-2.6, 0, 0); ax.brasD.rotation.set(-2.6, 0, 0);
        if (u2 > 0.85 && !dit.plouf) { dit.plouf = true; AV.audio.plouf(1); gerbe(J.position.x, J.position.z, 40, 4); gerbe(v1.x, v1.z, 40, 4); fondre(plonger); }
      }
      cadrer(r, dt, Math.abs(bv) > 2, 0.06, 1.05);
      var cl = ba + Math.PI + camL, ds = arr ? 12 : 11; v2.set(bp.x + Math.sin(cl) * Math.cos(camT) * ds, 1.6 + Math.sin(camT) * ds, bp.z + Math.cos(cl) * Math.cos(camT) * ds); v3.set(bp.x + Math.sin(ba) * 2, 1.5, bp.z + Math.cos(ba) * 2);
      if (!regardOk) camera.position.copy(v2); suivre(camera, dt, 5);
    }
    function placerBateau(incl) { bateau.position.set(bp.x, 0.16 + Math.sin(T * 1.5) * 0.07, bp.z); bateau.rotation.set(-Math.min(0.09, Math.abs(bv) * 0.007) + Math.sin(T * 1.2) * 0.018, ba, (incl || 0) * Math.min(1, Math.abs(bv) / 9) * 0.07 + Math.sin(T * 1.05) * 0.022, 'YXZ'); }
    function cadrer(r, dt, revient, a, b) { if (Math.abs(r.dx) + Math.abs(r.dy) > 0) tDrag = 2.2; else tDrag -= dt; camL -= r.dx * 0.006; camT = borne(camT + r.dy * 0.004, a, b); if (tDrag <= 0 && revient) camL = AV.lerp(camL, 0, Math.min(1, dt * 1.1)); }

    // ---------- Sous l'eau ----------
    function cap(s, out) { return out.set(Math.sin(s.a) * Math.cos(s.t), Math.sin(s.t), Math.cos(s.a) * Math.cos(s.t)); }
    function distance(q, p) { // distance au flanc du requin (axe tête-queue moins son épaisseur)
      var u = borne((p.x - q.pos.x) * Math.sin(q.a) + (p.z - q.pos.z) * Math.cos(q.a), -4.6 * q.s, 4.6 * q.s), x = q.pos.x + Math.sin(q.a) * u, z = q.pos.z + Math.cos(q.a) * u;
      q.nx = p.x - x; q.ny = p.y - q.pos.y; q.nz = p.z - z; return Math.sqrt(q.nx * q.nx + q.ny * q.ny + q.nz * q.nz) - 1.15 * q.s;
    }
    function proche() { var b = null; requins.forEach(function (q) { if (q.ok) return; var d = Math.max(0, distance(q, S.p)); if (!b || d < b.d) b = { r: q, d: d }; }); return b; }
    function nageuse(g, s, haut) { cap(s, v1); g.rotation.order = 'YXZ'; g.rotation.set(Math.PI / 2 - s.t, s.a, 0); g.position.copy(s.p).addScaledVector(v1, -haut); }
    function battre(bg, bd, jg, jd, tete, ph, k) { jg.rotation.set(Math.sin(ph) * 0.42 * k, 0, 0); jd.rotation.set(-Math.sin(ph) * 0.42 * k, 0, 0); var b = Math.sin(ph * 0.35); bg.rotation.set(-0.5 - b * 0.35, 0, -0.55 - b * 0.25); bd.rotation.set(-0.5 - b * 0.35, 0, 0.55 + b * 0.25); tete.rotation.set(-0.95, 0, 0); }
    function nager(dt, e, x, r, camera) {
      elan = Math.max(0, elan - dt * 0.9); if (x.saut) { elan = 1; AV.audio.whoosh(0.25); }
      if (x.action) { for (var j = 0; j < 3; j++) coeurEn(S.p.x, S.p.y + 0.9, S.p.z, FOND); AV.audio.ping(0.4); }
      S.a -= e.x * dt * 1.25; S.t = AV.lerp(S.t, borne(e.y * 0.75, -0.75, 0.75), Math.min(1, dt * 2)); S.v = AV.lerp(S.v, 2.3 + elan * 3.6 + (e.course ? 1.4 : 0), Math.min(1, dt * 2));
      cap(S, v1); S.p.addScaledVector(v1, S.v * dt);
      S.p.y = borne(S.p.y, HF(S.p.x, S.p.z) + 1.4, -1.1); var dc = Math.hypot(S.p.x, S.p.z);
      if (dc > 42) { S.p.x *= 42 / dc; S.p.z *= 42 / dc; S.a = AV.angleLerp(S.a, Math.atan2(-S.p.x, -S.p.z), Math.min(1, dt * 1.6)); }
      requins.forEach(function (q) {
        var d = distance(q, S.p); if (d < 0.75) { var l = Math.sqrt(q.nx * q.nx + q.ny * q.ny + q.nz * q.nz) || 1, k2 = (0.75 - d) / l; S.p.x += q.nx * k2; S.p.y += q.ny * k2; S.p.z += q.nz * k2; if (!parole || parole.t <= 0) dire('🤫 On ne touche pas, on admire…', 2); }
        if (etat !== 'plongee' || q.ok) return;
        if (d < 5) {
          q.jauge += dt / 4.5;
          if (q.jauge >= 1) {
            q.ok = true; nbOk++; sousTitre(); AV.audio.scintille(); for (var j = 0; j < 6; j++) coeurEn(q.pos.x, q.pos.y + 1.6 * q.s + j * 0.3, q.pos.z, FOND);
            dire('💙 ' + q.art + ' t\'a adoptée ! ' + q.fait, 5.5); if (nbOk === 3) { stop = 4.5; }
          }
        }
      });
      if (stop > 0) { stop -= dt; if (stop <= 0) fondre(function () { aller('finale'); regardOk = false; parole = null; AV.audio.reve(); }); }
      nageuse(J.groupe, S, 0.95); battre(J.parts.brasG, J.parts.brasD, J.parts.jambeG, J.parts.jambeD, J.parts.tete, T * (5 + S.v * 1.1), 1); J.parts.corps.rotation.set(0, 0, 0); J.parts.corps.position.set(0, 0, 0);
      // Axel nage à côté d'elle
      v2.set(Math.cos(S.a) * 1.9, 0.1, -Math.sin(S.a) * 1.9).add(S.p).addScaledVector(v1, -0.5); SA.p.lerp(v2, 1 - Math.exp(-dt * 1.7)); SA.a = AV.angleLerp(SA.a, S.a, Math.min(1, dt * 2)); SA.t = AV.lerp(SA.t, S.t, Math.min(1, dt * 1.6));
      requins.forEach(function (q) { var d = distance(q, SA.p); if (d < 0.8) { var l = Math.sqrt(q.nx * q.nx + q.ny * q.ny + q.nz * q.nz) || 1; SA.p.x += q.nx * (0.8 - d) / l; SA.p.y += q.ny * (0.8 - d) / l; SA.p.z += q.nz * (0.8 - d) / l; } });
      SA.p.y = Math.min(SA.p.y, -1.1); nageuse(ax.groupe, SA, 0.95); battre(ax.brasG, ax.brasD, ax.jambeG, ax.jambeD, ax.tete, T * (5.4 + S.v) + 1.4, 1); ax.corps.rotation.set(0, 0, 0);
      cadrer(r, dt, true, -0.7, 1.0);
      var cl = S.a + Math.PI + camL, ct = camT - S.t * 0.55, ds = 6.4; v2.set(S.p.x + Math.sin(cl) * Math.cos(ct) * ds, Math.min(-0.5, S.p.y + 0.3 + Math.sin(ct) * ds), S.p.z + Math.cos(cl) * Math.cos(ct) * ds); v2.y = Math.max(v2.y, HF(v2.x, v2.z) + 0.8);
      cap(S, v1); v3.copy(S.p).addScaledVector(v1, 1.6); if (!regardOk) camera.position.copy(v2); suivre(camera, dt, 4.2);
    }
    function finale(dt, camera) {
      var y = -8 + Math.sin(T * 0.9) * 0.12, p = J.parts; S.p.set(-0.5, y, 0); SA.p.set(0.5, y + 0.02, 0); S.a = 0; S.t = 0;
      J.groupe.rotation.order = ax.groupe.rotation.order = 'YXZ'; J.groupe.rotation.set(0.12, 0.12, 0); ax.groupe.rotation.set(0.12, -0.12, 0); J.groupe.position.set(-0.5, y - 1, 0); ax.groupe.position.set(0.5, y - 0.95, 0);
      var b = Math.sin(T * 3.4); p.jambeG.rotation.set(b * 0.3, 0, 0); p.jambeD.rotation.set(-b * 0.3, 0, 0); ax.jambeG.rotation.set(-b * 0.3, 0, 0); ax.jambeD.rotation.set(b * 0.3, 0, 0);
      p.brasD.rotation.set(-0.15, 0, 0.42); ax.brasG.rotation.set(-0.15, 0, -0.42); p.brasG.rotation.set(-0.2, 0, -1.9 + Math.sin(T * 5) * 0.3); ax.brasD.rotation.set(-0.2, 0, 1.2 + b * 0.12); p.tete.rotation.set(0, 0.35, 0); ax.tete.rotation.set(0, -0.35, 0); p.corps.rotation.set(0, 0, 0); ax.corps.rotation.set(0, 0, 0); p.corps.position.set(0, 0, 0);
      tC -= dt; if (tC <= 0) { tC = 0.42; coeurEn(0, y + 1.15, 0.2, FOND); }
      for (var j = 0; j < 2; j++) { var u = (T * 0.55 + j * 0.5) % 1 * Math.PI * 2, cx = 16 * Math.pow(Math.sin(u), 3), cy = 13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u); bulles.lancer(cx * 0.145, y + 0.35 + cy * 0.135, -0.6, 0, -0.35, 0, 1.7); } // un cœur de bulles autour d'eux
      v2.set(0, y + 0.1 - 0.3 * lisse(0, 10, tE), 7.4 - lisse(0, 10, tE) * 1.3); v3.set(0, y + 0.45, 0); if (!regardOk) camera.position.copy(v2); suivre(camera, dt, 3);
      if (tE > 1.2 && !dit.f1) { dit.f1 = true; dire('🤿 Il te prend la main…', 3.5); }
      if (tE > 5.4 && !dit.f2) { dit.f2 = true; dire('🎄 Joyeux Noël ' + nomElle + ' ❤', 6); }
      if (tE > 11 && !fini) { fini = true; if (api) api.trouver(); }
      if (tE > 15) { regardOk = false; aller('libre'); }
    }

    // ---------- Pilote : tout sauf la marche ----------
    function pilote(dt, e, appui, joueur, camera, x) {
      J = joueur; x = x || {}; var r = x.regard || { dx: 0, dy: 0 };
      if (etat === 'vol') vol(dt, appui, camera);
      else if (etat === 'calin') calin(dt, camera);
      else if (etat === 'bateau' || etat === 'arrive' || etat === 'saut') conduire(dt, e, r, camera, appui);
      else if (etat === 'plongee' || etat === 'libre') nager(dt, e, x, r, camera);
      else if (etat === 'finale') finale(dt, camera);
    }
    mo.pilote = pilote;

    // ---------- Ce qui vit tout le temps ----------
    mo.anime(function (dt, t, centre) {
      T += dt; tE += dt; uT.value = T; if (parole) parole.t -= dt;
      for (var j = coeurs.length - 1; j >= 0; j--) { var h = coeurs[j]; h.t += dt; h.s.position.y += dt * 0.65; h.s.material.opacity = Math.max(0, 1 - h.t / 2.3); if (h.t > 2.3) { h.p.remove(h.s); AV.detruire(h.s); coeurs.splice(j, 1); } }
      if (TERRE.visible) {
        gouttes.maj(dt, -9.8, -0.1);
        avion.userData.tourner(dt, etat === 'vol' ? (T < 14 ? 1 : Math.max(0.15, 1 - (T - 14) / 3)) : 0);
        if (etat !== 'vol') avion.position.y = Math.sin(t * 1.4) * 0.07;
        parols.forEach(function (p, j2) { p.rotation.y = Math.sin(t * 1.1 + j2) * 0.5; });
        mouettes.forEach(function (m, j2) { var a = t * (0.2 + j2 * 0.04) + j2 * 1.7, rr = 26 + j2 * 7; m.position.set(Math.cos(a) * rr, 13 + j2 * 2 + Math.sin(t + j2), 46 + Math.sin(a) * rr * 0.7); m.rotation.y = -a; var f = Math.sin(t * 8 + j2) * 0.5; m.userData.ailes[0].rotation.z = f; m.userData.ailes[1].rotation.z = -f; });
        ombres.forEach(function (o) { var a = t * o.v + o.ph; o.m.position.set(BUT.x + Math.cos(a) * o.r, 0.5, BUT.z + Math.sin(a) * o.r); o.m.rotation.y = Math.atan2(-Math.sin(a) * o.v, Math.cos(a) * o.v); });
        balise.material.opacity = 0.16 + Math.sin(t * 3) * 0.07;
        if (etat === 'vol' || etat === 'plage' || etat === 'calin' || etat === 'versBateau') placerBateau(0);
        // Axel sur la plage : il fait coucou, puis marche jusqu'au bateau
        if (etat === 'vol' || etat === 'plage') {
          membres(0, ax, 0); aAng = 0; ax.brasD.rotation.set(-0.15, 0, 2.55 + Math.sin(t * 7) * 0.32); ax.tete.rotation.set(0, 0, Math.sin(t * 1.5) * 0.08); if (centre && etat === 'plage') { aAng = AV.angleLerp(0, Math.atan2(centre.x - aPos.x, centre.z - aPos.z), 0.8); if (tE > 2.5 && !dit.coucou) { dit.coucou = true; lui('Louloute !! Par ici ! 👋', 3.5); } }
        } else if (etat === 'versBateau') {
          var dx = 20.8 - aPos.x, dz = 37 - aPos.z, l = Math.sqrt(dx * dx + dz * dz), dj = centre ? Math.hypot(centre.x - aPos.x, centre.z - aPos.z) : 0, v = l < 0.2 ? 0 : dj > 9 ? 0 : 3.3;
          if (v) { aPos.x += dx / l * v * dt; aPos.z += dz / l * v * dt; aAng = AV.angleLerp(aAng, Math.atan2(dx, dz), Math.min(1, dt * 6)); } else if (centre) aAng = AV.angleLerp(aAng, Math.atan2(centre.x - aPos.x, centre.z - aPos.z), Math.min(1, dt * 4));
          membres(dt, ax, v); if (!v) ax.brasD.rotation.set(-0.15, 0, 2.4 + Math.sin(t * 7) * 0.3);
        }
        if (etat === 'vol' || etat === 'plage' || etat === 'calin' || etat === 'versBateau') { ax.groupe.position.set(aPos.x, H(aPos.x, aPos.z), aPos.z); ax.groupe.rotation.set(0, aAng, 0); }
        aCol.x = etat === 'plage' || etat === 'versBateau' ? aPos.x : 999; aCol.z = aPos.z;
      } else {
        bulles.maj(dt, 2.2, -0.2); tex1.offset.set(t * 0.012, t * 0.017); tex2.offset.set(-t * 0.014, t * 0.009);
        rayons.forEach(function (q, j2) { q.material.opacity = 0.045 + 0.035 * Math.sin(t * 0.7 + j2 * 1.3); q.rotation.z = 0.28 + Math.sin(t * 0.2 + j2) * 0.05; });
        coque.position.y = 0.1 + Math.sin(t * 1.5) * 0.07;
        requins.forEach(function (q, j2) {
          if (etat === 'finale') { // ils passent juste derrière eux
            var L = [-1, 1, 1][j2], w = ((tE * [1.9, 2.5, 2.5][j2] + [16, 14, 7.5][j2]) % 76) - 38; q.pos.set(L * w, [-3.4, -9.8, -6.1][j2] + Math.sin(t * 0.5 + j2) * 0.3, [-15, -8.5, -5.2][j2]); q.a = L * Math.PI / 2;
          } else {
            q.th += q.sens * q.v / q.r * dt; q.pos.set(Math.cos(q.th) * q.r, q.y + Math.sin(t * 0.22 + j2 * 2) * 1.5, Math.sin(q.th) * q.r); q.a = Math.atan2(-Math.sin(q.th) * q.sens, Math.cos(q.th) * q.sens);
          }
          q.m.groupe.position.copy(q.pos); q.m.groupe.rotation.set(-Math.cos(t * 0.22 + j2 * 2) * 0.09, q.a, q.sens * (etat === 'finale' ? 0 : 0.1), 'YXZ'); q.m.nager(dt, q.v);
        });
        var M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), un = new THREE.Vector3(1, 1, 1);
        bancs.forEach(function (b) { b.l.forEach(function (q, j2) { var a = t * b.v + q[2] + (b.v > 0 ? 0 : 2), rr = b.r + q[0] + Math.sin(t * 0.9 + q[3]) * 0.4; v1.set(Math.cos(a) * rr, b.y + q[1] + Math.sin(t * 0.6 + q[3]) * 0.35, Math.sin(a) * rr); Q.setFromAxisAngle(Y, Math.atan2(-Math.sin(a) * b.v, Math.cos(a) * b.v) + Math.sin(t * 9 + q[3]) * 0.16); b.m.setMatrixAt(j2, M.compose(v1, Q, un)); }); b.m.instanceMatrix.needsUpdate = true; });
        var at = t * 0.07; tor.groupe.position.set(Math.cos(at) * 21, -4.4 + Math.sin(t * 0.4) * 0.6, Math.sin(at) * 21); tor.groupe.rotation.y = -at; tor.pattes.forEach(function (q) { q.g.rotation.z = q.s * Math.sin(t * 1.9 + q.i) * (q.i ? 0.25 : 0.6); });
        for (var n = 0; n < NP; n++) { var b3 = n * 3; pP[b3 + 1] += Math.sin(t * 0.5 + n) * 0.05 * dt; ['x', 'y', 'z'].forEach(function (c, ic) { var rel = pP[b3 + ic] - S.p[c]; if (rel > 15) pP[b3 + ic] -= 30; else if (rel < -15) pP[b3 + ic] += 30; }); } gP.attributes.position.needsUpdate = true;
        tBulle -= dt; if (tBulle <= 0) { tBulle = 1.9 + Math.random(); [S, SA].forEach(function (q) { cap(q, v1); for (var j3 = 0; j3 < 9; j3++) bulles.lancer(q.p.x + v1.x * 0.8 + (Math.random() - 0.5) * 0.25, q.p.y + 0.3, q.p.z + v1.z * 0.8 + (Math.random() - 0.5) * 0.25, 0, 0.3 + Math.random() * 0.5, 0, 6); }); }
      }
    });
    mo.surCamera = function (camera) {
      (TERRE.visible ? domeAir : domeMer).position.copy(camera.position);
      mer.position.set(Math.round(camera.position.x / PAS) * PAS, 0, Math.round(camera.position.z / PAS) * PAS); large.position.x = camera.position.x; large.position.z = camera.position.z;
    };

    mo.nettoyer = function () {
      vivant = false; AV.audio.drone(false); AV.audio.souffle(false);
      if (!J) return;
      if (ax.fleurs.parent) ax.fleurs.parent.remove(ax.fleurs); AV.detruire(ax.fleurs);
      if (mP && mP.parent) mP.parent.remove(mP); palmes.forEach(function (p) { if (p.parent) p.parent.remove(p); });
      J.groupe.rotation.order = 'XYZ'; J.groupe.rotation.set(0, 0, 0); J.groupe.visible = J.ombre.visible = true; J.groupe.scale.set(1, 1, 1);
      var p = J.parts; [p.corps, p.tete, p.jambeG, p.jambeD].forEach(function (o) { o.rotation.set(0, 0, 0); }); p.corps.position.set(0, 0, 0); p.brasG.rotation.set(0, 0, -0.15); p.brasD.rotation.set(0, 0, 0.15);
    };

    // débogage : AV.jeu.monde().debug
    mo.debug = {
      etat: function () { return { etat: etat, tE: tE, T: T, bateau: [bp.x, bp.z, bv], elle: J && J.position.toArray(), S: S.p.toArray(), ok: nbOk, requins: requins.map(function (q) { return [q.nom, +distance(q, S.p).toFixed(1), +q.jauge.toFixed(2)]; }) }; },
      temps: function (t) { T = t; }, tE: function (t) { tE = t; }, debarquer: function () { fondre(debarquer); }, versBateau: function () { fondre(versBateau); },
      bateauA: function (x, z) { bp.x = x; bp.z = z; }, but: BUT, plonger: function () { fondre(plonger); }, finale: function () { nbOk = 3; requins.forEach(function (q) { q.ok = true; }); stop = 0.1; },
      nage: S, requins: requins
    };
    return mo;
  };
})(window.AV);
