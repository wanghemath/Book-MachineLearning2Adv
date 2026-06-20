import matplotlib
matplotlib.use('Agg')
import numpy as np
import matplotlib.pyplot as plt
from scipy.spatial.distance import pdist, squareform

rng = np.random.default_rng(7339)
n = 80
theta = np.linspace(0, 2*np.pi, n, endpoint=False)
X = np.column_stack([np.cos(theta), np.sin(theta)])
X = X + 0.06 * rng.normal(size=X.shape)

D = squareform(pdist(X))
eps = 0.32
edges = np.argwhere(np.triu(D <= eps, k=1))

plt.figure(figsize=(5.5, 5.5))
for i, j in edges:
    plt.plot([X[i, 0], X[j, 0]], [X[i, 1], X[j, 1]], linewidth=0.6, alpha=0.45)
plt.scatter(X[:, 0], X[:, 1], s=22)
plt.gca().set_aspect("equal")
plt.title(f"Vietoris--Rips graph, epsilon = {eps}")
plt.xlabel("x1")
plt.ylabel("x2")
plt.show()

import numpy as np
from scipy.spatial.distance import pdist, squareform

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
    candidate_edges = []
    for i in range(n):
        for j in range(i + 1, n):
            candidate_edges.append((D[i, j], i, j))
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
print("Number of finite H0 bars:", len(deaths))
print("First 10 death times:", np.round(deaths[:10], 3))
print("Largest finite death time:", round(float(deaths.max()), 3))

order = np.argsort(deaths)
plt.figure(figsize=(7, 4))
for row, death in enumerate(deaths[order]):
    plt.hlines(row, 0, death, linewidth=1.2)
plt.hlines(len(deaths), 0, deaths.max() * 1.15, linestyles="dashed", linewidth=1.2)
plt.xlabel("epsilon")
plt.ylabel("component bar")
plt.title("H0 persistence barcode")
plt.show()

try:
    from ripser import ripser
    from persim import plot_diagrams

    result = ripser(X, maxdim=1)
    diagrams = result["dgms"]
    plot_diagrams(diagrams, show=True)
except Exception as e:
    print("Optional ripser example skipped:", type(e).__name__, str(e)[:120])

import numpy as np
import matplotlib.pyplot as plt
from scipy.spatial.distance import pdist, squareform

rng = np.random.default_rng(20)
# Three noisy branches meeting near the origin.
branches = []
angles = [np.pi/2, 7*np.pi/6, -np.pi/6]
for a in angles:
    r = np.linspace(0.05, 1.0, 35)
    pts = np.column_stack([r*np.cos(a), r*np.sin(a)])
    pts += 0.035 * rng.normal(size=pts.shape)
    branches.append(pts)
Y = np.vstack(branches)
filter_values = Y[:, 0]

m = 7
overlap = 0.35
fmin, fmax = filter_values.min(), filter_values.max()
width = (fmax - fmin) / (m - (m - 1) * overlap)
step = width * (1 - overlap)
intervals = [(fmin + i * step, fmin + i * step + width) for i in range(m)]

cluster_radius = 0.16
nodes = []
point_to_nodes = {i: [] for i in range(len(Y))}

for ell, (a, b) in enumerate(intervals):
    idx = np.where((filter_values >= a) & (filter_values <= b))[0]
    if len(idx) == 0:
        continue
    Dloc = squareform(pdist(Y[idx])) if len(idx) > 1 else np.zeros((1, 1))
    seen = set()
    for local_start in range(len(idx)):
        if local_start in seen:
            continue
        stack = [local_start]
        comp = []
        seen.add(local_start)
        while stack:
            u = stack.pop()
            comp.append(idx[u])
            neighbors = np.where(Dloc[u] <= cluster_radius)[0]
            for v in neighbors:
                if v not in seen:
                    seen.add(v)
                    stack.append(v)
        node_id = len(nodes)
        nodes.append({"interval": ell, "points": comp, "center": Y[comp].mean(axis=0)})
        for p in comp:
            point_to_nodes[p].append(node_id)

edges = set()
for p, incident_nodes in point_to_nodes.items():
    for i in range(len(incident_nodes)):
        for j in range(i + 1, len(incident_nodes)):
            edges.add(tuple(sorted((incident_nodes[i], incident_nodes[j]))))

plt.figure(figsize=(10, 4))
plt.subplot(1, 2, 1)
plt.scatter(Y[:, 0], Y[:, 1], c=filter_values, s=25)
plt.title("Data colored by filter")
plt.axis("equal")

plt.subplot(1, 2, 2)
centers = np.array([node["center"] for node in nodes])
for i, j in edges:
    plt.plot([centers[i, 0], centers[j, 0]], [centers[i, 1], centers[j, 1]], linewidth=1.0)
plt.scatter(centers[:, 0], centers[:, 1], s=[20 + 5*len(node["points"]) for node in nodes])
plt.title("Mapper-style graph")
plt.axis("equal")
plt.show()

print(f"Mapper nodes: {len(nodes)}, edges: {len(edges)}")

from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline

def sample_circle(rng, n=60):
    theta = rng.uniform(0, 2*np.pi, n)
    pts = np.column_stack([np.cos(theta), np.sin(theta)])
    return pts + 0.09 * rng.normal(size=(n, 2))

def sample_blob(rng, n=60):
    return 0.55 * rng.normal(size=(n, 2))

def h0_features(points):
    deaths = h0_persistence(points)
    pers = deaths  # H0 bars are [0, death]
    return np.array([
        pers.max(),
        pers.mean(),
        pers.std(),
        np.quantile(pers, 0.90),
        np.sum(pers > np.quantile(pers, 0.75))
    ])

rng = np.random.default_rng(2020)
features = []
labels = []
for _ in range(80):
    features.append(h0_features(sample_circle(rng)))
    labels.append(1)
    features.append(h0_features(sample_blob(rng)))
    labels.append(0)

features = np.vstack(features)
labels = np.array(labels)
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
scores = cross_val_score(model, features, labels, cv=5)
print("5-fold accuracy:", np.round(scores, 3))
print("Mean accuracy:", round(float(scores.mean()), 3))