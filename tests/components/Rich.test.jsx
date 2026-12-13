// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import Rich from '../../src/components/Rich.jsx';

afterEach(cleanup);

describe('Rich (PB-02)', () => {
  it("affiche une balise comme du texte, sans l'exécuter", () => {
    const { container } = render(<Rich t={'<img src=x onerror="window.pwned=1"> et `code`'} />);
    expect(screen.getByText(/<img src=x/)).toBeTruthy();
    expect(container.querySelector('img')).toBeNull();
    expect(window.pwned).toBeUndefined();
  });
  it('transforme seulement le code entre accents graves', () => {
    const { container } = render(<Rich t={'Option `-sS` et `-sV`'} />);
    expect([...container.querySelectorAll('code')].map((c) => c.textContent)).toEqual([
      '-sS',
      '-sV',
    ]);
  });
  it('accepte une valeur absente', () => {
    const { container } = render(<Rich t={null} />);
    expect(container.textContent).toBe('');
  });
});
