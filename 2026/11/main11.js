const utils = require('../../utils');
const arrayList = utils.processLine(line => {
  const [, , left, operation, right, , , comparison, limit] = line.trim().split(/\s+/);
  let value = parseInt(right);
  if (left !== 'acc') {
    value = parseInt(left);
  }
  return {operation, value, comparison, limit: parseInt(limit)};
}, 'input.txt');

const runProgram = (acc) => {
  for (const {operation, value, comparison, limit} of arrayList) {
    if ((comparison === '<' && acc >= limit) || (comparison === '>' && acc <= limit)) {
      continue;
    }

    if (operation === '+') {
      acc += value;
    } else if (operation === '-') {
      acc = value - acc;
    }
  }
  return acc;
};
const mergeIntervals = (intervals) => {
  intervals.sort(([a], [b]) => a - b);
  const result = [];
  for (const [low, high] of intervals) {
    const previous = result[result.length - 1];
    if (previous && low <= previous[1] + 1) {
      previous[1] = Math.max(previous[1], high);
    } else {
      result.push([low, high]);
    }
  }
  return result;
};

const findLocations = (target) => {
  let intervals = [[target, target]];
  for (let i = arrayList.length - 1; i >= 0; i--) {
    const {operation, value, comparison, limit} = arrayList[i];
    const next = [];
    for (const [low, high] of intervals) {
      let from = low - value;
      let to = high - value;
      if (operation === '-') {
        from = value - high;
        to = value - low;
      }

      if (comparison === '<') {
        to = Math.min(to, limit - 1);
      } else if (comparison === '>') {
        from = Math.max(from, limit + 1);
      }
      if (from <= to) {
        next.push([from, to]);
      }

      if (comparison === '<') {
        from = Math.max(low, limit);
        to = high;
      } else if (comparison === '>') {
        from = low;
        to = Math.min(high, limit);
      } else {
        continue;
      }
      if (from <= to) {
        next.push([from, to]);
      }
    }
    intervals = mergeIntervals(next);
  }
  return intervals;
};

let answer1 = runProgram(2026);
let answer2 = findLocations(2026).reduce((sum, [low, high]) => sum + high - low + 1, 0);

console.log("Answer1:", answer1, "Answer2:", answer2);
// Answer1: 20182272 Answer2: 128266980259392
