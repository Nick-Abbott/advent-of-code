import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const readFile = file => fs.readFileSync(path.resolve(__dirname, file), 'utf8').trim();

const buildRanges = rangeInput => {
  const ranges = rangeInput.map(range => range.split('-').map(num => +num));
  ranges.sort((a, b) => a[0] - b[0]);

  const merged = [ranges[0]];
  for (let i = 1; i < ranges.length; i++) {
    const currRange = ranges[i];
    const lastMerged = merged[merged.length - 1];

    if (currRange[0] <= lastMerged[1]) lastMerged[1] = Math.max(lastMerged[1], currRange[1]);
    else merged.push(currRange);
  }
  return merged;
};

const solve1 = input => {
  const [rangeInput, ingredientInput] = readFile(input).split('\n\n').map(block => block.split('\n'));
  const ranges = buildRanges(rangeInput);
  const ingredients = ingredientInput.map(num => +num);

  let count = 0;
  for (const ingredient of ingredients) {
    for (const range of ranges) {
      if (ingredient >= range[0] && ingredient <= range[1]) {
        count++;
        break;
      }
    }
  }
  return count;
};

const solve2 = input => {
  const [rangeInput] = readFile(input).split('\n\n').map(block => block.split('\n'));
  const ranges = buildRanges(rangeInput);

  return ranges.reduce((acc, curr) => acc + (curr[1] - curr[0] + 1), 0);
};

assert.strictEqual(solve1('test.txt'), 3);
assert.strictEqual(solve1('input.txt'), 517);
assert.strictEqual(solve2('test.txt'), 14);
assert.strictEqual(solve2('input.txt'), 336173027056994);
