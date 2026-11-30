import { Link } from 'react-router-dom';
import { SETTINGS } from '../domain/constants.js';
import { button, card } from '../styles/ui.js';

const SECTION = `${card} flex flex-col gap-3 text-ink-soft`;
const H2 = 'text-2xl font-bold tracking-tight text-ink';
const LIST = 'flex flex-col gap-1.5 pl-6';

const ADVICE = {
  difficulty: 'Mixte pour une révision complète.',
  questionCount: '10 pour découvrir, 50 ou 100 pour un examen blanc.',
  segmentSize: 'Garde 20 dès que le quiz dépasse 20 questions.',
  timerEnabled:
    'Désactivé pour réviser à ton rythme. Sans chronomètre, aucun bonus de rapidité n’est attribué.',
  feedbackMode:
    'À la fin pour un examen blanc : tu découvres la correction sur la page de résultats.',
  presentationMode:
    'Lecture puis réponse pour les énoncés longs, ou pour ne pas être influencé par les propositions.',
};

const SHORTCUTS = [
  ['1 2 3 4 ou A B C D', 'Choisir une proposition'],
  ['Espace / Entrée', 'Afficher les propositions (étape Lecture)'],
  ['Entrée', 'Question suivante (après avoir répondu)'],
  ['Tab / Maj + Tab', 'Passer d’un élément à l’autre'],
  ['Échap', 'Fermer la fenêtre de confirmation'],
];

/** Résumé du guide d'utilisation (docs/GUIDE-UTILISATION.md, partie A). */
export default function GuidePage() {
  return (
    <article className="flex flex-col gap-5 pb-6">
      <h1 className="text-gradient-brand pt-2 text-4xl font-bold tracking-tight">
        Guide d’utilisation
      </h1>

      <section className={SECTION}>
        <h2 className={H2}>Lancer un quiz en 3 étapes</h2>
        <ol className={`${LIST} list-decimal`}>
          <li>
            <strong>Source</strong> : choisis une catégorie, « Toutes les catégories » ou importe
            ton propre fichier (.json ou .csv).
          </li>
          <li>
            <strong>Réglages</strong> : les valeurs par défaut conviennent à une première partie.
          </li>
          <li>
            <strong>Lancement</strong> : relis le résumé (questions, tranches, durée estimée), puis
            clique sur « Commencer le quiz ».
          </li>
        </ol>
      </section>

      <section className={SECTION}>
        <h2 className={H2}>Les 6 réglages</h2>
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-wash text-xs tracking-wider text-muted uppercase">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Réglage
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Choix
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Quand le changer ?
                </th>
              </tr>
            </thead>
            <tbody>
              {SETTINGS.map((s) => (
                <tr key={s.key} className="border-t border-line align-top">
                  <th scope="row" className="px-3 py-2 font-semibold text-ink">
                    {s.label}
                  </th>
                  <td className="px-3 py-2">
                    {s.options.map((o) => o.label.split(' — ')[0]).join(' · ')}
                  </td>
                  <td className="px-3 py-2">{ADVICE[s.key]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={SECTION}>
        <h2 className={H2}>Pendant une question</h2>
        <p>
          <strong>Interactif</strong> : l’énoncé et les 4 propositions s’affichent ensemble, et le
          minuteur démarre tout de suite. Il passe en orange à 10 secondes et en rouge à 5 secondes.
        </p>
        <p>
          <strong>Lecture puis réponse</strong> : l’énoncé s’affiche seul, sans minuteur. Clique sur
          « Afficher les propositions » : les propositions apparaissent et le minuteur démarre.
        </p>
        <p>
          <strong>Correction immédiate</strong> : ta réponse s’affiche en vert ou en rouge, avec la
          bonne réponse et l’explication. <strong>Correction à la fin</strong> : ta réponse est
          simplement enregistrée ; tout est corrigé sur la page de résultats.
        </p>
        <p>Une réponse choisie ne peut plus être modifiée.</p>
      </section>

      <section className={SECTION}>
        <h2 className={H2}>Score, tranches et pauses</h2>
        <ul className={`${LIST} list-disc`}>
          <li>Bonne réponse : 10 points (facile), 20 (moyen) ou 30 (difficile).</li>
          <li>
            Bonus de rapidité : +5 points si tu réponds juste en moins de 10 secondes, chrono
            activé.
          </li>
          <li>Mauvaise réponse ou temps écoulé : 0 point.</li>
          <li>
            La partie est réussie à partir de 50 % de bonnes réponses (ou du seuil du fichier).
          </li>
          <li>
            Après chaque tranche (sauf la dernière), tu peux faire une pause de 10 minutes au plus.
            Le temps de pause n’est pas compté dans ton temps de jeu.
          </li>
        </ul>
      </section>

      <section className={SECTION}>
        <h2 className={H2}>Préparer un quiz pour un groupe</h2>
        <ol className={`${LIST} list-decimal`}>
          <li>Sur l’accueil, choisis une catégorie puis « Exporter ces questions (CSV) ».</li>
          <li>
            Modifie le fichier dans un tableur et enregistre-le en « CSV UTF-8 (point-virgule) ».
            Pour un autre seuil que 50 %, utilise le format JSON (champ passThreshold).
          </li>
          <li>Chaque participant importe le fichier, joue, puis exporte ses résultats en JSON.</li>
          <li>
            Ouvre les résultats avec{' '}
            <Link
              to="/scores"
              className="font-semibold text-accent-strong underline underline-offset-4"
            >
              Scores
            </Link>{' '}
            → « Consulter un résultat exporté » : le verdict est recalculé à partir des réponses.
          </li>
        </ol>
      </section>

      <section className={SECTION}>
        <h2 className={H2}>Raccourcis clavier</h2>
        <dl className="grid gap-2">
          {SHORTCUTS.map(([keys, action]) => (
            <div key={keys} className="grid gap-1 sm:grid-cols-[13rem_1fr] sm:gap-3">
              <dt>
                <kbd className="rounded-md border border-line bg-wash px-2 py-0.5 font-mono text-sm text-ink">
                  {keys}
                </kbd>
              </dt>
              <dd className="m-0">{action}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p>
        <Link to="/" className={button('primary')}>
          Commencer un quiz
        </Link>
      </p>
    </article>
  );
}
