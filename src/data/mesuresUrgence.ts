export type EmergencyMeasure = {
  code: string;
  title: string;
  category: string;
  description: string;
  decision: string;
  payment: string;
  sourcePage: number;
  keywords: string[];
  note?: string;
};

export const emergencyDocument = {
  title: 'Directive DASS Mesures d’urgence',
  version: '25.09.2024',
  source: 'Directive_DASS_MU_25.09.2024.pdf'
};

export const emergencyMeasures: EmergencyMeasure[] = [
  {
    code: '102',
    title: 'Assainissement des locaux communs',
    category: 'Bâtiment / Assainissement',
    description:
      'Assainissement de la cage d’escalier et des locaux communs pour permettre la reprise de l’exploitation de l’immeuble.',
    decision: 'Collaborateur·trice DASS',
    payment: 'DASS',
    sourcePage: 5,
    keywords: ['assainissement', 'locaux communs', 'cage escalier', 'buanderie', 'couloir', 'immeuble']
  },
  {
    code: '103',
    title: 'Pompage des eaux, boues et laves torrentielles',
    category: 'Bâtiment / Assainissement',
    description:
      'Pompage des eaux, des boues et des laves torrentielles, avec évacuation, transport et traitement.',
    decision: 'Inspecteur·trice DDIS & ESi/ISi DASS',
    payment: 'DASS',
    sourcePage: 5,
    keywords: ['pompage', 'eau', 'eaux', 'boue', 'boues', 'lave torrentielle', 'inondation', 'évacuation']
  },
  {
    code: '104',
    title: 'Dépose des revêtements de sol et faux-planchers',
    category: 'Bâtiment / Assainissement',
    description:
      'Dépose des revêtements de sol et faux-planchers pour accélérer l’assèchement, transport et évacuation compris.',
    decision: 'Collaborateur·rice DASS',
    payment: 'DASS',
    sourcePage: 5,
    keywords: ['revêtement', 'sol', 'moquette', 'parquet', 'faux-plancher', 'assèchement', 'dépose']
  },
  {
    code: '105',
    title: 'Pose de déshumidificateurs et ventilateurs',
    category: 'Bâtiment / Assainissement',
    description: 'Pose de déshumidificateurs volumétriques et ventilateurs.',
    decision: 'Collaborateur·rice DASS',
    payment: 'DASS',
    sourcePage: 5,
    keywords: ['déshumidificateur', 'déshumidification', 'ventilateur', 'séchage', 'humidité']
  },
  {
    code: '111',
    title: 'Étaiement des dalles, murs et charpentes',
    category: 'Bâtiment / Maçonnerie',
    description:
      'Étaiement des éléments endommagés pour éviter et limiter des dommages supplémentaires.',
    decision: 'Inspecteur·trice DDIS & ESi/ISi DASS',
    payment: 'DASS',
    sourcePage: 6,
    keywords: ['étaiement', 'étai', 'dalle', 'mur', 'charpente', 'structure', 'effondrement']
  },
  {
    code: '112',
    title: 'Démontage de parties présentant un risque d’effondrement',
    category: 'Bâtiment / Maçonnerie',
    description:
      'Démontage des parties fragilisées ou présentant un risque d’effondrement, avec évacuation des gravats pour soulager les structures.',
    decision: 'Inspecteur·trice DDIS & ESi/ISi DASS',
    payment: 'DASS',
    sourcePage: 6,
    keywords: ['démontage', 'effondrement', 'cheminée', 'mur', 'toiture', 'gravats', 'structure']
  },
  {
    code: '113',
    title: 'Fermeture provisoire des ouvertures',
    category: 'Bâtiment / Maçonnerie',
    description: 'Fermeture provisoire des ouvertures, notamment portes et fenêtres.',
    decision: 'Inspecteur·trice DDIS',
    payment: 'DASS',
    sourcePage: 6,
    keywords: ['fermeture', 'ouverture', 'porte', 'fenêtre', 'provisoire', 'bâtiment ouvert']
  },
  {
    code: '121',
    title: 'Bâchage provisoire et wrapping d’urgence',
    category: 'Bâtiment / Toiture',
    description: 'Bâchage provisoire et wrapping d’urgence.',
    decision: 'Inspecteur·trice DDIS',
    payment: 'DASS',
    sourcePage: 6,
    keywords: ['bâchage', 'bâche', 'wrapping', 'toiture', 'provisoire', 'intempérie']
  },
  {
    code: '122',
    title: 'Mise hors d’eau et étanchéité de toiture plate',
    category: 'Bâtiment / Toiture',
    description:
      'Mise hors d’eau avec descentes d’eau provisoires, étanchéité de toiture plate et colmatage des trous.',
    decision: 'Inspecteur·trice DDIS',
    payment: 'DASS',
    sourcePage: 7,
    keywords: ['mise hors eau', 'hors d’eau', 'étanchéité', 'toiture plate', 'descente eau', 'colmatage']
  },
  {
    code: '123',
    title: 'Montage d’une sur-toiture provisoire',
    category: 'Bâtiment / Toiture',
    description:
      'Montage d’une sur-toiture provisoire, par exemple avec échafaudage, pour une durée à déterminer selon le cas.',
    decision: 'Collaborateur·rice DASS',
    payment: 'DASS',
    sourcePage: 7,
    keywords: ['sur-toiture', 'toiture provisoire', 'échafaudage', 'toit', 'couverture']
  },
  {
    code: '131',
    title: 'Électricité',
    category: 'Bâtiment / Électricité',
    description:
      'Contrôle des alimentations électriques, dépose des lignes dangereuses, isolation des fils visibles sous tension et alimentations provisoires.',
    decision: 'Inspecteur·trice DDIS & ESi/ISi DASS',
    payment: 'DASS',
    sourcePage: 7,
    keywords: ['électricité', 'électrique', 'alimentation', 'ligne sous tension', 'fils', 'danger', 'provisoire'],
    note: 'Selon les cas, vérifier la possibilité de prise en charge par l’assurance perte d’exploitation.'
  },
  {
    code: '141',
    title: 'Sécurisation des installations de chauffage et gaz',
    category: 'Bâtiment / Chauffage et gaz',
    description:
      'Contrôle, vidange, protection contre le gel, arrêt des pompes, dépose des radiateurs et bouchonnage des conduites.',
    decision: 'Inspecteur·trice DDIS',
    payment: 'DASS',
    sourcePage: 8,
    keywords: ['chauffage', 'gaz', 'vidange', 'gel', 'pompe', 'radiateur', 'conduite']
  },
  {
    code: '142',
    title: 'Mise en place d’une chaudière provisoire',
    category: 'Bâtiment / Chauffage et gaz',
    description: 'Mise en place d’une chaudière provisoire, par exemple Bloco chauffage.',
    decision: 'Collaborateur·rice DASS',
    payment: 'DASS',
    sourcePage: 8,
    keywords: ['chaudière', 'chauffage provisoire', 'bloco', 'installation provisoire'],
    note: 'Selon les cas, vérifier la possibilité de prise en charge par l’assurance perte d’exploitation.'
  },
  {
    code: '151',
    title: 'Sécurisation des installations sanitaires',
    category: 'Bâtiment / Sanitaire',
    description:
      'Contrôle, vidange, protection contre le gel, mise hors gel et dépose d’appareils en vue d’une réinstallation.',
    decision: 'Inspecteur·trice DDIS',
    payment: 'DASS',
    sourcePage: 8,
    keywords: ['sanitaire', 'vidange', 'gel', 'hors gel', 'appareil sanitaire', 'canalisation']
  },
  {
    code: '152',
    title: 'Raccordement provisoire des descentes d’eaux',
    category: 'Bâtiment / Sanitaire',
    description:
      'Raccordement provisoire des descentes d’eaux usées et d’eaux claires endommagées à l’intérieur des bâtiments.',
    decision: 'Inspecteur·trice DDIS',
    payment: 'DASS',
    sourcePage: 8,
    keywords: ['eaux usées', 'eaux claires', 'descente', 'raccordement', 'provisoire', 'sanitaire']
  },
  {
    code: '161',
    title: 'Contrôle structurel par un bureau d’ingénierie',
    category: 'Bâtiment / Statique',
    description:
      'Contrôle structurel pour évaluer la solidité du bâtiment et mettre en œuvre des mesures préventives de limitation des dégâts.',
    decision: 'Inspecteur·trice DDIS',
    payment: 'DASS',
    sourcePage: 9,
    keywords: ['ingénieur', 'structure', 'statique', 'solidité', 'effondrement', 'bureau ingénierie']
  },
  {
    code: '171',
    title: 'Sécurisation par société de surveillance',
    category: 'Bâtiment / Surveillance et sécurité',
    description:
      'Sécurisation du site par une société de surveillance pour contrôler les accès, notamment en présence de plusieurs polices mobilières.',
    decision: 'Inspecteur·trice DDIS',
    payment: 'DASS',
    sourcePage: 9,
    keywords: ['surveillance', 'sécurité', 'contrôle accès', 'société surveillance', 'accès', 'gardiennage']
  },
  {
    code: '181',
    title: 'Bûcherons pour dégâts imminents sur un bâtiment',
    category: 'Bâtiment / Divers',
    description:
      'Engagement de bûcherons pour sécuriser un bâtiment assuré contre des dégâts imminents, avec traitement individuel par bâtiment.',
    decision: 'Inspecteur·trice DDIS',
    payment: 'DASS',
    sourcePage: 9,
    keywords: ['bûcheron', 'arbre', 'dégâts imminents', 'bâtiment assuré', 'sécuriser']
  },
  {
    code: '182',
    title: 'Cureuse pour prévention d’un dommage supplémentaire',
    category: 'Bâtiment / Divers',
    description:
      'Engagement d’une cureuse suite à des inondations à proximité d’une habitation pour prévenir un dommage supplémentaire.',
    decision: 'Inspecteur·trice DDIS & ESi/ISi DASS',
    payment: 'DASS',
    sourcePage: 10,
    keywords: ['cureuse', 'inondation', 'habitation', 'prévention', 'dommage supplémentaire'],
    note: 'Une analyse de la couverture d’assurance est nécessaire.'
  },
  {
    code: '183',
    title: 'Machines de chantier pour rétablir l’accessibilité',
    category: 'Bâtiment / Divers',
    description: 'Engagement de machines de chantier pour rétablir l’accessibilité à un secteur privé ou public.',
    decision: 'Inspecteur·trice DDIS',
    payment: 'Autres',
    sourcePage: 10,
    keywords: ['machine chantier', 'accessibilité', 'secteur privé', 'secteur public', 'accès']
  },
  {
    code: '191',
    title: 'Engagement de moyens civils pour intervention rapide',
    category: 'Engagements de moyens civils',
    description:
      'Engagement de moyens civils pour garantir une intervention rapide avec objectif primaire de limiter les dégâts.',
    decision: 'Inspecteur·trice DDIS',
    payment: 'DDIS',
    sourcePage: 10,
    keywords: ['moyens civils', 'hélicoptère', 'intervention rapide', 'accessibilité', 'sauver des vies'],
    note:
      'Conditions citées : accessibilité non garantie, standard de sécurité impossible à respecter, situation permettant de sauver des vies ou limiter les dégâts.'
  },
  {
    code: '192',
    title: 'Moyens civils pour alimentation en eau des pompiers',
    category: 'Engagements de moyens civils',
    description:
      'Engagement de moyens civils pour assurer une alimentation en eau des sapeurs-pompiers en cas de difficulté d’approvisionnement ou de délai trop long.',
    decision: 'Inspecteur·trice DDIS',
    payment: 'DDIS',
    sourcePage: 11,
    keywords: ['alimentation eau', 'eau pompiers', 'moyens civils', 'approvisionnement', 'déploiement']
  },
  {
    code: '202',
    title: 'Assainissement mobilier par entreprise spécialisée',
    category: 'Mobilier / Assainissement',
    description:
      'Assainissement par une entreprise spécialisée incluant assèchement et traitement par ionisation.',
    decision: 'Collaborateur·rice DASS',
    payment: 'DASS',
    sourcePage: 11,
    keywords: ['mobilier', 'assainissement', 'entreprise spécialisée', 'assèchement', 'ionisation']
  },
  {
    code: '203',
    title: 'Nettoyage des textiles par entreprise spécialisée',
    category: 'Mobilier / Assainissement',
    description: 'Nettoyage des textiles par une entreprise spécialisée.',
    decision: 'Collaborateur·rice DASS',
    payment: 'DASS',
    sourcePage: 11,
    keywords: ['textile', 'nettoyage', 'linge', 'vêtement', 'entreprise spécialisée']
  },
  {
    code: '211',
    title: 'Prise en charge des objets d’art',
    category: 'Mobilier / Objets particuliers',
    description:
      'Prise en charge des objets d’art, instruments de musique et objets particuliers par une société spécialisée.',
    decision: 'Collaborateur·rice DASS',
    payment: 'DASS',
    sourcePage: 12,
    keywords: ['objet art', 'instrument musique', 'serveur', 'centrale téléphonique', 'stockage contrôlé']
  },
  {
    code: '212',
    title: 'Machines non transportables',
    category: 'Mobilier / Objets particuliers',
    description:
      'Neutralisation des fumées toxiques, bâchage et assèchement de machines non transportables selon les recommandations d’une entreprise spécialisée.',
    decision: 'Collaborateur·rice DASS',
    payment: 'DASS',
    sourcePage: 12,
    keywords: ['machine non transportable', 'industrie', 'fumées toxiques', 'chlorures', 'bâchage']
  },
  {
    code: '213',
    title: 'Machines, outils et équipements transportables',
    category: 'Mobilier / Objets particuliers',
    description:
      'Prise en charge par une société spécialisée : assainissement, évacuation, stockage en environnement sain, huilage et assèchement.',
    decision: 'Collaborateur·rice DASS',
    payment: 'DASS',
    sourcePage: 12,
    keywords: ['machine transportable', 'outil', 'équipement', 'huilage', 'stockage', 'assèchement']
  },
  {
    code: '221',
    title: 'Denrées périssables dans le cadre privé',
    category: 'Mobilier / Denrées périssables',
    description:
      'Transfert des marchandises dans un lieu approprié ou mesures pour préserver les denrées périssables du domaine privé.',
    decision: 'Collaborateur·rice DASS',
    payment: 'DASS',
    sourcePage: 13,
    keywords: ['denrées', 'périssable', 'marchandise', 'ménage privé', 'transfert']
  },
  {
    code: '222',
    title: 'Denrées périssables dans le cadre professionnel',
    category: 'Mobilier / Denrées périssables',
    description:
      'Transfert ou mesures pour préserver les denrées périssables destinées à un usage commercial.',
    decision: 'Collaborateur·rice DASS',
    payment: 'DASS',
    sourcePage: 13,
    keywords: ['denrées', 'périssable', 'commerce', 'professionnel', 'laboratoire cantonal', 'SCAV'],
    note:
      'Le document précise que seul le laboratoire cantonal (SCAV) est habilité à autoriser l’utilisation commerciale de ces marchandises.'
  }
];
