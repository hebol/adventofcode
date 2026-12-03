const path = require('node:path');
const utils = require('../../utils');
const Mapper = require('../../Mapper');

const filename = process.argv[2] || path.join(__dirname, 'input.txt');
const map = Mapper.byArray(utils.readFile(filename));

const countSquares = (rotation) => {
  let count = 0;
  for (let x = 0; x < map.width - 1; x++) {
    for (let y = 0; y < map.height - 1; y++) {
      for (let l = rotation + 1; x + l < map.width && y + l < map.height; l++) {
        const x1 = x + rotation;
        const y1 = y;
        const x2 = x + l;
        const y2 = y + rotation;
        const x3 = x + l - rotation;
        const y3 = y + l;
        const x4 = x;
        const y4 = y + l - rotation;
        if (map.get(x1, y1) === '#'
          && map.get(x2, y2) === '#'
          && map.get(x3, y3) === '#'
          && map.get(x4, y4) === '#'
        ) {
          count++;
        }
      }
    }
  }
  return count;
};

const answer1 = countSquares(0);
let answer2 = answer1;
const maxSide = Math.min(map.width, map.height) - 1;
for (let rotation = 1; rotation < maxSide; rotation++) {
  answer2 += countSquares(rotation);
}

console.log('Answer1:', answer1, 'Answer2:', answer2);
