# 🏛️ Architecture as Code — schémas et contrôles de sécurité

> **Projet :** React Quiz · **Auteur :** Marcel
> **Version :** 1.0 (29/11/2026) · **Décisions :** ADR-21, ADR-24, ADR-28 du [DAT](../../DAT.md)
> **Code d'infrastructure :** [`infra/docker/`](../../../infra/docker/) · [`infra/compose/`](../../../infra/compose/) · [`infra/opentofu/azure/`](../../../infra/opentofu/azure/)

---

## 1. Principe

L'architecture est décrite **en texte, dans le dépôt**, à deux niveaux :

| Niveau | Outil | Fichiers | Rôle |
|--------|-------|----------|------|
| **Schémas** | Mermaid (rendu natif par GitHub) | ce document | Ce que les humains relisent : composants, flux, contrôles |
| **Infrastructure** | Dockerfile, Docker Compose, OpenTofu | `infra/` | Ce que les machines exécutent |

**Règle :** une PR qui modifie `infra/` met à jour les schémas et le tableau des contrôles **dans la même PR**, et l'auto-relecture à froid vérifie les deux dossiers ([guide CI/CD §4](../GUIDE-CICD-SECURITE.md#4-durcissement-du-pipeline), règle H10). Le job `iac` vérifie le code (`trivy config`, `tofu fmt`, `tofu validate`) ; la relecture vérifie que le schéma dit la même chose.

**Légende des schémas :** les éléments en **rouge** sont des **contrôles de sécurité** (pare-feu, secrets, chiffrement, identité). Chaque contrôle porte un identifiant `C-xx` repris dans le tableau du §6.

---

## 2. Vue de contexte

```mermaid
flowchart TB
  A((Apprenant)) -- "s'entraîne, passe des examens blancs" --> RQ[React Quiz]
  F((Auteur / formateur)) -- "crée banques et examens (Quizy)" --> RQ
  AD((Admin d'établissement)) -- "programme, suit, valide (phase 3)" --> RQ
  RQ -- "code, CI/CD, hébergement statique" --> GH[GitHub]
  RQ -- "hébergement phase 3" --> HOST[Serveur d'établissement<br/>ou Azure]
  RQ -- "notifications (phase 3)" --> SMTP[Service SMTP]
  RQ -- "SSO facultatif (phase 3)" --> IDP[Fournisseur d'identité<br/>de l'établissement]
```

## 3. Phases 0 à 2 — application autonome (en service)

```mermaid
flowchart LR
  classDef ctrl fill:#fde2e1,stroke:#c0392b,color:#7b1d17
  subgraph GH["GitHub"]
    REPO[(Dépôt public<br/>code + banques)]
    CI[GitHub Actions<br/>lint · tests · SAST · SCA · secrets · IaC · DAST]
    PAGES[GitHub Pages<br/>dist/ + public/banks/]
    C1["C-01 Protection de branches<br/>+ CI bloquante"]:::ctrl
    C2["C-02 Permissions minimales<br/>actions épinglées"]:::ctrl
    C3["C-03 HTTPS imposé"]:::ctrl
  end
  subgraph NAV["Navigateur de l'apprenant"]
    SPA[SPA React]
    LS[(localStorage)]
    C4["C-04 CSP en meta<br/>affichage via JSX"]:::ctrl
  end
  DEV[Poste auteur<br/>Quizy · qz] -- "PR" --> REPO
  C5["C-05 Gitleaks pre-commit"]:::ctrl --- DEV
  REPO --> CI -- "tag v*.*.*" --> PAGES -- "HTTPS" --> SPA
  SPA <--> LS
```

Aucun serveur applicatif, aucune base, aucun secret d'exécution. Les seuls secrets sont ceux du pipeline (aucun en phases 0-2 : le déploiement GitHub Pages utilise le jeton OIDC de GitHub).

## 4. Phase 3 — Docker Compose (déploiement de référence)

Cible : un serveur de l'établissement ou une VM. Fichier : [`infra/compose/docker-compose.yml`](../../../infra/compose/docker-compose.yml).

```mermaid
flowchart LR
  classDef ctrl fill:#fde2e1,stroke:#c0392b,color:#7b1d17
  INET((Internet)) -- "443 HTTPS" --> CADDY
  subgraph HOST["Serveur (pare-feu hôte : 22 restreint, 80, 443)"]
    subgraph EDGE["réseau edge"]
      CADDY[caddy<br/>TLS automatique]
    end
    subgraph APPN["réseau app (internal: true)"]
      WEB[web : nginx non root<br/>SPA + proxy /api]
      API[api : Node.js 24 non root<br/>Fastify]
    end
    subgraph DATAN["réseau data (internal: true)"]
      DB[(postgres:16<br/>volume db_data)]
    end
    SEC[["secrets Docker<br/>/etc/quizy/secrets (700)"]]
  end
  CADDY -- "8080 HTTP" --> WEB -- "3000 HTTP /api" --> API -- "5432" --> DB
  API -. "egress : SMTP, OIDC" .-> OUT((Internet))
  SEC -. "fichiers montés en lecture seule" .-> API & DB
  C10["C-10 Seuls 80/443 publiés"]:::ctrl --- CADDY
  C11["C-11 Réseaux internes :<br/>API et base sans accès entrant"]:::ctrl --- APPN
  C12["C-12 Secrets Docker,<br/>jamais dans l'image ni dans Git"]:::ctrl --- SEC
  C13["C-13 TLS 1.2+ (Caddy)<br/>en-têtes de sécurité (nginx)"]:::ctrl --- WEB
  C14["C-14 Conteneurs non root, cap_drop ALL,<br/>no-new-privileges, API en lecture seule"]:::ctrl --- API
```

## 5. Phase 3 — Azure (cible cloud)

Fichiers : [`infra/opentofu/azure/`](../../../infra/opentofu/azure/). Région par défaut : `francecentral` (variable).

```mermaid
flowchart TB
  classDef ctrl fill:#fde2e1,stroke:#c0392b,color:#7b1d17
  INET((Internet)) -- "HTTPS" --> WEBCA
  GHA[GitHub Actions] -- "OIDC (sans secret)" --> DEPLOYID
  subgraph RG["Groupe de ressources rg-quizy-prod"]
    subgraph VNET["VNet 10.20.0.0/16"]
      subgraph SNAPPS["snet-apps 10.20.0.0/23"]
        subgraph CAE["Container Apps Environment"]
          WEBCA[ca-quizy-web<br/>ingress externe HTTPS]
          APICA[ca-quizy-api<br/>ingress interne seulement]
        end
      end
      subgraph SNDB["snet-db 10.20.2.0/24 (délégué)"]
        PG[(PostgreSQL Flexible 16<br/>accès public désactivé)]
      end
      NSG["C-20 NSG : 5432 accepté<br/>depuis snet-apps seulement"]:::ctrl --- SNDB
    end
    KV[(Key Vault<br/>mode RBAC, purge protection)]
    ACR[(Container Registry<br/>compte admin désactivé)]
    LAW[(Log Analytics)]
    IDAPI[id-quizy-api]
    IDWEB[id-quizy-web]
    DEPLOYID[id-quizy-deploy]
    DNS[DNS privé<br/>*.private.postgres.database.azure.com]
  end
  WEBCA -- "http://ca-quizy-api (interne)" --> APICA -- "TLS 5432" --> PG
  APICA -. "secrets via identité" .-> KV
  WEBCA & APICA -. "AcrPull via identité" .-> ACR
  CAE -. "journaux" .-> LAW
  PG -. "résolution" .- DNS
  C21["C-21 Identités managées :<br/>Key Vault Secrets User, AcrPull"]:::ctrl --- IDAPI
  C22["C-22 Secrets dans Key Vault,<br/>référencés par l'application"]:::ctrl --- KV
  C23["C-23 Chiffrement au repos (clés Microsoft)<br/>+ TLS imposé sur PostgreSQL"]:::ctrl --- PG
  C24["C-24 Déploiement OIDC,<br/>rôle limité au groupe de ressources"]:::ctrl --- DEPLOYID
  C25["C-25 API sans adresse publique"]:::ctrl --- APICA
```

---

## 6. Contrôles de sécurité

### 6.1 Réseau et pare-feu

| ID | Contrôle | Compose | Azure | Statut |
|----|----------|---------|-------|--------|
| C-10 | Seuls 80 et 443 exposés | `ports` de `caddy` uniquement | Ingress externe de `ca-quizy-web` uniquement | ✅ Décrit |
| C-11 | API et base injoignables depuis Internet | Réseaux `app` et `data` en `internal: true` | `ca-quizy-api` en ingress interne ; PostgreSQL `public_network_access_enabled = false` | ✅ Décrit |
| C-20 | Port 5432 limité au sous-réseau applicatif | Réseau `data` partagé par `api` et `db` seulement | NSG `nsg-quizy-prod-db` | ✅ Décrit |
| C-15 | Pare-feu de l'hôte | `ufw` : 22 depuis l'IP d'administration, 80, 443 | — (service géré) | ⏳ À appliquer sur le serveur |
| C-26 | Pare-feu applicatif (WAF), protection DDoS | Limites nginx (taille, débit) | Azure Front Door + WAF en option | ⏳ Si exposition large |

### 6.2 Gestion des secrets

| ID | Contrôle | Compose | Azure | Statut |
|----|----------|---------|-------|--------|
| C-12 | Secrets hors du code et des images | Secrets Docker : dossier `/etc/quizy/secrets` en `700` (root), fichiers en `644` pour que l'utilisateur non root du conteneur puisse les lire ; chaque conteneur ne reçoit que ses secrets ; variables `*_FILE` | Key Vault + références de secrets Container Apps | ✅ Décrit |
| C-22 | Accès aux secrets par identité, sans mot de passe | — | Identité managée `id-quizy-api`, rôle `Key Vault Secrets User` sur le coffre | ✅ Décrit |
| C-24 | Pipeline sans secret de longue durée | — | Fédération OIDC GitHub → `id-quizy-deploy` ([PB-03](../playbooks/PB-03-mauvaise-configuration-iam.md)) | ⏳ À créer (commande `az` dans PB-03) |
| C-27 | État OpenTofu protégé (il contient les secrets générés) | — | Backend `azurerm` dans un compte de stockage à accès RBAC, chiffré ; chiffrement d'état OpenTofu en option | ⏳ À créer avant le premier `apply` |
| C-28 | Rotation | Procédure [RB-01](../runbooks/RB-01-fuite-secret.md) | Idem + nouvelles versions de secret dans Key Vault | ✅ Procédure |

### 6.3 Chiffrement

| ID | Contrôle | Compose | Azure | Statut |
|----|----------|---------|-------|--------|
| C-13 | TLS en entrée | Caddy (certificats automatiques, TLS 1.2+) | Ingress Container Apps (HTTPS, `allow_insecure_connections = false`) | ✅ Décrit |
| C-23 | TLS vers la base | Réseau interne isolé (TLS en option) | `require_secure_transport = on` | ✅ Décrit |
| C-29 | Chiffrement au repos | Chiffrement du disque du serveur (LUKS) | Activé par défaut (PostgreSQL, Key Vault, ACR, journaux) | ⏳ Compose : à vérifier sur le serveur |
| C-30 | Sauvegardes chiffrées | `pg_dump` chiffré (`age` ou `gpg`) hors du serveur, chaque nuit | Sauvegardes automatiques PostgreSQL, 7 jours | ⏳ Compose : script à écrire |

### 6.4 Identité et privilèges

| ID | Contrôle | Où | Statut |
|----|----------|----|--------|
| C-14 | Conteneurs non root, `cap_drop: ALL`, `no-new-privileges`, système de fichiers en lecture seule pour l'API ; `web` n'écrit que dans `/tmp` et `conf.d` | Dockerfiles, `nginx.conf`, `docker-compose.yml` | ✅ Décrit |
| C-21 | Identités managées à rôle minimal (`AcrPull`, `Key Vault Secrets User`) | `main.tf` | ✅ Décrit |
| C-31 | Compte admin ACR désactivé | `main.tf` | ✅ Décrit |
| C-32 | Rôle PostgreSQL applicatif sans droit de schéma (`quiz_app`), compte admin (`quizy_admin`) réservé aux migrations | Compose : `infra/compose/initdb/01-app-role.sh` ; Azure : même script lancé une fois par le pipeline de migration | ✅ Compose · ⏳ Azure |

### 6.5 Journalisation et surveillance

| ID | Contrôle | Compose | Azure | Statut |
|----|----------|---------|-------|--------|
| C-33 | Journaux centralisés (sans secret ni cookie) | `docker compose logs`, rotation `json-file` | Log Analytics, 30 jours | ✅ Décrit |
| C-34 | Journal d'audit applicatif | Table PostgreSQL en ajout seul (RG-57) | Idem | ⏳ Phase 3 |
| C-35 | Alertes | Supervision du serveur | Alertes Azure Monitor (erreurs 5xx, connexions échouées) | ⏳ Phase 3 |

---

## 7. Flux autorisés

| De | Vers | Port / protocole | Compose | Azure |
|----|------|------------------|---------|-------|
| Internet | Caddy / ingress web | 443 TCP (HTTPS), 80 → redirection | `caddy` | Ingress `ca-quizy-web` |
| Caddy | web | 8080 HTTP (réseau interne de l'hôte) | réseau `edge` | — |
| web | api | 3000 HTTP, chemin `/api/` | réseau `app` | `http://ca-quizy-api` (interne) |
| api | PostgreSQL | 5432 TCP (TLS sur Azure) | réseau `data` | `snet-apps` → `snet-db` |
| api | SMTP, fournisseur OIDC | 587, 443 sortants | réseau `egress` | Sortie de l'environnement |
| api | Key Vault | 443 | — | Identité managée |
| Container Apps | ACR | 443 | — | Identité managée |
| GitHub Actions | Azure | 443, OIDC | — | `id-quizy-deploy` |

Tout autre flux est **refusé**.

---

## 8. Mise en œuvre

### Docker Compose
```bash
sudo install -d -m 700 /etc/quizy/secrets
```
```bash
for s in db_admin_password db_password; do openssl rand -hex 32 | sudo tee /etc/quizy/secrets/$s >/dev/null; sudo chmod 644 /etc/quizy/secrets/$s; done
```
```bash
openssl rand -base64 48 | sudo tee /etc/quizy/secrets/session_secret >/dev/null && sudo chmod 644 /etc/quizy/secrets/session_secret
```
```bash
cp infra/compose/.env.example infra/compose/.env
```
```bash
docker compose -f infra/compose/docker-compose.yml --env-file infra/compose/.env up -d --build
```

### Azure (OpenTofu)
1. Créer le compte de stockage de l'état (C-27) et l'identité de déploiement OIDC (C-24, PB-03).
2. Pousser les images `web` et `api` dans le registre (ou faire un premier `apply` du registre seul).
3. Puis :
```bash
tofu -chdir=infra/opentofu/azure init -backend-config="resource_group_name=rg-quizy-tfstate" -backend-config="storage_account_name=<compte>" -backend-config="container_name=tfstate" -backend-config="key=quizy-prod.tfstate"
```
```bash
tofu -chdir=infra/opentofu/azure plan -var="web_image=<registre>/quizy/web:2.0.0" -var="api_image=<registre>/quizy/api:2.0.0" -out=plan.tfplan
```
```bash
tofu -chdir=infra/opentofu/azure apply plan.tfplan
```

Le squelette OpenTofu fourni est **validé en CI** (`tofu validate`) mais n'a pas encore été appliqué sur un abonnement réel : relire le `plan` avant chaque `apply`.

---

## 9. Liste de relecture d'une PR d'infrastructure

- [ ] Le schéma (§3 à §5) et le tableau des contrôles (§6) correspondent au code modifié.
- [ ] Aucun nouveau port public ; aucun service de données exposé.
- [ ] Aucun secret dans le code, les variables par défaut ou les images.
- [ ] Toute nouvelle identité a le rôle **le plus petit** sur la **portée la plus petite**.
- [ ] Images épinglées (version + empreinte de préférence), non root.
- [ ] `trivy config` et `tofu validate` verts.
- [ ] Le [modèle de menaces](../THREAT-MODEL.md) est à jour si un flux ou une frontière change.
