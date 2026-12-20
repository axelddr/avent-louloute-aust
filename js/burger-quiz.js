/* Burger Quiz : moteur du jeu (les questions sont dans data/burger-quiz.js).
   Test : burger-quiz.html?manche=4 démarre directement à la manche 4. */
(function () {
  'use strict';

  var B = window.BURGER;
  var $ = function (s) { return document.querySelector(s); };
  var scene = $('#scene');
  var params = new URLSearchParams(location.search);

  var etat;
  var clavier = null;     // fonction (touche) de l'écran en cours
  var buzzActif = null;   // fonction (équipe) quand les buzzers sont ouverts

  var BRAVO = ['Bonne réponse !', 'Excellent !', 'Bravo, c\'est ça !', 'Magnifique !', 'Ça, c\'est une bonne situation !'];
  var RATE = ['Raté !', 'Ah non…', 'C\'est pas faux… mais c\'est faux.', 'Pas de bras, pas de point.', 'Cassé !'];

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
  }

  /* Une question à choix.
     o = { avance, entete, question, enorme, choix: [...], bonne, info, classeChoix, equipe, suite }
     Solo : on répond directement. À deux, sans « equipe » : on buzze, une erreur donne la main à l'autre.
     À deux, avec « equipe » : seule cette équipe répond. */
  function poserQuestion(o) {
    var c = carte();
    if (o.avance) c.appendChild(el('div', 'avance', o.avance));
    if (o.entete) c.appendChild(o.entete);
    c.appendChild(el('div', 'question' + (o.enorme ? ' enorme' : ''), o.question));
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

    var parBuzzer = duo() && o.equipe == null;
    var repondant = parBuzzer ? null : o.equipe;
    var deuxieme = false, fini = false;

    function activerChoix(on) {
      boutons.forEach(function (b) { if (!b.classList.contains('faux')) b.disabled = !on; });
    }
    function choisir(i) {
      if (fini || boutons[i].disabled) return;
      if (parBuzzer && repondant == null) return;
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
        milieu('À ' + nom(repondant) + ' de répondre !');
        buzzers.forEach(function (b, j) { b.classList.toggle('appuye', j === repondant); });
        return;
      }
      terminer(false);
    }
    function terminer(gagne) {
      fini = true;
      compterQuestion();
      boutons.forEach(function (b) { b.disabled = true; });
      boutons[o.bonne].classList.add('bon');
      fermerBuzzers('');
      info.className = 'info ' + (gagne ? 'bon' : 'faux');
      var phrase = gagne ? hasard(BRAVO) : hasard(RATE);
      if (gagne && duo()) phrase = 'Point pour ' + nom(repondant) + ' !';
      if (!gagne && parBuzzer && deuxieme) phrase = 'Raté pour tout le monde !';
      info.textContent = phrase + (o.info ? ' ' + o.info : '');
      actions.innerHTML = '';
      boutonSuivant(actions, 'Suivant ▶', o.suite, 'jaune');
    }

    if (parBuzzer) {
      activerChoix(false);
      actions.appendChild(bouton('Personne ne sait 🤷', '', function () { if (!fini) terminer(false); }));
      ouvrirBuzzers(function (i) {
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
    };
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
            question: q.question, choix: q.choix, bonne: q.reponse, info: q.info, suite: ensuite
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
          c.appendChild(el('div', 'etiquette', 'Série ' + (s + 1) + ' / ' + B.selOuPoivre.length));
          c.appendChild(el('div', 'question enorme', serie.a + ', ' + serie.b + ', ou les deux ?'));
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
        }, suite);
      });
  }

  /* ---------- Manche 3 : Menus ---------- */
  function menus(suite) {
    var pris = [];
    introManche(3, 'Menus',
      duo() ? B.menus.length + ' menus, quatre « vrai ou faux » chacun. L\'équipe qui a le moins de points choisit la première, puis chaque équipe répond à son menu, sans buzzer.'
            : B.menus.length + ' menus au choix, quatre « vrai ou faux » chacun. Choisis bien.',
      'Vraie réplique ou réplique bidon ? Méfiez-vous, certaines fausses sont très crédibles.',
      function () {
        if (!duo()) return choisir(null, suite);
        var premier = etat.equipes[1].score < etat.equipes[0].score ? 1 : 0;
        choisir(premier, function () { choisir(1 - premier, suite); });
      });

    function choisir(eq, apres) {
      setActif(eq);
      milieu(eq == null ? '' : nom(eq) + ' choisit');
      var c = carte();
      c.appendChild(el('div', 'etiquette', eq == null ? 'Choisis ton menu' : nom(eq) + ', choisissez votre menu'));
      c.appendChild(el('div', 'question', 'Quel menu ?'));
      var g = el('div', 'menus');
      B.menus.forEach(function (m, i) {
        var b = bouton('', 'menu-carte' + (pris.indexOf(i) >= 0 ? ' pris' : ''), function () {
          son.clic(); pris.push(i); jouer(m, eq, apres);
        });
        b.disabled = pris.indexOf(i) >= 0;
        b.appendChild(el('span', 'emoji', m.emoji));
        b.appendChild(el('span', null, m.nom));
        b.appendChild(el('small', null, m.sousTitre));
        g.appendChild(b);
      });
      c.appendChild(g);
      clavier = function (k) {
        var n = parseInt(k, 10);
        if (n >= 1 && n <= B.menus.length && pris.indexOf(n - 1) < 0) g.children[n - 1].click();
      };
    }
    function jouer(m, eq, apres) {
      sequence(m.questions, function (q, i, ensuite) {
        poserQuestion({
          avance: m.emoji + ' ' + m.nom + ' · ' + (i + 1) + ' / ' + m.questions.length,
          question: q.texte, choix: ['Vrai', 'Faux'], classeChoix: 'deux vf',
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
    }
    function tour(eq, duree, fin) {
      var c = carte();
      var haut = el('div', 'avance', eq == null ? 'L\'Addition' : 'L\'Addition · ' + nom(eq));
      var chrono = el('div', 'chrono'), barre = el('div');
      chrono.appendChild(barre);
      var compteur = el('div', 'addition-score', '0 bonne réponse');
      var qEl = el('div', 'question enorme');
      var g = el('div', 'choix deux vf');
      var bV = bouton('', 'vrai', function () { repondre(true); });
      var bF = bouton('', 'fauxv', function () { repondre(false); });
      bV.appendChild(el('span', 'touche', 'V')); bV.appendChild(document.createTextNode('Vrai'));
      bF.appendChild(el('span', 'touche', 'F')); bF.appendChild(document.createTextNode('Faux'));
      g.appendChild(bV); g.appendChild(bF);
      var actions = el('div', 'actions');
      [haut, chrono, compteur, qEl, g, actions].forEach(function (x) { c.appendChild(x); });

      var bonnes = 0, q = null, fini = false, t0 = performance.now(), dernierTic = null;
      function afficher() {
        q = prochaine();
        qEl.textContent = q.texte;
        qEl.style.animation = 'none'; void qEl.offsetWidth; qEl.style.animation = 'entree .2s';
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
        qEl.textContent = 'Temps écoulé ! ' + bonnes + (bonnes > 1 ? ' bonnes réponses.' : ' bonne réponse.');
        boutonSuivant(actions, 'Suivant ▶', fin, 'jaune');
      }
      clavier = function (k) {
        if (fini) return;
        if (k === 'v' || k === '1' || k === 'arrowleft') repondre(true);
        else if (k === 'f' || k === '2' || k === 'arrowright') repondre(false);
      };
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
      c.appendChild(el('div', 'etiquette', 'Question ' + (i + 1) + ' / ' + n));
      c.appendChild(el('div', 'question enorme', BM.questions[i].question));
      var chrono = el('div', 'chrono'), barre = el('div');
      chrono.appendChild(barre); c.appendChild(chrono);
      son.tic();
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
    var burgerTxt;
    if (!duo()) {
      var ratio = etat.posees ? etat.score / etat.posees : 0;
      c.appendChild(el('div', 'podium', etat.score + ' points'));
      c.appendChild(el('p', 'animateur',
        ratio >= 0.85 ? 'Niveau Serge Karamazov : garde du corps de la culture absurde.' :
        ratio >= 0.65 ? 'Très belle prestation. C\'est une bonne situation, ça.' :
        ratio >= 0.45 ? 'C\'est pas faux. Mais c\'est pas tout à fait juste non plus.' :
                        'Pas de bras, pas de chocolat. Une petite soirée DVD s\'impose.'));
      burgerTxt = etat.burger ? 'Et le Burger de la mort est vaincu : tu repars avec le Burger d\'or ! 🍔✨'
                              : 'Mais le Burger de la mort t\'a croqué tout cru…';
    } else {
      var a = etat.equipes[0].score, b = etat.equipes[1].score;
      c.appendChild(el('div', 'podium',
        a === b ? 'Égalité parfaite : ' + a + ' partout !' :
        (a > b ? nom(0) : nom(1)) + ' remporte le Burger Quiz, ' + Math.max(a, b) + ' à ' + Math.min(a, b) + ' !'));
      burgerTxt = nom(etat.burgerEquipe) + (etat.burger ? ' a vaincu le Burger de la mort et repart avec le Burger d\'or ! 🍔✨'
                                                       : ' s\'est fait manger par le Burger de la mort…');
    }
    c.appendChild(el('p', 'regle', burgerTxt));
    var act = el('div', 'actions'); c.appendChild(act);
    boutonSuivant(act, 'Rejouer 🔁', accueil);
    son.victoire();
  }

  /* ---------- Accueil ---------- */
  var MANCHES = [nuggets, selOuPoivre, menus, addition, burgerDeLaMort, resultats];
  function lancer(i) {
    if (i >= MANCHES.length - 1) return MANCHES[MANCHES.length - 1]();
    MANCHES[i](function () { lancer(i + 1); });
  }

  function accueil() {
    etat = { mode: null, score: 0, posees: 0, equipes: [{ nom: 'Ketchup', score: 0 }, { nom: 'Mayo', score: 0 }], actif: null, burger: false, burgerEquipe: null };
    $('#manche-nom').textContent = '';
    $('#logo-mini').classList.add('cache');
    $('#buzzers').classList.add('cache');
    fermerBuzzers('');
    majScores();
    var c = carte();
    var logo = el('h1', 'logo');
    logo.appendChild(el('span', 'burger', '🍔'));
    logo.appendChild(el('span', 'texte', B.titre));
    c.appendChild(logo);
    c.appendChild(el('div', 'sous-logo', B.sousTitre));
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
        inp.placeholder = i ? 'Mayo' : 'Ketchup';
        inp.maxLength = 16;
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
