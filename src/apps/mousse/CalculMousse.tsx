import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';

type FoamInputs = {
  surface: string;
  productType: string;
  applicationRate: string;
  duration: string;
  concentrateRate: string;
};

type FoamResults = {
  requiredFlow: number;
  totalSolution: number;
  concentrateVolume: number | null;
  retainedDuration: number;
};

const initialInputs: FoamInputs = {
  surface: '',
  productType: '',
  applicationRate: '6',
  duration: '20',
  concentrateRate: '3'
};

const parseNumber = (value: string) => {
  if (!value.trim()) {
    return null;
  }

  const number = Number(value.replace(',', '.'));
  return Number.isFinite(number) ? number : null;
};

const parseStrictPositiveNumber = (value: string) => {
  const number = parseNumber(value);
  return number !== null && number > 0 ? number : null;
};

const parseOptionalPositiveNumber = (value: string) => {
  const number = parseNumber(value);
  return number !== null && number >= 0 ? number : null;
};

const formatNumber = (value: number) =>
  new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 2
  }).format(value);

const getApplicationRateLabel = (value: string) => {
  if (value === '6') {
    return '6 L/min/m² - hydrocarbures';
  }

  if (value === '10') {
    return '10 L/min/m² - produits polaires';
  }

  return '';
};

function buildFoamSummary(inputs: FoamInputs, results: FoamResults | null) {
  const applicationRateLabel = getApplicationRateLabel(inputs.applicationRate);

  const lines = [
    inputs.productType.trim() ? `Type de produit : ${inputs.productType.trim()}` : null,
    inputs.surface ? `Surface : ${inputs.surface} m²` : null,
    applicationRateLabel ? `Taux d’application : ${applicationRateLabel}` : null,
    inputs.duration ? `Durée d’application : ${inputs.duration} min` : null,
    inputs.concentrateRate ? `Concentration émulseur : ${inputs.concentrateRate} %` : null,
    'Formule débit solution : surface x taux d’application',
    inputs.concentrateRate
      ? 'Formule stock émulseur : débit solution x concentration x durée / 100'
      : null,
    results ? `Débit solution requis : ${formatNumber(results.requiredFlow)} L/min` : null,
    results ? `Volume total de solution : ${formatNumber(results.totalSolution)} L` : null,
    results?.concentrateVolume !== null && results
      ? `Stock indicatif d’émulseur pur : ${formatNumber(results.concentrateVolume)} L`
      : null,
    'Calcul indicatif à valider selon doctrine / procédure locale.'
  ];

  return lines.filter(Boolean).join('\n');
}

export default function CalculMousse() {
  const [inputs, setInputs] = useState<FoamInputs>(initialInputs);
  const [summary, setSummary] = useState('');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const results = useMemo<FoamResults | null>(() => {
    const surface = parseStrictPositiveNumber(inputs.surface);
    const rate = parseStrictPositiveNumber(inputs.applicationRate);
    const duration = parseStrictPositiveNumber(inputs.duration);
    const concentrateRate = parseOptionalPositiveNumber(inputs.concentrateRate);

    if (surface === null || rate === null || duration === null) {
      return null;
    }

    const requiredFlow = surface * rate;
    const totalSolution = requiredFlow * duration;
    const concentrateVolume =
      concentrateRate === null ? null : totalSolution * (concentrateRate / 100);

    return {
      requiredFlow,
      totalSolution,
      concentrateVolume,
      retainedDuration: duration
    };
  }, [inputs.applicationRate, inputs.concentrateRate, inputs.duration, inputs.surface]);

  const updateInput = (key: keyof FoamInputs, value: string) => {
    setInputs((current) => ({ ...current, [key]: value }));
    setCopyStatus('idle');
  };

  const generateSummary = () => {
    setSummary(buildFoamSummary(inputs, results));
    setCopyStatus('idle');
  };

  const copySummary = async () => {
    if (!summary.trim() || !navigator.clipboard) {
      setCopyStatus('error');
      return;
    }

    try {
      await navigator.clipboard.writeText(summary);
      setCopyStatus('success');
    } catch {
      setCopyStatus('error');
    }
  };

  const resetForm = () => {
    setInputs(initialInputs);
    setSummary('');
    setCopyStatus('idle');
  };

  return (
    <AppLayout title="Taux d’application" subtitle="Mousse" showBack>
      <div className="responsive-workspace">
        <form className="panel form-grid" onSubmit={(event) => event.preventDefault()}>
          <label className="block form-span-full">
            <span className="field-label">Type de produit</span>
            <input
              className="field-control"
              type="text"
              value={inputs.productType}
              onChange={(event) => updateInput('productType', event.target.value)}
              placeholder="Ex. hydrocarbures"
            />
          </label>

          <label className="block">
            <span className="field-label">Surface concernée en m²</span>
            <input
              className="field-control"
              inputMode="decimal"
              min="0"
              step="any"
              type="number"
              value={inputs.surface}
              onChange={(event) => updateInput('surface', event.target.value)}
            />
          </label>

          <label className="block">
            <span className="field-label">Taux d’application en L/min/m²</span>
            <select
              className="field-control"
              value={inputs.applicationRate}
              onChange={(event) => updateInput('applicationRate', event.target.value)}
            >
              <option value="6">6 L/min/m²</option>
              <option value="10">10 L/min/m²</option>
            </select>
            <span className="mt-2 block space-y-1 text-sm font-semibold leading-relaxed text-slate-600">
              <span className="block">6 L/min/m² : hydrocarbures.</span>
              <span className="block">10 L/min/m² : produits polaires.</span>
            </span>
          </label>

          <label className="block">
            <span className="field-label">Durée d’application en minutes</span>
            <input
              className="field-control"
              inputMode="decimal"
              min="0"
              step="any"
              type="number"
              value={inputs.duration}
              onChange={(event) => updateInput('duration', event.target.value)}
            />
          </label>

          <label className="block">
            <span className="field-label">Concentration émulseur en %</span>
            <input
              className="field-control"
              inputMode="decimal"
              max="100"
              min="0"
              step="any"
              type="number"
              value={inputs.concentrateRate}
              onChange={(event) => updateInput('concentrateRate', event.target.value)}
            />
          </label>

          <div className="grid gap-3 form-span-full sm:grid-cols-2">
            <button type="button" className="primary-action" onClick={generateSummary}>
              Générer la fiche
            </button>
            <button type="button" className="secondary-action" onClick={resetForm}>
              Réinitialiser
            </button>
            <Link to="/aide-memoire" className="secondary-action sm:col-span-2">
              Aide mémoire
            </Link>
          </div>
        </form>

        <section className="panel xl:sticky xl:top-4">
          <h2 className="panel-title">Résultats indicatifs</h2>
          <dl className="mt-4 grid gap-3">
            <div className="result-card">
              <dt className="text-sm font-bold text-slate-600">Débit solution requis</dt>
              <dd className="mt-1 text-2xl font-black text-slate-950">
                {results ? `${formatNumber(results.requiredFlow)} L/min` : 'À compléter'}
              </dd>
            </div>
            <div className="result-card">
              <dt className="text-sm font-bold text-slate-600">Volume total de solution</dt>
              <dd className="mt-1 text-2xl font-black text-slate-950">
                {results ? `${formatNumber(results.totalSolution)} L` : 'À compléter'}
              </dd>
            </div>
            <div className="result-card">
              <dt className="text-sm font-bold text-slate-600">Stock émulseur pur</dt>
              <dd className="mt-1 text-2xl font-black text-slate-950">
                {results?.concentrateVolume !== null && results
                  ? `${formatNumber(results.concentrateVolume)} L`
                  : 'Optionnel'}
              </dd>
            </div>
            <div className="result-card">
              <dt className="text-sm font-bold text-slate-600">Durée retenue</dt>
              <dd className="mt-1 text-2xl font-black text-slate-950">
                {results ? `${formatNumber(results.retainedDuration)} min` : 'À compléter'}
              </dd>
            </div>
          </dl>

          <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-black uppercase tracking-wide text-slate-700">
              Méthode de calcul
            </h3>
            <ul className="mt-3 space-y-2 text-sm font-semibold leading-relaxed text-slate-700">
              <li>Débit solution = surface × taux d’application</li>
              <li>Volume solution = débit solution × durée</li>
              <li>Stock émulseur = débit solution × concentration × durée / 100</li>
            </ul>
          </div>

          <div className="mt-4 grid gap-3">
            <button
              type="button"
              className="secondary-action"
              onClick={copySummary}
              disabled={!summary.trim()}
            >
              Copier la fiche
            </button>
            <p className="text-sm font-semibold text-slate-600" aria-live="polite">
              {copyStatus === 'success'
                ? 'Fiche copiée.'
                : copyStatus === 'error'
                  ? 'Copie indisponible sur ce navigateur.'
                  : 'Calcul indicatif à valider selon doctrine / procédure locale.'}
            </p>
          </div>
        </section>
      </div>

      <section className="panel">
        <h2 className="panel-title">Fiche synthétique</h2>
        <pre className="mt-4 min-h-40 whitespace-pre-wrap rounded-md border border-slate-200 bg-slate-50 p-4 text-sm font-semibold leading-relaxed text-slate-900">
          {summary || 'La fiche apparaîtra ici.'}
        </pre>
      </section>
    </AppLayout>
  );
}
