# 🩹 PB-02 — Cross-Site Scripting (XSS)

> **CWE-79** · OWASP A03 · **Phases 0-3** · **Gravité typique :** Haute (Critique en phase 3 : vol de session admin)

## Le problème
Un texte contrôlé par un tiers (question importée, nom de classe, pseudo) est **interprété comme du HTML ou du JavaScript** dans le navigateur d'un autre utilisateur.

Dans React Quiz, toutes les questions d'un fichier importé sont **non fiables** : n'importe qui peut fabriquer un fichier et le faire importer.

## Comment on le repère
- Semgrep `quizy.react.dangerously-set-inner-html`, `quizy.dom.inner-html` ; CodeQL `js/xss`, `js/xss-through-dom`.
- En revue : `dangerouslySetInnerHTML`, `innerHTML`, `document.write`, `href={…}` construit à partir d'une donnée, bibliothèque Markdown → HTML.

## ❌ Code vulnérable

```jsx
// Mise en forme du code en ligne par remplacement HTML
function QuestionText({ text }) {
  const html = text.replace(/`([^`]+)`/g, '<code>$1</code>');
  return <p dangerouslySetInnerHTML={{ __html: html }} />;   // ← <img src=x onerror=…> s'exécute
}

// Lien construit depuis une donnée
<a href={question.sourceUrl}>Source</a>                      // ← "javascript:…" s'exécute au clic
```

## ✅ Code corrigé

```jsx
// Découpage de chaîne : React échappe chaque morceau
export function Rich({ t }) {
  const parts = t.split(/`([^`]+)`/);
  return <>{parts.map((p, i) => (i % 2 ? <code key={i}>{p}</code> : p))}</>;
}

// Lien : protocole vérifié par liste blanche
const safeUrl = (u) => {
  try { const url = new URL(u); return ['https:', 'http:'].includes(url.protocol) ? url.href : null; }
  catch { return null; }
};
{safeUrl(question.sourceUrl) && (
  <a href={safeUrl(question.sourceUrl)} rel="noopener noreferrer" target="_blank">Source</a>
)}
```

Règles :
- **Toujours** afficher les données via JSX (`{texte}`).
- Aucune bibliothèque Markdown → HTML pour le contenu des questions : seul le code en ligne est pris en charge ([Formats §2](../../FORMATS-IMPORT-EXPORT.md#2-conventions-communes)).
- Phase 3 : la même règle vaut pour les noms de classes, groupes, organisations et pseudos.

## Comment le tester

```jsx
it('affiche une balise comme du texte', () => {
  render(<Rich t={'<img src=x onerror="window.pwned=1"> et `code`'} />);
  expect(screen.getByText(/<img src=x/)).toBeInTheDocument();
  expect(document.querySelector('img')).toBeNull();
  expect(window.pwned).toBeUndefined();
});
```

Ajouter la question piégée au jeu de tests d'import (`tests/fixtures/import/xss.questions.json`).

## Défense en profondeur
- **CSP** sans `'unsafe-inline'` pour les scripts : un script injecté ne s'exécute pas ([PB-10](PB-10-en-tetes-csp-cors.md)).
- Cookie de session `HttpOnly` : un script injecté ne peut pas le lire ([PB-06](PB-06-csrf-et-sessions.md)).

## Référence
OWASP Cheat Sheet : *Cross Site Scripting Prevention* ; *DOM based XSS Prevention*.
