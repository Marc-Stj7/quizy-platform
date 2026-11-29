# 🩹 PB-06 — CSRF et sessions

> **CWE-352, CWE-384, CWE-614** · OWASP A01, A07 · **Phase 3** · **Gravité typique :** Haute

## Le problème
- **CSRF** : un site tiers fait envoyer par le navigateur de l'admin une requête qui **modifie** quelque chose (approuver un accès, supprimer une classe), avec son cookie de session.
- **Sessions faibles** : cookie lisible par JavaScript, envoyé en HTTP, jamais renouvelé, valable des mois.

## Comment on le repère
- ZAP `10202` (absence de jeton anti-CSRF), `10010` (cookie sans `HttpOnly`), `10011` (cookie sans `Secure`), `10054` (cookie sans `SameSite`).
- Revue : route qui modifie en `GET` ; cookie sans options ; pas de rotation à la connexion.

## ❌ Code vulnérable

```js
reply.setCookie('sid', sessionId);                         // ← options par défaut : lisible, sans SameSite
app.get('/api/v1/access-requests/:id/approve', approve);   // ← modification en GET : un <img src> suffit
```

## ✅ Code corrigé

**Cookie de session** (avec `@fastify/cookie`) :

```js
reply.setCookie('__Host-sid', sessionId, {
  httpOnly: true,       // illisible par JavaScript (limite l'impact d'un XSS)
  secure: true,         // HTTPS uniquement
  sameSite: 'lax',      // non envoyé sur les requêtes intersites qui modifient
  path: '/',            // obligatoire avec le préfixe __Host-
  maxAge: 60 * 60 * 8,  // 8 h
});
```

- **Rotation** : nouvel identifiant de session à la connexion et à chaque changement de rôle (contre la fixation de session).
- **Expiration** : 30 min d'inactivité pour les admins, 8 h au plus pour tous.
- **Déconnexion** : session supprimée **côté serveur**.

**Protection CSRF** (même origine, ADR-24) :

```js
// Toute requête qui modifie : vérifier l'origine ET un jeton lié à la session
app.addHook('preHandler', async (req, reply) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return;
  const origin = req.headers.origin;
  if (origin !== config.publicOrigin) return reply.code(403).send();
  if (req.headers['x-csrf-token'] !== req.session?.csrfToken) return reply.code(403).send();
});
```

Le front lit le jeton CSRF au chargement (`GET /api/v1/session` → `{ csrfToken }`) et l'envoie dans l'en-tête `X-CSRF-Token`. Les routes qui **modifient** n'acceptent jamais `GET`.

## Comment le tester

```js
it('refuse une modification venue d’un autre site', async () => {
  const res = await app.inject({
    method: 'POST', url: `/api/v1/access-requests/${id}/decision`,
    headers: { origin: 'https://attaquant.example' }, cookies: adminSession, payload: { decision: 'approved' },
  });
  expect(res.statusCode).toBe(403);
});

it('pose un cookie de session durci', async () => {
  const res = await login();
  expect(res.headers['set-cookie']).toMatch(/__Host-sid=.*HttpOnly.*Secure.*SameSite=Lax/i);
});
```

## Référence
OWASP Cheat Sheet : *Cross-Site Request Forgery Prevention* ; *Session Management*.
