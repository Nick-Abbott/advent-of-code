import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const getInfo = (input, start = 50) => {
	const file = fs.readFileSync(input, 'utf8');
	const lines = file.split('\n');

	let pos = start;
	let count = 0;
	let clicks = 0;

	lines.forEach(line => {
		const startZero = pos === 0;
		const dir = line.slice(0, 1) === 'L' ? -1 : 1;
		const dist = +line.slice(1) * dir;
		clicks += Math.floor(Math.abs(dist / 100));
		let normalDist = dist % 100;

		if (normalDist === 0) {
			if (startZero) count++;
			return;
		}

		pos += normalDist;
		if (pos > 99) {
			pos = pos - 100;
			clicks++;
			if (pos === 0) count++;
		} else if (pos < 0) {
			pos = 100 + pos;
			if (!startZero) clicks++;
		} else if (pos === 0) {
			clicks++;
			count++;
		}
	});
	return { landed: count, clicks };
}

const solve1 = (input) => getInfo(input).landed;
const solve2 = input => getInfo(input).clicks

console.log(solve2(path.resolve(__dirname, 'input.txt')));
