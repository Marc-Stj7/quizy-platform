import { describe, expect, it } from 'vitest';
import {
  CATEGORIES,
  DEFAULT_SETTINGS,
  categoryLabel,
  isAllowedSetting,
  settingLabel,
} from '../../src/domain/constants.js';
import {
  elapsedSeconds,
  fileTimestamp,
  formatClock,
  formatDate,
  formatDateTime,
  formatDuration,
  formatEstimate,
  formatTime,
  fromIso,
  isIsoDate,
  toIso,
} from '../../src/domain/time.js';
import { T0 } from '../helpers.js';

describe('horodatage (RG-30)', () => {
  it('stocke en ISO 8601 UTC', () => {
    expect(toIso(Date.parse('2026-11-27T14:32:05.120Z'))).toBe('2026-11-27T14:32:05.120Z');
    expect(fromIso('2026-11-27T14:32:05.120Z')).toBe(Date.parse('2026-11-27T14:32:05.120Z'));
    expect(fromIso(42)).toBeNaN();
    expect(isIsoDate('pas une date')).toBe(false);
  });

  it('affiche à l’heure locale au format français', () => {
    const iso = '2026-11-27T14:32:05.120Z';
    expect(formatDateTime(iso, 'Europe/Paris')).toBe('27/11/2026 15:32:05');
    expect(formatDate(iso, 'Europe/Paris')).toBe('27/11/2026');
    expect(formatTime(iso, 'Africa/Dakar')).toBe('14:32:05');
  });

  it('nomme les fichiers avec l’heure locale AAAAMMJJ-HHMMSS (RG-27)', () => {
    const local = new Date(2026, 10, 27, 14, 32, 5).getTime();
    expect(fileTimestamp(local)).toBe('20261127-143205');
  });
});

describe('durées', () => {
  it('formatDuration', () => {
    expect(formatDuration(45)).toBe('45 s');
    expect(formatDuration(418)).toBe('6 min 58 s');
    expect(formatDuration(180)).toBe('3 min 00 s');
    expect(formatDuration(3725)).toBe('1 h 02 min 05 s');
    expect(formatDuration(-3)).toBe('0 s');
  });

  it('formatEstimate arrondit à la minute', () => {
    expect(formatEstimate(30)).toBe("moins d'une minute");
    expect(formatEstimate(300)).toBe('5 min');
    expect(formatEstimate(3600)).toBe('1 h');
    expect(formatEstimate(6000)).toBe('1 h 40 min');
  });

  it('formatClock et elapsedSeconds', () => {
    expect(formatClock(24)).toBe('00:24');
    expect(formatClock(600)).toBe('10:00');
    expect(elapsedSeconds(T0, T0 + 6400)).toBe(6);
    expect(elapsedSeconds(T0 + 1000, T0)).toBe(0);
  });
});

describe('constantes et réglages', () => {
  it('valeurs par défaut (RG-14)', () => {
    expect(DEFAULT_SETTINGS).toEqual({
      difficulty: 'moyen',
      questionCount: 10,
      segmentSize: 20,
      timerEnabled: true,
      feedbackMode: 'immediate',
      presentationMode: 'interactive',
    });
  });

  it('libellés et valeurs autorisées', () => {
    expect(settingLabel('feedbackMode', 'end')).toBe('À la fin');
    expect(settingLabel('inconnu', 3)).toBe('3');
    expect(isAllowedSetting('segmentSize', 25)).toBe(true);
    expect(isAllowedSetting('segmentSize', 30)).toBe(false);
    expect(isAllowedSetting('inconnu', 1)).toBe(false);
    expect(categoryLabel('react')).toBe(CATEGORIES.react.label);
    expect(categoryLabel(null)).toBe('Toutes les catégories');
    expect(categoryLabel('importe')).toBe('Quiz importé');
    expect(categoryLabel('autre')).toBe('autre');
  });
});
