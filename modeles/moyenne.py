from preparation import charger, decouper

entrainement, validation, test = decouper(charger())
print("Tailles :", len(entrainement), len(validation), len(test))

mu = entrainement["note"].mean()
rmse = ((validation["note"] - mu) ** 2).mean() ** 0.5
print("Moyenne mu :", round(mu, 3))
print("RMSE validation :", round(rmse, 3))