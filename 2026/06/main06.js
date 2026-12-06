const utils = require('../../utils');
const path = require('node:path');
const inputFile = process.argv[2] || 'input.txt';
let arrayList = utils.readFile(inputFile);

const connections = {};

const addConnection = (key1, key2) => {
  connections[key1] = connections[key1] || new Set();
  connections[key1].add(key2);
};

arrayList.forEach(element => {
  const match = element.trim().match(/(\d+)-(.*)/);
  const key = match[1];
  connections[key] = connections[key] || new Set();
  match[2].split(',').filter(Boolean).forEach(neighbor => {
    addConnection(key, neighbor);
    addConnection(neighbor, key);
  });
});

const walk = (start) => {
  const queue = [...start];
  const distances = new Map(start.map(key => [key, 0]));

  for (let i = 0; i < queue.length; i++) {
    const key = queue[i];
    connections[key].forEach(neighbor => {
      if (!distances.has(neighbor)) {
        distances.set(neighbor, distances.get(key) + 1);
        queue.push(neighbor);
      }
    });
  }

  return {queue, distances};
};

const edge = Object.keys(connections).filter(key => connections[key].size < 4);
let answer1 = Number(walk(edge).queue.at(-1));

const findCoordinates = (anchors, target) => {
  const corners = edge.filter(key => connections[key].size === 2);
  const side = Math.sqrt(Object.keys(connections).length) - 1;
  const fromFirst = walk([corners[0]]).distances;
  const nextCorner = corners.find(key => fromFirst.get(key) === side);
  const fromNext = walk([nextCorner]).distances;

  const localCoordinates = (key) => {
    // The corner distances are x + y and side - x + y.
    const x = (fromFirst.get(key) - fromNext.get(key) + side) / 2;
    return [x, fromFirst.get(key) - x];
  };

  const origin = localCoordinates('1');
  const axes = [[0, 1], [1, 0]];
  const directions = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

  for (const [xAxis, yAxis] of axes) {
    for (const [xSign, ySign] of directions) {
      const orient = (key) => {
        const point = localCoordinates(key);
        return [
          anchors[0][0] + xSign * (point[xAxis] - origin[xAxis]),
          anchors[0][1] + ySign * (point[yAxis] - origin[yAxis])
        ];
      };

      const matches = anchors.every(([x, y], i) => {
        const [actualX, actualY] = orient(String(i + 1));
        return actualX === x && actualY === y;
      });

      if (matches) {
        return orient(target).join(',');
      }
    }
  }
};

const isTest = path.basename(inputFile) === 'test.txt';
const anchors = isTest ? [[11, 20], [10, 22], [12, 20]] : [[47, 30], [29, 59], [56, 35]];
let answer2 = findCoordinates(anchors, isTest ? '7' : '2026');

console.log("Answer1:", answer1, "Answer2:", answer2);
// Answer1:  Answer2:
