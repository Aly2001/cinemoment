"""Corrige l'e-mail d'un compte en ligne : python scripts/changer_email.py ANCIEN NOUVEAU"""
import os
import sys
import psycopg
from dotenv import load_dotenv
from email_validator import EmailNotValidError, validate_email

if len(sys.argv) != 3:
    raise SystemExit("Ecris l'ancien e-mail, un espace, puis le nouveau")
if not load_dotenv(".env.neon", override=True):
    raise SystemExit("Il manque le fichier .env.neon")
ancien = sys.argv[1].lower()
try:
    nouveau = validate_email(sys.argv[2], check_deliverability=False).normalized.lower()
except EmailNotValidError:
    raise SystemExit("Le nouvel e-mail est mal ecrit : rien n'est change")

with psycopg.connect(host=os.environ["POSTGRES_HOST"],
                     user=os.environ["POSTGRES_USER"],
                     password=os.environ["POSTGRES_PASSWORD"],
                     dbname=os.environ["POSTGRES_DB"],
                     sslmode=os.getenv("PGSSLMODE", "require")) as connexion:
    try:
        compte = connexion.execute(
            "UPDATE utilisateurs SET email = %s WHERE email = %s RETURNING id, pseudo, est_admin",
            (nouveau, ancien)).fetchone()
    except psycopg.errors.UniqueViolation:
        raise SystemExit(f"{nouveau} a deja un compte : rien n'est change")
    if compte is None:
        raise SystemExit(f"Aucun compte avec {ancien} : rien n'est change")
    # Les liens envoyes a l'ancienne adresse ne doivent plus marcher.
    connexion.execute("DELETE FROM reinitialisations WHERE utilisateur_id = %s", (compte[0],))
    print(compte[1], "utilise maintenant", nouveau, "(admin)" if compte[2] else "")
