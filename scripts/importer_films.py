import os
import psycopg
from dotenv import load_dotenv
from lire_films import films

load_dotenv()
with psycopg.connect(host=os.getenv("POSTGRES_HOST", "127.0.0.1"),
                     user=os.environ["POSTGRES_USER"],
                     password=os.environ["POSTGRES_PASSWORD"],
                     dbname=os.environ["POSTGRES_DB"]) as connexion:
    with connexion.cursor() as curseur:
        curseur.executemany(
            "INSERT INTO films VALUES (%s, %s, %s, %s) "
            "ON CONFLICT (id) DO NOTHING", films)