import numpy as np
from factorisation import trouver_gouts
from preparation import charger, decouper

def biais(reste, groupe):
    paquets = reste.groupby(groupe)
    return paquets.sum() / (paquets.count() + 5)

entrainement, validation, test = decouper(charger())
mu = entrainement["note"].mean()
b_film = biais(entrainement["note"] - mu, entrainement["film"])
reste = entrainement["note"] - mu - entrainement["film"].map(b_film)
b_personne = biais(reste, entrainement["utilisateur"])
r = (reste - entrainement["utilisateur"].map(b_personne)).to_numpy()
K, lam = 10, 10
personnes, films = entrainement["utilisateur"].to_numpy(), entrainement["film"].to_numpy()
par_personne = entrainement.groupby("utilisateur").indices
par_film = entrainement.groupby("film").indices
P = np.zeros((6041, K))
Q = np.random.default_rng(42).normal(scale=0.1, size=(3953, K))
base = (mu + validation["film"].map(b_film).fillna(0)
        + validation["utilisateur"].map(b_personne).fillna(0)).to_numpy()

for tour in range(10):
    for i, lignes in par_personne.items():
        P[i] = trouver_gouts(Q[films[lignes]], r[lignes], lam)
    for j, lignes in par_film.items():
        Q[j] = trouver_gouts(P[personnes[lignes]], r[lignes], lam)
    e_app = r - (P[personnes] * Q[films]).sum(axis=1)
    e_val = validation["note"] - base - (P[validation["utilisateur"]] * Q[validation["film"]]).sum(axis=1)
    print(tour + 1, round((e_app ** 2).mean() ** 0.5, 3), round((e_val ** 2).mean() ** 0.5, 4))
    
titres = {}
with open("donnees/ml-1m/movies.dat", encoding="latin-1") as fichier:
    for ligne in fichier:
        numero, titre, genres = ligne.strip().split("::")
        titres[int(numero)] = titre

connus = [j for j, lignes in par_film.items() if len(lignes) >= 50]

def voisins(film, nombre=4):
    normes = np.linalg.norm(Q, axis=1)
    scores = {j: Q[j] @ Q[film] / (normes[j] * normes[film]) for j in connus if j != film}
    print("\nProches de", titres[film])
    for j in sorted(scores, key=scores.get, reverse=True)[:nombre]:
        print("  ", round(scores[j], 2), titres[j])

for film in (1, 260, 1214):
    voisins(film)

def conseiller(nom, notes, nombre=5):
    vus = list(notes)
    reste = np.array([notes[j] - mu - b_film[j] for j in vus])
    b_i = reste.sum() / (len(vus) + 5)
    p = trouver_gouts(Q[vus], reste - b_i, lam)
    scores = {j: mu + b_film[j] + b_i + p @ Q[j] for j in connus if j not in vus}
    print("\nPour", nom, ": b_i =", round(b_i, 2))
    for j in sorted(scores, key=scores.get, reverse=True)[:nombre]:
        print("  ", round(scores[j], 2), titres[j])

conseiller("Fatou", {1: 5, 588: 5, 595: 5, 1214: 1, 1258: 1, 2288: 1})
conseiller("Karim", {1: 1, 588: 1, 595: 1, 1214: 5, 1258: 5, 2288: 5})

np.savez("modeles/sortie/matrices.npz", mu=mu, lam=lam, Q=Q, connus=connus,
         b_film=b_film.reindex(range(3953)).fillna(0).to_numpy())
print("\nModele enregistre")