import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const readFile = file => fs.readFileSync(path.resolve(__dirname, file), 'utf8').trim();

const getFactors = num => {
    const factors = [];
    for (let i = 1; i <= num / 2; i++) {
        if (num % i === 0) factors.push(i);
    }
    return factors;
};

const sumArr = arr => arr.reduce((acc, curr) => acc + curr);

const solveForFactors = (input, factorsFunc) => {
    const file = readFile(input);
    const ranges = file.split(',').map(r => r.split('-'));

    let invalids = new Set();

    ranges.forEach(([start, end]) => {
        const lengthStart = start.length;
        const lengthEnd = end.length;
        for (let currLength = lengthStart; currLength <= lengthEnd; currLength++) {
            const factors = factorsFunc(currLength);
            factors.forEach(segLength => {
                const repeatTimes = currLength / segLength;
                const startStr = currLength > lengthStart ? `1${"0".repeat(currLength - 1)}` : start;
                const startNumber = +startStr;
                const endNumber = +(currLength < lengthEnd ? "9".repeat(currLength) : end);

                let currSegment = +startStr.slice(0, segLength);
                for (let currNum = +`${currSegment}`.repeat(repeatTimes); currNum <= endNumber; currNum = +`${++currSegment}`.repeat(repeatTimes)) {
                    if (currNum < startNumber) continue;
                    if (currNum === 4444444) console.log(start, end);
                    invalids.add(currNum);
                }
            });
        }
    });

    return sumArr([...invalids]);
};

const solve1 = input => solveForFactors(input, num => num % 2 === 0 ? [num / 2] : []);
const solve2 = input => solveForFactors(input, getFactors);

assert.strictEqual(solve1('test.txt'), 1227775554);
assert.strictEqual(solve1('input.txt'), 19219508902);

assert.deepEqual(getFactors(2), [1]);
assert.deepEqual(getFactors(3), [1]);
assert.deepEqual(getFactors(4), [1, 2]);
assert.deepEqual(getFactors(12), [1, 2, 3, 4, 6]);
assert.strictEqual(solve2('test.txt'), 4174379265);
assert.strictEqual(solve2('input.txt'), 27180728081);
