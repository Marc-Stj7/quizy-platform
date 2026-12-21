import { forwardRef } from 'react';
import Rich from './Rich.jsx';

const SIZES = {
  large: 'min-h-56 justify-center p-8 text-center text-2xl sm:text-3xl',
  normal: 'min-h-28 justify-center p-6 text-center text-xl sm:text-2xl',
  small: 'justify-start px-5 py-4 text-left text-base',
};

/**
 * Énoncé de la question, dans une carte (B2). Taille : `large` à l'étape Lecture,
 * `small` à l'étape Réponse de la présentation Lecture, `normal` sinon.
 * Le texte passe par `Rich` : code en ligne affiché, aucun HTML interprété (R3).
 */
const QuestionCard = forwardRef(function QuestionCard({ text, size = 'normal' }, ref) {
  return (
    <div
      className={`flex items-center rounded-3xl border border-line bg-raised shadow-sm ${SIZES[size]}`}
    >
      <h2
        ref={ref}
        tabIndex={-1}
        className="font-bold tracking-tight break-words whitespace-pre-line text-ink focus:outline-none"
      >
        <Rich t={text} />
      </h2>
    </div>
  );
});

export default QuestionCard;
