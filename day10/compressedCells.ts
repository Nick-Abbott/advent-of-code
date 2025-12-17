type Nodes = [number, number][];
type D2<T> = {
  x: T,
  y: T,
};

const buildCompressedCells = (nodes: Nodes): D2<number[]> => {
  const [setX, setY] = nodes
    .reduce(([cX, cY], [x, y]) => {
      cX.add(x);
      cX.add(x + 1);
      cY.add(y);
      cY.add(y + 1);
      return [cX, cY];
    }, [new Set() as Set<number>, new Set() as Set<number>]);
  return {
    x: [...setX].sort((a,b) => a-b),
    y: [...setY].sort((a,b) => a-b),
  };
}

const getIndexMap = (compressed: D2<number[]>): D2<Map<number, number>> => ({
  x: new Map(compressed.x.map((v, i) => [v, i])),
  y: new Map(compressed.y.map((v, i) => [v, i])),
});

const getBoundaries = (
  nodes: Nodes,
  { x: compressedX, y: compressedY }: D2<number[]>,
  { x: xIndices, y: yIndices }: D2<Map<number, number>>,
) => {
  const width = compressedX.length - 1;
  const height = compressedY.length - 1;

  const boundary = Array.from({ length: width }, () => new Array(height).fill(false) as boolean[]);

  const n = nodes.length;
  for (let k = 0; k < n; k++) {
    const [x1, y1] = nodes[k];
    const [x2, y2] = nodes[(k + 1) % n];

    if (y1 == y2) {
      const xL = Math.min(x1, x2);
      const xR = Math.max(x1, x2) + 1;
      const iL = xIndices.get(xL)!;
      const iR = xIndices.get(xR)!;
      const j = yIndices.get(y1)!;

      for (let i = iL; i < iR; i++) boundary[i][j] = true;
    } else {
      const yB = Math.min(y1, y2);
      const yT = Math.max(y1, y2) + 1;
      const jB = yIndices.get(yB)!;
      const jT = yIndices.get(yT)!;
      const i = xIndices.get(x1)!;

      for (let j = jB; j < jT; j++) boundary[i][j] = true;
    }
  }

  return boundary;
};

const getFilled = (
  nodes: Nodes,
  compressed: D2<number[]>,
  indices: D2<Map<number, number>>,
) => {
  const width = compressed.x.length - 1;
  const height = compressed.y.length - 1;

  const boundary = getBoundaries(nodes, compressed, indices);

  const outside = Array.from({ length: width }, () => new Array(height).fill(false) as boolean[]);
  const queue = new Array(width * height) as number[];
  let qH = 0, qT = 0;
  const push = (i: number, j: number) => { queue[qT++] = i * height + j; };
  const pop = () => { const v = queue[qH++]; return [Math.floor(v / height), v % height] as const; };

  for (let i = 0; i < width; i++) {
    for (const j of [0, height - 1]) {
      if (!boundary[i][j] && !outside[i][j]) { outside[i][j] = true; push(i, j); }
    }
  }
  for (let j = 0; j < height; j++) {
    for (const i of [0, width - 1]) {
      if (!boundary[i][j] && !outside[i][j]) { outside[i][j] = true; push(i, j); }
    }
  }

  while (qH < qT) {
    const [i, j] = pop();

    const checks = [] as [number, number][];
    if (i > 0) checks.push([i - 1, j]);
    if (i + 1 < width) checks.push([i + 1, j]);
    if (j > 0) checks.push([i, j - 1]);
    if (j + 1 < height) checks.push([i, j + 1]);
    checks.forEach(([ni, nj]) => {
      if (!boundary[ni][nj] && !outside[ni][nj]) { outside[ni][nj] = true; push(ni, nj); }
    });
  }

  const filled = Array.from({ length: width }, () => new Array(height).fill(false) as boolean[]);
  for (let i = 0; i < width; i++) {
    for (let j = 0; j < height; j++) {
      filled[i][j] = boundary[i][j] || (!outside[i][j]);
    }
  }
  return filled;
};

const buildPrefixSum = (nodes: Nodes, compressed: D2<number[]>, indices: D2<Map<number, number>>) => {
  const { x: cX, y: cY } = compressed;
  const width = cX.length - 1;
  const height = cY.length - 1;

  const filled = getFilled(nodes, compressed, indices);

  const PS = Array.from({ length: width + 1 }, () => new Array(height + 1).fill(0) as number[]);
  for (let i = 0; i < width; i++) {
    const dX = cX[i + 1] - cX[i];
    for (let j = 0; j < height; j++) {
      const dY = cY[j + 1] - cY[j];
      const w = filled[i][j] ? dX * dY : 0;

      PS[i + 1][j + 1] = PS[i][j + 1] + PS[i + 1][j] - PS[i][j] + w;
    }
  }

  return PS;
};

export const buildCompressedFormula = (nodes: Nodes) => {
  const compressed = buildCompressedCells(nodes);
  const indices = getIndexMap(compressed);
  const prefixSum = buildPrefixSum(nodes, compressed, indices);

  const queryPS = (iL: number, jB: number, iR: number, jT: number) => prefixSum[iR][jT] - prefixSum[iL][jT] - prefixSum[iR][jB] + prefixSum[iL][jB];
  return {
    indices,
    queryPS,
  };
};