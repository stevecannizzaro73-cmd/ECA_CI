import { Fragment, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import {
  estimatePressureLossFromTable,
  hoseDiameters,
  pressureLossTables,
  type HoseDiameter,
  type PressureLossEstimate
} from '../../data/pertesCharge';

type DeploymentInputs = {
  flow: string;
  pumpPressure: string;
  targetPressure: string;
};

type DeploymentSegment = {
  diameter: HoseDiameter;
  elevation: string;
  id: string;
  length: string;
  relayPressure?: string;
};

type RawSegmentResult = DeploymentSegment & {
  elevationMeters: number;
  estimate: PressureLossEstimate;
  lengthMeters: number;
  relayPressureValue: number | null;
};

type SegmentResult = RawSegmentResult & {
  effectiveSourcePressure: number;
  outletPressure: number;
  segmentDemand: number;
  segmentElevationCorrection: number;
  sourcePressure: number;
};

type FieldErrors = Record<string, string>;

const relayPressureThreshold = 2;
const max110Pressure = 10;

const initialInputs: DeploymentInputs = {
  flow: '500',
  pumpPressure: '10',
  targetPressure: '2'
};

const initialSegments: DeploymentSegment[] = [
  {
    diameter: '75',
    elevation: '0',
    id: 'segment-1',
    length: '20'
  }
];

const segmentTone: Record<HoseDiameter, string> = {
  '55': 'bg-red-500',
  '75': 'bg-slate-800',
  '110': 'bg-sky-600'
};

const numericPattern = '[0-9]*';
const signedNumericPattern = '[+-]?[0-9]*';
const digitsOnlyError =
  'Saisie refusée : utilise uniquement des chiffres, sans lettre ni symbole.';
const signedDigitsError =
  'Saisie refusée : utilise uniquement des chiffres, avec + ou - au début si nécessaire.';

const parseNumber = (value: string, emptyValue: number | null = null) => {
  if (!value.trim()) {
    return emptyValue;
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const parsePositiveNumber = (value: string, emptyValue: number | null = null) => {
  const number = parseNumber(value, emptyValue);
  return number !== null && number >= 0 ? number : null;
};

const formatNumber = (value: number, maximumFractionDigits = 2) => {
  const hasDecimals = Math.abs(value % 1) > Number.EPSILON;

  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits,
    minimumFractionDigits: hasDecimals && maximumFractionDigits > 0 ? 1 : 0
  }).format(value);
};

const formatSignedBar = (value: number) => {
  if (value === 0) {
    return '0 bar';
  }

  return `${value > 0 ? '+' : '-'}${formatNumber(Math.abs(value))} bar`;
};

const formatSignedMeters = (value: number) => {
  if (value === 0) {
    return '0 m';
  }

  return `${value > 0 ? '+' : '-'}${formatNumber(Math.abs(value), 0)} m`;
};

const pressureLossMethodText = (estimate: PressureLossEstimate) => {
  if (estimate.method === 'exact') {
    return `Méthode : valeur exacte du tableau (${formatNumber(estimate.tableFlow, 0)} L/min, ${formatNumber(estimate.referenceLength, 0)} m).`;
  }

  if (estimate.method === 'interpolation') {
    return `Méthode : interpolation entre ${formatNumber(estimate.lowerReferenceLength, 0)} m et ${formatNumber(estimate.upperReferenceLength ?? estimate.lowerReferenceLength, 0)} m du tableau, à ${formatNumber(estimate.tableFlow, 0)} L/min.`;
  }

  if (estimate.method === 'extrapolation-below') {
    return `Méthode : extrapolation sous la plage du tableau, depuis ${formatNumber(estimate.lowerReferenceLength, 0)} m à ${formatNumber(estimate.tableFlow, 0)} L/min.`;
  }

  return `Méthode : extrapolation au-delà de la plage du tableau, depuis ${formatNumber(estimate.lowerReferenceLength, 0)} m à ${formatNumber(estimate.tableFlow, 0)} L/min.`;
};

const roundLengthMeters = (value: number) => Math.round(value / 10) * 10;

const pumpPressureTone = (pressure: number) => {
  if (pressure > 17) {
    return {
      card: 'border-red-300 bg-red-50',
      value: 'text-red-700'
    };
  }

  if (pressure > 15) {
    return {
      card: 'border-orange-300 bg-orange-50',
      value: 'text-orange-700'
    };
  }

  return {
    card: 'border-emerald-300 bg-emerald-50',
    value: 'text-emerald-700'
  };
};

const endPressureTone = (pressure: number) => {
  if (pressure < relayPressureThreshold) {
    return {
      card: 'border-red-300 bg-red-50',
      value: 'text-red-700'
    };
  }

  return {
    card: 'border-emerald-300 bg-emerald-50',
    value: 'text-emerald-700'
  };
};

const makeSegmentId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `segment-${Date.now()}-${Math.round(Math.random() * 1000)}`;

const sanitizeDigitsInput = (value: string) => value.replace(/\D/g, '');

const sanitizeSignedDigitsInput = (value: string) => {
  const sign = value.startsWith('+') || value.startsWith('-') ? value[0] : '';
  const digits = value.replace(/\D/g, '');

  return `${sign}${digits}`;
};

const segmentLengthErrorKey = (id: string) => `segment-length-${id}`;
const segmentElevationErrorKey = (id: string) => `segment-elevation-${id}`;
const segmentRelayPressureErrorKey = (id: string) => `segment-relay-pressure-${id}`;

export default function PerteCharge() {
  const [inputs, setInputs] = useState<DeploymentInputs>(initialInputs);
  const [segments, setSegments] = useState<DeploymentSegment[]>(initialSegments);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const results = useMemo(() => {
    const flow = parsePositiveNumber(inputs.flow);
    const pumpPressureValue = parsePositiveNumber(inputs.pumpPressure);
    const targetPressure = parsePositiveNumber(inputs.targetPressure);

    if (
      flow === null ||
      pumpPressureValue === null ||
      targetPressure === null
    ) {
      return null;
    }

    const rawSegmentResults = segments
      .map((segment, index) => {
        const rawLengthMeters = parsePositiveNumber(segment.length);
        const elevationMeters = parseNumber(segment.elevation, 0);
        const relayPressureValue =
          index === 0 ? null : parsePositiveNumber(segment.relayPressure ?? '');

        if (
          rawLengthMeters === null ||
          elevationMeters === null ||
          (index > 0 && relayPressureValue === null)
        ) {
          return null;
        }

        const lengthMeters = roundLengthMeters(rawLengthMeters);
        const estimate = estimatePressureLossFromTable(segment.diameter, flow, lengthMeters);

        if (!estimate) {
          return null;
        }

        return {
          ...segment,
          elevationMeters,
          estimate,
          lengthMeters,
          relayPressureValue
        };
      })
      .filter((segment): segment is RawSegmentResult => segment !== null);

    if (rawSegmentResults.length !== segments.length) {
      return null;
    }

    const totalLength = rawSegmentResults.reduce((sum, segment) => sum + segment.lengthMeters, 0);
    const totalLoss = rawSegmentResults.reduce((sum, segment) => sum + segment.estimate.loss, 0);
    const elevationCorrection = rawSegmentResults.reduce(
      (sum, segment) => sum + segment.elevationMeters / 10,
      0
    );
    const pumpPressure = Math.max(0, pumpPressureValue);
    let currentPressure = pumpPressure;
    const segmentResults = rawSegmentResults.map((segment, index) => {
      const sourcePressure =
        index === 0 ? pumpPressure : segment.relayPressureValue ?? currentPressure;
      const effectiveSourcePressure =
        segment.diameter === '110' ? Math.min(sourcePressure, max110Pressure) : sourcePressure;
      const segmentElevationCorrection = segment.elevationMeters / 10;
      const segmentDemand = segment.estimate.loss + segmentElevationCorrection;
      const outletPressure = Math.max(0, effectiveSourcePressure - segmentDemand);

      currentPressure = outletPressure;

      return {
        ...segment,
        effectiveSourcePressure,
        outletPressure,
        segmentDemand,
        segmentElevationCorrection,
        sourcePressure
      };
    });
    const has110 = segmentResults.some((segment) => segment.diameter === '110');
    const hasRelay = segmentResults.length > 1;
    const effectivePumpPressure = segmentResults[0]?.effectiveSourcePressure ?? pumpPressure;
    const linePressureDemand = totalLoss + elevationCorrection;
    const lastSegmentResult = segmentResults[segmentResults.length - 1] ?? null;
    const availableEndPressure =
      lastSegmentResult?.outletPressure ?? Math.max(0, effectivePumpPressure - linePressureDemand);
    const pressureForObjective = Math.max(0, targetPressure + linePressureDemand);
    const exceeds110Limit = !hasRelay && has110 && pressureForObjective > max110Pressure;
    const inputExceeds110Limit = segmentResults.some(
      (segment) => segment.diameter === '110' && segment.sourcePressure > max110Pressure
    );
    const advisedPressure = exceeds110Limit ? max110Pressure : pressureForObjective;
    const relayNeeded = segmentResults.some(
      (segment) => segment.outletPressure < relayPressureThreshold
    );

    let relayDistance: number | null = null;
    let relayDistanceInSegment: number | null = null;
    let relaySegmentIndex: number | null = null;

    if (relayNeeded && totalLength > 0) {
      let travelled = 0;

      for (const [index, segment] of segmentResults.entries()) {
        if (segment.outletPressure < relayPressureThreshold) {
          const availablePressureDrop = segment.effectiveSourcePressure - relayPressureThreshold;
          const ratio =
            segment.segmentDemand > 0
              ? Math.max(0, Math.min(1, availablePressureDrop / segment.segmentDemand))
              : 0;

          relayDistanceInSegment = segment.lengthMeters * ratio;
          relayDistance = travelled + relayDistanceInSegment;
          relaySegmentIndex = index;
          break;
        }

        travelled += segment.lengthMeters;
      }

      relayDistance = relayDistance ?? totalLength;
    }

    const approximationUsed = segmentResults.some((segment) => segment.estimate.flowDelta > 0);

    return {
      advisedPressure,
      approximationUsed,
      availableEndPressure,
      effectivePumpPressure,
      elevationCorrection,
      exceeds110Limit,
      flow,
      hasRelay,
      has110,
      inputExceeds110Limit,
      linePressureDemand,
      pressureForObjective,
      relayDistance,
      relayDistanceInSegment,
      relayNeeded,
      relaySegmentIndex,
      segmentResults,
      targetPressure,
      totalLength,
      totalLoss
    };
  }, [inputs.flow, inputs.pumpPressure, inputs.targetPressure, segments]);

  const updateFieldError = (key: string, message: string | null) => {
    setFieldErrors((current) => {
      if (!message) {
        const { [key]: _removed, ...rest } = current;
        return rest;
      }

      return { ...current, [key]: message };
    });
  };

  const renderFieldError = (key: string) =>
    fieldErrors[key] ? (
      <p id={`${key}-error`} className="mt-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-black text-red-700">
        {fieldErrors[key]}
      </p>
    ) : null;

  const updateInput = (key: keyof DeploymentInputs, value: string) => {
    const sanitized = sanitizeDigitsInput(value);

    setInputs((current) => ({ ...current, [key]: sanitized }));
    updateFieldError(key, sanitized === value ? null : digitsOnlyError);
  };

  const updateSegment = (id: string, patch: Partial<DeploymentSegment>) => {
    setSegments((current) =>
      current.map((segment) => (segment.id === id ? { ...segment, ...patch } : segment))
    );
  };

  const updateSegmentLength = (id: string, value: string) => {
    const sanitized = sanitizeDigitsInput(value);

    updateSegment(id, { length: sanitized });
    updateFieldError(segmentLengthErrorKey(id), sanitized === value ? null : digitsOnlyError);
  };

  const updateSegmentElevation = (id: string, value: string) => {
    const sanitized = sanitizeSignedDigitsInput(value);

    updateSegment(id, { elevation: sanitized });
    updateFieldError(segmentElevationErrorKey(id), sanitized === value ? null : signedDigitsError);
  };

  const updateSegmentRelayPressure = (id: string, value: string) => {
    const sanitized = sanitizeDigitsInput(value);

    updateSegment(id, { relayPressure: sanitized });
    updateFieldError(segmentRelayPressureErrorKey(id), sanitized === value ? null : digitsOnlyError);
  };

  const normalizeSegmentLength = (id: string, value: string) => {
    const lengthMeters = parsePositiveNumber(value);

    if (lengthMeters === null) {
      return;
    }

    updateSegment(id, { length: String(roundLengthMeters(lengthMeters)) });
  };

  const addRelay = () => {
    const lastSegment = segments[segments.length - 1] ?? initialSegments[0];

    setSegments((current) => [
      ...current,
      {
        diameter: lastSegment.diameter,
        elevation: '0',
        id: makeSegmentId(),
        length: '20',
        relayPressure: inputs.pumpPressure || '10'
      }
    ]);
  };

  const removeSegment = (id: string) => {
    setSegments((current) => {
      if (current.length <= 1) {
        return current;
      }

      return current
        .filter((segment) => segment.id !== id)
        .map((segment, index) =>
          index === 0 ? { ...segment, relayPressure: undefined } : segment
        );
    });
    updateFieldError(segmentLengthErrorKey(id), null);
    updateFieldError(segmentElevationErrorKey(id), null);
    updateFieldError(segmentRelayPressureErrorKey(id), null);
  };

  const pumpTone = results ? pumpPressureTone(results.effectivePumpPressure) : null;
  const endTone = results ? endPressureTone(results.availableEndPressure) : null;
  const hasRelay = results ? results.hasRelay : segments.length > 1;

  return (
    <AppLayout title="Pertes de charge" subtitle="Déploiement hydraulique" showBack>
      <div className="responsive-workspace">
        <div className="grid gap-4">
        <form className="panel grid gap-4 md:grid-cols-2 lg:grid-cols-3" onSubmit={(event) => event.preventDefault()}>
          <label className="block">
            <span className="field-label">Débit</span>
            <input
              autoComplete="off"
              className="field-control"
              enterKeyHint="done"
              inputMode="numeric"
              pattern={numericPattern}
              type="text"
              value={inputs.flow}
              onChange={(event) => updateInput('flow', event.target.value)}
              placeholder="Ex. 500"
              aria-describedby={fieldErrors.flow ? 'flow-error' : undefined}
              aria-invalid={Boolean(fieldErrors.flow)}
            />
            {renderFieldError('flow')}
          </label>

          <label className="block">
            <span className="field-label">Press. départ</span>
            <input
              autoComplete="off"
              className="field-control"
              enterKeyHint="done"
              inputMode="numeric"
              pattern={numericPattern}
              type="text"
              value={inputs.pumpPressure}
              onChange={(event) => updateInput('pumpPressure', event.target.value)}
              placeholder="Ex. 10 bar"
              aria-describedby={fieldErrors.pumpPressure ? 'pumpPressure-error' : undefined}
              aria-invalid={Boolean(fieldErrors.pumpPressure)}
            />
            {renderFieldError('pumpPressure')}
          </label>

          <label className="block">
            <span className="field-label">Press. mini.</span>
            <input
              autoComplete="off"
              className="field-control"
              enterKeyHint="done"
              inputMode="numeric"
              pattern={numericPattern}
              type="text"
              value={inputs.targetPressure}
              onChange={(event) => updateInput('targetPressure', event.target.value)}
              placeholder="Ex. 2 bar"
              aria-describedby={fieldErrors.targetPressure ? 'targetPressure-error' : undefined}
              aria-invalid={Boolean(fieldErrors.targetPressure)}
            />
            {renderFieldError('targetPressure')}
          </label>

          <section className="form-span-full lg:col-span-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="panel-title">Tronçons</h2>
              <button type="button" className="primary-action min-h-11 w-full px-4 py-2 text-sm sm:w-auto" onClick={addRelay}>
                Faire un relais
              </button>
            </div>
            <p className="mt-2 text-sm font-bold text-slate-500">
              Un relais ajoute une pompe et un nouveau tronçon avec sa pression de sortie et son dénivelé.
            </p>

            <div className="mt-4 grid gap-3">
              {segments.map((segment, index) => {
                const errorKey = segmentLengthErrorKey(segment.id);
                const elevationErrorKey = segmentElevationErrorKey(segment.id);
                const relayErrorKey = segmentRelayPressureErrorKey(segment.id);

                return (
                  <article key={segment.id} className="rounded-md border border-slate-200 bg-slate-50 p-3">
                    <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(150px,1fr))]">
                      <label>
                        <span className="field-label">Tronçon {index + 1} · diamètre</span>
                        <select
                          className="field-control"
                          value={segment.diameter}
                          onChange={(event) =>
                            updateSegment(segment.id, { diameter: event.target.value as HoseDiameter })
                          }
                        >
                          {hoseDiameters.map((diameter) => (
                            <option key={diameter} value={diameter}>
                              Tuyau {pressureLossTables[diameter].label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label>
                        <span className="field-label">Longueur en mètres</span>
                        <input
                          autoComplete="off"
                          className="field-control"
                          enterKeyHint="done"
                          inputMode="numeric"
                          pattern={numericPattern}
                          type="text"
                          value={segment.length}
                          onChange={(event) => updateSegmentLength(segment.id, event.target.value)}
                          onBlur={(event) => normalizeSegmentLength(segment.id, event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                              event.preventDefault();
                              normalizeSegmentLength(segment.id, event.currentTarget.value);
                              event.currentTarget.blur();
                            }
                          }}
                          placeholder="Ex. 80"
                          aria-describedby={fieldErrors[errorKey] ? `${errorKey}-error` : undefined}
                          aria-invalid={Boolean(fieldErrors[errorKey])}
                        />
                        {renderFieldError(errorKey)}
                      </label>

                      <label>
                        <span className="field-label">Dénivelé tronçon</span>
                        <input
                          autoComplete="off"
                          className="field-control"
                          enterKeyHint="done"
                          inputMode="text"
                          pattern={signedNumericPattern}
                          type="text"
                          value={segment.elevation}
                          onChange={(event) => updateSegmentElevation(segment.id, event.target.value)}
                          placeholder="Ex. +10 ou -10"
                          aria-describedby={fieldErrors[elevationErrorKey] ? `${elevationErrorKey}-error` : undefined}
                          aria-invalid={Boolean(fieldErrors[elevationErrorKey])}
                        />
                        {renderFieldError(elevationErrorKey)}
                        <span className="mt-2 block text-xs font-bold leading-snug text-slate-500">
                          + montée, - descente
                        </span>
                      </label>

                      {index > 0 ? (
                        <label>
                          <span className="field-label">Pression sortie relais</span>
                          <input
                            autoComplete="off"
                            className="field-control"
                            enterKeyHint="done"
                            inputMode="numeric"
                            pattern={numericPattern}
                            type="text"
                            value={segment.relayPressure ?? ''}
                            onChange={(event) => updateSegmentRelayPressure(segment.id, event.target.value)}
                            placeholder="Ex. 10 bar"
                            aria-describedby={fieldErrors[relayErrorKey] ? `${relayErrorKey}-error` : undefined}
                            aria-invalid={Boolean(fieldErrors[relayErrorKey])}
                          />
                          {renderFieldError(relayErrorKey)}
                        </label>
                      ) : null}
                    </div>

                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        className="secondary-action min-h-12 w-full px-3 sm:w-auto"
                        disabled={segments.length <= 1}
                        onClick={() => removeSegment(segment.id)}
                      >
                        Supprimer
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </form>

        <section className="panel">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="panel-title">Résultats</h2>
              <p className="mt-1 text-sm font-bold text-slate-500">
                Pertes calculées depuis le tableau source, ramenées au mètre.
              </p>
            </div>
            {results?.approximationUsed ? (
              <span className="rounded-md bg-orange-50 px-3 py-2 text-xs font-black text-orange-700">
                Débit approché
              </span>
            ) : null}
          </div>

          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="result-card">
              <dt className="text-sm font-bold text-slate-600">Perte de charge totale</dt>
              <dd className="mt-1 text-2xl font-black text-slate-950">
                {results ? `${formatNumber(results.totalLoss)} bar` : 'À compléter'}
              </dd>
            </div>
            <div className="result-card">
              <dt className="text-sm font-bold text-slate-600">Correction dénivelé</dt>
              <dd className="mt-1 text-2xl font-black text-slate-950">
                {results ? formatSignedBar(results.elevationCorrection) : 'À compléter'}
              </dd>
            </div>
            <div className="result-card">
              <dt className="text-sm font-bold text-slate-600">
                Pression nécessaire pour l’objectif
              </dt>
              <dd className="mt-1 text-2xl font-black text-slate-950">
                {results ? `${formatNumber(results.pressureForObjective)} bar` : 'À compléter'}
              </dd>
            </div>
            <div className={`result-card ${endTone?.card ?? ''}`}>
              <dt className="text-sm font-bold text-slate-600">Pression restante en bout de ligne</dt>
              <dd className={`mt-1 text-2xl font-black ${endTone?.value ?? 'text-slate-950'}`}>
                {results ? `${formatNumber(results.availableEndPressure)} bar` : 'À compléter'}
              </dd>
            </div>
            {results?.relayNeeded ? (
              <div className="result-card border-red-300 bg-red-50 sm:col-span-2">
                <dt className="text-sm font-bold text-red-700">Point de relais indicatif</dt>
                <dd className="mt-1 text-2xl font-black text-red-700">
                  {results.relayDistance === null
                    ? 'À préciser sur le terrain'
                    : `${formatNumber(results.relayDistance, 0)} m depuis le départ`}
                </dd>
                {results.relaySegmentIndex !== null && results.relayDistanceInSegment !== null ? (
                  <p className="mt-2 text-sm font-black text-red-700">
                    Dans T{results.relaySegmentIndex + 1}, environ{' '}
                    {formatNumber(results.relayDistanceInSegment, 0)} m après le début du tronçon.
                  </p>
                ) : null}
              </div>
            ) : null}
            {!hasRelay ? (
              <div className={`result-card ${results?.exceeds110Limit ? 'border-red-300 bg-red-50' : ''}`}>
                <dt className="text-sm font-bold text-slate-600">Pression conseillée</dt>
                <dd className={`mt-1 text-3xl font-black ${results?.exceeds110Limit ? 'text-red-700' : 'text-slate-950'}`}>
                  {results ? `${formatNumber(results.advisedPressure)} bar` : 'À compléter'}
                </dd>
              </div>
            ) : null}
          </dl>

          {results?.segmentResults.length ? (
            <div className="mt-4 grid gap-2">
              {results.segmentResults.map((segment, index) => (
                <div key={segment.id} className="rounded-md bg-slate-50 p-3 text-sm font-bold text-slate-700">
                  <p className="font-black text-slate-950">
                    T{index + 1} · {pressureLossTables[segment.diameter].label} ·{' '}
                    {formatNumber(segment.lengthMeters, 0)} m
                  </p>
                  {index > 0 ? (
                    <p className="mt-1 text-xs font-black text-slate-600">
                      Relais pompe : sortie {formatNumber(segment.effectiveSourcePressure)} bar.
                    </p>
                  ) : null}
                  <p className="mt-1">
                    Perte calculée : {formatNumber(segment.estimate.loss)} bar.
                  </p>
                  <p className="mt-1">
                    Dénivelé : {formatSignedMeters(segment.elevationMeters)} · correction{' '}
                    {formatSignedBar(segment.segmentElevationCorrection)}.
                  </p>
                  <p className="mt-1">
                    Pression après tronçon : {formatNumber(segment.outletPressure)} bar.
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {pressureLossMethodText(segment.estimate)}
                  </p>
                </div>
              ))}
            </div>
          ) : null}

          {results?.has110 ? (
            <p
              className={`mt-4 rounded-md border p-3 text-sm font-black ${
                results.exceeds110Limit || results.inputExceeds110Limit
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              Présence d’un tronçon 110 mm : pression maximale fixée à {max110Pressure} bar.
              {results.exceeds110Limit || results.inputExceeds110Limit
                ? ' Une valeur dépasse cette limite.'
                : ''}
            </p>
          ) : null}
        </section>
        </div>

        <section className="panel">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="panel-title">Schéma du déploiement</h2>
              <p className="mt-1 text-sm font-bold text-slate-500">
                Seuil relais : pression restante inférieure à {relayPressureThreshold} bar.
              </p>
            </div>
            {results ? (
              <span
                className={`rounded-md px-3 py-2 text-xs font-black ${
                  results.relayNeeded ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                {results.relayNeeded ? 'Relais requis' : 'Relais non requis'}
              </span>
            ) : null}
          </div>

          {results ? (
            <div className="mt-5">
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <div className="mx-auto grid max-w-sm gap-3">
                  <div className="grid grid-cols-[3.25rem_minmax(0,1fr)] items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-md bg-slate-950 text-sm font-black text-white">
                      P
                    </span>
                    <span className="rounded-md bg-white px-3 py-2 text-sm font-black text-slate-700 shadow-panel">
                      Départ
                    </span>
                  </div>

                  <div className="grid gap-3">
                    {(() => {
                      let cumulativeLength = 0;

                      return results.segmentResults.map((segment, index) => {
                        const startLength = cumulativeLength;
                        cumulativeLength += segment.lengthMeters;
                        const relayDistance = results.relayDistance;
                        const relayInSegment =
                          relayDistance !== null &&
                          relayDistance >= startLength &&
                          relayDistance <= cumulativeLength;
                        const relayTop =
                          relayDistance !== null && relayInSegment && segment.lengthMeters > 0
                            ? Math.min(
                                88,
                                Math.max(
                                  12,
                                  ((relayDistance - startLength) / segment.lengthMeters) * 100
                                )
                              )
                            : 50;

                        return (
                          <Fragment key={segment.id}>
                            {index > 0 ? (
                              <div className="grid grid-cols-[3.25rem_minmax(0,1fr)] items-center gap-3">
                                <span className="flex h-12 w-12 items-center justify-center rounded-md bg-operation-accent text-sm font-black text-white shadow-panel">
                                  R
                                </span>
                                <span className="rounded-md bg-white px-3 py-2 text-xs font-black text-slate-700 shadow-panel">
                                  Relais pompe · sortie {formatNumber(segment.effectiveSourcePressure)} bar
                                </span>
                              </div>
                            ) : null}

                            <div className="grid grid-cols-[3.25rem_minmax(0,1fr)] items-stretch gap-3">
                              <span className="flex items-center justify-center rounded-md bg-white text-xs font-black text-slate-600 shadow-panel">
                                T{index + 1}
                              </span>
                              <div
                                className={`relative min-h-20 rounded-md p-3 text-white shadow-panel ${segmentTone[segment.diameter]}`}
                              >
                                <div className="flex items-start justify-between gap-3 text-sm font-black">
                                  <span>{pressureLossTables[segment.diameter].label}</span>
                                  <span className="text-right">
                                    {formatNumber(segment.lengthMeters, 0)} m
                                    <br />
                                    {formatSignedMeters(segment.elevationMeters)}
                                  </span>
                                </div>
                                <div className="mt-3 h-8 border-l-4 border-white/60" />
                                {relayInSegment ? (
                                  <div
                                    className="absolute left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-md bg-white px-2 py-1 text-xs font-black text-red-700 shadow-panel"
                                    style={{ top: `${relayTop}%` }}
                                  >
                                    <span className="flex h-7 w-7 items-center justify-center rounded-md bg-operation-accent text-white">
                                      R
                                    </span>
                                    <span>{formatNumber(relayDistance ?? 0, 0)} m</span>
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          </Fragment>
                        );
                      });
                    })()}
                  </div>

                  <div className="grid grid-cols-[3.25rem_minmax(0,1fr)] items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-md bg-white text-sm font-black text-slate-950 ring-2 ring-slate-300">
                      AT
                    </span>
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-white px-3 py-2 shadow-panel">
                      <span className="text-sm font-black text-slate-700">Attaque</span>
                      <span className="text-xs font-black text-slate-700">
                        Sortie {formatNumber(results.flow, 0)} L/min
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 overflow-hidden rounded-md border border-slate-200 bg-white shadow-panel">
                <div className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-slate-200 px-3 py-3 ${pumpTone?.card ?? 'bg-slate-50'}`}>
                  <p className="text-xs font-black uppercase text-slate-500">Press. départ</p>
                  <p className={`text-right text-xl font-black ${pumpTone?.value ?? 'text-slate-950'}`}>
                    {formatNumber(results.effectivePumpPressure)} bar
                  </p>
                  {results.inputExceeds110Limit ? (
                    <p className="col-span-2 text-xs font-black text-red-700">
                      Saisie limitée à {max110Pressure} bar car 110 mm utilisé.
                    </p>
                  ) : null}
                </div>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-slate-200 bg-slate-50 px-3 py-3">
                  <p className="text-xs font-black uppercase text-slate-500">Longueur</p>
                  <div className="text-right">
                    <p className="text-xl font-black text-slate-950">
                      {formatNumber(results.totalLength, 0)} m
                    </p>
                    <p className="text-xs font-bold text-slate-500">
                      {results.segmentResults.length} tronçon{results.segmentResults.length > 1 ? 's' : ''}
                      {' · '}
                      {Math.max(0, results.segmentResults.length - 1)} relais
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-slate-200 bg-slate-50 px-3 py-3">
                  <p className="text-xs font-black uppercase text-slate-500">Débit sortie</p>
                  <p className="text-right text-xl font-black text-slate-950">
                    {formatNumber(results.flow, 0)} L/min
                  </p>
                </div>
                <div className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-3 ${endTone?.card ?? 'bg-slate-50'}`}>
                  <p className="text-xs font-black uppercase text-slate-500">Press. bout</p>
                  <p className={`text-right text-xl font-black ${endTone?.value ?? 'text-slate-950'}`}>
                    {formatNumber(results.availableEndPressure)} bar
                  </p>
                </div>
              </div>

              {results.relayNeeded ? (
                <p className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm font-black text-red-700">
                  Placer le relais pompe avant le point critique, vers{' '}
                  {results.relayDistance === null
                    ? 'le point critique'
                    : `${formatNumber(results.relayDistance, 0)} m`}{' '}
                  depuis le départ
                  {results.relaySegmentIndex !== null && results.relayDistanceInSegment !== null
                    ? `, soit environ ${formatNumber(results.relayDistanceInSegment, 0)} m après le début de T${results.relaySegmentIndex + 1}`
                    : ''}
                  , selon implantation réelle et configuration du terrain.
                </p>
              ) : (
                <p className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm font-black text-emerald-700">
                  La pression restante calculée reste au-dessus du seuil de {relayPressureThreshold} bar.
                </p>
              )}
            </div>
          ) : (
            <p className="mt-4 rounded-md bg-slate-50 p-4 text-center text-sm font-bold text-slate-500">
              Complète les valeurs pour afficher le schéma.
            </p>
          )}

          <div className="mt-5 border-t border-slate-200 pt-4">
            <Link
              to="/pertes-charge/aide-memoire"
              className="secondary-action w-full sm:w-auto"
            >
              Aide mémoire
            </Link>
          </div>
        </section>

      </div>
    </AppLayout>
  );
}
