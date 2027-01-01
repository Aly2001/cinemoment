import numpy as np
from factorisation import trouver_gouts
from matrices import Q, r, base, films, par_personne, validation
from ncf import mf, reseau

i, j = validation["utilisateur"].to_numpy(), validation["film"].to_numpy()
notes = validation["note"].to_numpy()
X = np.hstack([Q, np.load("modeles/sortie/genres.npz")["G"]])
W = np.zeros((6041, X.shape[1]))
for personne, lignes in par_personne.items():
    W[personne] = trouver_gouts(X[films[lignes]], r[lignes], 15)
genres = (W[i] * X[j]).sum(axis=1)

scores = {"Hasard": np.random.default_rng(0).random(len(i)), "Biais": base,
          "NCF": base + reseau, "Matrices": base + mf, "Matrices + genres": base + genres,
          "Matrices + NCF": base + 0.65 * mf + 0.35 * reseau,
          "Le site": base + 0.65 * genres + 0.35 * reseau}
groupes = [g for g in validation.groupby("utilisateur").indices.values() if len(g) >= 10]

def dcg(n):
    return ((2.0 ** n - 1) / np.log2(np.arange(2, len(n) + 2))).sum()

for nom, s in scores.items():
    tops = [notes[g[np.argsort(-s[g])[:5]]] for g in groupes]
    ideaux = [np.sort(notes[g])[::-1][:5] for g in groupes]
    precision = np.mean([(t >= 4).mean() for t in tops])
    ndcg = np.mean([dcg(t) / dcg(d) for t, d in zip(tops, ideaux)])
    rmse = np.mean((s - notes) ** 2) ** 0.5
    print(f"{nom:18} {precision:.3f} {ndcg:.3f} {rmse:.4f}")