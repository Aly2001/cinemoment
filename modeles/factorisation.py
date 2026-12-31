import numpy as np

def trouver_gouts(Q, r, lam):
    A = Q.T @ Q + lam * np.eye(Q.shape[1])
    return np.linalg.solve(A, Q.T @ r)

Q = np.array([[1.0, -0.2],
              [-0.2, 1.0]])
r_fatou = np.array([1.0, -0.7])
p_fatou = trouver_gouts(Q, r_fatou, lam=0.1)
print("Gouts de Fatou :", p_fatou.round(2))

jumanji = np.array([0.8, 0.4])
print("Jumanji :", round(3.6 + p_fatou @ jumanji, 2))