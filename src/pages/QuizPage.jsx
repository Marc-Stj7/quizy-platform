import { useEffect, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import AnswerButton from '../components/AnswerButton.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import FeedbackBanner from '../components/FeedbackBanner.jsx';
import PauseScreen from '../components/PauseScreen.jsx';
import ProgressHeader from '../components/ProgressHeader.jsx';
import QuestionCard from '../components/QuestionCard.jsx';
import Rich from '../components/Rich.jsx';
import SegmentBreak from '../components/SegmentBreak.jsx';
import Timer from '../components/Timer.jsx';
import { useQuiz } from '../context/QuizContext.jsx';
import { ACTIONS, currentQuestion } from '../context/quizReducer.js';
import { DIFFICULTIES, settingLabel } from '../domain/constants.js';
import { segmentCount, segmentOf } from '../domain/quizEngine.js';
import { segmentStats } from '../domain/scoring.js';
import { useKeyboard } from '../hooks/useKeyboard.js';
import { usePause } from '../hooks/usePause.js';
import { useTimer } from '../hooks/useTimer.js';
import { button } from '../styles/ui.js';

const LETTERS = ['A', 'B', 'C', 'D'];
const IN_GAME = ['active', 'segment-break', 'paused'];

/**
 * État visuel d'une proposition après la réponse (GUIDE A4, RG-19).
 * Correction immédiate : bonne réponse en vert, choix faux en rouge.
 * Correction à la fin : seule la proposition choisie est mise en évidence.
 */
function optionStatus(index, answer, question, feedbackMode) {
  if (!answer) return 'idle';
  if (feedbackMode === 'immediate') {
    if (index === question.correctIndex) return 'correct';
    if (index === answer.choiceIndex) return 'wrong';
    return 'other';
  }
  return index === answer.choiceIndex ? 'chosen' : 'other';
}

/** Écrans de jeu (2 à 6) : question, bilan de tranche, pause et confirmation de sortie. */
export default function QuizPage() {
  const { state, dispatch } = useQuiz();
  const [confirming, setConfirming] = useState(false);
  const headingRef = useRef(null);
  const nextRef = useRef(null);

  useTimer(state, dispatch);
  const pause = usePause(state, dispatch);

  const question = currentQuestion(state);
  const answer = state.answers[state.index];
  const { settings } = state;
  const now = () => Date.now();

  const choose = (choiceIndex) => dispatch({ type: ACTIONS.ANSWER, choiceIndex, now: now() });
  const reveal = () => dispatch({ type: ACTIONS.REVEAL_OPTIONS, now: now() });
  const next = () => dispatch({ type: ACTIONS.NEXT_QUESTION, now: now() });

  useKeyboard(
    {
      onChoose: (i) => state.phase === 'answering' && choose(i),
      onConfirm: () => {
        if (state.phase === 'reading') reveal();
        else if (state.phase === 'answered') next();
      },
    },
    state.status === 'active' && !confirming,
  );

  // Le focus suit la partie : l'énoncé d'une nouvelle question, puis « Suivant » après la réponse.
  useEffect(() => {
    if (state.status !== 'active') return;
    if (state.phase === 'answered') nextRef.current?.focus();
    else headingRef.current?.focus();
  }, [state.status, state.index, state.phase]);

  if (state.status === 'finished') return <Navigate to="/resultats" replace />;
  if (!IN_GAME.includes(state.status) || !question) return <Navigate to="/" replace />;

  const total = state.questions.length;
  const segment = segmentOf(state.index, settings.segmentSize);
  const segmentTotal = segmentCount(total, settings.segmentSize);
  const immediate = settings.feedbackMode === 'immediate';
  const reading = settings.presentationMode === 'reading';
  const score = state.answers.reduce((sum, a) => sum + a.points, 0);
  const isLast = state.index === total - 1;

  let screen;
  if (state.status === 'segment-break') {
    screen = (
      <SegmentBreak
        segment={segment}
        segmentTotal={segmentTotal}
        answered={state.answers.length}
        total={total}
        stat={immediate ? segmentStats(state.answers).find((s) => s.segment === segment) : null}
        onPause={() => dispatch({ type: ACTIONS.START_PAUSE, now: now() })}
        onContinue={() => dispatch({ type: ACTIONS.CONTINUE, now: now() })}
      />
    );
  } else if (state.status === 'paused') {
    screen = (
      <PauseScreen
        remainingSeconds={pause.remainingSeconds}
        resumeAt={pause.resumeAt}
        nextSegment={segment + 1}
        segmentTotal={segmentTotal}
        onResume={() => dispatch({ type: ACTIONS.END_PAUSE, now: now() })}
      />
    );
  } else {
    const inReading = state.phase === 'reading';
    screen = (
      <div className="flex flex-col gap-5">
        <ProgressHeader
          position={state.index + 1}
          total={total}
          segment={segment}
          segmentTotal={segmentTotal}
          stage={reading ? (inReading ? 'reading' : 'answering') : null}
          timer={inReading ? null : <Timer seconds={state.secondsRemaining} />}
          score={immediate ? score : null}
        />
        <QuestionCard
          ref={headingRef}
          text={question.question}
          size={inReading ? 'large' : reading ? 'small' : 'normal'}
        />
        {inReading ? (
          <div className="flex flex-col items-center gap-2">
            <button type="button" className={button('primary')} onClick={reveal}>
              Afficher les propositions
            </button>
            <span className="text-sm text-muted">(Espace)</span>
          </div>
        ) : (
          <>
            <div
              role="group"
              aria-label="Propositions de réponse"
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {question.options.map((option, i) => (
                <AnswerButton
                  key={LETTERS[i]}
                  letter={LETTERS[i]}
                  text={<Rich t={option} />}
                  status={optionStatus(i, answer, question, settings.feedbackMode)}
                  disabled={Boolean(answer)}
                  onClick={() => choose(i)}
                />
              ))}
            </div>
            <FeedbackBanner
              answer={answer}
              explanation={question.explanation}
              feedbackMode={settings.feedbackMode}
              basePoints={DIFFICULTIES[question.difficulty].points}
            />
            <div className="flex justify-end">
              <button
                ref={nextRef}
                type="button"
                className={button('primary', 'max-sm:w-full')}
                disabled={!answer}
                onClick={next}
              >
                {isLast ? 'Voir les résultats →' : 'Suivant →'}
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
        <h1 className="min-w-0 truncate text-base font-semibold text-ink-soft">
          {state.source.title} · {settingLabel('difficulty', settings.difficulty)}
        </h1>
        <button
          type="button"
          className={button('ghost', 'min-h-11')}
          onClick={() => setConfirming(true)}
        >
          quitter ✕
        </button>
      </div>
      {screen}
      {confirming && (
        <ConfirmModal
          title="Quitter la partie ?"
          message="Ta progression ne sera pas enregistrée."
          confirmLabel="Quitter"
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            setConfirming(false);
            dispatch({ type: ACTIONS.ABANDON });
          }}
        />
      )}
    </div>
  );
}
