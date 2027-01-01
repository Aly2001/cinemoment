from pathlib import Path
import numpy as np

CONTEXTES = ["seul", "couple", "famille", "amis"]
# Poids des goûts par situation : lambda = 2 au lieu de 15. Réglage provisoire.
FORCE = (15 / 2) ** 0.5
SORTIE = Path(__file__).parent.parent / "modeles" / "sortie"

def charger_modele():
    modele = {}
    for nom in ("matrices.npz", "ncf.npz", "genres.npz"):
        with np.load(SORTIE / nom) as fichier:
            modele |= {cle: fichier[cle] for cle in fichier.files}
    modele["X"] = np.hstack([modele["Q"], modele["G"]])
    return modele

def trouver_gouts(Q, r, lam):
    A = Q.T @ Q + lam * np.eye(Q.shape[1])
    return np.linalg.solve(A, Q.T @ r)

def par_situation(G, contextes):
    """Les genres de chaque film, rangés dans la case « avec qui » de la note."""
    return FORCE * np.hstack([G * np.array([[c == k] for c in contextes]).reshape(-1, 1)
                              for k in CONTEXTES])

def reseau(m, p, q):
    x = np.hstack([np.tile(p, (len(q), 1)), q])
    z1 = x @ m["reseau.0.weight"].T + m["reseau.0.bias"]
    z2 = np.maximum(0, z1) @ m["reseau.3.weight"].T + m["reseau.3.bias"]
    y = np.maximum(0, z2) @ m["reseau.5.weight"].T + m["reseau.5.bias"]
    return y[:, 0], z1, z2

def gouts_ncf(m, q, r, lam=10):
    p = np.zeros(q.shape[1])
    for tour in range(200):
        y, z1, z2 = reseau(m, p, q)
        retour2 = np.outer(y - r, m["reseau.5.weight"][0]) * (z2 > 0)
        retour1 = (retour2 @ m["reseau.3.weight"]) * (z1 > 0)
        pente = (retour1 @ m["reseau.0.weight"])[:, :len(p)].sum(axis=0) + lam * p
        p = p - 0.5 / (lam + 3 * len(r)) * pente
    return p

def profil(modele, notes):
    vus = [n["film_id"] for n in notes]
    valeurs = np.array([n["note"] for n in notes])
    reste = valeurs - modele["mu"] - modele["b_film"][vus]
    b_i = reste.sum() / (len(vus) + 5)
    situations = par_situation(modele["G"][vus], [n.get("contexte") for n in notes])
    p = trouver_gouts(np.hstack([modele["X"][vus], situations]), reste - b_i, modele["lam"])
    p_ncf = gouts_ncf(modele, modele["q.weight"][vus], reste - b_i)
    return b_i, p, p_ncf

def recommander(modele, notes, jour, nombre=10, avec=None):
    b_i, p, p_ncf = profil(modele, notes)
    vus = {n["film_id"] for n in notes}
    films = np.array([j for j in modele["connus"] if j not in vus])
    b_film = modele["b_film"][films]
    ncf = reseau(modele, p_ncf, modele["q.weight"][films])[0]
    communs = modele["X"].shape[1]
    gouts = 0.65 * modele["X"][films] @ p[:communs] + 0.35 * ncf
    situation = 0.65 * par_situation(modele["G"][films], [avec] * len(films)) @ p[communs:]
    scores = modele["mu"] + b_film + b_i + gouts + situation
    meilleurs = np.argsort(-scores)[:nombre]
    return {
        "mu": float(modele["mu"]), "b_personne": float(b_i), "b_jour": 0,
        "films": [{"id": int(films[k]), "b_film": float(b_film[k]),
                   "gouts": float(gouts[k]), "situation": float(situation[k]),
                   "prevue": float(np.clip(scores[k], 1, 5))} for k in meilleurs],
    }