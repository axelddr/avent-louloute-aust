/* =====================================================================
   BURGER QUIZ : les questions. C'est le seul fichier à modifier.
   =====================================================================

   5 manches, dans l'ordre :
     1. nuggets       : QCM à 4 choix.          { question, choix: [...], reponse: index, info (optionnel) }
     2. selOuPoivre   : des séries « A, B ou les deux ? ».
                        { a: "...", b: "...", items: [{ texte, reponse: "a" | "b" | "deux", info }] }
     3. menus         : des menus au choix (un par équipe à deux), chacun 4 questions « vrai ou faux ».
                        { nom, emoji, sousTitre, questions: [{ texte, vrai: true | false, info }] }
     4. addition      : vrai ou faux en rafale, contre la montre (mélangé à chaque partie).
                        { texte, vrai: true | false }
     5. burgerDeLaMort: 5 questions posées d'affilée, puis il faut redonner les 5 réponses
                        DANS L'ORDRE parmi toutes les étiquettes (bonnes réponses + pièges).
                        { questions: [{ question, reponse }], pieges: [...] }

   « info » = petite phrase affichée après la réponse (optionnel).
   ===================================================================== */

window.BURGER = {
  titre: "Burger Quiz",
  sousTitre: "Spécial répliques à la con",
  dureeAddition: 45,     // secondes en solo (à deux : chaque équipe a les 2/3 de ce temps)
  dureeBurger: 5,        // secondes d'affichage de chaque question du Burger de la mort

  nuggets: [
    { question: "Complète : « Pas de bras… »",
      choix: ["… pas de chocolat !", "… pas de câlin !", "… pas de karaté !", "… pas de tartine !"], reponse: 0,
      info: "La Cité de la Peur, évidemment." },
    { question: "Dans La Cité de la Peur, quel est le métier d'Odile Deray ?",
      choix: ["Projectionniste", "Attachée de presse", "Commissaire", "Prof de Carioca"], reponse: 1,
      info: "Odile Deray (Chantal Lauby), attachée de presse du film « Red is Dead »." },
    { question: "Avec quoi tue le tueur de « Red is Dead » ?",
      choix: ["Une baguette et un camembert", "Une pelle et un râteau", "Un marteau et une faucille", "Un sèche-cheveux"], reponse: 2,
      info: "Red is Dead… le marteau et la faucille, forcément." },
    { question: "« C'est une bonne situation ça, scribe ? » vient de…",
      choix: ["Les Visiteurs", "Astérix & Obélix : Mission Cléopâtre", "Kaamelott", "OSS 117"], reponse: 1,
      info: "Et Otis répond qu'il ne croit pas qu'il y ait de bonne ou de mauvaise situation…" },
    { question: "Dans OSS 117, Hubert Bonisseur de La Bath aime se beurrer…",
      choix: ["la tartine", "le croissant", "la raclette", "la biscotte"], reponse: 3 },
    { question: "Les derniers mots de George Abitbol, l'homme le plus classe du monde ?",
      choix: ["« Monde de merde ! »", "« Rosebud… »", "« C'est pas faux. »", "« Cassé ! »"], reponse: 0,
      info: "La Classe américaine (Le Grand Détournement)." },
    { question: "Dans Le Dîner de cons : « Il s'appelle Juste… »",
      choix: ["Lenoir", "Leroux", "Leblanc", "Pignon"], reponse: 2,
      info: "« Ah bon, il n'a pas de prénom ? »" },
    { question: "Dans RRRrrrr!!!, que volent les Cheveux Sales aux Cheveux Propres ?",
      choix: ["Le feu", "La recette du shampooing", "La recette du rougail", "Un mammouth"], reponse: 1 },
    { question: "Dans Mandibules (avec les deux du Palmashow), qu'est-ce qu'ils veulent dresser ?",
      choix: ["Un chien qui parle", "Une mouche géante", "Un pigeon voyageur", "Un mammouth"], reponse: 1,
      info: "Elle s'appelle Dominique." },
    { question: "Complète : « Le fil rouge sur le bouton rouge… »",
      choix: ["… et ça fait boum !", "… le fil vert sur le bouton vert !", "… le fil bleu dans la prise !", "… et on court !"], reponse: 1,
      info: "Mais où est donc passée la septième compagnie ?" },
    { question: "Dans la 7e compagnie, quel est le grade de Chaudard ?",
      choix: ["Général", "Caporal", "Sergent-chef", "Colonel"], reponse: 2,
      info: "Le sergent-chef Chaudard, joué par Pierre Mondy." }
  ],

  selOuPoivre: [
    { a: "La Cité de la Peur", b: "Kaamelott",
      items: [
        { texte: "« Barrez-vous, cons de mimes ! »", reponse: "a" },
        { texte: "« C'est pas faux. »", reponse: "b", info: "Perceval, toujours." },
        { texte: "Alain Chabat", reponse: "deux", info: "Serge Karamazov d'un côté, le duc d'Aquitaine de l'autre." },
        { texte: "« Le gras, c'est la vie. »", reponse: "b", info: "Karadoc." },
        { texte: "La Carioca", reponse: "a" },
        { texte: "Le sloubi", reponse: "b" }
      ] },
    { a: "Les Bronzés font du ski", b: "Les Visiteurs",
      items: [
        { texte: "« Sur un malentendu, ça peut marcher. »", reponse: "a", info: "Jean-Claude Dusse." },
        { texte: "« Que trépasse si je faiblis ! »", reponse: "b", info: "Godefroy de Montmirail." },
        { texte: "Christian Clavier", reponse: "deux", info: "Jérôme dans Les Bronzés, Jacquouille dans Les Visiteurs." },
        { texte: "Le planté du bâton", reponse: "a" },
        { texte: "« Okayyy ! »", reponse: "b", info: "Jacquouille la Fripouille." },
        { texte: "Marie-Anne Chazel", reponse: "deux", info: "Gigi dans Les Bronzés, Ginette dans Les Visiteurs." }
      ] },
    { a: "La 7e compagnie", b: "OSS 117",
      items: [
        { texte: "« Le fil rouge sur le bouton rouge… »", reponse: "a" },
        { texte: "« Comment est votre blanquette ? »", reponse: "b" },
        { texte: "Pierre Mondy", reponse: "a", info: "Le sergent-chef Chaudard." },
        { texte: "Jean Dujardin", reponse: "b" },
        { texte: "La débâcle de 1940", reponse: "a" },
        { texte: "Un chef persuadé d'avoir tout compris", reponse: "deux", info: "Chaudard et Hubert, même combat." },
        { texte: "« J'aime me beurrer la biscotte. »", reponse: "b" }
      ] }
  ],

  menus: [
    { nom: "Menu Odile Deray", emoji: "🎬", sousTitre: "La Cité de la Peur et Les Nuls",
      questions: [
        { texte: "« Barrez-vous, cons de mimes ! » est une vraie réplique.", vrai: true },
        { texte: "« Pas de jambes, pas de vélo ! » est une vraie réplique.", vrai: false, info: "Pas de bras, pas de chocolat." },
        { texte: "Le titre complet du film est « La Cité de la Peur : une comédie familiale ».", vrai: true },
        { texte: "Serge Karamazov est projectionniste.", vrai: false, info: "Il est garde du corps." }
      ] },
    { nom: "Menu Hubert", emoji: "🕶️", sousTitre: "OSS 117",
      questions: [
        { texte: "« J'aime me beurrer la biscotte. » est une vraie réplique.", vrai: true },
        { texte: "« J'aime me tartiner la brioche. » est une vraie réplique.", vrai: false },
        { texte: "« Comment est votre blanquette ? » est une vraie réplique.", vrai: true },
        { texte: "« Une démocratie, c'est quand il y a des salades dans le jardin. » est une vraie réplique.", vrai: false,
          info: "La vraie parle de dictature, de chapeaux gris et de chaussures à fermeture éclair." }
      ] },
    { nom: "Menu Perceval", emoji: "⚔️", sousTitre: "Kaamelott",
      questions: [
        { texte: "« C'est pas faux. » est une vraie réplique.", vrai: true },
        { texte: "« Le beurre, c'est la mort. » est une vraie réplique.", vrai: false, info: "Le gras, c'est la vie !" },
        { texte: "« Le gras, c'est la vie. » est une vraie réplique.", vrai: true },
        { texte: "Arthur est surnommé « l'homme le plus classe du monde ».", vrai: false, info: "Ça, c'est George Abitbol." }
      ] },
    { nom: "Menu Chaudard", emoji: "🪖", sousTitre: "La 7e compagnie",
      questions: [
        { texte: "« Le fil rouge sur le bouton rouge, le fil vert sur le bouton vert. » est une vraie réplique.", vrai: true },
        { texte: "« Le fil bleu dans la prise, et on n'en parle plus. » est une vraie réplique.", vrai: false },
        { texte: "Chaudard est sergent-chef.", vrai: true },
        { texte: "Pithivier est le colonel de la compagnie.", vrai: false, info: "Pithivier, colonel ? Jamais de la vie." }
      ] }
  ],

  addition: [
    { texte: "« Cassé ! » : Brice de Nice", vrai: true },
    { texte: "« Monde de merde ! » : Les Visiteurs", vrai: false },
    { texte: "Jacquouille la Fripouille est joué par Christian Clavier", vrai: true },
    { texte: "« Il s'appelle Juste Leblanc » : Le Dîner de cons", vrai: true },
    { texte: "« Sur un malentendu, ça peut marcher » : Kaamelott", vrai: false },
    { texte: "La mouche de Mandibules s'appelle Dominique", vrai: true },
    { texte: "« C'est pas faux » : Perceval", vrai: true },
    { texte: "« Que trépasse si je faiblis ! » : Brice de Nice", vrai: false },
    { texte: "Odile Deray est jouée par Chantal Lauby", vrai: true },
    { texte: "Le commissaire Bialès est joué par Gérard Darmon", vrai: true },
    { texte: "« J'aime me beurrer la biscotte » : Hubert Bonisseur de La Bath", vrai: true },
    { texte: "Dans RRRrrrr!!!, la tribu rivale, ce sont les Cheveux Propres", vrai: true },
    { texte: "« Bref. » : Kyan Khojandi", vrai: true },
    { texte: "Les Inconnus chantent « Isabelle a les yeux verts »", vrai: false },
    { texte: "Le bon et le mauvais chasseur : un sketch des Inconnus", vrai: true },
    { texte: "« Oublie que t'as aucune chance, vas-y fonce ! » : Jean-Claude Dusse", vrai: true },
    { texte: "« Okayyy ! » : Godefroy de Montmirail", vrai: false },
    { texte: "Caméra Café se passe dans une boulangerie", vrai: false },
    { texte: "« Mais qui a tué Pamela Rose ? » : Kad et Olivier", vrai: true },
    { texte: "Otis est le scribe de Numérobis", vrai: true },
    { texte: "Serge Karamazov est garde du corps", vrai: true },
    { texte: "« Le gras, c'est la vie » : Perceval", vrai: false },
    { texte: "La Classe américaine a été tournée avec des acteurs français", vrai: false },
    { texte: "Le tueur de « Red is Dead » utilise une pelle et un râteau", vrai: false },
    { texte: "Chaudard est joué par Pierre Mondy", vrai: true },
    { texte: "Pithivier est joué par Jean Lefebvre", vrai: true },
    { texte: "Dans le premier film, Tassin est joué par Aldo Maccione", vrai: true },
    { texte: "La 7e compagnie se passe pendant la Première Guerre mondiale", vrai: false },
    { texte: "« J'ai glissé, chef ! » : la 7e compagnie", vrai: true }
  ],

  burgerDeLaMort: {
    questions: [
      { question: "La danse de La Cité de la Peur ?", reponse: "La Carioca" },
      { question: "Ce que dit Brice quand il t'humilie ?", reponse: "Cassé !" },
      { question: "Le plat qu'Hubert demande dans OSS 117 ?", reponse: "La blanquette" },
      { question: "Le prénom de la mouche de Mandibules ?", reponse: "Dominique" },
      { question: "Le jeu préféré de Perceval ?", reponse: "Le sloubi" }
    ],
    pieges: ["La Macarena", "La Lambada", "Pété !", "Brisé !", "La choucroute", "Le pot-au-feu",
             "Bernard", "Ginette", "Le tarot", "Le bonneteau"]
  }
};
