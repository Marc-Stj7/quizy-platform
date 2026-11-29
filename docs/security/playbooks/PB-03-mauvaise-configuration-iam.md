# 🩹 PB-03 — Mauvaise configuration IAM (cloud et CI)

> **CWE-250, CWE-732** · OWASP A01, A05 · **Phases 1-3** · **Gravité typique :** Critique

## Le problème
Une identité (pipeline CI, conteneur API, développeur) a **plus de droits que nécessaire**, ou utilise un **secret de longue durée**. Le jour où elle est compromise, l'attaquant hérite de tous ces droits : lire la base, supprimer l'infrastructure, miner des cryptomonnaies sur l'abonnement.

Principe : **moindre privilège**, **portée minimale**, **identités sans secret**.

## Comment on le repère
- Trivy config sur `infra/opentofu/` (règles `AVD-AZU-*`).
- OpenSSF Scorecard `Token-Permissions` (droits des workflows GitHub).
- Revue : rôle `Owner` ou `Contributor`, portée `/subscriptions/…`, `client_secret`, base ou coffre accessibles publiquement.
- Contrôle périodique :
  ```bash
  az role assignment list --all --query "[].{qui:principalName, role:roleDefinitionName, portee:scope}" -o table
  ```

## ❌ Configuration vulnérable

```hcl
# Pipeline CI avec un secret d'application et le rôle Contributor sur tout l'abonnement
resource "azurerm_role_assignment" "ci" {
  scope                = "/subscriptions/${var.subscription_id}"
  role_definition_name = "Contributor"
  principal_id         = azuread_service_principal.ci.object_id
}

# Base ouverte à tout Internet
resource "azurerm_postgresql_flexible_server_firewall_rule" "all" {
  name             = "allow-all"
  server_id        = azurerm_postgresql_flexible_server.db.id
  start_ip_address = "0.0.0.0"
  end_ip_address   = "255.255.255.255"
}
```

```yaml
# Workflow GitHub avec tous les droits par défaut et un secret cloud stocké
permissions: write-all
steps:
  - run: az login --service-principal -u ${{ secrets.AZ_CLIENT_ID }} -p ${{ secrets.AZ_CLIENT_SECRET }} --tenant …
```

## ✅ Configuration corrigée

**API : identité managée, rôles minimaux, portée = la ressource** (extrait de `infra/opentofu/azure/main.tf`) :

```hcl
resource "azurerm_user_assigned_identity" "api" {
  name                = "id-quizy-api"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
}

resource "azurerm_role_assignment" "api_kv_secrets" {
  scope                = azurerm_key_vault.main.id        # ← ce coffre seulement
  role_definition_name = "Key Vault Secrets User"          # ← lecture des secrets seulement
  principal_id         = azurerm_user_assigned_identity.api.principal_id
}

resource "azurerm_role_assignment" "api_acr_pull" {
  scope                = azurerm_container_registry.main.id
  role_definition_name = "AcrPull"                         # ← télécharger les images, rien d'autre
  principal_id         = azurerm_user_assigned_identity.api.principal_id
}
```

**Base : réseau privé uniquement** — `public_network_access_enabled = false` et sous-réseau délégué (voir `main.tf`), aucune règle de pare-feu publique.

**Pipeline : OIDC (fédération d'identité), aucun secret stocké** :

```bash
az identity create --name id-quizy-deploy --resource-group rg-quizy-prod
```
```bash
az identity federated-credential create --name gh-production --identity-name id-quizy-deploy \
  --resource-group rg-quizy-prod --issuer https://token.actions.githubusercontent.com \
  --subject "repo:Marc-Stj7/quizy-platform:environment:production" \
  --audiences api://AzureADTokenExchange
```
```bash
az role assignment create --assignee <principalId-de-id-quizy-deploy> --role "Contributor" \
  --scope /subscriptions/<id>/resourceGroups/rg-quizy-prod
```

```yaml
permissions:
  contents: read
  id-token: write          # ← jeton OIDC à usage unique, valable quelques minutes
jobs:
  deploy:
    environment: production   # ← le sujet fédéré n'accepte que cet environnement protégé
    steps:
      - uses: azure/login@v2
        with:
          client-id: ${{ vars.AZURE_CLIENT_ID }}        # identifiants publics, pas des secrets
          tenant-id: ${{ vars.AZURE_TENANT_ID }}
          subscription-id: ${{ vars.AZURE_SUBSCRIPTION_ID }}
```

Le rôle du pipeline est limité au **groupe de ressources** de l'application ; le sujet fédéré limite son usage à l'environnement `production` de **ce** dépôt.

## Règles à retenir

| ❌ | ✅ |
|----|----|
| `Owner` / `Contributor` sur l'abonnement | Rôle intégré le plus petit (`Key Vault Secrets User`, `AcrPull`, `Reader`), portée = ressource ou groupe de ressources |
| Secret client, clé d'accès, mot de passe dans un workflow | Identité managée (ressources Azure), OIDC (GitHub Actions) |
| Politiques d'accès Key Vault larges | Key Vault en **mode RBAC** |
| Ressource de données publique | Réseau privé, `public_network_access_enabled = false` |
| `permissions: write-all` dans un workflow | `contents: read` par défaut, droits ajoutés job par job |
| Compte personnel administrateur au quotidien | Rôle élevé seulement quand nécessaire, 2FA obligatoire |

**Équivalent AWS** si la cible change : aucune politique `"Action": "*"` ni `"Resource": "*"` ; rôles IAM assumés par OIDC GitHub ; rôle d'exécution par service.

## Comment le tester
- `trivy config --severity HIGH,CRITICAL infra/` sans résultat.
- Contrôle trimestriel des attributions de rôles (commande ci-dessus) : toute attribution non décrite dans OpenTofu est supprimée.
- Depuis le conteneur API, tenter une action hors rôle (ex. lister les ressources du groupe) : refus attendu.

## Référence
OWASP Cheat Sheet : *Secrets Management* ; Microsoft : *Azure RBAC best practices* ; GitHub : *Security hardening with OpenID Connect*.
