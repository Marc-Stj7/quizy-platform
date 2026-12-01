import { useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import ExamsPage from './pages/ExamsPage.jsx';
import GuidePage from './pages/GuidePage.jsx';
import HighScoresPage from './pages/HighScoresPage.jsx';
import HomePage from './pages/HomePage.jsx';
import QuizPage from './pages/QuizPage.jsx';
import ResultPage from './pages/ResultPage.jsx';

/** Place le focus sur le contenu principal (lien d'évitement pour le clavier). */
function skipToContent() {
  document.getElementById('contenu')?.focus();
}

export default function App() {
  const { pathname } = useLocation();
  const [examRunning, setExamRunning] = useState(false);
  // Pendant une question, pas de menu : seuls la progression et la question sont visibles (B1).
  const inQuiz = pathname === '/quiz' || (pathname === '/examens' && examRunning);

  return (
    <>
      {/* Un bouton plutôt qu'un lien « #contenu » : avec HashRouter, le # sert aux routes. */}
      <button
        type="button"
        onClick={skipToContent}
        className="sr-only z-50 rounded-lg bg-accent-strong px-4 py-2 font-semibold text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Aller au contenu
      </button>
      {!inQuiz && <Header />}
      <main
        id="contenu"
        tabIndex={-1}
        className="mx-auto w-full max-w-[880px] flex-1 px-4 py-6 outline-none sm:px-6"
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/resultats" element={<ResultPage />} />
          <Route path="/scores" element={<HighScoresPage />} />
          <Route path="/examens" element={<ExamsPage onSessionChange={setExamRunning} />} />
          <Route path="/guide" element={<GuidePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!inQuiz && <Footer />}
    </>
  );
}
