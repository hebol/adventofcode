const utils = require('../../utils');
const path = utils.readFile('input.txt')[0];

const map = path.split("").reduce((acc, cur) => {
    acc[cur] = (acc[cur] || 0) + 1;
    return acc;
}, {});
const order = "roygbvroygbv";

let current = 'r';
let steps = 0;
const distance = (newC) => {
    const startPos = order.indexOf(current);
    const endPos = order.substring(startPos + 1).indexOf(newC) + startPos + 1;
    return endPos - startPos;
}

path.split('').forEach(step => {
    steps += distance(step);
    current = step;
})

let answer1 = steps;
const rSteps = map['r'] * 6;
const oSteps = map['o'] * 6 - 1;
const ySteps = map['y'] * 6 - 2;
const bSteps = map['b'] * 6 - 1;
const vSteps = map['v'] * 6 - 1;

let answer2 = rSteps+oSteps+ySteps+bSteps+vSteps;

console.log("Answer1:", answer1, "Answer2:", answer2);
// Answer1: 3568 Answer2: 5845
