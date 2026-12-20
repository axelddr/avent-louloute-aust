/* Burger Quiz : moteur du jeu.
   Questions : data/burger-quiz.js (spécial répliques) et data/burger-quiz-classique.js (classique).
   Test : burger-quiz.html?manche=4 démarre directement à la manche 4. */
(function () {
  'use strict';

  var THEMES = { repliques: window.BURGER, classique: window.BURGER_CLASSIQUE };
  var B = THEMES.repliques;
  var $ = function (s) { return document.querySelector(s); };
  var scene = $('#scene');
  var params = new URLSearchParams(location.search);

  var etat;
  var clavier = null;     // fonction (touche) de l'écran en cours
  var buzzActif = null;   // fonction (équipe) quand les buzzers sont ouverts

  /* Réglages gardés d'une partie à l'autre (et dans le navigateur si possible) */
  var reglages = { theme: 'repliques', lecture: 'ecrit', voix: '' };
  try {
    var sauve = JSON.parse(localStorage.getItem('burgerQuiz.reglages') || '{}');
    if (THEMES[sauve.theme]) reglages.theme = sauve.theme;
    if (['ecrit', 'lu', 'lu-ecrit'].indexOf(sauve.lecture) >= 0) reglages.lecture = sauve.lecture;
    if (typeof sauve.voix === 'string') reglages.voix = sauve.voix;
  } catch (e) { /* pas de stockage : tant pis */ }
  function sauverReglages() {
    try { localStorage.setItem('burgerQuiz.reglages', JSON.stringify(reglages)); } catch (e) { /* rien */ }
  }

  var BRAVO = ['Bonne réponse !', 'Excellent !', 'Bravo, c\'est ça !', 'Magnifique !', 'Ça, c\'est une bonne situation !'];
  var RATE = ['Raté !', 'Ah non…', 'C\'est pas faux… mais c\'est faux.', 'Pas de bras, pas de point.', 'Cassé !'];
  var NOMBRES = ['Un', 'Deux', 'Trois', 'Quatre'];

  /* ---------- Outils ---------- */
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function bouton(txt, cls, action) {
    var b = el('button', 'btn' + (cls ? ' ' + cls : ''), txt);
    b.addEventListener('click', function () { if (!b.disabled) action(); });
    return b;
  }
  function melanger(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function hasard(a) { return a[Math.floor(Math.random() * a.length)]; }
  function nom(i) { return etat.equipes[i].nom; }
  function duo() { return etat.mode === 'duo'; }
  function carte(cls) {
    taire();
    scene.innerHTML = '';
    clavier = null;
    var c = el('div', 'carte' + (cls ? ' ' + cls : ''));
    scene.appendChild(c);
    return c;
  }
  function boutonSuivant(parent, txt, action, cls) {
    var b = bouton(txt, cls || 'jaune gros', function () { son.clic(); action(); });
    parent.appendChild(b);
    clavier = function (k) { if (k === 'enter' || k === ' ') b.click(); };
    return b;
  }

  /* ---------- Sons (synthétisés, aucun fichier) ---------- */
  var ctx = null;
  function audio() {
    if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function note(f, t0, dur, type, vol, fFin) {
    var c = audio(); if (!c) return;
    var t = c.currentTime + t0, o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (fFin) o.frequency.exponentialRampToValueAtTime(fFin, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  var son = {
    clic: function () { note(1100, 0, 0.05, 'square', 0.05); },
    tic: function () { note(1500, 0, 0.04, 'square', 0.05); },
    buzz: function () { note(170, 0, 0.4, 'square', 0.16); note(85, 0, 0.4, 'sawtooth', 0.12); },
    bon: function () { note(660, 0, 0.12, 'triangle', 0.25); note(990, 0.1, 0.28, 'triangle', 0.25); },
    faux: function () { note(320, 0, 0.5, 'sawtooth', 0.14, 100); },
    jingle: function () {
      [523, 659, 784, 1047].forEach(function (f, i) { note(f, i * 0.11, 0.16, 'triangle', 0.22); });
      note(784, 0.5, 0.12, 'triangle', 0.2); note(1047, 0.62, 0.5, 'triangle', 0.24);
    },
    mort: function () { [392, 330, 262, 175].forEach(function (f, i) { note(f, i * 0.24, 0.34, 'sawtooth', 0.13); }); },
    victoire: function () {
      [523, 523, 523, 659, 784, 659, 784, 1047].forEach(function (f, i) { note(f, i * 0.13, 0.2, 'triangle', 0.22); });
    }
  };
  function flash(type) {
    var f = $('#flash');
    f.className = type;
    setTimeout(function () { f.className = ''; }, 40);
  }

  /* ---------- Le présentateur (synthèse vocale du navigateur) ---------- */
  var synth = window.speechSynthesis || null;
  var voixFr = null, jetonParole = 0;
  var REGIONS = { FR: 'France', CA: 'Canada', BE: 'Belgique', CH: 'Suisse', LU: 'Luxembourg' };
  // Voix « gadget » de macOS (Grandma, Rocko, Bubbles…) : à éviter par défaut.
  var GADGETS = /eddy|flo\b|grand(ma|pa)|jacques|reed|rocko|sandy|shelley|bahh|bells|boing|bubbles|cellos|wobble|zarvox|trinoids|whisper|organ|jester|superstar|bad news|good news|albert|fred|junior|kathy|ralph/i;
  function region(v) { var m = /^fr[-_]([a-z]{2})/i.exec(v.lang); return m ? m[1].toUpperCase() : ''; }
  function noteVoix(v) {
    var n = 0, r = region(v);
    if (r === 'FR') n += 100; else if (r === 'BE' || r === 'CH') n += 30;
    if (/thomas|audrey|aur[ée]lie|marie|google/i.test(v.name)) n += 30;
    if (/am[ée]lior|enhanced|premium|siri/i.test(v.name)) n += 15;
    if (GADGETS.test(v.name)) n -= 80;
    if (v.localService) n += 40; // les voix en ligne échouent souvent sans rien dire
    return n;
  }
  function voixFrancaises() {
    if (!synth) return [];
    return synth.getVoices().filter(function (v) { return /^fr/i.test(v.lang); })
      .sort(function (a, b) { return noteVoix(b) - noteVoix(a); });
  }
  var voixKO = {}; // voix qui ont échoué pendant cette partie
  function choisirVoix() {
    var liste = voixFrancaises().filter(function (v) { return !voixKO[v.voiceURI]; });
    voixFr = liste.filter(function (v) { return v.voiceURI === reglages.voix; })[0] || liste[0] || null;
  }
  if (synth) {
    choisirVoix();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', choisirVoix);
    else synth.onvoiceschanged = choisirVoix;
  }
  function voixActive() { return !!synth && reglages.lecture !== 'ecrit'; }
  function texteVisible() { return !voixActive() || reglages.lecture !== 'lu'; }
  function amorcerVoix() { // iPhone / iPad : la première phrase doit partir d'un clic
    if (!voixActive()) return;
    try { if (!occupe()) { var u = new SpeechSynthesisUtterance('.'); u.volume = 0; u.rate = 2; synth.speak(u); } } catch (e) { /* rien */ }
  }
  /* Découpe en phrases : les navigateurs coupent parfois les textes longs. */
  function decouper(txt) {
    var propre = txt.replace(/[«»]/g, '').replace(/\s*(…|\.\.\.)\s*/g, ', ').replace(/:\s*,\s*/g, ': ')
      .replace(/,\s*\./g, '.').replace(/([!?])\s*\./g, '$1').replace(/^[,\s]+/, '').replace(/\s+/g, ' ').trim();
    var morceaux = propre.match(/[^.!?]+[.!?]*\s*/g) || [propre];
    return morceaux.map(function (m) { return m.trim(); }).filter(function (m) { return m.length > 0; });
  }
  var enCours = []; // on garde les phrases en mémoire, sinon Safari peut les oublier en route
  var derniereCoupure = 0;
  function occupe() {
    try { return synth.speaking || synth.pending; } catch (e) { return false; }
  }
  function couper() {
    if (!synth || !occupe()) return;
    try { synth.cancel(); } catch (e) { /* rien */ }
    derniereCoupure = Date.now();
  }
  /* Safari préfère l'objet voix de la liste du moment. */
  function voixCourante() {
    if (!voixFr) choisirVoix();
    if (!voixFr) return null;
    var l = synth.getVoices();
    for (var i = 0; i < l.length; i++) if (l[i].voiceURI === voixFr.voiceURI) return l[i];
    return voixFr;
  }
  /* Envoie les phrases au moteur. Si rien ne démarre (moteur coincé), on réessaie une fois,
     puis on affiche un bouton pour relancer la voix d'un clic. Si une voix est en panne,
     on la met de côté et on relit avec la suivante. */
  function envoyer(p, essai) {
    if (p.id !== jetonParole) return;
    var gen = ++p.gen, demarre = false, v = voixCourante();
    try { if (synth.paused) synth.resume(); } catch (e) { /* rien */ }
    enCours = p.morceaux.map(function (m, i) {
      var u = new SpeechSynthesisUtterance(m);
      u.lang = v ? v.lang : 'fr-FR';
      if (v) u.voice = v;
      u.rate = 1.05;
      u.onstart = function () { demarre = true; alerteVoix(false); };
      if (i === p.morceaux.length - 1) u.onend = function () { demarre = true; p.finir(); };
      u.onerror = function (e) {
        var err = e && e.error;
        if (err === 'interrupted' || err === 'canceled') return;
        if (p.id !== jetonParole || p.gen !== gen) return;
        if (!p.reessai && voixFr) { // voix en panne : on passe à la suivante
          p.reessai = true; voixKO[voixFr.voiceURI] = 1; choisirVoix();
          try { synth.cancel(); } catch (x) { /* rien */ }
          derniereCoupure = Date.now();
          setTimeout(function () { envoyer(p, essai); }, 250);
          return;
        }
        p.finir();
      };
      return u;
    });
    enCours.forEach(function (u) { try { synth.speak(u); } catch (e) { /* le chien de garde s'en charge */ } });
    setTimeout(function () {
      if (p.id !== jetonParole || p.gen !== gen || demarre) return;
      if (essai === 0) {
        try { synth.cancel(); } catch (e) { /* rien */ }
        derniereCoupure = Date.now();
        setTimeout(function () { envoyer(p, 1); }, 300);
      } else if (essai === 1) {
        alerteVoix(true, function () { // appelé depuis un clic : le navigateur l'autorise
          try { synth.cancel(); } catch (e) { /* rien */ }
          envoyer(p, 2);
        });
      }
    }, 1500);
  }
  /* Petit bandeau « la voix ne démarre pas », avec un bouton pour la relancer. */
  var bandeauVoix = null;
  function alerteVoix(montrer, relancer) {
    if (!montrer) { if (bandeauVoix) bandeauVoix.classList.add('cache'); return; }
    if (!bandeauVoix) {
      bandeauVoix = el('button', 'alerte-voix');
      document.body.appendChild(bandeauVoix);
    }
    bandeauVoix.textContent = '🔇 La voix ne démarre pas : touche ici pour la relancer';
    bandeauVoix.classList.remove('cache');
    bandeauVoix.onclick = function () { bandeauVoix.classList.add('cache'); relancer(); };
  }
  /* Lit un texte, puis appelle fin() (une seule fois, sauf si on a été coupé entre-temps).
     Safari et Chrome avalent une phrase lancée juste après cancel() : on laisse 250 ms après une coupure. */
  function parler(txt, fin) {
    var id = ++jetonParole, fait = false;
    function finir() { if (fait || id !== jetonParole) return; fait = true; if (fin) fin(); }
    if (!voixActive() || !txt) { setTimeout(finir, 0); return; }
    couper();
    var p = { id: id, morceaux: decouper(txt), finir: finir, reessai: false, gen: 0 };
    var attente = Math.max(0, 250 - (Date.now() - derniereCoupure));
    if (attente === 0) envoyer(p, 0); // tout de suite : garde l'autorisation du clic
    else setTimeout(function () { envoyer(p, 0); }, attente);
    setTimeout(finir, 4000 + txt.length * 90); // filet de sécurité si la voix ne prévient jamais
  }
  function parlerApres(ms, txt, fin) {
    var id = jetonParole;
    setTimeout(function () { if (id === jetonParole) parler(txt, fin); }, ms);
  }
  function taire() {
    jetonParole++;
    couper();
    alerteVoix(false);
  }
  /* Zone « question » : le texte, ou le micro si les questions sont seulement lues. */
  function zoneQuestion(texte, cls, aLire) {
    var q = el('div', 'question' + (cls ? ' ' + cls : ''));
    if (texteVisible()) q.textContent = texte;
    else {
      q.classList.add('ecoute');
      q.appendChild(el('span', 'micro', '🎙️'));
      q.appendChild(el('span', null, 'Écoutez bien…'));
    }
    q.lire = function () { parler(aLire || texte); };
    q.reveler = function () { q.className = 'question' + (cls ? ' ' + cls : ''); q.textContent = texte; };
    return q;
  }
  function boutonRepeter(parent, zone) {
    if (!voixActive()) return null;
    var b = bouton('🔁 Répéter', 'petit', function () { zone.lire(); });
    parent.appendChild(b);
    return b;
  }

  /* ---------- Scores ---------- */
  function majScores(pop) {
    var s = $('#scores');
    s.innerHTML = '';
    var blocs = [];
    if (!etat.mode) return;
    if (!duo()) {
      blocs.push(el('div', 'score'));
      blocs[0].innerHTML = '🍔 Score';
      blocs[0].appendChild(el('b', null, String(etat.score)));
    } else {
      etat.equipes.forEach(function (e, i) {
        var d = el('div', 'score ' + (i ? 'mayo' : 'ketchup'), e.nom);
        d.appendChild(el('b', null, String(e.score)));
        if (etat.actif === i) d.classList.add('actif');
        blocs.push(d);
      });
    }
    blocs.forEach(function (b, i) {
      if (pop === i || (pop === 'solo' && !duo())) b.classList.add('pop');
      s.appendChild(b);
    });
  }
  function ajouterPoint(eq) {
    if (duo()) { if (eq == null) return; etat.equipes[eq].score++; majScores(eq); }
    else { etat.score++; majScores('solo'); }
  }
  function compterQuestion() { if (!duo()) etat.posees++; }
  function setActif(i) { etat.actif = i; majScores(); }

  /* ---------- Buzzers (à deux) ---------- */
  var buzzers = Array.prototype.slice.call(document.querySelectorAll('.buzzer'));
  function milieu(txt) { $('#buzzers-milieu').textContent = txt || ''; }
  function ouvrirBuzzers(cb, autorises) {
    buzzActif = cb;
    buzzers.forEach(function (b, i) { b.disabled = !autorises[i]; b.classList.remove('appuye'); });
    milieu('Buzzez !');
  }
  function fermerBuzzers(txt) {
    buzzActif = null;
    buzzers.forEach(function (b) { b.disabled = true; });
    milieu(txt);
  }
  function buzz(i) {
    if (!buzzActif || buzzers[i].disabled) return;
    var cb = buzzActif;
    buzzActif = null;
    buzzers.forEach(function (b, j) { b.disabled = true; b.classList.toggle('appuye', j === i); });
    cb(i);
  }
  buzzers.forEach(function (b, i) {
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); buzz(i); });
  });

  document.addEventListener('keydown', function (e) {
    if (e.target && e.target.tagName === 'INPUT') return;
    var k = e.key.toLowerCase();
    if (k === ' ') e.preventDefault();
    if (buzzActif) {
      if (k === 'q' || k === 'a') { buzz(0); return; }
      if (k === 'm' || k === 'l') { buzz(1); return; }
    }
    if (clavier) clavier(k);
  });

  /* ---------- Écrans communs ---------- */
  function introManche(num, titre, regle, quip, suite, cls) {
    $('#manche-nom').textContent = 'Manche ' + num + ' · ' + titre;
    fermerBuzzers('');
    setActif(null);
    var c = carte(cls);
    c.appendChild(el('div', 'etiquette', 'Manche ' + num + ' / 5'));
    c.appendChild(el('h2', 'titre-manche', titre));
    c.appendChild(el('p', 'regle', regle));
    if (quip) c.appendChild(el('p', 'animateur', quip));
    var a = el('div', 'actions'); c.appendChild(a);
    boutonSuivant(a, 'C\'est parti !', suite);
    son.jingle();
    parlerApres(900, 'Manche ' + num + ' : ' + titre + ' ! ' + regle + ' ' + (quip || ''));
  }

  /* Une question à choix.
     o = { avance, question, lecture, enorme, choix: [...], bonne, info, classeChoix, equipe, suite }
     Solo : on répond directement. À deux, sans « equipe » : on buzze, une erreur donne la main à l'autre.
     À deux, avec « equipe » : seule cette équipe répond. */
  function poserQuestion(o) {
    var c = carte();
    if (o.avance) c.appendChild(el('div', 'avance', o.avance));
    var zone = zoneQuestion(o.question, o.enorme ? 'enorme' : '', o.lecture);
    c.appendChild(zone);
    var grille = el('div', 'choix ' + (o.classeChoix || ''));
    var boutons = o.choix.map(function (t, i) {
      var b = bouton('', '', function () { choisir(i); });
      b.appendChild(el('span', 'touche', String(i + 1)));
      b.appendChild(document.createTextNode(t));
      grille.appendChild(b);
      return b;
    });
    c.appendChild(grille);
    var info = el('div', 'info'); c.appendChild(info);
    var actions = el('div', 'actions'); c.appendChild(actions);
    boutonRepeter(actions, zone);

    var parBuzzer = duo() && o.equipe == null;
    var repondant = parBuzzer ? null : o.equipe;
    var deuxieme = false, fini = false;

    function activerChoix(on) {
      boutons.forEach(function (b) { if (!b.classList.contains('faux')) b.disabled = !on; });
    }
    function choisir(i) {
      if (fini || boutons[i].disabled) return;
      if (parBuzzer && repondant == null) return;
      taire();
      if (i === o.bonne) {
        boutons[i].classList.add('bon'); son.bon(); flash('bon');
        ajouterPoint(repondant);
        terminer(true);
        return;
      }
      boutons[i].classList.add('faux'); boutons[i].disabled = true;
      son.faux(); flash('faux');
      var restants = boutons.filter(function (b) { return !b.classList.contains('faux'); }).length;
      if (parBuzzer && !deuxieme && restants > 1) {
        deuxieme = true;
        repondant = 1 - repondant;
        setActif(repondant);
        info.className = 'info faux';
        info.textContent = 'Raté ! La main passe à ' + nom(repondant) + '.';
        parler(info.textContent);
        milieu('À ' + nom(repondant) + ' de répondre !');
        buzzers.forEach(function (b, j) { b.classList.toggle('appuye', j === repondant); });
        return;
      }
      terminer(false);
    }
    function terminer(gagne) {
      fini = true;
      compterQuestion();
      zone.reveler();
      boutons.forEach(function (b) { b.disabled = true; });
      boutons[o.bonne].classList.add('bon');
      fermerBuzzers('');
      info.className = 'info ' + (gagne ? 'bon' : 'faux');
      var phrase = gagne ? hasard(BRAVO) : hasard(RATE);
      if (gagne && duo()) phrase = 'Point pour ' + nom(repondant) + ' !';
      if (!gagne && parBuzzer && deuxieme) phrase = 'Raté pour tout le monde !';
      info.textContent = phrase + (o.info ? ' ' + o.info : '');
      parler(phrase + (gagne ? '' : ' La bonne réponse : ' + o.choix[o.bonne].replace(/^[^\p{L}\p{N}«…]+/u, '') + '.'));
      actions.innerHTML = '';
      boutonSuivant(actions, 'Suivant ▶', o.suite, 'jaune');
    }

    if (parBuzzer) {
      activerChoix(false);
      actions.appendChild(bouton('Personne ne sait 🤷', '', function () { if (!fini) { taire(); terminer(false); } }));
      ouvrirBuzzers(function (i) {
        taire();
        son.buzz();
        repondant = i;
        setActif(i);
        milieu('À ' + nom(i) + ' de répondre !');
        activerChoix(true);
      }, [true, true]);
    } else if (duo()) {
      milieu('À ' + nom(o.equipe) + ' de répondre');
    }
    clavier = function (k) {
      var n = parseInt(k, 10);
      if (!fini && n >= 1 && n <= boutons.length) choisir(n - 1);
      else if (!fini && k === 'r') zone.lire();
    };
    zone.lire();
  }

  function sequence(liste, poser, suite) {
    var i = 0;
    (function prochaine() {
      if (i >= liste.length) return suite();
      var j = i++;
      poser(liste[j], j, prochaine);
    })();
  }

  /* ---------- Manche 1 : Nuggets ---------- */
  function nuggets(suite) {
    introManche(1, 'Nuggets',
      duo() ? 'Questions à 4 choix. Buzzez le premier pour répondre. Si vous vous trompez, la main passe à l\'autre équipe.'
            : 'Questions à 4 choix. Un point par bonne réponse.',
      'On commence tranquille… ou pas.',
      function () {
        sequence(B.nuggets, function (q, i, ensuite) {
          poserQuestion({
            avance: 'Nugget ' + (i + 1) + ' / ' + B.nuggets.length,
            question: q.question,
            lecture: q.question + '. ' + q.choix.map(function (c, j) { return NOMBRES[j] + ' : ' + c; }).join('. ') + '.',
            choix: q.choix, bonne: q.reponse, info: q.info, suite: ensuite
          });
        }, suite);
      });
  }

  /* ---------- Manche 2 : Sel ou Poivre ---------- */
  function selOuPoivre(suite) {
    introManche(2, 'Sel ou Poivre',
      'Pour chaque proposition : c\'est l\'un, c\'est l\'autre… ou c\'est les deux ?' +
        (duo() ? ' Toujours au buzzer.' : ''),
      'Sel ou poivre ? Ketchup ou mayo ? Les deux, mon capitaine.',
      function () {
        sequence(B.selOuPoivre, function (serie, s, serieSuivante) {
          var c = carte();
          var titre = serie.a + ', ' + serie.b + ', ou les deux ?';
          c.appendChild(el('div', 'etiquette', 'Série ' + (s + 1) + ' / ' + B.selOuPoivre.length));
          c.appendChild(el('div', 'question enorme', titre));
          var a = el('div', 'actions'); c.appendChild(a);
          boutonSuivant(a, 'Envoyez !', function () {
            sequence(serie.items, function (it, i, ensuite) {
              poserQuestion({
                avance: 'Série ' + (s + 1) + ' · ' + (i + 1) + ' / ' + serie.items.length,
                question: it.texte, enorme: true,
                choix: ['🧂 ' + serie.a, '🌶️ ' + serie.b, '🍔 Les deux'], classeChoix: 'trois',
                bonne: { a: 0, b: 1, deux: 2 }[it.reponse], info: it.info, suite: ensuite
              });
            }, serieSuivante);
          });
          parler('Série ' + (s + 1) + ' : ' + titre);
        }, suite);
      });
  }

  /* ---------- Manche 3 : Menus ---------- */
  function menus(suite) {
    var pris = [];
    introManche(3, 'Menus',
      duo() ? B.menus.length + ' menus, quatre « vrai ou faux » chacun. L\'équipe qui a le moins de points choisit la première, puis chaque équipe répond à son menu, sans buzzer.'
            : B.menus.length + ' menus au choix, quatre « vrai ou faux » chacun. Choisis bien.',
      'Vrai ou faux ? Méfiez-vous, certaines fausses sont très crédibles.',
      function () {
        if (!duo()) return choisir(null, suite);
        var premier = etat.equipes[1].score < etat.equipes[0].score ? 1 : 0;
        choisir(premier, function () { choisir(1 - premier, suite); });
      });

    function choisir(eq, apres) {
      setActif(eq);
      milieu(eq == null ? '' : nom(eq) + ' choisit');
      var c = carte();
      var invite = eq == null ? 'Choisis ton menu' : nom(eq) + ', choisissez votre menu';
      c.appendChild(el('div', 'etiquette', invite));
      c.appendChild(el('div', 'question', 'Quel menu ?'));
      var g = el('div', 'menus');
      var dispo = [];
      B.menus.forEach(function (m, i) {
        var b = bouton('', 'menu-carte' + (pris.indexOf(i) >= 0 ? ' pris' : ''), function () {
          son.clic(); pris.push(i); jouer(m, eq, apres);
        });
        b.disabled = pris.indexOf(i) >= 0;
        if (!b.disabled) dispo.push(m.nom);
        b.appendChild(el('span', 'emoji', m.emoji));
        b.appendChild(el('span', null, m.nom));
        b.appendChild(el('small', null, m.sousTitre));
        g.appendChild(b);
      });
      c.appendChild(g);
      parler(invite + ' : ' + dispo.join(', ') + '.');
      clavier = function (k) {
        var n = parseInt(k, 10);
        if (n >= 1 && n <= B.menus.length && pris.indexOf(n - 1) < 0) g.children[n - 1].click();
      };
    }
    function jouer(m, eq, apres) {
      sequence(m.questions, function (q, i, ensuite) {
        poserQuestion({
          avance: m.emoji + ' ' + m.nom + ' · ' + (i + 1) + ' / ' + m.questions.length,
          question: q.texte, lecture: 'Vrai ou faux ? ' + q.texte,
          choix: ['Vrai', 'Faux'], classeChoix: 'deux vf',
          bonne: q.vrai ? 0 : 1, info: q.info, equipe: eq, suite: ensuite
        });
      }, apres);
    }
  }

  /* ---------- Manche 4 : L'Addition ---------- */
  function addition(suite) {
    var pool = melanger(B.addition), idx = 0;
    function prochaine() {
      if (idx >= pool.length) { pool = melanger(B.addition); idx = 0; }
      return pool[idx++];
    }
    var dureeDuo = Math.round(B.dureeAddition * 2 / 3);
    introManche(4, 'L\'Addition',
      duo() ? 'Vrai ou faux en rafale : chaque équipe a ' + dureeDuo + ' secondes pour aligner un maximum de bonnes réponses. Au clavier : V ou F.'
            : 'Vrai ou faux en rafale : ' + B.dureeAddition + ' secondes pour aligner un maximum de bonnes réponses. Au clavier : V ou F.',
      'Et maintenant… l\'addition, s\'il vous plaît !',
      function () {
        if (!duo()) return tour(null, B.dureeAddition, suite);
        var premier = etat.equipes[1].score < etat.equipes[0].score ? 1 : 0;
        pret(premier, function () {
          tour(premier, dureeDuo, function () { pret(1 - premier, function () { tour(1 - premier, dureeDuo, suite); }); });
        });
      });

    function pret(eq, go) {
      setActif(eq);
      milieu('');
      var c = carte();
      c.appendChild(el('div', 'etiquette', 'L\'Addition'));
      c.appendChild(el('div', 'question enorme', 'Au tour de ' + nom(eq) + ' !'));
      var a = el('div', 'actions'); c.appendChild(a);
      boutonSuivant(a, 'Top chrono ⏱️', go);
      parler('Au tour de ' + nom(eq) + ' !');
    }
    function tour(eq, duree, fin) {
      var c = carte();
      var haut = el('div', 'avance', eq == null ? 'L\'Addition' : 'L\'Addition · ' + nom(eq));
      var chrono = el('div', 'chrono'), barre = el('div');
      chrono.appendChild(barre);
      var compteur = el('div', 'addition-score', '0 bonne réponse');
      var qBloc = el('div');
      var g = el('div', 'choix deux vf');
      var bV = bouton('', 'vrai', function () { repondre(true); });
      var bF = bouton('', 'fauxv', function () { repondre(false); });
      bV.appendChild(el('span', 'touche', 'V')); bV.appendChild(document.createTextNode('Vrai'));
      bF.appendChild(el('span', 'touche', 'F')); bF.appendChild(document.createTextNode('Faux'));
      g.appendChild(bV); g.appendChild(bF);
      var actions = el('div', 'actions');
      [haut, chrono, compteur, qBloc, g, actions].forEach(function (x) { c.appendChild(x); });
      var bRep = null;

      var bonnes = 0, q = null, zone = null, fini = false, t0 = performance.now(), dernierTic = null;
      function afficher() {
        q = prochaine();
        qBloc.innerHTML = '';
        zone = zoneQuestion(q.texte, 'enorme');
        qBloc.appendChild(zone);
        zone.style.animation = 'entree .2s';
        zone.lire();
      }
      function repondre(v) {
        if (fini) return;
        compterQuestion();
        if (v === q.vrai) { bonnes++; ajouterPoint(eq); son.bon(); flash('bon'); }
        else { son.faux(); flash('faux'); }
        compteur.textContent = bonnes + (bonnes > 1 ? ' bonnes réponses' : ' bonne réponse');
        afficher();
      }
      function boucle() {
        if (fini) return;
        var reste = duree - (performance.now() - t0) / 1000;
        barre.style.transform = 'scaleX(' + Math.max(0, reste / duree) + ')';
        chrono.classList.toggle('urgent', reste < 5);
        var s = Math.ceil(reste);
        if (reste < 5 && s !== dernierTic && s > 0) { dernierTic = s; son.tic(); }
        if (reste <= 0) return terminer();
        requestAnimationFrame(boucle);
      }
      function terminer() {
        fini = true;
        son.buzz();
        bV.disabled = bF.disabled = true;
        if (bRep) bRep.remove();
        var bilan = 'Temps écoulé ! ' + bonnes + (bonnes > 1 ? ' bonnes réponses.' : ' bonne réponse.');
        qBloc.innerHTML = '';
        qBloc.appendChild(el('div', 'question enorme', bilan));
        parler(bilan);
        boutonSuivant(actions, 'Suivant ▶', fin, 'jaune');
      }
      clavier = function (k) {
        if (fini) return;
        if (k === 'v' || k === '1' || k === 'arrowleft') repondre(true);
        else if (k === 'f' || k === '2' || k === 'arrowright') repondre(false);
        else if (k === 'r' && zone) zone.lire();
      };
      if (voixActive()) bRep = bouton('🔁 Répéter', 'petit', function () { if (zone) zone.lire(); });
      if (bRep) actions.appendChild(bRep);
      afficher();
      requestAnimationFrame(boucle);
    }
  }

  /* ---------- Manche 5 : Burger de la mort ---------- */
  function burgerDeLaMort(suite) {
    var BM = B.burgerDeLaMort, joueur = null;
    if (duo()) {
      var a = etat.equipes[0].score, b = etat.equipes[1].score;
      joueur = a > b ? 0 : b > a ? 1 : Math.floor(Math.random() * 2);
    }
    etat.burgerEquipe = joueur;
    var n = BM.questions.length;
    var regle = n + ' questions d\'affilée, sans répondre. Ensuite, il faut redonner les ' + n +
      ' réponses dans l\'ordre. Une seule erreur et le Burger de la mort vous mange.';
    if (duo()) {
      var egalite = etat.equipes[0].score === etat.equipes[1].score;
      regle = (egalite ? 'Égalité ! Le sort désigne ' : 'L\'équipe en tête affronte le Burger : ') + nom(joueur) + '. ' + regle;
    }
    introManche(5, 'Burger de la mort', regle, 'Concentration maximale.', function () { lire(0); }, 'mort');
    if (duo()) setActif(joueur);

    function lire(i) {
      if (i >= n) return repondre();
      var c = carte('mort');
      var q = BM.questions[i];
      c.appendChild(el('div', 'etiquette', 'Question ' + (i + 1) + ' / ' + n));
      var zone = zoneQuestion(q.question, 'enorme');
      c.appendChild(zone);
      var chrono = el('div', 'chrono'), barre = el('div');
      chrono.appendChild(barre); c.appendChild(chrono);
      son.tic();
      if (voixActive()) {
        // Le présentateur lit, puis on laisse 1,5 s avant la question suivante.
        chrono.classList.add('cache');
        var id = jetonParole + 1;
        parler('Question ' + (i + 1) + '. ' + q.question, function () {
          setTimeout(function () { if (id === jetonParole) lire(i + 1); }, 1500);
        });
        return;
      }
      var t0 = performance.now(), d = B.dureeBurger * 1000;
      (function boucle() {
        var r = 1 - (performance.now() - t0) / d;
        barre.style.transform = 'scaleX(' + Math.max(0, r) + ')';
        if (r <= 0) return lire(i + 1);
        requestAnimationFrame(boucle);
      })();
    }
    function repondre() {
      var c = carte('mort');
      c.appendChild(el('div', 'etiquette', 'Burger de la mort'));
      c.appendChild(el('div', 'question', 'Les ' + n + ' réponses, dans l\'ordre !'));
      var cases = el('div', 'cases');
      var lesCases = BM.questions.map(function (q, i) { var x = el('div', 'case', String(i + 1)); cases.appendChild(x); return x; });
      c.appendChild(cases);
      var zone = el('div', 'etiquettes');
      var pos = 0, fini = false;
      melanger(BM.questions.map(function (q) { return q.reponse; }).concat(BM.pieges)).forEach(function (txt) {
        var b = bouton(txt, '', function () {
          if (fini) return;
          if (txt === BM.questions[pos].reponse) {
            son.bon();
            lesCases[pos].textContent = txt; lesCases[pos].classList.add('rempli');
            b.classList.add('utilise'); b.disabled = true;
            pos++;
            if (pos >= n) finir(true);
          } else {
            b.classList.add('faux');
            finir(false);
          }
        });
        zone.appendChild(b);
      });
      c.appendChild(zone);
      var info = el('div', 'info'); c.appendChild(info);
      var actions = el('div', 'actions'); c.appendChild(actions);
      parler('À vous ! Les ' + n + ' réponses, dans l\'ordre.');

      function finir(gagne) {
        fini = true;
        etat.burger = gagne;
        zone.querySelectorAll('.btn').forEach(function (b) { b.disabled = true; });
        if (gagne) {
          son.victoire(); flash('bon');
          info.className = 'info bon';
          info.textContent = 'Incroyable ! Le Burger de la mort est vaincu !';
        } else {
          son.mort(); flash('faux');
          info.className = 'info faux';
          info.textContent = 'Le Burger de la mort a frappé ! Il fallait : ' +
            BM.questions.map(function (q) { return q.reponse; }).join(' · ');
        }
        parler(gagne ? 'Incroyable ! Le Burger de la mort est vaincu !' : 'Le Burger de la mort a frappé !');
        boutonSuivant(actions, 'Résultats 🏆', suite);
      }
    }
  }

  /* ---------- Fin ---------- */
  function resultats() {
    $('#manche-nom').textContent = 'Résultats';
    fermerBuzzers('');
    setActif(null);
    var c = carte();
    c.appendChild(el('span', 'trophee', etat.burger ? '🏆' : '🍔'));
    c.appendChild(el('h2', 'titre-manche', 'Fin du Burger Quiz'));
    var podium, commentaire = '', burgerTxt;
    if (!duo()) {
      var ratio = etat.posees ? etat.score / etat.posees : 0;
      podium = etat.score + ' points';
      commentaire = ratio >= 0.85 ? 'Niveau expert : rien ne te résiste.' :
                    ratio >= 0.65 ? 'Très belle prestation. C\'est une bonne situation, ça.' :
                    ratio >= 0.45 ? 'C\'est pas faux. Mais c\'est pas tout à fait juste non plus.' :
                                    'Pas de bras, pas de chocolat. On révise et on revient.';
      burgerTxt = etat.burger ? 'Et le Burger de la mort est vaincu : tu repars avec le Burger d\'or ! 🍔✨'
                              : 'Mais le Burger de la mort t\'a croqué tout cru…';
    } else {
      var a = etat.equipes[0].score, b = etat.equipes[1].score;
      podium = a === b ? 'Égalité parfaite : ' + a + ' partout !' :
        (a > b ? nom(0) : nom(1)) + ' remporte le Burger Quiz, ' + Math.max(a, b) + ' à ' + Math.min(a, b) + ' !';
      burgerTxt = nom(etat.burgerEquipe) + (etat.burger ? ' a vaincu le Burger de la mort et repart avec le Burger d\'or ! 🍔✨'
                                                       : ' s\'est fait manger par le Burger de la mort…');
    }
    c.appendChild(el('div', 'podium', podium));
    if (commentaire) c.appendChild(el('p', 'animateur', commentaire));
    c.appendChild(el('p', 'regle', burgerTxt));
    var act = el('div', 'actions'); c.appendChild(act);
    boutonSuivant(act, 'Rejouer 🔁', accueil);
    son.victoire();
    parlerApres(1300, podium + ' ' + commentaire + ' ' + burgerTxt.replace(/[🍔✨]/gu, ''));
  }

  /* ---------- Accueil ---------- */
  var MANCHES = [nuggets, selOuPoivre, menus, addition, burgerDeLaMort, resultats];
  function lancer(i) {
    if (i >= MANCHES.length - 1) return MANCHES[MANCHES.length - 1]();
    MANCHES[i](function () { lancer(i + 1); });
  }

  /* Rangée de pilules : un seul choix possible. */
  function selecteur(titre, options, valeur, change) {
    var bloc = el('div', 'reglage');
    bloc.appendChild(el('div', 'reglage-titre', titre));
    var rangee = el('div', 'pilules');
    options.forEach(function (o) {
      var b = bouton(o.label, 'pilule' + (o.id === valeur ? ' choisi' : ''), function () {
        son.clic();
        rangee.querySelectorAll('.pilule').forEach(function (x) { x.classList.remove('choisi'); });
        b.classList.add('choisi');
        change(o.id);
      });
      b.setAttribute('aria-pressed', o.id === valeur);
      rangee.appendChild(b);
    });
    bloc.appendChild(rangee);
    return bloc;
  }

  function accueil() {
    etat = { mode: null, score: 0, posees: 0, equipes: [{ nom: 'Ketchup', score: 0 }, { nom: 'Mayo', score: 0 }], actif: null, burger: false, burgerEquipe: null };
    $('#manche-nom').textContent = '';
    $('#logo-mini').classList.add('cache');
    $('#buzzers').classList.add('cache');
    fermerBuzzers('');
    majScores();
    var c = carte('accueil');
    var logo = el('h1', 'logo');
    logo.appendChild(el('span', 'burger', '🍔'));
    logo.appendChild(el('span', 'texte', 'Burger Quiz'));
    c.appendChild(logo);
    var sous = el('div', 'sous-logo', THEMES[reglages.theme].sousTitre);
    c.appendChild(sous);

    var reglagesBloc = el('div', 'reglages');
    reglagesBloc.appendChild(selecteur('Version', [
      { id: 'repliques', label: '🎬 Spécial répliques' },
      { id: 'classique', label: '🍔 Classique' }
    ], reglages.theme, function (v) { reglages.theme = v; sauverReglages(); sous.textContent = THEMES[v].sousTitre; }));
    if (synth) {
      reglagesBloc.appendChild(selecteur('Questions', [
        { id: 'ecrit', label: '📝 Écrites' },
        { id: 'lu', label: '🎙️ Lues par le présentateur' },
        { id: 'lu-ecrit', label: '🎙️📝 Lues et écrites' }
      ], reglages.lecture, function (v) {
        reglages.lecture = v; sauverReglages();
        if (v !== 'ecrit') { amorcerVoix(); parler('Bonsoir, et bienvenue au Burger Quiz !'); } else taire();
        blocVoix.classList.toggle('cache', v === 'ecrit');
      }));
      // Choix de la voix du présentateur
      var blocVoix = el('div', 'reglage' + (reglages.lecture === 'ecrit' ? ' cache' : ''));
      blocVoix.appendChild(el('div', 'reglage-titre', 'Voix'));
      var menuVoix = el('select', 'choix-voix');
      menuVoix.id = 'voix-presentateur';
      var remplir = function () {
        var liste = voixFrancaises();
        choisirVoix();
        menuVoix.innerHTML = '';
        liste.forEach(function (v) {
          var o = el('option', null, v.name.replace(/\s*\(.*\)\s*$/, '') + ' · ' + (REGIONS[region(v)] || v.lang));
          o.value = v.voiceURI;
          if (voixFr && v.voiceURI === voixFr.voiceURI) o.selected = true;
          menuVoix.appendChild(o);
        });
        if (!liste.length) menuVoix.appendChild(el('option', null, 'Voix française par défaut'));
      };
      remplir();
      if (synth.addEventListener) synth.addEventListener('voiceschanged', remplir);
      menuVoix.addEventListener('change', function () {
        reglages.voix = menuVoix.value; sauverReglages(); choisirVoix();
        parler('Bonsoir, et bienvenue au Burger Quiz !');
      });
      blocVoix.appendChild(menuVoix);
      blocVoix.appendChild(bouton('▶ Tester', 'pilule', function () { amorcerVoix(); parler('Bonsoir, et bienvenue au Burger Quiz !'); }));
      reglagesBloc.appendChild(blocVoix);
    }
    c.appendChild(reglagesBloc);

    var zone = el('div');
    var modes = el('div', 'modes');
    var bSolo = bouton('', 'mode jaune gros', function () { son.jingle(); demarrer('solo'); });
    bSolo.appendChild(el('span', null, '🙋 Solo'));
    bSolo.appendChild(el('small', null, 'Un joueur, un score'));
    var bDuo = bouton('', 'mode rouge gros', function () { son.clic(); choixNoms(); });
    bDuo.appendChild(el('span', null, '🍅 vs 🥚 À deux'));
    bDuo.appendChild(el('small', null, 'Ketchup contre Mayo, avec buzzers'));
    modes.appendChild(bSolo); modes.appendChild(bDuo);
    zone.appendChild(modes);
    c.appendChild(zone);
    clavier = function (k) { if (k === '1') bSolo.click(); if (k === '2') bDuo.click(); };

    function choixNoms() {
      zone.innerHTML = '';
      var noms = el('div', 'noms');
      var champs = ['Ketchup 🍅', 'Mayo 🥚'].map(function (lib, i) {
        var l = el('label', null, lib);
        var inp = el('input');
        inp.id = 'nom-equipe-' + i;
        inp.placeholder = i ? 'Mayo' : 'Ketchup';
        inp.maxLength = 24;
        l.appendChild(inp); noms.appendChild(l);
        return inp;
      });
      zone.appendChild(noms);
      var a = el('div', 'actions'); zone.appendChild(a);
      boutonSuivant(a, 'Que le meilleur gagne !', function () {
        son.jingle();
        demarrer('duo', champs.map(function (x) { return x.value.trim(); }));
      });
      champs.forEach(function (inp) {
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') a.firstChild.click(); });
      });
    }
  }

  function demarrer(mode, noms) {
    B = THEMES[reglages.theme];
    amorcerVoix();
    etat.mode = mode;
    if (noms) etat.equipes.forEach(function (e, i) { if (noms[i]) e.nom = noms[i]; });
    $('#logo-mini').classList.remove('cache');
    if (mode === 'duo') {
      $('#buzzers').classList.remove('cache');
      buzzers.forEach(function (b, i) { b.querySelector('.buzzer-nom').textContent = nom(i); });
    }
    majScores();
    var depart = Math.min(Math.max((parseInt(params.get('manche'), 10) || 1) - 1, 0), MANCHES.length - 1);
    lancer(depart);
  }

  accueil();
})();
