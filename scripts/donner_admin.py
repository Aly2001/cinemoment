"""Donne le rôle admin à un compte en ligne : python scripts/donner_admin.py ALY"""
import os
import sys
import psycopg
from dotenv import load_dotenv

if len(sys.argv) != 2:
    raise SystemExit("Ecris un pseudo ou un e-mail apres la commande")
if not load_dotenv(".env.neon", override=True):
    raise SystemExit("Il manque le fichier .env.neon")
nom = sys.argv[1]

with psycopg.connect(host=os.environ["POSTGRES_HOST"],
                     user=os.environ["POSTGRES_USER"],
                     password=os.environ["POSTGRES_PASSWORD"],
                     dbname=os.environ["POSTGRES_DB"],
                     sslmode=os.getenv("PGSSLMODE", "require")) as connexion:
    comptes = connexion.execute(
        "SELECT id, pseudo FROM utilisateurs WHERE email = lower(%s) OR pseudo = %s",
        (nom, nom)).fetchall()
    if len(comptes) != 1:
        raise SystemExit(f"{len(comptes)} compte(s) trouve(s) pour {nom} : rien n'est change")
    connexion.execute("UPDATE utilisateurs SET est_admin = TRUE WHERE id = %s", (comptes[0][0],))
    print(comptes[0][1], "est maintenant admin")
