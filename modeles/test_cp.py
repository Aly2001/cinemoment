import numpy as np
from factorisation import trouver_gouts

hasard = np.random.default_rng(0)
I, J, K, R = 200, 100, 7, 2
P_vrai, Q_vrai = hasard.normal(size=(I, R)), hasard.normal(size=(J, R))
C_vrai = np.ones((K, R))
C_vrai[:5] = [0.3, 1.4]
C_vrai[5:] = [1.4, 0.3]

n = 15000
i, j, k = hasard.integers(I, size=n), hasard.integers(J, size=n), hasard.integers(K, size=n)
r = (P_vrai[i] * Q_vrai[j] * C_vrai[k]).sum(axis=1) + hasard.normal(scale=0.3, size=n)
app = np.arange(n) < 12000
def apprendre(avec_jour, lam=0.1):
    P, C = np.zeros((I, R)), np.ones((K, R))
    Q = np.random.default_rng(1).normal(size=(J, R))
    for tour in range(30):
        for a in range(I):
            l = app & (i == a)
            P[a] = trouver_gouts(Q[j[l]] * C[k[l]], r[l], lam)
        for b in range(J):
            l = app & (j == b)
            Q[b] = trouver_gouts(P[i[l]] * C[k[l]], r[l], lam)
        if avec_jour:
            for c in range(K):
                l = app & (k == c)
                C[c] = trouver_gouts(P[i[l]] * Q[j[l]], r[l], lam)
            C = C / np.sqrt((C ** 2).mean(axis=0))
    e = (r - (P[i] * Q[j] * C[k]).sum(axis=1))[~app]
    return (e ** 2).mean() ** 0.5, C
for avec in (False, True):
    rmse, C = apprendre(avec)
    print("Avec le jour :" if avec else "Sans le jour :", round(rmse, 3))
print("C appris :\n", C.round(2))
print("C vrai :\n", (C_vrai / np.sqrt((C_vrai ** 2).mean(axis=0))).round(2))