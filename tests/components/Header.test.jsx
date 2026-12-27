import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import Header from '../../src/components/Header.jsx';
import SourceCard from '../../src/components/SourceCard.jsx';

// jsdom ne calcule pas la mise en page : ces tests gardent les classes vérifiées dans les navigateurs (#49).
describe('petits écrans (ENF-07)', () => {
  it('le menu passe sous le logo et le thème sur mobile, sur une seule ligne ensuite', () => {
    render(<Header />, { wrapper: MemoryRouter });
    expect(screen.getByRole('navigation')).toHaveClass('max-sm:order-last', 'max-sm:w-full');
  });

  it('les quatre liens tiennent dans 360 px : marges réduites, retour à la ligne permis', () => {
    render(<Header />, {
      wrapper: ({ children }) => (
        <MemoryRouter initialEntries={['/resultats']}>{children}</MemoryRouter>
      ),
    });
    expect(screen.getByRole('navigation')).toHaveClass('flex-wrap');
    const links = within(screen.getByRole('navigation')).getAllByRole('link');
    expect(links).toHaveLength(4);
    for (const link of links) expect(link).toHaveClass('max-sm:px-2');
  });

  it('les noms des thèmes ne s’affichent que si l’en-tête tient sur une ligne', () => {
    render(<Header />, { wrapper: MemoryRouter });
    for (const name of ['Clair', 'Sombre', 'Système']) {
      expect(screen.getByRole('radio', { name: new RegExp(name) })).toBeInTheDocument();
      expect(screen.getByText(name)).toHaveClass('max-lg:sr-only');
    }
  });

  it('la coche d’une carte choisie ne recouvre pas le nombre de questions sur mobile', () => {
    render(<SourceCard icon="🟨" label="JavaScript" count={30} selected onSelect={() => {}} />);
    expect(screen.getByText('✓')).toHaveClass('sm:absolute');
    expect(screen.getByText('✓')).not.toHaveClass('absolute');
  });
});
