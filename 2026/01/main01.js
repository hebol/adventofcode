const utils = require('../../utils');
let arrayList = utils.readFile('input.txt')

const types = ["contraptions", "gizmos", "apparatuses"];

const map = arrayList.reduce((aMap, item) => {
   let val = (aMap[item] || 0) + 1;
   aMap[item] = val;
   return aMap;
}, {});

const sortedEntries = [...Object.entries(map)].sort(([, a], [, b]) => a - b);

let answer1 = utils.multiplyArray(sortedEntries.slice(0, 3).map(([a, b]) => parseInt(a)));
let answer2 = -1;

console.log("Answer1:", answer1, "Answer2:", answer2);
// Answer1:  Answer2:
