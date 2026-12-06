const utils = require('../../utils');
let buttons = utils.readFile('input.txt')[0].split(' ').map(item => {
  const match = item.match(/\[(.*)]/);
  return match[1];
})

let answers = {};

function calculateNewValue(button, value) {
  if (button === 'oct') {
    value = Number(value).toString(8);
  } else {
    if (button === 'bksp') {
      value = value.slice(0, -1);
      if (value.length === 0) {
        value = '0';
      }
    } else {
      if (button[0] === '*') {
        value *= parseInt(button[1]);
        value = value.toString();
      } else {
        if (button[0] === '/') {
          value = Math.floor(value / parseInt(button[1]));
          value = value.toString();
        } else {
          if (button[1] === '-') {
            value = value.replaceAll(button[0], button[3]);
          } else {
            if (value === '0') {
              value = '';
            }
            value += button[0];
          }
        }
      }
    }
  }
  return value;
}

const test1 = (button, value, level) => {
  answers[value] = true;
  value = calculateNewValue(button, value);

  if (level < 3) {
    buttons.forEach((button) => test1(button, value, level + 1));
  }
}

buttons.forEach((button) => test1(button, '0', 0));

let answer1 = utils.sumArray(Object.keys(answers).map(Number));
answers = {};
const options = buttons.map((button) => {
  return {button, value: '0'};
});

while(options.length > 0) {
  const option = options.shift();
  const newValue = calculateNewValue(option.button, option.value);
  if (!answers[newValue]) {
    if (newValue.length < 5) {
      answers[newValue] = true;
      buttons.forEach((button) => options.push({button, value: newValue}));
    }
  }
}

let answer2 = utils.sumArray(Object.keys(answers).map(Number));

console.log("Answer1:", answer1,  "Answer2:", answer2);
// Answer1: 18957 Answer2: 40767683
