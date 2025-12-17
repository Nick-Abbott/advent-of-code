import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { performance } from 'perf_hooks'; 
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const readFile = file => fs.readFileSync(path.resolve(__dirname, file), 'utf8').trim();

class Node {
  constructor(x, y, z) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.circuit = null;
  }

  // No need to sqrt since we're just comparing distances and don't need the exact number
  distanceTo(other) {
    return (other.x - this.x)**2 +
      (other.y - this.y)**2 +
      (other.z - this.z)**2;
  }

  connectTo(other) {
    if (this.circuit) {
      if (other.circuit) {
        if (this.circuit !== other.circuit)
          this.circuit.mergeCircuit(other.circuit);
      } else {
        this.circuit.addNode(other);
      }
    } else if (other.circuit) {
      other.circuit.addNode(this);
    } else {
      new Circuit([this, other]);
    }
  }
}

class DSU {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.size = Array.from({ length: n }, () => 1);
  }

  find(x) {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]);
    }
    return this.parent[x];
  }

  union(a, b) {
    let ra = this.find(a);
    let rb = this.find(b);
    if (ra === rb) return this.size[ra];

    if (this.size[ra] < this.size[rb]) {
      [ra, rb] = [rb, ra];
    }
    this.parent[rb] = ra;
    this.size[ra] += this.size[rb];
    return this.size[ra];
  }
}

class Circuit {
  constructor(nodes) {
    this.nodes = new Set(nodes);
    nodes.forEach(node => node.circuit = this);
  }

  addNode(node) {
    this.nodes.add(node);
    node.circuit = this;
  }

  mergeCircuit(other) {
    this.nodes = new Set([...this.nodes, ...other.nodes]);
    other.nodes.forEach(node => node.circuit = this);
  }

  get size() {
    return this.nodes.size;
  }
}

const solve1 = (input, pairs) => {
  const nodes = readFile(input).split('\n').map(line => new Node(...line.split(',').map(num => +num)));

  const distances = [];
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    for (let j = i + 1; j < nodes.length; j++) {
      distances.push({ nodes: [node, nodes[j]], distance: node.distanceTo(nodes[j]) });
    }
  }
  distances.sort((a, b) => a.distance - b.distance);

  for (let i = 0; i < pairs; i++) {
    const connection = distances[i];
    connection.nodes[0].connectTo(connection.nodes[1]);
  }

  const circuits = new Set();
  for (const node of nodes) {
    if (node.circuit) circuits.add(node.circuit);
  }

  return [...circuits]
    .map(circuit => circuit.size)
    .sort((a, b) => b - a)
    .slice(0, 3)
    .reduce((acc, curr) => acc * curr);
};

const solveDSU = (input, pairs) => {
  const nodes = readFile(input).split('\n').map(line => line.split(',').map(num => +num));

  const n = nodes.length;

  const dist = (i, j) => {
    const [x1, y1, z1] = nodes[i];
    const [x2, y2, z2] = nodes[j];

    return (x1 - x2)**2 + (y1 - y2)**2 + (z1 - z2)**2;
  };

  const edges = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      edges.push({ i, j, d: dist(i, j) });
    }
  }
  edges.sort((a, b) => a.d - b.d);

  const dsu = new DSU(n);
  for (let k = 0; k < pairs; k++) {
    const { i, j } = edges[k];
    dsu.union(i, j);
  }

  const seen = new Set();
  const sizes = [];
  for (let i = 0; i < n; i++) {
    const r = dsu.find(i);
    if (!seen.has(r)) {
      seen.add(r);
      sizes.push(dsu.size[r]);
    }
  }

  sizes.sort((a, b) => b - a);
  return sizes[0] * sizes[1] * sizes[2];
}

const solve2 = (input) => {
  const nodes = readFile(input).split('\n').map(line => line.split(',').map(num => +num));

  const n = nodes.length;

  const dist = (i, j) => {
    const [x1, y1, z1] = nodes[i];
    const [x2, y2, z2] = nodes[j];

    return (x1 - x2)**2 + (y1 - y2)**2 + (z1 - z2)**2;
  };

  const edges = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      edges.push({ i, j, d: dist(i, j) });
    }
  }
  edges.sort((a, b) => a.d - b.d);

  const dsu = new DSU(n);
  for (let k = 0; k < edges.length; k++) {
    const { i, j } = edges[k];
    const newSize = dsu.union(i, j);
    if (newSize === n) return nodes[i][0] * nodes[j][0];
  }
  return null;
};

assert.strictEqual(solve1('test.txt', 10), 40);
assert.strictEqual(solve1('input.txt', 1000), 54180);
assert.strictEqual(solve2('test.txt'), 25272);
console.log(solve2('input.txt'));

// Performance playground
// Seed any system caches
readFile('input.txt')

const t0 = performance.now();
for (let i = 0; i < 10; i++) {
  assert.strictEqual(solve1('input.txt', 1000), 54180);
}
const t1 = performance.now();
console.log(`Basic performance: ${(t1 - t0).toFixed(3)}ms`);

const t3 = performance.now();
for (let i = 0; i < 10; i++) {
  assert.strictEqual(solveDSU('input.txt', 1000), 54180);
}
const t4 = performance.now();
console.log(`DSU performance: ${(t4 - t3).toFixed(3)}ms`);

// Minimal performance difference from using DSU approach. Bottleneck is distance calculations, not circuit building
