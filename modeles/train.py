import numpy as np
from factorisation import trouver_gouts
from effets import travail, base
from cp_situation import retirer_biais, codes, part, note

def erreur_tt(bord, milieu, K=20, lam=3, prudence=10):
    C = np.hstack([np.ones((4, 1)), (lam / prudence) ** 0.5 * np.eye(4)])
    carres = []
    for p in range(1, 10):
        a, v = part != p, part == p
        r, prevu = retirer_biais(travail[a], travail[v], base)
        i, j, k = (codes[c][a] for c in (bord, milieu, "avec"))
        iv, jv, kv = (codes[c][v] for c in (bord, milieu, "avec"))
        A = np.random.default_rng(0).normal(scale=0.3, size=(97, K))
        B = np.zeros((97, K, 5))
        for tour in range(20):
            for n in np.unique(j):
                s = j == n
                Z = np.einsum("sa,sb->sab", A[i[s]], C[k[s]]).reshape(-1, K * 5)
                B[n] = trouver_gouts(Z, r[s], lam).reshape(K, 5)
            for n in np.unique(i):
                s = i == n
                A[n] = trouver_gouts(np.einsum("sab,sb->sa", B[j[s]], C[k[s]]), r[s], lam)
        prevu = prevu + np.einsum("sa,sab,sb->s", A[iv], B[jv], C[kv])
        carres.append((note[v] - prevu) ** 2)
    return round(np.mean(np.concatenate(carres)) ** 0.5, 4)

print("Train, film au milieu    ", erreur_tt("personne", "film"))
print("Train, personne au milieu", erreur_tt("film", "personne"))