# 🩹 PB-01 — Injection SQL

> **CWE-89** · OWASP A03 · **Phase 3** (API Fastify + PostgreSQL) · **Gravité typique :** Critique

## Le problème
Une donnée venue de l'utilisateur est **collée dans le texte** d'une requête SQL. L'attaquant change alors la requête : lire les résultats de tous les apprenants, contourner la connexion, effacer des tables.

## Comment on le repère
- CodeQL `js/sql-injection` ; Semgrep `quizy.sql.template-in-query`.
- En revue : un `` ` `` (gabarit) ou un `+` dans l'argument de `query()`.

## ❌ Code vulnérable

```js
// GET /api/v1/attempts/:id
app.get('/api/v1/attempts/:id', async (req) => {
  const { rows } = await db.query(
    `SELECT * FROM attempts WHERE id = '${req.params.id}'`   // ← donnée collée dans le SQL
  );
  return rows[0];
});
```

Avec `id = x' OR '1'='1`, la requête renvoie toutes les tentatives.

## ✅ Code corrigé

```js
app.get('/api/v1/attempts/:id', {
  schema: { params: { type: 'object', properties: { id: { type: 'string', format: 'uuid' } }, required: ['id'] } },
}, async (req, reply) => {
  const { rows } = await db.query(
    'SELECT id, score_percent, passed FROM attempts WHERE id = $1 AND organization_id = $2 AND user_id = $3',
    [req.params.id, req.user.organizationId, req.user.id]   // ← paramètres séparés du SQL
  );
  if (rows.length === 0) return reply.code(404).send();
  return rows[0];
});
```

Trois protections superposées : **schéma** (Fastify refuse ce qui n'est pas un UUID), **requête paramétrée** (`$1`, `$2`…), **filtre d'autorisation** dans la même requête ([PB-05](PB-05-idor-acces-croise.md)).

### Cas particuliers

| Besoin | ❌ | ✅ |
|--------|----|----|
| Tri dynamique | `` `ORDER BY ${req.query.sort}` `` | Liste blanche : `const COLS = { date: 'created_at', score: 'score_percent' }; const col = COLS[req.query.sort] ?? 'created_at';` puis `` `ORDER BY ${col}` `` |
| Liste de valeurs | `` `WHERE id IN (${ids.join(',')})` `` | `WHERE id = ANY($1::uuid[])` avec `[ids]` |
| Recherche | `` `LIKE '%${q}%'` `` | `LIKE $1 ESCAPE '\'` avec ``[`%${q.replace(/[\\%_]/g, '\\$&')}%`]`` |
| Nom de table ou de colonne | Venant de l'utilisateur | Jamais : liste blanche dans le code |

## Comment le tester

```js
it('refuse une injection dans l’identifiant', async () => {
  const res = await app.inject({ method: 'GET', url: "/api/v1/attempts/x'%20OR%20'1'='1", cookies: sessionA });
  expect(res.statusCode).toBe(400); // refusé par le schéma
});
```

## Défense en profondeur
- Le compte PostgreSQL de l'API n'a que `SELECT, INSERT, UPDATE, DELETE` sur ses tables : ni `DROP`, ni `CREATE`, ni superutilisateur.
- La base est sur un réseau privé ([Architecture as Code](../architecture/ARCHITECTURE-AS-CODE.md)).

## Après Spring Boot (phase 4)
`jdbcClient.sql("SELECT … WHERE id = :id AND organization_id = :org").param("id", id).param("org", org)` — même principe.

## Référence
OWASP Cheat Sheet : *SQL Injection Prevention* ; *Query Parameterization*.
