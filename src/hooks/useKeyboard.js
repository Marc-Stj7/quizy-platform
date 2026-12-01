import { useEffect, useRef } from 'react';

const CHOICE_KEYS = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3 };

/** Vrai si la touche doit être laissée au champ ou au bouton qui a le focus. */
function belongsToFocusedElement(event) {
  const target = event.target;
  const tag = target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
    return true;
  }
  // Entrée et Espace activent déjà un bouton ou un lien qui a le focus.
  const activates = event.key === 'Enter' || event.key === ' ';
  return activates && (tag === 'BUTTON' || tag === 'A');
}

/**
 * Raccourcis clavier du quiz (GUIDE A8) :
 * 1–4 ou A–D → onChoose(index) · Espace / Entrée → onConfirm() · Échap → onEscape().
 * @param {{ onChoose?: Function, onConfirm?: Function, onEscape?: Function }} handlers
 * @param {boolean} enabled  faux pendant qu'une fenêtre de confirmation est ouverte
 */
export function useKeyboard(handlers, enabled = true) {
  const latest = useRef(handlers);
  latest.current = handlers;

  useEffect(() => {
    if (!enabled) return undefined;
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.key === 'Escape') {
        latest.current.onEscape?.();
        return;
      }
      if (belongsToFocusedElement(event)) return;
      const key = event.key.toLowerCase();
      if (key in CHOICE_KEYS && latest.current.onChoose) {
        latest.current.onChoose(CHOICE_KEYS[key]);
      } else if ((event.key === 'Enter' || event.key === ' ') && latest.current.onConfirm) {
        event.preventDefault();
        latest.current.onConfirm();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled]);
}
