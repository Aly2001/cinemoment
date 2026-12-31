import matplotlib.pyplot as plt
import numpy as np
from matrices import (r, base, films, personnes, par_film, par_personne,
                      validation, trouver_gouts)

v_i, v_j = validation["utilisateur"].to_numpy(), validation["film"].to_numpy()

def essayer(K, lam, tours=20):
    P = np.zeros((6041, K))
    Q = np.random.default_rng(42).normal(scale=0.1, size=(3953, K))
    for tour in range(tours):
        for i, l in par_personne.items():
            P[i] = trouver_gouts(Q[films[l]], r[l], lam)
        for j, l in par_film.items():
            Q[j] = trouver_gouts(P[personnes[l]], r[l], lam)
    e = validation["note"] - base - (P[v_i] * Q[v_j]).sum(axis=1)
    return (e ** 2).mean() ** 0.5
lams = [5, 10, 15, 20, 30]
for K in (5, 10, 20):
    scores = [essayer(K, lam) for lam in lams]
    print("K =", K, [round(float(s), 4) for s in scores])
    plt.plot(lams, scores, marker="o", label=f"K = {K}")
plt.xlabel("λ")
plt.ylabel("RMSE validation")
plt.legend()
plt.savefig("modeles/sortie/reglages.png", dpi=150)