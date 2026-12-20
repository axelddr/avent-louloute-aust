/* =====================================================================
   BURGER QUIZ, VERSION CLASSIQUE : culture générale absurde.
   Même format que data/burger-quiz.js (le mode d'emploi est en haut de ce fichier).
   ===================================================================== */

window.BURGER_CLASSIQUE = {
  titre: "Burger Quiz",
  sousTitre: "Version classique : culture générale absurde",
  dureeAddition: 45,
  dureeBurger: 5,

  nuggets: [
    { question: "Combien de pattes a une araignée ?",
      choix: ["6", "8", "10", "Ça dépend de son humeur"], reponse: 1 },
    { question: "Quelle est la capitale de l'Australie ?",
      choix: ["Sydney", "Melbourne", "Canberra", "Kangourou-Ville"], reponse: 2,
      info: "Eh non, pas Sydney." },
    { question: "De quelle couleur est la boîte noire d'un avion ?",
      choix: ["Noire", "Orange", "Transparente", "Écossaise"], reponse: 1,
      info: "Orange vif, pour la retrouver plus facilement." },
    { question: "Que mange principalement le panda géant ?",
      choix: ["Des nems", "Des pandas plus petits", "Du bambou", "De la salade de riz"], reponse: 2 },
    { question: "Combien de temps dure un match de rugby, hors prolongations ?",
      choix: ["60 minutes", "80 minutes", "90 minutes", "Jusqu'à ce que quelqu'un pleure"], reponse: 1 },
    { question: "Quel est l'animal terrestre le plus rapide ?",
      choix: ["L'autruche", "Le lièvre", "Un livreur en scooter", "Le guépard"], reponse: 3 },
    { question: "Combien de cœurs a une pieuvre ?",
      choix: ["1", "2", "3", "8, un par bras"], reponse: 2 },
    { question: "Quel fruit met-on dans une tarte Tatin ?",
      choix: ["La pomme", "La poire", "La banane", "La raclette"], reponse: 0 },
    { question: "Quelle est la planète la plus proche du Soleil ?",
      choix: ["Vénus", "Mars", "Mercure", "Pluton, par politesse"], reponse: 2 }
  ],

  selOuPoivre: [
    { a: "Un fromage", b: "Une ville",
      items: [
        { texte: "Reblochon", reponse: "a" },
        { texte: "Clermont-Ferrand", reponse: "b" },
        { texte: "Camembert", reponse: "deux", info: "C'est aussi un village de l'Orne." },
        { texte: "Mimolette", reponse: "a" },
        { texte: "Munster", reponse: "deux", info: "Une commune du Haut-Rhin." },
        { texte: "Brest", reponse: "b" },
        { texte: "Maroilles", reponse: "deux", info: "Une commune du Nord." }
      ] },
    { a: "Une voiture", b: "Un animal",
      items: [
        { texte: "Ornithorynque", reponse: "b" },
        { texte: "Twingo", reponse: "a" },
        { texte: "Jaguar", reponse: "deux" },
        { texte: "Capybara", reponse: "b" },
        { texte: "Panda", reponse: "deux", info: "Merci Fiat." },
        { texte: "Clio", reponse: "a" },
        { texte: "Coccinelle", reponse: "deux", info: "Merci Volkswagen." }
      ] }
  ],

  menus: [
    { nom: "Menu Bestioles", emoji: "🦦", sousTitre: "Les animaux bizarres",
      questions: [
        { texte: "Le wombat fait des crottes en forme de cube.", vrai: true },
        { texte: "Le flamant rose naît déjà tout rose.", vrai: false, info: "Il naît gris-blanc, le rose vient de ce qu'il mange." },
        { texte: "La girafe a plus de vertèbres dans le cou que l'humain.", vrai: false, info: "Sept chacun, les siennes sont juste énormes." },
        { texte: "L'ornithorynque pond des œufs.", vrai: true }
      ] },
    { nom: "Menu Frigo", emoji: "🍟", sousTitre: "La bouffe",
      questions: [
        { texte: "Le miel peut se conserver des milliers d'années.", vrai: true },
        { texte: "Les cacahuètes poussent dans les arbres.", vrai: false, info: "Elles poussent sous terre." },
        { texte: "Pour un botaniste, la tomate est un fruit.", vrai: true },
        { texte: "Le gruyère français doit obligatoirement avoir des trous.", vrai: true, info: "Contrairement au gruyère suisse, qui n'en a presque pas." }
      ] },
    { nom: "Menu Carcasse", emoji: "🦴", sousTitre: "Le corps humain",
      questions: [
        { texte: "Le fémur est l'os le plus long du corps.", vrai: true },
        { texte: "Un adulte a environ 206 os.", vrai: true },
        { texte: "Le cœur se trouve du côté droit de la poitrine.", vrai: false },
        { texte: "L'humain a trois poumons, dont un de secours.", vrai: false }
      ] }
  ],

  addition: [
    { texte: "Le mont Blanc est le plus haut sommet des Alpes", vrai: true },
    { texte: "Paris est la capitale de la Belgique", vrai: false },
    { texte: "Le Soleil est une étoile", vrai: true },
    { texte: "Le dauphin est un poisson", vrai: false },
    { texte: "Une année bissextile compte 366 jours", vrai: true },
    { texte: "La tour Eiffel est à Lyon", vrai: false },
    { texte: "La chauve-souris est un mammifère", vrai: true },
    { texte: "Le Pacifique est le plus grand océan", vrai: true },
    { texte: "Les pingouins vivent au pôle Sud", vrai: false },
    { texte: "L'araignée est un insecte", vrai: false },
    { texte: "7 fois 8 font 56", vrai: true },
    { texte: "Le Rhône se jette dans la Méditerranée", vrai: true },
    { texte: "Un kilo de plumes pèse moins lourd qu'un kilo de plomb", vrai: false },
    { texte: "Napoléon est mort à Sainte-Hélène", vrai: true },
    { texte: "La baleine bleue est le plus grand animal du monde", vrai: true },
    { texte: "Le Brésil est en Afrique", vrai: false },
    { texte: "Une heure fait 3 600 secondes", vrai: true },
    { texte: "Le français est une langue officielle du Canada", vrai: true },
    { texte: "Un hexagone a 8 côtés", vrai: false },
    { texte: "L'eau bout à 100 degrés au niveau de la mer", vrai: true },
    { texte: "La Lune a une atmosphère respirable", vrai: false },
    { texte: "Un triangle a trois côtés", vrai: true },
    { texte: "Le loup est l'ancêtre du chien", vrai: true },
    { texte: "La Seine passe par Marseille", vrai: false }
  ],

  burgerDeLaMort: {
    questions: [
      { question: "Combien de côtés a un hexagone ?", reponse: "6" },
      { question: "De quelle couleur est le cheval blanc d'Henri IV ?", reponse: "Blanc" },
      { question: "La capitale de l'Italie ?", reponse: "Rome" },
      { question: "Combien de minutes dans une heure ?", reponse: "60" },
      { question: "Le plus grand océan du monde ?", reponse: "Le Pacifique" }
    ],
    pieges: ["8", "5", "Gris", "Noir", "Milan", "Naples", "100", "30", "L'Atlantique", "L'Indien"]
  }
};
