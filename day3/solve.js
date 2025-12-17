import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const readFile = file => fs.readFileSync(path.resolve(__dirname, file), 'utf8').trim();

// Complicated first attempt
const solveFor = (input, length) => {
  const file = readFile(input);
  const banks = file.split('\n').map(bank => bank.split(''));

  return banks.map(bank => {
    let resultIndices = Array.from(Array(length).keys());
    for (let bankIdx = 1; bankIdx <= bank.length - length; bankIdx++) {
      for (let resultIdx = 0; resultIdx < resultIndices.length; resultIdx++) {
        if (resultIndices[resultIdx] > bankIdx) continue;
        if (bank[bankIdx] > bank[resultIndices[resultIdx]]) {
          for (let i = 0; i < resultIndices.length - resultIdx; i++) {
            resultIndices[resultIdx + i] = bankIdx + i;
          }
          break;
        }
      }
    }

    const start = bank.length - length + 1;
    for (let bankIdx = start; bankIdx < bank.length; bankIdx++) {
      const shortLength = bank.length - bankIdx;
      for (let resultIdx = resultIndices.length - shortLength; resultIdx < resultIndices.length; resultIdx++) {
        if (resultIndices[resultIdx] > bankIdx) continue;
        if (bank[bankIdx] > bank[resultIndices[resultIdx]]) {
          for (let i = 0; i < resultIndices.length - resultIdx; i++) {
            resultIndices[resultIdx + i] = bankIdx + i;
          }
          break;
        }
      }
    }
    return +resultIndices.map(idx => bank[idx]).join('');
  }).reduce((acc, curr) => acc + curr, 0);
};

// Real known algorithm
const monotonicStack = (input, length) => {
  const file = readFile(input);
  const banks = file.split('\n').map(bank => bank.split(''));

  return banks.map(bank => {
    let toRemove = bank.length - length;
    const stack = [];

    for (const digit of bank) {
      while (
        toRemove > 0 &&
        stack.length > 0 &&
        stack[stack.length - 1] < digit
      ) {
        stack.pop();
        toRemove--;
      }
      stack.push(digit);
    }

    return +stack.slice(0, length).join('');
  }).reduce((acc, curr) => acc + curr);
};

const solve1 = input => solveFor(input, 2);
const solve2 = input => solveFor(input, 12);

assert.strictEqual(solve1('test.txt'), 357);
assert.strictEqual(solve1('input.txt'), 17452);
assert.strictEqual(solve2('test.txt'), 3121910778619);
assert.strictEqual(solve2('input.txt'), 173300819005913);

assert.strictEqual(monotonicStack('input.txt', 2), 17452);
assert.strictEqual(monotonicStack('input.txt', 12), 173300819005913);
