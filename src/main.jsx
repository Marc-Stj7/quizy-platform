import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import { QuizProvider } from './context/QuizContext.jsx';
// Police Manrope hébergée avec l'application : aucune requête vers un service externe (CSP, R11).
import '@fontsource-variable/manrope';
import './styles/global.css';

// HashRouter : les adresses sont de la forme #/quiz, compatibles avec GitHub Pages (ADR-06).
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <QuizProvider>
        <App />
      </QuizProvider>
    </HashRouter>
  </StrictMode>,
);
