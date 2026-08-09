import { useMemo, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import InfoBanner from '../../components/InfoBanner';

type MessageFieldKey =
  | 'identification'
  | 'localisation'
  | 'nature'
  | 'situation'
  | 'moyens'
  | 'besoins'
  | 'risques'
  | 'synthese';

type MessageFields = Record<MessageFieldKey, string>;

const initialFields: MessageFields = {
  identification: '',
  localisation: '',
  nature: '',
  situation: '',
  moyens: '',
  besoins: '',
  risques: '',
  synthese: ''
};

const fieldConfig: Array<{
  key: MessageFieldKey;
  label: string;
  multiline?: boolean;
}> = [
  { key: 'identification', label: 'Identification' },
  { key: 'localisation', label: 'Localisation' },
  { key: 'nature', label: 'Nature de l’intervention' },
  { key: 'situation', label: 'Situation', multiline: true },
  { key: 'moyens', label: 'Moyens engagés', multiline: true },
  { key: 'besoins', label: 'Besoins / renforts', multiline: true },
  { key: 'risques', label: 'Risques particuliers', multiline: true },
  { key: 'synthese', label: 'Message synthétique', multiline: true }
];

function buildRadioMessage(fields: MessageFields) {
  const labels: Record<MessageFieldKey, string> = {
    identification: 'Identification',
    localisation: 'Localisation',
    nature: 'Nature',
    situation: 'Situation',
    moyens: 'Moyens engagés',
    besoins: 'Besoins / renforts',
    risques: 'Risques particuliers',
    synthese: 'Synthèse'
  };

  return fieldConfig
    .map(({ key }) => {
      const value = fields[key].trim();
      return value ? `${labels[key]} : ${value}` : null;
    })
    .filter(Boolean)
    .join('\n');
}

export default function MessageRadio() {
  const [fields, setFields] = useState<MessageFields>(initialFields);
  const [message, setMessage] = useState('');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const canGenerate = useMemo(
    () => Object.values(fields).some((value) => value.trim().length > 0),
    [fields]
  );

  const updateField = (key: MessageFieldKey, value: string) => {
    setFields((current) => ({ ...current, [key]: value }));
    setCopyStatus('idle');
  };

  const generateMessage = () => {
    setMessage(buildRadioMessage(fields));
    setCopyStatus('idle');
  };

  const copyMessage = async () => {
    if (!message.trim() || !navigator.clipboard) {
      setCopyStatus('error');
      return;
    }

    try {
      await navigator.clipboard.writeText(message);
      setCopyStatus('success');
    } catch {
      setCopyStatus('error');
    }
  };

  return (
    <AppLayout title="Message radio" subtitle="Structure préparatoire" showBack>
      <InfoBanner>
        Prépare un message clair et court. À adapter selon réseau radio, ordre local et situation.
      </InfoBanner>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)] xl:items-start">
        <form className="panel form-grid" onSubmit={(event) => event.preventDefault()}>
          {fieldConfig.map(({ key, label, multiline }) => (
            <label key={key} className={multiline ? 'block form-span-full' : 'block'}>
              <span className="field-label">{label}</span>
              {multiline ? (
                <textarea
                  className="field-control min-h-28"
                  value={fields[key]}
                  onChange={(event) => updateField(key, event.target.value)}
                  rows={3}
                />
              ) : (
                <input
                  className="field-control"
                  value={fields[key]}
                  onChange={(event) => updateField(key, event.target.value)}
                  type="text"
                />
              )}
            </label>
          ))}

          <button
            type="button"
            className="primary-action form-span-full"
            onClick={generateMessage}
            disabled={!canGenerate}
          >
            Générer le message
          </button>
        </form>

        <section className="panel xl:sticky xl:top-4">
          <h2 className="panel-title">Message généré</h2>
          <pre className="mt-3 min-h-40 whitespace-pre-wrap rounded-md border border-slate-200 bg-slate-50 p-4 text-sm font-semibold leading-relaxed text-slate-900">
            {message || 'Le résumé apparaîtra ici.'}
          </pre>
          <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-center">
            <p className="text-sm font-semibold text-slate-600" aria-live="polite">
              {copyStatus === 'success'
                ? 'Message copié.'
                : copyStatus === 'error'
                  ? 'Copie indisponible sur ce navigateur.'
                  : 'Clipboard utilisé si disponible.'}
            </p>
            <button
              type="button"
              className="secondary-action"
              onClick={copyMessage}
              disabled={!message.trim()}
            >
              Copier le message
            </button>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
