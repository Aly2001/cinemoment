import numpy as np
import pandas as pd
from factorisation import trouver_gouts
from effets import travail, base

def retirer_biais(app, val, effets, lam=5):
    mu = app["note"].mean()
    reste, prevu = app["note"] - mu, np.full(len(val), mu)
    for effet in effets:
        groupes = reste.groupby([app[c] for c in effet])
        b = (groupes.sum() / (groupes.count() + lam)).rename("b")
        reste = reste - app.join(b, on=effet)["b"]
        prevu = prevu + val.join(b, on=effet)["b"].fillna(0).to_numpy()
    return reste.to_numpy(), prevu

codes = {c: pd.factorize(travail[c])[0] for c in ("personne", "film", "avec")}
part, note = travail["part"].to_numpy(), travail["note"].to_numpy()
def erreur(effets, tenseur, K=20, lam=3, prudence=30):
    carres = []
    for p in range(1, 10):
        a, v = part != p, part == p
        r, prevu = retirer_biais(travail[a], travail[v], effets)
        i, j, k = (codes[c][a] for c in ("personne", "film", "avec"))
        iv, jv, kv = (codes[c][v] for c in ("personne", "film", "avec"))
        P, C = np.zeros((97, K)), np.ones((4, K))
        Q = np.random.default_rng(0).normal(scale=0.3, size=(79, K))
        for tour in range(20):
            for n in np.unique(i):
                s = i == n
                P[n] = trouver_gouts(Q[j[s]] * C[k[s]], r[s], lam)
            for n in np.unique(j):
                s = j == n
                Q[n] = trouver_gouts(P[i[s]] * C[k[s]], r[s], lam)
            if tenseur:
                for n in range(4):
                    s = k == n
                    Z = P[i[s]] * Q[j[s]]
                    C[n] = 1 + trouver_gouts(Z, r[s] - Z.sum(axis=1), prudence)
        prevu = prevu + (P[iv] * Q[jv] * C[kv]).sum(axis=1)
        carres.append((note[v] - prevu) ** 2)
    return round(np.mean(np.concatenate(carres)) ** 0.5, 4)

avec = base + [["personne", "avec"]]
print("Matrice                        ", erreur(base, False))
print("Tenseur CP                     ", erreur(base, True))
print("Matrice + personne x situation ", erreur(avec, False))
print("Tenseur + personne x situation ", erreur(avec, True))