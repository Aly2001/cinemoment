import numpy as np
from factorisation import trouver_gouts
from effets import travail, base
from cp_situation import retirer_biais, codes, part, note

def erreur_tucker(effets, K=20, lam=3, prudence=60):
    carres = []
    for p in range(1, 10):
        a, v = part != p, part == p
        r, prevu = retirer_biais(travail[a], travail[v], effets)
        i, j, k = (codes[c][a] for c in ("personne", "film", "avec"))
        iv, jv, kv = (codes[c][v] for c in ("personne", "film", "avec"))
        P, M = np.zeros((97, K)), np.stack([np.eye(K)] * 4)
        Q = np.random.default_rng(0).normal(scale=0.3, size=(79, K))
        for tour in range(20):
            for n in np.unique(i):
                s = i == n
                P[n] = trouver_gouts(np.einsum("sab,sb->sa", M[k[s]], Q[j[s]]), r[s], lam)
            for n in np.unique(j):
                s = j == n
                Q[n] = trouver_gouts(np.einsum("sab,sa->sb", M[k[s]], P[i[s]]), r[s], lam)
            for n in range(4):
                s = k == n
                Z = np.einsum("sa,sb->sab", P[i[s]], Q[j[s]]).reshape(-1, K * K)
                manque = r[s] - (P[i[s]] * Q[j[s]]).sum(axis=1)
                M[n] = np.eye(K) + trouver_gouts(Z, manque, prudence).reshape(K, K)
        prevu = prevu + np.einsum("sa,sab,sb->s", P[iv], M[kv], Q[jv])
        carres.append((note[v] - prevu) ** 2)
    return round(np.mean(np.concatenate(carres)) ** 0.5, 4)

print("Tucker", erreur_tucker(base))
