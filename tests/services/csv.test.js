import { describe, expect, it } from 'vitest';
import {
  CsvError,
  formatCell,
  neutralizeFormula,
  parseCsv,
  restoreFormula,
  toCsv,
} from '../../src/services/csv.js';

describe('lecture CSV', () => {
  it('sépare les champs par des points-virgules et numérote les lignes', () => {
    expect(parseCsv('a;b;c\r\n1;2;3\n')).toEqual([
      { line: 1, cells: ['a', 'b', 'c'] },
      { line: 2, cells: ['1', '2', '3'] },
    ]);
  });

  it('gère les guillemets, les guillemets doublés et les « ; » entre guillemets', () => {
    expect(parseCsv('"a;b";"""null""";""')[0].cells).toEqual(['a;b', '"null"', '']);
  });

  it('accepte un retour à la ligne entre guillemets et garde le bon numéro de ligne', () => {
    const records = parseCsv('entete\n"ligne\nsur deux";x\nsuite');
    expect(records[1]).toEqual({ line: 2, cells: ['ligne\nsur deux', 'x'] });
    expect(records[2].line).toBe(4);
  });

  it('ignore les lignes vides et l’indicateur UTF-8 (BOM)', () => {
    expect(parseCsv('﻿a;b\n\n\nc;d')).toEqual([
      { line: 1, cells: ['a', 'b'] },
      { line: 4, cells: ['c', 'd'] },
    ]);
  });

  it('signale un guillemet non refermé', () => {
    expect(() => parseCsv('a;b\n"pas fermé;c')).toThrow(CsvError);
    expect(() => parseCsv('a;b\n"pas fermé;c')).toThrow('Ligne 2');
  });
});

describe('écriture CSV', () => {
  it('entoure de guillemets les champs qui le demandent', () => {
    expect(formatCell('simple')).toBe('simple');
    expect(formatCell('a;b')).toBe('"a;b"');
    expect(formatCell('dit "bonjour"')).toBe('"dit ""bonjour"""');
    expect(formatCell('deux\nlignes')).toBe('"deux\nlignes"');
    expect(formatCell(null)).toBe('');
    expect(formatCell(42)).toBe('42');
  });

  it('neutralise les formules de tableur (R10)', () => {
    expect(neutralizeFormula('=SOMME(A1:A2)')).toBe("'=SOMME(A1:A2)");
    expect(neutralizeFormula('+33')).toBe("'+33");
    expect(neutralizeFormula('-1')).toBe("'-1");
    expect(neutralizeFormula('@cmd')).toBe("'@cmd");
    expect(neutralizeFormula('texte')).toBe('texte');
    expect(formatCell('=1+1;x')).toBe(`"'=1+1;x"`);
  });

  it('restoreFormula retire l’apostrophe ajoutée à l’export', () => {
    expect(restoreFormula("'-1")).toBe('-1');
    expect(restoreFormula("'texte")).toBe("'texte");
  });

  it('aller-retour : écrire puis relire donne les mêmes valeurs', () => {
    const rows = [
      ['categorie', 'question'],
      ['js', 'Que vaut "a;b" ?\nSur deux lignes'],
      ['css', '; ; ;'],
    ];
    const text = toCsv(rows);
    expect(text.split('\r\n')[0]).toBe('categorie;question');
    expect(parseCsv(text).map((r) => r.cells)).toEqual(rows);
  });
});
