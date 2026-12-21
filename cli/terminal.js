// Terminal : couleurs facultatives, suppression des caractères de contrôle (R14), lecture de lignes.
import readline from 'node:readline';

// Caractères de contrôle C0 (sauf saut de ligne), DEL et CSI 8 bits : empêchent les séquences ANSI
// contenues dans une question de piloter le terminal.
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0009\u000b-\u001f\u007f\u009b]/g;

export const clean = (s) => String(s ?? '').replace(CONTROL, '');

export function makeOutput(stream, { color = true } = {}) {
  const useColor = color && Boolean(stream.isTTY) && !process.env.NO_COLOR;
  const paint = (code) => (s) => (useColor ? `\u001b[${code}m${s}\u001b[0m` : String(s));
  const c = {
    bold: paint('1'),
    dim: paint('2'),
    red: paint('31'),
    green: paint('32'),
    yellow: paint('33'),
    cyan: paint('36'),
  };
  return {
    c,
    line: (s = '') => stream.write(`${s}\n`),
    text: (s = '') => stream.write(`${clean(s)}\n`),
  };
}

/** « 1 question », « 3 questions ». */
export const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;

export const pad = (s, n) => {
  const str = String(s);
  return str.length >= n ? str : str + ' '.repeat(n - str.length);
};

export const mmss = (seconds) => {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const p = (n) => String(n).padStart(2, '0');
  return `${h ? `${h}:` : ''}${p(m)}:${p(r)}`;
};

/** Lecture de lignes compatible terminal et entrée redirigée (les lignes sont mises en file d'attente). */
export function lineReader(input, output) {
  const rl = readline.createInterface({ input, terminal: false });
  const it = rl[Symbol.asyncIterator]();
  return {
    async ask(prompt) {
      output.write(prompt);
      const { value, done } = await it.next();
      return done ? null : value.trim();
    },
    close: () => rl.close(),
  };
}
