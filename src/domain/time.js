/**
 * Horodatage et formats de date et de durée (RG-30).
 * Stockage : ISO 8601 UTC (« 2026-11-27T14:32:05.120Z »).
 * Affichage : heure locale au format français (« 27/11/2026 15:32:05 »).
 * Le paramètre `timeZone` (facultatif) sert aux tests ; par défaut, c'est le fuseau du navigateur.
 */

/** Convertit des millisecondes en texte ISO 8601 UTC. */
export function toIso(ms) {
  return new Date(ms).toISOString();
}

/** Convertit un texte ISO 8601 en millisecondes, ou `NaN` s'il est invalide. */
export function fromIso(iso) {
  if (typeof iso !== 'string') return Number.NaN;
  return Date.parse(iso);
}

/** Vrai si `iso` est une date ISO 8601 lisible. */
export function isIsoDate(iso) {
  return !Number.isNaN(fromIso(iso));
}

function format(value, options, timeZone) {
  const date = new Date(typeof value === 'string' ? fromIso(value) : value);
  return new Intl.DateTimeFormat('fr-FR', { ...options, timeZone }).format(date);
}

/** « 27/11/2026 15:32:05 » */
export function formatDateTime(value, timeZone) {
  return format(
    value,
    {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    },
    timeZone,
  );
}

/** « 27/11/2026 » */
export function formatDate(value, timeZone) {
  return format(value, { day: '2-digit', month: '2-digit', year: 'numeric' }, timeZone);
}

/** « 15:32:05 » */
export function formatTime(value, timeZone) {
  return format(value, { hour: '2-digit', minute: '2-digit', second: '2-digit' }, timeZone);
}

const pad = (n) => String(n).padStart(2, '0');

/** Durée lisible : « 45 s », « 6 min 58 s », « 1 h 02 min 05 s ». */
export function formatDuration(totalSeconds) {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h} h ${pad(m)} min ${pad(s)} s`;
  if (m > 0) return `${m} min ${pad(s)} s`;
  return `${s} s`;
}

/** Durée estimée arrondie à la minute : « moins d'une minute », « 5 min », « 1 h 40 min ». */
export function formatEstimate(totalSeconds) {
  if (totalSeconds < 60) return "moins d'une minute";
  const minutes = Math.round(totalSeconds / 60);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${pad(m)} min`;
}

/** Affichage d'un compte à rebours : « 00:24 », « 10:00 ». */
export function formatClock(totalSeconds) {
  const seconds = Math.max(0, Math.round(totalSeconds));
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

/** Chrono global d'un examen blanc (RG-41) : « 3:59:12 » au-delà d'une heure, sinon « 18:42 ». */
export function formatCountdown(totalSeconds) {
  const seconds = Math.max(0, Math.ceil(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const rest = `${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`;
  return h > 0 ? `${h}:${rest}` : rest;
}

/** Secondes écoulées entre deux instants en millisecondes, arrondies à la seconde la plus proche. */
export function elapsedSeconds(fromMs, toMs) {
  return Math.max(0, Math.round((toMs - fromMs) / 1000));
}

/** Horodatage local pour les noms de fichier (RG-27) : « 20261127-143205 ». */
export function fileTimestamp(ms) {
  const d = new Date(ms);
  const date = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const time = `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  return `${date}-${time}`;
}
