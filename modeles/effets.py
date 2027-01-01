import numpy as np
from depaul import notes

notes = notes.drop_duplicates(["personne", "film", "jour", "lieu", "avec"])
hasard = np.random.default_rng(42)
notes = notes.assign(part=hasard.integers(0, 10, len(notes)))
travail = notes[notes["part"] > 0]          # la part 0 est le test : on n'y touche pas

def erreur(effets, lam=5):
    carres = []
    for part in range(1, 10):
        app, val = travail[travail["part"] != part], travail[travail["part"] == part]
        mu = app["note"].mean()
        reste, prevu = app["note"] - mu, np.full(len(val), mu)
        for effet in effets:
            groupes = reste.groupby([app[c] for c in effet])
            b = (groupes.sum() / (groupes.count() + lam)).rename("b")
            reste = reste - app.join(b, on=effet)["b"]
            prevu = prevu + val.join(b, on=effet)["b"].fillna(0).to_numpy()
        carres.append((val["note"] - prevu) ** 2)
    return round(np.mean(np.concatenate(carres)) ** 0.5, 4)

base = [["film"], ["personne"]]
print("Film + personne       ", erreur(base))
print("+ situation           ", erreur(base + [["avec"]]))
print("+ film x situation    ", erreur(base + [["film", "avec"]]))
print("+ personne x situation", erreur(base + [["personne", "avec"]]))