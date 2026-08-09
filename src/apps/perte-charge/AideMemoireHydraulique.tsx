import AppLayout from '../../components/AppLayout';

type MemoRow = {
  label: string;
  value: string;
  note: string;
};

const moduleRows: MemoRow[] = [
  {
    label: 'Module tuyaux 55 mm',
    note: 'Distance opérationnelle à renseigner selon dotation locale.',
    value: 'À compléter'
  },
  {
    label: 'Module tuyaux 75 mm',
    note: 'Distance opérationnelle à renseigner selon dotation locale.',
    value: 'À compléter'
  },
  {
    label: 'Module alimentation',
    note: 'À préciser selon composition réelle du module.',
    value: 'À compléter'
  }
];

const berceRows: MemoRow[] = [
  {
    label: 'Berce 110',
    note: 'Distance totale disponible à confirmer.',
    value: 'À compléter'
  },
  {
    label: 'Tronçons 110 mm',
    note: 'Nombre et longueur des tuyaux à renseigner.',
    value: 'À compléter'
  },
  {
    label: 'Accessoires / raccords',
    note: 'Compléter selon inventaire de la berce.',
    value: 'À compléter'
  }
];

function MemoTable({ rows }: { rows: MemoRow[] }) {
  return (
    <div className="mt-4 grid gap-3">
      {rows.map((row) => (
        <div
          key={row.label}
          className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[minmax(0,1fr)_10rem]"
        >
          <div>
            <p className="font-black text-slate-950">{row.label}</p>
            <p className="mt-1 text-sm font-semibold text-slate-600">{row.note}</p>
          </div>
          <p className="rounded-md bg-white px-3 py-2 text-sm font-black text-slate-700 shadow-panel sm:text-right">
            {row.value}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function AideMemoireHydraulique() {
  return (
    <AppLayout title="Aide mémoire" subtitle="Modules tuyaux et berce 110" showBack>
      <div className="responsive-workspace">
        <section className="panel">
          <h2 className="panel-title">Modules tuyaux</h2>
          <p className="mt-2 text-sm font-semibold text-slate-600">
            Distances à compléter avec les valeurs validées de l’inventaire local.
          </p>
          <MemoTable rows={moduleRows} />
        </section>

        <section className="panel">
          <h2 className="panel-title">Berce 110</h2>
          <p className="mt-2 text-sm font-semibold text-slate-600">
            Repères à renseigner avant usage opérationnel.
          </p>
          <MemoTable rows={berceRows} />
        </section>

        <section className="panel">
          <h2 className="panel-title">À valider</h2>
          <p className="text-sm font-semibold text-slate-600">
            Cette page sert d’aide mémoire préparatoire. Les distances doivent être confirmées selon le
            matériel disponible, la procédure locale et la doctrine applicable.
          </p>
        </section>
      </div>
    </AppLayout>
  );
}
