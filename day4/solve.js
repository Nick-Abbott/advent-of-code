import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const readFile = file => fs.readFileSync(path.resolve(__dirname, file), 'utf8').trim();

class Roll {
  constructor() {
    this.neigbors = [];
    this.removed = false;
  }

  addNeighbor(roll) {
    this.neigbors.push(roll);
  }

  getAdjacent() {
    let count = 0;
    for (const roll of this.neigbors) {
      if (!roll.removed) count++;
    }
    return count;
  }
}

const getRolls = input => {
  const map = readFile(input).split('\n').map(row => row.split(''));
  const toCheck = [
    [-1, -1], [-1, 0], [-1, 1],
    [ 0, -1],
  ];

  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      if (map[y][x] === '@') {
        const roll = new Roll();
        map[y][x] = roll;
        for (const [adjY, adjX] of toCheck) {
          const newY = y + adjY;
          const newX = x + adjX;
          if (newY >= 0 && newX >= 0 && map[newY][newX] instanceof Roll) {
            roll.addNeighbor(map[newY][newX]);
            map[newY][newX].addNeighbor(roll);
          }
        }
      }
    }
  }
  return map.flatMap(row => row.filter(cell => cell instanceof Roll));
};

const step = rolls => {
  let goodRolls = [];
  for (const roll of rolls) {
    if (roll.removed) continue;
    if (roll.getAdjacent() < 4) goodRolls.push(roll);
  }
  goodRolls.forEach(roll => roll.removed = true);
  return goodRolls.length;
};

const solve1 = input => step(getRolls(input));
const solve2 = input => {
  const rolls = getRolls(input);
  let total = 0;
  let changed;
  do {
    changed = step(rolls);
    total += changed;
  } while (changed > 0);
  return total;
};

assert.strictEqual(solve1('test.txt'), 13);
assert.strictEqual(solve1('input.txt'), 1449);
assert.strictEqual(solve2('test.txt'), 43);
assert.strictEqual(solve2('input.txt'), 8746);
