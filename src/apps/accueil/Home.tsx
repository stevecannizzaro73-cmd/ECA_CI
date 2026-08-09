import AppLayout from '../../components/AppLayout';
import InfoBanner from '../../components/InfoBanner';
import MenuCard from '../../components/MenuCard';
import { menuItems } from '../../data/menu';

export default function Home() {
  return (
    <AppLayout title="Aide à l’engagement" subtitle="Outils rapides pour chef d’intervention">
      <InfoBanner>
        Support d’aide uniquement. Ne remplace jamais la doctrine opérationnelle, les procédures
        locales ni le jugement du chef d’intervention.
      </InfoBanner>

      <nav aria-label="Outils d'aide à l'engagement" className="grid gap-3 md:grid-cols-2">
        {menuItems.map((item) => (
          <MenuCard key={item.href} {...item} />
        ))}
      </nav>
    </AppLayout>
  );
}
