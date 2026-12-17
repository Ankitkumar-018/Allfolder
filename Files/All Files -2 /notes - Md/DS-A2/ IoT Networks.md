

### 📘 **Class Title: IoT Networks**

---

### 🧠 **Learning Objectives (LOs)**

1. Exploring `NetworkX`
2. Simulation of general networks
3. Simulation of traditional IoT architectures

---

## 🔹 1. **Exploring NetworkX**

**What is NetworkX?**
NetworkX is a Python library used for the creation, manipulation, and study of complex networks (graphs).

**Key Features:**

* Easy to use and highly flexible
* Supports both **directed** and **undirected** graphs
* Offers tools for **network visualization**, **analysis**, and **algorithms** (e.g., shortest path, centrality, clustering)

**Common Graph Types:**

* `Graph()` – undirected graph
* `DiGraph()` – directed graph
* `MultiGraph()` – graph with parallel edges

**Basic Operations:**

```python
import networkx as nx

G = nx.Graph()
G.add_node(1)
G.add_nodes_from([2, 3])
G.add_edge(1, 2)
G.add_edges_from([(2, 3), (3, 1)])
```

**Visualizing the Graph:**

```python
import matplotlib.pyplot as plt

nx.draw(G, with_labels=True)
plt.show()
```

---

## 🔹 2. **Simulation of General Networks**

**Objective:**
To simulate basic computer or device networks, demonstrating connectivity, data flow, and topology.

**Steps in Simulation:**

1. **Define nodes** (devices, sensors, gateways)
2. **Establish connections** (edges with or without weights)
3. **Assign attributes** (e.g., bandwidth, delay, type)
4. **Analyze or visualize** using NetworkX

**Example – Star Topology:**

```python
G = nx.Graph()
G.add_node('Hub')
devices = ['Sensor1', 'Sensor2', 'Sensor3']
for device in devices:
    G.add_edge('Hub', device)

nx.draw(G, with_labels=True)
plt.show()
```

**Applications:**

* Simulate smart home devices
* Model simple sensor-to-gateway communications
* Analyze reliability and failure points

---

## 🔹 3. **Simulation of Traditional IoT Architectures**

**Traditional IoT Architecture Layers:**

1. **Perception Layer** – Sensors, RFID, devices
2. **Network Layer** – Routers, gateways, protocols
3. **Application Layer** – Data processing, dashboards, APIs

**Simulation Concept:**

* **Nodes:** Sensors (Perception), Gateways/Routers (Network), Cloud/API endpoints (Application)
* **Edges:** Represent data flow or control commands

**Example:**

```python
G = nx.DiGraph()
# Perception layer
G.add_nodes_from(['Sensor1', 'Sensor2', 'Sensor3'], layer='Perception')

# Network layer
G.add_node('Gateway', layer='Network')

# Application layer
G.add_node('Cloud', layer='Application')

# Add connections
G.add_edges_from([
    ('Sensor1', 'Gateway'),
    ('Sensor2', 'Gateway'),
    ('Sensor3', 'Gateway'),
    ('Gateway', 'Cloud')
])

nx.draw(G, with_labels=True)
plt.show()
```

**Use Cases:**

* Simulate edge-to-cloud communication
* Test IoT reliability
* Plan architecture before deployment

---

### ✅ **Conclusion:**

* NetworkX is a powerful tool to represent and analyze IoT systems.
* General network simulation helps in understanding topologies and interactions.
* Traditional IoT architecture can be effectively modeled using directed graphs to understand data flow and dependencies.

