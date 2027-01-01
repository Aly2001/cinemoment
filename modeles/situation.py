import numpy as np

def trouver_gouts(Q, r, lam):
    A = Q.T @ Q + lam * np.eye(Q.shape[1])
    return np.linalg.solve(A, Q.T @ r)

# colonnes : horreur, animation
G = np.array([[1, 0], [0, 1], [1, 0], [0, 1]])
avec = np.array(["seul", "seul", "famille", "famille"])
r = np.array([2, -1, -2, 2])
print("Sans situation :", trouver_gouts(G, r, lam=1).round(2))

seul = G * (avec == "seul").reshape(-1, 1)
famille = G * (avec == "famille").reshape(-1, 1)
X = np.hstack([G, seul, famille])
print(X)
w = trouver_gouts(X, r, lam=1)
print("Seul    :", (w[0:2] + w[2:4]).round(2))
print("Famille :", (w[0:2] + w[4:6]).round(2))