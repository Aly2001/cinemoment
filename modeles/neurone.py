import numpy as np

X = np.array([[0, 0], [1, 0], [0, 1], [1, 1]])
y = np.array([0, 1, 1, -1])
hasard = np.random.default_rng(0)
W, a = hasard.normal(size=(2, 8)), np.zeros(8)
v, b, eta = hasard.normal(size=8), 0.0, 0.1

for tour in range(2000):
    z = X @ W + a
    h = np.maximum(0, z)
    erreur = h @ v + b - y
    retour = np.outer(erreur, v) * (z > 0)
    v = v - eta * h.T @ erreur / 4
    b = b - eta * erreur.mean()
    W = W - eta * X.T @ retour / 4
    a = a - eta * retour.mean(axis=0)
    if tour in (0, 99, 499, 1999):
        print(tour + 1, "RMSE", round((erreur ** 2).mean() ** 0.5, 3))
print("Predictions :", (np.maximum(0, X @ W + a) @ v + b).round(2))