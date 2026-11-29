#!/bin/sh
# Exécuté une seule fois, à la création du volume db_data (image officielle postgres).
# Crée le rôle applicatif « quiz_app » sans droit de schéma (C-32) : l'API ne peut ni créer
# ni supprimer de table. Les migrations s'exécutent avec le compte d'administration.
set -eu
APP_PASSWORD="$(cat /run/secrets/db_password)"
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -v app_pw="$APP_PASSWORD" <<'SQL'
CREATE ROLE quiz_app LOGIN PASSWORD :'app_pw';
GRANT CONNECT ON DATABASE quizy TO quiz_app;
GRANT USAGE ON SCHEMA public TO quiz_app;
ALTER DEFAULT PRIVILEGES FOR ROLE quizy_admin IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO quiz_app;
ALTER DEFAULT PRIVILEGES FOR ROLE quizy_admin IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO quiz_app;
SQL
