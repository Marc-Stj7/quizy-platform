// Historique local (RG-45) : validé champ par champ à la lecture (SECURITY.md R4).
const KEY = 'quizy:history';
const MAX = 50;

const isEntry = (s) =>
  s && typeof s === 'object' &&
  typeof s.id === 'string' && s.id.length <= 64 &&
  !Number.isNaN(Date.parse(s.date)) &&
  ['simu', 'training'].includes(s.kind) &&
  Number.isInteger(s.delivered) && s.delivered >= 0 && s.delivered <= 1000 &&
  typeof s.percent === 'number' && s.percent >= 0 && s.percent <= 100 &&
  (s.examCode == null || typeof s.examCode === 'string') &&
  (s.groups == null || typeof s.groups === 'object');

export function loadHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter(isEntry).slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function saveHistory(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); } catch { /* stockage indisponible */ }
}
