import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const readFile = file => fs.readFileSync(path.resolve(__dirname, file), 'utf8').trim();

const solve1 = input => {
  const map = readFile(input).split('\n').map(row => row.split(''));
  const start = map[0].indexOf('S');
  const splitters = [];
  for (let i = 1; i < map.length; i++) {
    const row = [];
    for (let j = 0; j < map[i].length; j++) {
      if (map[i][j] === '^') row.push(j);
    }
    splitters.push(row);
  }

  const beams = [new Set([start])];
  let splits = 0;
  for (let i = 0; i < splitters.length; i++) {
    const newBeams = new Set();
    for (const beam of beams[i]) {
      if (splitters[i].includes(beam)) {
        newBeams.add(beam - 1);
        newBeams.add(beam + 1);
        splits++;
      } else {
        newBeams.add(beam);
      }
    }
    beams.push(newBeams);
  }
  return splits;
};

const traverse = (splitters, beam, level = 0, memo = Array.from({ length: splitters.length }, () => [])) => {
  if (level === splitters.length) return 1;
  if (memo[level][beam]) return memo[level][beam];
  if (splitters[level].includes(beam)) {
    memo[level][beam] =
      traverse(splitters, beam - 1, level + 1, memo) +
      traverse(splitters, beam + 1, level + 1, memo);
  } else {
    memo[level][beam] = traverse(splitters, beam, level + 1, memo);
  }
  return memo[level][beam];
};

const solve2 = input => {
  const map = readFile(input).split('\n').map(row => row.split(''));
  const start = map[0].indexOf('S');
  const splitters = [];
  for (let i = 1; i < map.length; i++) {
    const row = [];
    for (let j = 0; j < map[i].length; j++) {
      if (map[i][j] === '^') row.push(j);
    }
    splitters.push(row);
  }

  return traverse(splitters, start);
};

assert.strictEqual(solve1('test.txt'), 21);
assert.strictEqual(solve1('input.txt'), 1667);
assert.strictEqual(solve2('test.txt'), 40);
assert.strictEqual(solve2('input.txt'), 62943905501815);
