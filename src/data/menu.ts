export type MenuIcon = 'radio' | 'foam' | 'gauge' | 'apr' | 'knowledge' | 'emergency';

export type MenuItem = {
  title: string;
  description: string;
  href: string;
  icon: MenuIcon;
};

export const menuItems: MenuItem[] = [
  {
    title: 'Surveillance ARI',
    description: 'Suivre les équipes engagées et les alertes.',
    href: '/surveillance-apr',
    icon: 'apr'
  },
  {
    title: 'Taux d’application mousse',
    description: 'Préparer débit, volume et répartition indicatifs.',
    href: '/calcul-mousse',
    icon: 'foam'
  },
  {
    title: 'Mesures d’urgence',
    description: 'Préparer les actions réflexes à valider localement.',
    href: '/mesures-urgence',
    icon: 'emergency'
  },
  {
    title: 'Message radio opérationnel',
    description: 'Structurer rapidement un compte rendu clair.',
    href: '/message-radio',
    icon: 'radio'
  },
  {
    title: 'Pertes de charge',
    description: 'Lire les pertes depuis le tableau source.',
    href: '/pertes-charge',
    icon: 'gauge'
  },
  {
    title: 'Aide mémoire',
    description: 'Regrouper les informations utiles sur les véhicules.',
    href: '/aide-memoire',
    icon: 'knowledge'
  }
];
