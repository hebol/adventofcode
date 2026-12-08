const utils = require('../../utils');
const data = {};
utils.processLine(line => {
  const [key, value] = line.split(':').map(s => s.trim());
  data[key] = value;
},'input.txt');
data.start = parseInt(data['Password start']);
data.length = parseInt(data['Password length']);

let current = data.Seed;
let n = 1;
while (current.length < data.start + data.length) {
  const extract = [...current.slice(n - 1, 2 * n - 1 )].reverse().join('');
  current += extract;
  n++;
}

let answer1 = current.slice(data.start - 1, data.start + data.length - 1);

const findLetter = position => {
  const seed = data.Seed;
  while (position > seed.length) {
    const added = position - seed.length;
    const n = Math.ceil((Math.sqrt(8 * added + 1) - 1) / 2);
    const blockStart = seed.length + n * (n - 1) / 2 + 1;
    const offset = position - blockStart;
    position = 2 * n - 1 - offset;
  }
  return seed[position - 1];
};

const start2 = data.start + 100_000_000_000_000;
let answer2 = '';
for (let i = 0; i < data.length; i++) {
  answer2 += findLetter(start2 + i);
}

console.log("Answer1:", answer1, "Answer2:", answer2);
// Answer1: gngnvpfmrjnvgjpf Answer2: vmfpmrjnvpfgmrjn
