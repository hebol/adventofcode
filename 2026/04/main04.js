const utils = require('../../utils');
let arrayList = utils.readFile( 'input.txt');
const checkMatch = (target, length) => {
  const pattern = [];
  for (let i = 0; i < target.length; i++) {
    const color = target[i];
    if (color === '?') {
      continue;
    }

    const position = i % length;
    if (pattern[position] && pattern[position] !== color) {
      return false;
    }
    pattern[position] = color;
  }
  return true;
};

const findBest = (target) => {
  for (let length = 1; length < target.length; length++) {
    if (checkMatch(target, length)) {
      return length;
    }
  }
  return target.length;
};

let answer1 = utils.sumArray(arrayList.map(c => findBest(c.trim())));
let answer2 = findBest(arrayList.map(c => c.trim()).join(''));

console.log("Answer1:", answer1, "Answer2:", answer2);
// Answer1: 8221 Answer2: 1837
