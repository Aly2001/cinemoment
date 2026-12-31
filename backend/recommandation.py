from pathlib import Path
import numpy as np

FICHIER = Path(__file__).parent.parent / "modeles" / "sortie" / "matrices.npz"

def charger_modele():
    with np.load(FICHIER) as fichier:
        return {nom: fichier[nom] for nom in fichier.files}
def trouver_gouts(Q, r, lam):
    A = Q.T @ Q + lam * np.eye(Q.shape[1])
    return np.linalg.solve(A, Q.T @ r)

def profil(modele, notes):
    vus = [n["film_id"] for n in notes]
    valeurs = np.array([n["note"] for n in notes])
    reste = valeurs - modele["mu"] - modele["b_film"][vus]
    b_i = reste.sum() / (len(vus) + 5)
    p = trouver_gouts(modele["Q"][vus], reste - b_i, modele["lam"])
    return b_i, p
def recommander(modele, notes, jour, nombre=10):
    b_i, p = profil(modele, notes)
    vus = {n["film_id"] for n in notes}
    films = np.array([j for j in modele["connus"] if j not in vus])
    b_film = modele["b_film"][films]
    gouts = modele["Q"][films] @ p
    scores = modele["mu"] + b_film + b_i + gouts
    meilleurs = np.argsort(-scores)[:nombre]
    return {
        "mu": float(modele["mu"]), "b_personne": float(b_i), "b_jour": 0,
        "films": [{"id": int(films[k]), "b_film": float(b_film[k]),
                   "gouts": float(gouts[k]),
                   "prevue": float(np.clip(scores[k], 1, 5))} for k in meilleurs],
    }