import numpy as np
from factorisation import trouver_gouts

x = np.nan
notes = np.array([[5, x, 1, 2], [2, 1, 5, x], [5, 5, x, 1], [x, 1, 4, 5]])
connu = ~np.isnan(notes)
mu = notes[connu].mean()
R = notes - mu
Q = np.random.default_rng(0).normal(size=(4, 2))

for tour in range(10):
    P = np.array([trouver_gouts(Q[connu[i]], R[i, connu[i]], 0.1) for i in range(4)])
    Q = np.array([trouver_gouts(P[connu[:, j]], R[connu[:, j], j], 0.1) for j in range(4)])
    erreur = (R - P @ Q.T)[connu]
    print(tour + 1, round((erreur ** 2).mean() ** 0.5, 3))

print((mu + P @ Q.T).round(1))