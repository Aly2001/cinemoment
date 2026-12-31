import numpy as np
from matrices import (P, Q, r, base, lam, films, personnes, par_film,
                      par_personne, entrainement, validation, trouver_gouts)
from preparation import jour

AVEC_JOUR = True
jours = jour(entrainement).to_numpy()
par_jour = [np.flatnonzero(jours == k) for k in range(7)]
C = np.ones((7, P.shape[1]))
v_i, v_j, v_k = validation["utilisateur"], validation["film"], jour(validation)
for tour in range(10):
    for i, l in par_personne.items():
        P[i] = trouver_gouts(Q[films[l]] * C[jours[l]], r[l], lam)
    for j, l in par_film.items():
        Q[j] = trouver_gouts(P[personnes[l]] * C[jours[l]], r[l], lam)
    if AVEC_JOUR:
        for k, l in enumerate(par_jour):
            C[k] = trouver_gouts(P[personnes[l]] * Q[films[l]], r[l], lam)
        C = C / np.sqrt((C ** 2).mean(axis=0))      # <-- LA NOUVELLE LIGNE
    e_app = r - (P[personnes] * Q[films] * C[jours]).sum(axis=1)
    e_val = validation["note"] - base - (P[v_i] * Q[v_j] * C[v_k]).sum(axis=1)
    print(tour + 1, round((e_app ** 2).mean() ** 0.5, 4), round((e_val ** 2).mean() ** 0.5, 4))

print(C.round(2))