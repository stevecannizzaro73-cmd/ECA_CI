import { useEffect, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import InfoBanner from '../../components/InfoBanner';
import { appInfo } from '../../data/appInfo';

type Settings = {
  compactMode: string;
  alertFlash: string;
};

const storageKey = 'aide-engagement-ci-settings';

const defaultSettings: Settings = {
  compactMode: 'standard',
  alertFlash: 'off'
};

const readStoredSettings = (value: string): Settings => {
  const parsed: unknown = JSON.parse(value);

  if (!parsed || typeof parsed !== 'object') {
    return defaultSettings;
  }

  const stored = parsed as Partial<Record<keyof Settings, unknown>>;

  return {
    compactMode: stored.compactMode === 'compact' ? 'compact' : 'standard',
    alertFlash: stored.alertFlash === 'on' ? 'on' : 'off'
  };
};

export default function Parametres() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved' | 'error'>('idle');

  useEffect(() => {
    let stored: string | null = null;

    try {
      stored = window.localStorage.getItem(storageKey);
    } catch {
      return;
    }

    if (!stored) {
      return;
    }

    try {
      setSettings(readStoredSettings(stored));
    } catch {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Ignore storage cleanup failures.
      }
    }
  }, []);

  const updateSetting = (key: keyof Settings, value: string) => {
    setSettings((current) => ({ ...current, [key]: value }));
    setSaveStatus('idle');
  };

  const saveSettings = () => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(settings));
      setSaveStatus('saved');
    } catch {
      setSaveStatus('error');
    }
  };

  return (
    <AppLayout title="Paramètres" subtitle="Réglages locaux" showBack>
      <InfoBanner>
        Réglages préparatoires stockés sur cet appareil. Ils pourront être reliés aux modules dans
        une version suivante.
      </InfoBanner>

      <section className="panel">
        <h2 className="panel-title">Affichage</h2>
        <div className="mt-4 form-grid">
          <label className="block">
            <span className="field-label">Mode d’affichage</span>
            <select
              className="field-control"
              value={settings.compactMode}
              onChange={(event) => updateSetting('compactMode', event.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="compact">Compact</option>
            </select>
          </label>

          <label className="block">
            <span className="field-label">Flash d’alerte</span>
            <select
              className="field-control"
              value={settings.alertFlash}
              onChange={(event) => updateSetting('alertFlash', event.target.value)}
            >
              <option value="off">Désactivé</option>
              <option value="on">Activé si compatible</option>
            </select>
          </label>
        </div>
      </section>

      <section className="panel">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <h2 className="panel-title">Version</h2>
            <p className="mt-1 text-sm font-bold text-slate-600">{appInfo.version}</p>
          </div>
          <button type="button" className="primary-action" onClick={saveSettings}>
            Enregistrer
          </button>
        </div>
        <p className="mt-3 text-sm font-bold text-slate-600" aria-live="polite">
          {saveStatus === 'saved'
            ? 'Paramètres enregistrés.'
            : saveStatus === 'error'
              ? 'Stockage local indisponible sur ce navigateur.'
              : 'Modifications locales.'}
        </p>
      </section>
    </AppLayout>
  );
}
