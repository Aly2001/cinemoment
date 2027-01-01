"""Crée les tables et importe les films dans la base en ligne (fichier .env.neon)."""
import os
from pathlib import Path
import psycopg
from dotenv import load_dotenv
from lire_films import films

if not load_dotenv(".env.neon", override=True):
    raise SystemExit("Il manque le fichier .env.neon")

with psycopg.connect(host=os.environ["POSTGRES_HOST"],
                     user=os.environ["POSTGRES_USER"],
                     password=os.environ["POSTGRES_PASSWORD"],
                     dbname=os.environ["POSTGRES_DB"],
                     sslmode=os.getenv("PGSSLMODE", "require")) as connexion:
    if connexion.execute("SELECT to_regclass('films')").fetchone()[0]:
        print("Les tables existent deja : on ajoute seulement les nouvelles")
        fichiers = [f for f in sorted(Path("sql").glob("0*.sql")) if f.name >= "07"]
    else:
        fichiers = sorted(Path("sql").glob("0*.sql"))
    for fichier in fichiers:
        connexion.execute(fichier.read_text(encoding="utf-8"))
        print("OK", fichier.name)
    with connexion.cursor() as curseur:
        curseur.executemany("INSERT INTO films VALUES (%s, %s, %s, %s) "
                            "ON CONFLICT (id) DO NOTHING", films)
    print(connexion.execute("SELECT count(*) FROM films").fetchone()[0], "films en ligne")
