// Chaque objet du bureau : nom au survol, section éventuelle, animation au clic, animation permanente.
export const OBJETS = {
  Chaise: { label: 'À propos de moi', section: 'apropos', click: 'spin', idle: 'swivel' },
  PC: { label: 'Compétences et outils', section: 'competences', click: 'jump' },
  Trophee: { label: 'Diplômes et certifications', section: 'parcours', click: 'spin' },
  Livres: { label: 'Diplômes et certifications', section: 'parcours', click: 'jump' },
  Etagere: { label: 'Diplômes et certifications', section: 'parcours', click: 'wobble' },
  TV: { label: 'Jeux vidéo', section: 'jeux', click: 'wobble' },
  Console: { label: 'Jeux vidéo', section: 'jeux', click: 'jump' },
  Manettes: { label: 'Jeux vidéo', section: 'jeux', click: 'jump' },
  CasqueVR: { label: 'Jeux vidéo', section: 'jeux', click: 'spin' },
  Maillot: { label: 'Le foot', section: 'foot', click: 'wobble' },
  Fanions: { label: 'Fanions Monaco', section: 'foot', click: 'wobble' },
  Robot: { label: 'Tech et IA', section: 'tech', click: 'robot', idle: 'bob' },
  Drone: { label: 'Tech et IA', section: 'tech', click: 'fly', idle: 'hover' },
  MiniRobot: { label: 'Tech et IA', section: 'tech', click: 'spin', idle: 'bob' },
  Ballon: { label: 'Ballon', click: 'ballon' },
  Lampadaire: { label: 'Allumer / éteindre', click: 'lampe' },
  Enceintes: { label: 'Musique', click: 'musique', idle: 'beat' },
  Tasse: { label: 'Tasse de café', click: 'jump' },
  Horloge: { label: 'Horloge', click: 'wobble' },
  Ecran: { label: 'Mon écran', click: 'jump' },
  Clavier: { label: 'Clavier', click: 'shake' },
  Souris: { label: 'Souris', click: 'slide' },
  Casque: { label: 'Casque audio', click: 'jump' },
  Carnet: { label: 'Mon carnet', click: 'jump' },
  Crayons: { label: 'Crayons', click: 'jump' },
  Canette: { label: 'Canette', click: 'spin' },
  PlanteBureau: { label: 'Petite plante', click: 'shake', idle: 'plant' },
  Liege: { label: 'Mes notes', click: 'wobble' },
  Lampe: { label: 'Lampe', click: 'jump' },
  MeubleTV: { label: 'Meuble télé', click: 'jump' },
  Pegboard: { label: 'Panneau à outils', click: 'wobble' },
  Figurine: { label: 'Figurine', click: 'spin', idle: 'bob' },
  Lierre: { label: 'Lierre', click: 'shake', idle: 'plant' },
  EtagereTV: { label: 'Ma collection de jeux', click: 'wobble' },
  PosterTech: { label: 'Poster', click: 'wobble' },
  PosterGame: { label: 'Poster', click: 'wobble' },
  Tabouret: { label: 'Tabouret', click: 'jump' },
  Plante: { label: 'Plante', click: 'shake', idle: 'plant' },
  Pouf: { label: 'Pouf', click: 'squish' },
  Baskets: { label: 'Baskets', click: 'jump' },
  LivresSol: { label: 'Pile de livres', click: 'jump' },
  PileJeux: { label: 'Pile de jeux', click: 'jump' },
  Rideaux: { label: 'Rideaux', click: 'wave', idle: 'sway' },
  PlantesFenetre: { label: 'Plantes', click: 'shake', idle: 'plant' },
  Guirlande: { label: 'Guirlande', click: 'wave', idle: 'sway' },
  Bureau: { label: 'Bureau', click: 'wobble' },
  Champignons: { label: 'Champignons', click: 'squish' },
  MiniIle1: { label: 'Mini-île', idle: 'float1' },
  MiniIle2: { label: 'Mini-île', idle: 'float2' },
  MiniIle3: { label: 'Mini-île', idle: 'float3' },
  Lianes: { idle: 'lianes' },
};

export const SECTIONS = {
  apropos: {
    kicker: 'La chaise', title: 'À propos',
    html: `<p>Je m'appelle <b>Massimo Feltrin</b>. Je suis chargé de communication et marketing digital, basé près de Pau.</p>
<h3>Les domaines où je peux intervenir</h3>
<div class="chips"><span>Communication interne et externe</span><span>Marketing digital</span><span>Sites web</span><span>Vidéo</span><span>Réseaux sociaux</span><span>Data et analyse</span><span>IA et automatisation</span></div>
<p>Mon métier, c'est de comprendre un sujet technique et de l'expliquer simplement à ceux qui ne le connaissent pas.</p>
<h3>En dehors du travail</h3>
<div class="chips"><span>Tech et IA</span><span>Industrie</span><span>Football</span><span>Jeux vidéo</span></div>
<h3>Langues</h3>
<p>Anglais courant (C1), espagnol A2.</p>`,
  },
  competences: {
    kicker: 'Le PC', title: 'Compétences et outils',
    html: `<h3>Métier</h3>
<div class="chips"><span>Communication digitale</span><span>Communication interne</span><span>Sites web</span><span>Vidéo</span><span>Réseaux sociaux</span><span>Génération de leads</span><span>Data et analyse</span></div>
<h3>Web et marketing</h3>
<div class="chips"><span>UX/UI</span><span>Shopify</span><span>WordPress</span><span>HTML / CSS</span><span>SEO</span><span>SEA</span><span>Google Analytics</span><span>LinkedIn Campaigns</span><span>Mailchimp</span></div>
<h3>Création</h3>
<div class="chips"><span>PAO</span><span>Photoshop</span><span>Illustrator</span><span>InDesign</span><span>Premiere Pro</span><span>Canva</span><span>CapCut</span></div>
<h3>IA et automatisation</h3>
<div class="chips"><span>Agents IA</span><span>n8n</span><span>Zapier</span><span>ChatGPT</span><span>Claude</span><span>Gemini</span><span>Claude Code</span><span>GitHub Copilot</span></div>`,
  },
  parcours: {
    kicker: "L'étagère", title: 'Diplômes et certifications',
    html: `<div class="item"><h3>Master 2 Stratégie d'innovation et communication</h3><p class="when">ENC Nantes · 2019 – 2020</p></div>
<div class="item"><h3>Master 1 Management de projets de communication</h3><p class="when">ENC Nantes · 2018 – 2019</p></div>
<div class="item"><h3>Bachelor Marketing digital et réseaux sociaux</h3><p class="when">ISEFAC Nantes · 2017 – 2018</p></div>
<div class="item"><h3>DUT Métiers du multimédia et de l'internet</h3><p class="when">IUT Angoulême · 2015 – 2017</p></div>
<h3>Certifications</h3>
<ul><li>CS50's Computer Science for Business · Harvard University · novembre 2026</li><li>NVIDIA Technologies Curriculum et NVIDIA Marketing Guidelines · octobre 2025</li><li>Marketing expert certifié Google · mai 2024</li><li>Google Analytics avancé · février 2024</li></ul>`,
  },
  tech: {
    kicker: 'Le robot', title: 'Tech et IA',
    html: `<p>Je suis de près ce qui sort en IA et je l'utilise au quotidien : pour écrire, pour automatiser des tâches avec n8n et Zapier, et pour coder avec Claude Code.</p>
<p>J'ai suivi les formations NVIDIA (Technologies Curriculum et Marketing Guidelines) et le cours CS50 de Harvard pour mieux comprendre ce qu'il y a derrière.</p>`,
  },
  jeux: {
    kicker: 'La console', title: 'Jeux vidéo',
    html: `<p>Le football et les jeux vidéo sont mes deux passions.</p>
<p>Les jeux vidéo m'intéressent autant pour le plaisir de jouer que pour ce qu'il y a derrière : la construction d'un univers, la narration, et la façon dont un studio fait vivre une communauté autour d'un titre.</p>
<p>C'est un secteur où la communication et le marketing comptent beaucoup dans le succès d'un jeu, des bandes-annonces aux réseaux sociaux. C'est aussi ce qui m'a donné l'idée de ce portfolio : un lieu qu'on explore, plutôt qu'une page qu'on fait défiler.</p>`,
  },
  foot: {
    kicker: 'Le maillot', title: 'Football',
    html: `<p>J'ai joué au foot et je suis la Ligue 1 chaque semaine. Mon club, c'est l'<b>AS Monaco</b>, d'où le maillot rouge et blanc au mur.</p>`,
  },
  contact: {
    kicker: 'Contact', title: 'Me contacter',
    html: `<p>Je suis disponible pour un poste en communication, marketing digital ou data.</p>
<h3>E-mail</h3><p><a href="mailto:massimofeltrin13@gmail.com">massimofeltrin13@gmail.com</a></p>
<h3>LinkedIn</h3><p><a href="https://www.linkedin.com/in/massimo-feltrin" target="_blank" rel="noopener">linkedin.com/in/massimo-feltrin</a></p>
<h3>Portfolio de projets</h3><p><a href="https://massfr.github.io/Portfolio" target="_blank" rel="noopener">massfr.github.io/Portfolio</a></p>
<h3>CV</h3><p><a href="#" data-goto="cv">Voir mon CV</a></p>`,
  },
  cv: {
    kicker: 'CV', title: 'Mon CV',
    html: `<p class="cvnote">Cliquez sur le CV pour zoomer.</p><div class="cvwrap"><img class="cvimg" src="cv.webp" width="1489" height="2105" alt="CV de Massimo Feltrin, chargé de communication et marketing : expériences chez Solymea, ThinkDeep AI, TotalEnergies, Intermarché, Gérontopôle des Pays de la Loire et Hospimedi ; compétences web, création, marketing et IA ; diplômes de l'ENC Nantes, de l'ISEFAC et de l'IUT d'Angoulême ; certifications Harvard CS50, NVIDIA et Google."></div>`,
  },
};
