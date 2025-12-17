import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildCompressedFormula } from './compressedCells.ts';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const readFile = (file: string) => fs.readFileSync(path.resolve(__dirname, file), 'utf8').trim();

const solve1 = (input: string) => {
  const corners = readFile(input).split('\n').map(line => line.split(',').map(Number));
  let max = 0;
  for (let i = 0; i < corners.length; i++) {
    for (let j = i + 1; j < corners.length; j++) {
      const width = Math.abs(corners[i][0] - corners[j][0]) + 1;
      const height = Math.abs(corners[i][1] - corners[j][1]) + 1;
      const area = width * height;
      if (area > max) max = area;
    }
  }
  return max;
};

const solve2 = (input: string) => {
  const corners = readFile(input).split('\n').map(line => line.split(',').map(Number)) as [number, number][];

  const { indices: { x: xi, y: yi }, queryPS } = buildCompressedFormula(corners);

  let max = 0;
  for (let i = 0; i < corners.length; i++) {
    for (let j = i + 1; j < corners.length; j++) {
      const [x1, y1] = corners[i];
      const [x2, y2] = corners[j];

      const width = Math.abs(corners[i][0] - corners[j][0]) + 1;
      const height = Math.abs(corners[i][1] - corners[j][1]) + 1;
      const area = width * height;
      if (area <= max) continue;

      const xL = Math.min(x1, x2), xR = Math.max(x1, x2) + 1;
      const yB = Math.min(y1, y2), yT = Math.max(y1, y2) + 1;

      const iL = xi.get(xL)!, iR = xi.get(xR)!;
      const jB = yi.get(yB)!, jT = yi.get(yT)!;

      const filledArea = queryPS(iL, jB, iR, jT);
      if (filledArea === area) max = area;
    }
  }
  return max;
};

assert.strictEqual(solve1('test.txt'), 50);
assert.strictEqual(solve1('input.txt'), 4759531084);
assert.strictEqual(solve2('test.txt'), 24);
assert.strictEqual(solve2('input.txt'), 1539238860);
