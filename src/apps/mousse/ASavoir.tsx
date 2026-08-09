import AppLayout from '../../components/AppLayout';
import InfoBanner from '../../components/InfoBanner';

const sections = [
  {
    title: 'Véhicules eau',
    items: [
      'Engins-pompe : indicatif, équipage, réserve eau, pompe, matériel clé à compléter.',
      'Tonne-pompe / citerne : réserve eau, alimentation, accès, contraintes de gabarit à compléter.'
    ]
  },
  {
    title: 'Véhicules mousse',
    items: [
      'Remorques mousse : nombre, localisation, émulseur, débit disponible à compléter.',
      'Berce cantonale mousse : contenant, armement, conditions d’engagement à compléter.'
    ]
  },
  {
    title: 'Véhicules spéciaux',
    items: [
      'ARI / ventilation : matériel disponible, autonomie, limites d’emploi à compléter.',
      'Échelle / moyens élévateurs : hauteur utile, implantation, accès à compléter.'
    ]
  },
  {
    title: 'Logistique',
    items: [
      'Transport / commandement : missions, moyens radio, documents embarqués à compléter.',
      'Remarques locales : à compléter selon parc véhicules et procédures locales.'
    ]
  }
];

export default function ASavoir() {
  return (
    <AppLayout title="Aide mémoire" subtitle="Informations véhicules" showBack>
      <InfoBanner>
        Page préparatoire. Les informations véhicules sont à compléter et à valider localement.
      </InfoBanner>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sections.map((section) => (
          <section key={section.title} className="panel">
            <h2 className="panel-title">{section.title}</h2>
            <ul className="mt-4 space-y-3">
              {section.items.map((item) => (
                <li
                  key={item}
                  className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-4 text-base font-bold leading-relaxed text-slate-600"
                >
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </AppLayout>
  );
}
