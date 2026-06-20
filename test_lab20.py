import matplotlib
matplotlib.use("Agg")

import numpy as np
import matplotlib.pyplot as plt
from scipy.spatial.distance import pdist, squareform
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline

rng = np.random.default_rng(7339)

n = 80
theta = np.linspace(0, 2*np.pi, n, endpoint=False)
X = np.column_stack([np.cos(theta), np.sin(theta)]) + 0.06 * rng.normal(size=(n, 2))
D = squareform(pdist(X))
eps = 0.32
edges = np.argwhere(np.triu(D <= eps, k=1))

plt.figure(figsize=(5, 5))
for i, j in edges:
    plt.plot([X[i,0], X[j,0]], [X[i,1], X[j,1]], linewidth=0.6, alpha=0.45)
plt.scatter(X[:,0], X[:,1], s=20)
plt.gca().set_aspect("equal")
plt.title(f"Vietoris--Rips graph, epsilon={eps}")
plt.show()

class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, a):
        while self.parent[a] != a:
            self.parent[a] = self.parent[self.parent[a]]
            a = self.parent[a]
        return a

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        self.size[ra] += self.size[rb]
        return True

def h0_persistence(points):
    n = len(points)
    D = squareform(pdist(points))
    candidate_edges = [(D[i, j], i, j) for i in range(n) for j in range(i+1, n)]
    candidate_edges.sort()
    uf = UnionFind(n)
    deaths = []
    for dist, i, j in candidate_edges:
        if uf.union(i, j):
            deaths.append(dist)
        if len(deaths) == n - 1:
            break
    return np.array(deaths)

deaths = h0_persistence(X)
print(deaths[:10])
print("largest finite death:", deaths.max())

plt.figure(figsize=(7, 4))
for row, death in enumerate(np.sort(deaths)):
    plt.hlines(row, 0, death, linewidth=1.2)
plt.hlines(len(deaths), 0, deaths.max()*1.15, linestyles="dashed", linewidth=1.2)
plt.xlabel("epsilon")
plt.ylabel("component bar")
plt.title("H0 persistence barcode")
plt.show()

try:
    from ripser import ripser
    from persim import plot_diagrams
    dgms = ripser(X, maxdim=1)["dgms"]
    plot_diagrams(dgms, show=True)
except Exception as e:
    print("Skipping optional ripser example:", type(e).__name__, str(e)[:120])

def sample_circle(rng, n=60):
    theta = rng.uniform(0, 2*np.pi, n)
    return np.column_stack([np.cos(theta), np.sin(theta)]) + 0.09 * rng.normal(size=(n, 2))

def sample_blob(rng, n=60):
    return 0.55 * rng.normal(size=(n, 2))

def h0_features(points):
    deaths = h0_persistence(points)
    return np.array([deaths.max(), deaths.mean(), deaths.std(), np.quantile(deaths, 0.9), np.sum(deaths > np.quantile(deaths, 0.75))])

rng = np.random.default_rng(2020)
features, labels = [], []
for _ in range(80):
    features.append(h0_features(sample_circle(rng)))
    labels.append(1)
    features.append(h0_features(sample_blob(rng)))
    labels.append(0)
features = np.vstack(features)
labels = np.array(labels)
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
scores = cross_val_score(model, features, labels, cv=5)
print(scores, scores.mean())

rng = np.random.default_rng(20)
branches = []
for a in [np.pi/2, 7*np.pi/6, -np.pi/6]:
    r = np.linspace(0.05, 1.0, 35)
    pts = np.column_stack([r*np.cos(a), r*np.sin(a)]) + 0.035 * rng.normal(size=(len(r), 2))
    branches.append(pts)
Y = np.vstack(branches)
filter_values = Y[:, 0]

plt.figure(figsize=(5, 5))
plt.scatter(Y[:,0], Y[:,1], c=filter_values, s=25)
plt.gca().set_aspect("equal")
plt.title("Branching data colored by filter")
plt.show()

