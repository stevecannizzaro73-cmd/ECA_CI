import { FormEvent, KeyboardEvent, useMemo, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import InfoBanner from '../../components/InfoBanner';
import {
  emergencyDocument,
  emergencyMeasures,
  type EmergencyMeasure
} from '../../data/mesuresUrgence';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
};

const quickQuestions = [
  'Pompage inondation',
  'Toiture endommagée',
  'Risque électrique',
  'Risque effondrement',
  'Alimentation en eau',
  'Denrées périssables'
];

const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const tokenize = (value: string) =>
  normalizeText(value)
    .split(/[^a-z0-9]+/i)
    .filter((token) => token.length >= 2);

const searchableText = (measure: EmergencyMeasure) =>
  normalizeText(
    [
      measure.code,
      measure.title,
      measure.category,
      measure.description,
      measure.decision,
      measure.payment,
      measure.note,
      ...measure.keywords
    ].join(' ')
  );

const scoreMeasure = (measure: EmergencyMeasure, query: string) => {
  const normalizedQuery = normalizeText(query);
  const tokens = tokenize(query);
  const haystack = searchableText(measure);
  const title = normalizeText(measure.title);
  const category = normalizeText(measure.category);
  const keywords = measure.keywords.map(normalizeText);

  if (!tokens.length) {
    return 0;
  }

  let score = 0;

  if (measure.code === normalizedQuery.trim()) {
    score += 30;
  }

  if (title.includes(normalizedQuery)) {
    score += 14;
  }

  if (category.includes(normalizedQuery)) {
    score += 10;
  }

  tokens.forEach((token) => {
    if (measure.code === token) {
      score += 20;
    }

    if (title.includes(token)) {
      score += 8;
    }

    if (category.includes(token)) {
      score += 5;
    }

    if (keywords.some((keyword) => keyword.includes(token))) {
      score += 6;
    }

    if (haystack.includes(token)) {
      score += 2;
    }
  });

  return score;
};

const searchMeasures = (query: string) =>
  emergencyMeasures
    .map((measure) => ({ measure, score: scoreMeasure(measure, query) }))
    .filter((item) => item.score > 0)
    .sort((itemA, itemB) => itemB.score - itemA.score || itemA.measure.code.localeCompare(itemB.measure.code))
    .map((item) => item.measure);

const buildAssistantAnswer = (query: string, results: EmergencyMeasure[]) => {
  if (!results.length) {
    return `Je n’ai pas trouvé de fiche correspondant clairement à “${query}”. Essaie avec un mot-clé plus direct, par exemple toiture, inondation, électricité, chauffage, denrées ou structure.`;
  }

  return `J’ai trouvé ${results.length} fiche(s) dans la directive intégrée.\n\nLes fiches correspondantes sont affichées en bas de la zone de recherche.`;
};

export default function MesuresUrgence() {
  const [question, setQuestion] = useState('');
  const [results, setResults] = useState<EmergencyMeasure[]>([]);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [expandedMeasureCode, setExpandedMeasureCode] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'intro',
      role: 'assistant',
      text:
        'Pose une question ou saisis un mot-clé. Je cherche uniquement dans la directive intégrée et j’affiche les fiches sources.'
    }
  ]);

  const categories = useMemo(
    () => Array.from(new Set(emergencyMeasures.map((measure) => measure.category))).sort(),
    []
  );

  const submitQuestion = (event?: FormEvent, nextQuestion = question) => {
    event?.preventDefault();

    const cleanQuestion = nextQuestion.trim();

    if (!cleanQuestion) {
      return;
    }

    const found = searchMeasures(cleanQuestion);
    setResults(found);
    setExpandedMeasureCode(null);
    setQuestion('');
    setMessages((current) => [
      ...current,
      { id: `user-${Date.now()}`, role: 'user', text: cleanQuestion },
      {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: buildAssistantAnswer(cleanQuestion, found)
      }
    ]);
  };

  const selectQuickQuestion = (value: string) => {
    submitQuestion(undefined, value);
  };

  const handleQuestionKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submitQuestion();
    }
  };

  return (
    <AppLayout title="Mesures d’urgence" subtitle="Assistant documentaire" showBack>
      <InfoBanner>
        Assistant local basé sur la directive intégrée. Support d’aide uniquement.
      </InfoBanner>

      <div className="responsive-workspace">
        <section className="panel">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="panel-title">Recherche</h2>
              <p className="mt-1 text-sm font-bold text-slate-600">
                Source : {emergencyDocument.title} · {emergencyDocument.version}
              </p>
            </div>
            <span className="rounded-md bg-slate-100 px-3 py-2 text-xs font-black text-slate-700">
              {emergencyMeasures.length} fiches
            </span>
          </div>

          <form className="mt-4 grid gap-3" onSubmit={submitQuestion}>
            <label>
              <span className="field-label">Question ou mot-clé</span>
              <textarea
                className="field-control min-h-28"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                onKeyDown={handleQuestionKeyDown}
                placeholder="Ex. toiture endommagée, risque électrique, denrées périssables..."
              />
            </label>
            <button type="submit" className="primary-action">
              Rechercher dans la directive
            </button>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {quickQuestions.map((item) => (
              <button
                key={item}
                type="button"
                className="secondary-action min-h-11 px-3 py-2 text-sm"
                onClick={() => selectQuickQuestion(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="mt-5 grid gap-3">
            {messages.slice(-6).map((message) => (
              <div
                key={message.id}
                className={`rounded-md border p-4 text-sm font-bold leading-relaxed whitespace-pre-line ${
                  message.role === 'user'
                    ? 'ml-6 border-slate-300 bg-slate-900 text-white'
                    : 'mr-6 border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                {message.text}
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-slate-200 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="panel-title">Fiches trouvées</h2>
              <span className="rounded-md bg-slate-100 px-3 py-2 text-xs font-black text-slate-700">
                {results.length} résultat{results.length > 1 ? 's' : ''}
              </span>
            </div>

            {results.length ? (
              <div className="mt-4 grid gap-3">
                {results.map((measure) => {
                  const isExpanded = expandedMeasureCode === measure.code;

                  return (
                    <article key={measure.code} className="rounded-md border border-slate-200 bg-slate-50">
                      <button
                        type="button"
                        className="flex min-h-20 w-full items-center justify-between gap-3 rounded-md p-4 text-left transition active:bg-slate-100"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedMeasureCode((current) =>
                            current === measure.code ? null : measure.code
                          )
                        }
                      >
                        <span>
                          <span className="block text-xs font-black uppercase text-operation-accent">
                            MU {measure.code}
                          </span>
                          <span className="mt-1 block text-base font-black text-slate-950">
                            {measure.title}
                          </span>
                        </span>
                        <span className="shrink-0 rounded-md bg-white px-3 py-2 text-xs font-black text-slate-700">
                          {isExpanded ? 'Réduire' : 'Voir'}
                        </span>
                      </button>

                      {isExpanded ? (
                        <div className="border-t border-slate-200 p-4">
                          <p className="text-xs font-bold text-slate-500">
                            {measure.category} · Page {measure.sourcePage}
                          </p>
                          <p className="mt-3 text-sm font-bold leading-relaxed text-slate-700">
                            {measure.description}
                          </p>

                          <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                            <div className="rounded-md bg-white p-3">
                              <p className="text-xs font-black uppercase text-slate-500">Décision</p>
                              <p className="mt-1 font-black text-slate-800">{measure.decision}</p>
                            </div>
                            <div className="rounded-md bg-white p-3">
                              <p className="text-xs font-black uppercase text-slate-500">Responsabilité</p>
                              <p className="mt-1 font-black text-slate-800">{measure.payment}</p>
                            </div>
                          </div>

                          {measure.note ? (
                            <p className="mt-3 rounded-md border border-orange-200 bg-orange-50 p-3 text-sm font-bold text-orange-800">
                              {measure.note}
                            </p>
                          ) : null}
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="mt-4 rounded-md bg-slate-50 p-4 text-center text-sm font-bold text-slate-500">
                Les résultats apparaîtront ici après une recherche.
              </p>
            )}
          </div>
        </section>

        <aside className="grid gap-4">
          <section className="panel">
            <h2 className="panel-title">Résultat</h2>
            <div className="mt-4 rounded-md bg-slate-50 p-4 text-center">
              <p className="text-3xl font-black text-slate-950">{results.length}</p>
              <p className="mt-1 text-sm font-black text-slate-600">
                fiche{results.length > 1 ? 's' : ''} trouvée{results.length > 1 ? 's' : ''}
              </p>
            </div>
            <p className="mt-3 text-sm font-bold text-slate-500">
              Les fiches complètes s’ouvrent à gauche, sous la recherche.
            </p>
          </section>

          <section className="panel">
            <button
              type="button"
              className="flex w-full items-center justify-between gap-3 text-left"
              aria-expanded={categoriesOpen}
              onClick={() => setCategoriesOpen((current) => !current)}
            >
              <span>
                <span className="panel-title block">Catégories</span>
                <span className="mt-1 block text-sm font-bold text-slate-500">
                  {categories.length} catégories disponibles
                </span>
              </span>
              <span className="rounded-md bg-slate-100 px-3 py-2 text-xs font-black text-slate-700">
                {categoriesOpen ? 'Réduire' : 'Dérouler'}
              </span>
            </button>

            {categoriesOpen ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className="secondary-action min-h-10 px-3 py-2 text-sm"
                    onClick={() => selectQuickQuestion(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            ) : null}
          </section>
        </aside>
      </div>
    </AppLayout>
  );
}
