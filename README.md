# 🎬 CinéMoment

Application web de recommandation de films, du calcul mathématique jusqu'au site.
Tu notes quelques films, et le site te propose les dix suivants.

**👉 Essayer le site : [cinemoment-1.onrender.com](https://cinemoment-1.onrender.com)**
(hébergement gratuit : le premier chargement peut prendre une minute)

Projet de Master 2 (EILCO, Calais), par [Aly Keita](https://alykeita.com).

![Page d'accueil de CinéMoment](docs/accueil.jpg)

## Le problème

Une personne ne note qu'une petite partie des films. Comment deviner les notes
qui manquent, y compris pour quelqu'un qui vient de s'inscrire ?

## Le résultat sur le site

Un compte de test a mis 5 à des comédies et 1 à des drames. Avec seulement
12 notes, 9 des 10 films proposés sont des comédies :

![Page Pour toi, avec dix films recommandés](docs/pour-toi.png)

## Résultats

Données : MovieLens 1M (1 000 209 notes), coupées en 80 % apprentissage,
10 % validation et 10 % test. Plus l'erreur est petite, mieux c'est.

| Modèle | RMSE validation |
|---|---|
| Biais (film + personne) | 0,908 |
| NCF (deep learning) | 0,871 |
| Factorisation de matrices (ALS) | 0,858 |
| **Mélange matrices + NCF** | **0,853** |

Le réseau de neurones seul ne bat pas la factorisation de matrices, mais le
mélange des deux est meilleur que chacun. Le jeu de test est gardé pour
l'évaluation finale.

## Comment ça marche

1. **Factorisation de matrices** : chaque personne et chaque film devient une
   liste de 10 nombres, apprise par moindres carrés alternés.
2. **NCF** : un réseau de neurones entraîné avec PyTorch, puis réécrit avec
   NumPy pour le site.
3. **Genres** : un goût par genre est ajouté pour mieux personnaliser.
4. **Nouveau compte** : les goûts sont calculés à partir de ses notes, sans
   réentraîner les modèles.

## Technologies

Python, NumPy, pandas, PyTorch · FastAPI · PostgreSQL, Docker · React, TypeScript, Vite

Sécurité : mots de passe hachés avec Argon2, sessions par cookie HttpOnly.

## Lancer le projet

1. Télécharger [MovieLens 1M](https://grouplens.org/datasets/movielens/1m/)
   dans `donnees/ml-1m/`.
2. Créer un fichier `.env` avec `POSTGRES_USER`, `POSTGRES_PASSWORD` et
   `POSTGRES_DB`.
3. Installer et démarrer la base :

   ```
   python -m pip install numpy pandas matplotlib torch "fastapi[standard]" "psycopg[binary]" argon2-cffi python-dotenv
   docker compose up -d
   ```

4. Exécuter les fichiers `sql/01` à `sql/06` dans la base, puis :

   ```
   python scripts/importer_films.py
   python modeles/ncf.py
   python modeles/genres.py
   python -m uvicorn backend.main:app --reload
   ```

5. Dans un autre terminal :

   ```
   cd frontend
   npm install
   npm run dev
   ```

## Données

Données MovieLens utilisées avec l'autorisation de GroupLens.

F. Maxwell Harper and Joseph A. Konstan. 2015. The MovieLens Datasets: History
and Context. ACM Transactions on Interactive Intelligent Systems 5, 4, Article 19.
https://doi.org/10.1145/2827872

Les illustrations des films sont originales.
