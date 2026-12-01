/**
 * Lecture et écriture CSV, séparateur point-virgule (ADR-07, FORMATS §2 et §4).
 * - Un champ qui contient « ; », « " » ou un retour à la ligne est entouré de guillemets.
 * - Un guillemet à l'intérieur d'un champ est doublé : « "" ».
 * - À l'export, une cellule qui commence par =, +, -, @, tabulation ou retour chariot
 *   est préfixée par une apostrophe pour qu'un tableur ne l'exécute pas comme une formule (R10).
 */

export const SEPARATOR = ';';
const FORMULA_START = /^[=+\-@\t\r]/;
const NEUTRALIZED = /^'[=+\-@\t\r]/;

/** Erreur de lecture d'un CSV mal formé. */
export class CsvError extends Error {}

/**
 * Lit un texte CSV.
 * @returns {{ line: number, cells: string[] }[]} une entrée par enregistrement non vide ;
 *          `line` est le numéro de ligne (à partir de 1) où commence l'enregistrement.
 */
export function parseCsv(text, separator = SEPARATOR) {
  const source = text.startsWith('﻿') ? text.slice(1) : text;
  const records = [];
  let cells = [];
  let cell = '';
  let inQuotes = false;
  let line = 1;
  let recordLine = 1;

  const endCell = () => {
    cells.push(cell);
    cell = '';
  };
  const endRecord = () => {
    endCell();
    const empty = cells.length === 1 && cells[0].trim() === '';
    if (!empty) records.push({ line: recordLine, cells });
    cells = [];
  };

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (inQuotes) {
      if (char === '"' && source[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        if (char === '\n') line += 1;
        cell += char;
      }
    } else if (char === '"' && cell === '') {
      inQuotes = true;
    } else if (char === separator) {
      endCell();
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[i + 1] === '\n') i += 1;
      endRecord();
      line += 1;
      recordLine = line;
    } else {
      cell += char;
    }
  }

  if (inQuotes) {
    throw new CsvError(`Ligne ${recordLine} : un guillemet n'est pas refermé.`);
  }
  if (cell !== '' || cells.length > 0) endRecord();
  return records;
}

/** Neutralise une cellule qui ressemble à une formule de tableur (R10). */
export function neutralizeFormula(value) {
  return FORMULA_START.test(value) ? `'${value}` : value;
}

/** Inverse de neutralizeFormula : retire l'apostrophe ajoutée à l'export, à la réimportation. */
export function restoreFormula(value) {
  return NEUTRALIZED.test(value) ? value.slice(1) : value;
}

/** Met une cellule au format CSV : neutralisation, puis guillemets si nécessaire. */
export function formatCell(value, separator = SEPARATOR) {
  const text = neutralizeFormula(value === null || value === undefined ? '' : String(value));
  if (text.includes(separator) || /["\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/** Écrit une liste de lignes (tableaux de valeurs) en texte CSV, fins de ligne Windows. */
export function toCsv(rows, separator = SEPARATOR) {
  return rows.map((row) => row.map((v) => formatCell(v, separator)).join(separator)).join('\r\n');
}
