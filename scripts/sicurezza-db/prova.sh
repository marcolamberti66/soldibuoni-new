#!/usr/bin/env bash
# Prova delle regole di accesso del database, su una copia vuota e locale con dati finti.
# Applica supabase/schema.sql e tutte le migrazioni in ordine, poi verifica che un estraneo registrato e
# chi non ha fatto l'accesso non leggano, non cambino e non cancellino i dati di un'altra casa.
# Non si collega mai al database vero. Uso: bash scripts/sicurezza-db/prova.sh
# Esce con 0 se tutto regge, con 1 se una regola cede o una migrazione non si applica.
set -euo pipefail
QUI=$(cd "$(dirname "$0")" && pwd); SQL=${SQL_DIR:-$QUI/../../supabase}
BIN=$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1 || true)
[ -n "$BIN" ] || BIN=$(dirname "$(command -v initdb || true)")
[ -x "$BIN/initdb" ] || { echo "NON ESEGUITA: Postgres non è installato qui."; exit 1; }
DIR=$(mktemp -d); chmod 755 "$DIR"
# Postgres non parte come root: se serve si usa l'utente postgres.
if [ "$(id -u)" = 0 ]; then chown postgres "$DIR"; come() { su postgres -s /bin/bash -c "$1"; }; else come() { bash -c "$1"; }; fi
trap 'come "$BIN/pg_ctl -D $DIR/dati stop -m immediate" >/dev/null 2>&1 || true; rm -rf "$DIR"' EXIT
come "$BIN/initdb -D $DIR/dati -U postgres -A trust" >/dev/null
come "$BIN/pg_ctl -D $DIR/dati -o \"-k $DIR -c listen_addresses=''\" -l $DIR/log -w start" >/dev/null
P=(psql -h "$DIR" -U postgres -q -X -v ON_ERROR_STOP=1)
export PGOPTIONS='--client-min-messages=warning'
"${P[@]}" -f "$QUI/base.sql"
for f in "$SQL/schema.sql" $(ls "$SQL"/migrazione-*.sql | sort -V); do
  "${P[@]}" -f "$f" >/dev/null || { echo "ERRORE: $(basename "$f") non si applica"; exit 1; }
done
"${P[@]}" -At -f "$QUI/prova.sql"
