// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/styles/global.css', 'utf8');

/** Variables hexadécimales déclarées dans le premier bloc `selector { … }` de global.css. */
function tokens(selector) {
  const start = css.indexOf(`\n${selector} {`);
  const block = css.slice(start, css.indexOf('\n}', start));
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/g)].map(([, name, value]) => [name, value]),
  );
}

/** Luminance relative (WCAG 2.1). */
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const TEXTS = ['ink', 'ink-soft', 'muted', 'accent-strong', 'success', 'error', 'warning', 'info'];
const BACKGROUNDS = ['surface', 'raised', 'wash'];

describe.each([
  ['clair', ':root'],
  ['sombre', "[data-theme='dark']"],
])('contraste du thème %s (GUIDE §7.3, ENF-05)', (_, selector) => {
  const theme = tokens(selector);

  it.each(TEXTS)('--%s atteint 4,5 : 1 sur la page, les cartes et les encadrés', (text) => {
    for (const background of BACKGROUNDS) {
      expect(
        contrast(theme[text], theme[background]),
        `sur --${background}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });
});
