import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const readFile = file => fs.readFileSync(path.resolve(__dirname, file), 'utf8').trim();

const parseHuman = input => {
  const file = readFile(input);
  const rows = file.split('\n').map(row => row.trim().split(/\s+/));

  const equations = [];
  for (let i = 0; i < rows[0].length; i++) {
    const vals = [];
    for (let j = 0; j < rows.length - 1; j++) {
      vals.push(+rows[j][i]);
    }
    equations.push({ vals, operator: rows[rows.length - 1][i] });
  }
  return equations;
};

const parseCephalopod = input => {
  const file = readFile(input);
  const rows = file.split('\n').map(row => row.split(''));
  
  const equations = [];
  let lastSplit = -1;
  for (let i = 0; i < rows[0].length; i++) {
    if (i !== rows[0].length - 1) {
      if (rows[0][i] !== ' ') continue;
      let split = true;
      for (let j = 0; j < rows.length - 1; j++) {
        if (rows[j][i] !== ' ') {
          split = false;
          break;
        }
      }
      if (!split) continue;
    } else {
      i++;
    }

    const vals = [];
    for (let x = lastSplit + 1; x < i; x++) {
      let val = '';
      for (let y = 0; y < rows.length - 1; y++) {
        val += rows[y][x];
      }
      vals.push(+val.trim())
    }
    equations.push({
      vals,
      operator: rows[rows.length - 1].slice(lastSplit + 1, i).join('').trim(),
    });
    lastSplit = i;
  }
  return equations;
};

const solveEquation = ({ vals, operator }) => {
  switch(operator) {
    case '+':
      return vals.reduce((acc, curr) => acc + curr);
    case '-':
      return vals.reduce((acc, curr) => acc - curr);
    case '*':
      return vals.reduce((acc, curr) => acc * curr);
    case '/':
      return vals.reduce((acc, curr) => acc / curr);
  }
};

const solve1 = input => parseHuman(input).map(solveEquation).reduce((acc, curr) => acc + curr);
const solve2 = input => parseCephalopod(input).map(solveEquation).reduce((acc, curr) => acc + curr);

assert.strictEqual(solve1('test.txt'), 4277556);
assert.strictEqual(solve1('input.txt'), 5335495999141);
assert.strictEqual(solve2('test.txt'), 3263827);
assert.strictEqual(solve2('input.txt'), 10142723156431);
