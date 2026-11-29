# 🩹 PB-05 — IDOR et accès entre organisations

> **CWE-639** · OWASP A01 · **Phase 3** · **Gravité typique :** Critique (menace T33, score 9)

## Le problème
L'API trouve une ressource par son identifiant **sans vérifier** qu'elle appartient à l'utilisateur ou à son organisation. En changeant l'identifiant dans l'URL, un apprenant lit la tentative d'un autre ; un admin d'un établissement lit les résultats d'un autre établissement.

## Comment on le repère
- Aucun outil ne le trouve de façon fiable : ce sont les **tests d'accès croisé** qui le détectent.
- Revue : une requête `WHERE id = $1` seule, sans `organization_id` ni propriétaire ; une vérification faite dans le front.

## ❌ Code vulnérable

```js
app.get('/api/v1/attempts/:id', async (req) => {
  const { rows } = await db.query('SELECT * FROM attempts WHERE id = $1', [req.params.id]);
  return rows[0];   // ← n'importe quel utilisateur connecté lit n'importe quelle tentative
});
```

## ✅ Code corrigé

**Une seule fonction d'autorisation**, appelée par toutes les routes (ADR-20) :

```js
// api/src/authz.js
export const can = {
  readAttempt: (user, attempt) =>
    attempt.organization_id === user.organizationId &&
    (attempt.user_id === user.id || ['admin', 'super_admin'].includes(user.role)),
};

// api/src/routes/attempts.js
app.get('/api/v1/attempts/:id', { schema: uuidParams }, async (req, reply) => {
  const { rows } = await db.query(
    'SELECT * FROM attempts WHERE id = $1 AND organization_id = $2',   // ← filtre d'organisation dans le SQL
    [req.params.id, req.user.organizationId]
  );
  const attempt = rows[0];
  if (!attempt || !can.readAttempt(req.user, attempt)) {
    return reply.code(404).send();   // ← 404 et pas 403 : ne pas révéler que la ressource existe
  }
  return toPublicAttempt(attempt, req.user);   // ← ne renvoie que les champs autorisés (RG-55)
});
```

Règles :
- **Filtrer dans la requête SQL** (`organization_id`), puis vérifier les droits fins dans `can.*`.
- **UUID** pour les identifiants exposés : pas d'énumération `1, 2, 3…` (mais l'UUID n'est **pas** une protection en soi).
- **404** pour « inexistant » comme pour « interdit ».
- Ne jamais faire confiance à un `organizationId` envoyé par le client : il vient de la **session**.

## Comment le tester

Un jeu de tests générique parcourt **toutes** les routes avec deux organisations :

```js
const ROUTES = [
  { method: 'GET', url: (r) => `/api/v1/attempts/${r.attemptId}` },
  { method: 'GET', url: (r) => `/api/v1/classes/${r.classId}` },
  { method: 'POST', url: (r) => `/api/v1/detail-requests/${r.detailRequestId}/decision`, payload: { decision: 'granted' } },
];

describe.each(ROUTES)('accès croisé $method', (route) => {
  it("l'organisation 2 ne voit rien de l'organisation 1", async () => {
    const res = await app.inject({ method: route.method, url: route.url(org1), payload: route.payload, cookies: adminOrg2 });
    expect(res.statusCode).toBe(404);
  });
});
```

Toute nouvelle route est ajoutée à `ROUTES` dans la même PR (point de contrôle de la relecture).

## Référence
OWASP Cheat Sheet : *Authorization* ; *Insecure Direct Object Reference Prevention*.
