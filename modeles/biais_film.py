from preparation import charger, decouper

entrainement, validation, test = decouper(charger())
mu = entrainement["note"].mean()
lam = 5

ecarts = entrainement["note"] - mu
par_film = ecarts.groupby(entrainement["film"])
b_film = par_film.sum() / (par_film.count() + lam)

prediction = mu + validation["film"].map(b_film).fillna(0)
rmse = ((validation["note"] - prediction) ** 2).mean() ** 0.5
print("RMSE validation :", round(rmse, 4))
print("Toy Story :", round(b_film[1], 2))
print(b_film.sort_values().tail(3))
reste = ecarts - entrainement["film"].map(b_film)
par_personne = reste.groupby(entrainement["utilisateur"])
b_personne = par_personne.sum() / (par_personne.count() + lam)

prediction = prediction + validation["utilisateur"].map(b_personne).fillna(0)
rmse = ((validation["note"] - prediction) ** 2).mean() ** 0.5
print("RMSE film + personne :", round(rmse, 4))
print("Plus severe :", round(b_personne.min(), 2))
print("Plus genereux :", round(b_personne.max(), 2))
from preparation import jour

reste = reste - entrainement["utilisateur"].map(b_personne)
par_jour = reste.groupby(jour(entrainement))
b_jour = par_jour.sum() / (par_jour.count() + lam)
print(b_jour.round(4))

prediction = prediction + jour(validation).map(b_jour)
rmse = ((validation["note"] - prediction) ** 2).mean() ** 0.5
print("RMSE film + personne + jour :", round(rmse, 4))