// Lecture / écriture CSV, séparateur « ; » (ADR-07). Protection contre l'injection de formule (PB-09).

// Les apostrophes de tête comptent aussi : sans cela, « '=x » reviendrait en « =x » à la relecture.
const DANGEROUS_START = /^'*[=+\-@\t\r]/;

/** Seule fonction autorisée pour écrire une cellule (règle Semgrep quizy.csv.formula-injection). */
export function escapeCell(value) {
  let s = value == null ? '' : String(value);
  if (DANGEROUS_START.test(s)) s = `'${s}`;
  if (/[";\n\r]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

export const toCsvLine = (cells) => cells.map(escapeCell).join(';');

/** Retire l'apostrophe ajoutée par escapeCell, pour qu'un export se réimporte à l'identique. */
export const unescapeCell = (s) => (/^'+[=+\-@\t\r]/.test(s) ? s.slice(1) : s);

/**
 * Découpe un texte CSV en lignes de cellules. Gère le BOM, les guillemets, les « ; » et
 * retours à la ligne entre guillemets, CRLF. Renvoie [{ line, cells }] (line = n° de la 1re ligne physique).
 */
export function parseCsv(text) {
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows = [];
  let cells = [];
  let cell = '';
  let quoted = false;
  let line = 1;
  let rowStart = 1;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else {
        if (c === '\n') line++;
        cell += c;
      }
    } else if (c === '"' && cell === '') {
      quoted = true;
    } else if (c === ';') {
      cells.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      cells.push(cell);
      cell = '';
      if (cells.some((x) => x !== ''))
        rows.push({ line: rowStart, cells: cells.map(unescapeCell) });
      cells = [];
      line++;
      rowStart = line;
    } else {
      cell += c;
    }
  }
  cells.push(cell);
  if (cells.some((x) => x !== '')) rows.push({ line: rowStart, cells: cells.map(unescapeCell) });
  return rows;
}

export const parseCsvLine = (line) => parseCsv(line)[0]?.cells ?? [];
