const utils = require('../../utils');
const Mapper = require('../../Mapper');

const dirs = Mapper.getOrtoDirMap();
const directions = [...'NWES'].map(dir => dirs[dir]);

const findDistances = (map, start) => {
  const distances = Mapper.byDimensions(map.width, map.height, Infinity);
  const queue = [start];
  distances.set(start.x, start.y, 0);

  for (let i = 0; i < queue.length; i++) {
    const {x, y} = queue[i];
    for (const [dx, dy] of directions) {
      const nextX = x + dx;
      const nextY = y + dy;
      if (distances.get(nextX, nextY) === Infinity && map.get(nextX, nextY) !== '#') {
        distances.set(nextX, nextY, distances.get(x, y) + 1);
        queue.push({x: nextX, y: nextY});
      }
    }
  }

  return distances;
};

const minimumInstructions = map => {
  const robots = map.findMultiple(char => char === '@');
  const shelters = map.findMultiple(char => char === 'S');
  const costs = robots.map(robot => {
    const distances = findDistances(map, robot);
    return shelters.map(({x, y}) => distances.get(x, y));
  });

  const memo = new Map();
  const assignShelters = (robot, used) => {
    if (robot === robots.length) {
      return 0;
    }
    if (memo.has(used)) {
      return memo.get(used);
    }

    let best = Infinity;
    for (let i = 0; i < shelters.length; i++) {
      const shelter = 1n << BigInt(i);
      const cost = costs[robot][i];
      if ((used & shelter) === 0n && cost !== Infinity) {
        best = Math.min(best, cost + assignShelters(robot + 1, used | shelter));
      }
    }
    memo.set(used, best);
    return best;
  };

  return assignShelters(0, 0n);
};

const broadcastRobot = (map, start) => {
  const distances = findDistances(map, start);
  const cells = distances.findMultiple(distance => distance !== Infinity);
  const index = Mapper.byDimensions(map.width, map.height, -1);
  cells.forEach(({x, y}, i) => index.set(x, y, i));

  const shelters = cells.filter(({x, y}) => map.get(x, y) === 'S');
  if (shelters.length !== 1 || cells.some(({x, y}) => map.get(x, y) === '@' && distances.get(x, y) !== 0)) {
    throw new Error('Expected one robot and one shelter in each connected area');
  }

  const moves = cells.map(({x, y}, i) => directions.map(([dx, dy]) => {
    const next = index.get(x + dx, y + dy);
    if (next === undefined || next === -1) {
      return i;
    }
    return next;
  }));
  const previous = cells.map(() => directions.map(() => []));
  moves.forEach((targets, from) => {
    targets.forEach((to, dir) => previous[to][dir].push(from));
  });

  const [shelter] = shelters;
  return {moves, previous, start: index.get(start.x, start.y), goal: index.get(shelter.x, shelter.y)};
};

const findPairDistances = (a, b) => {
  const width = b.moves.length;
  const distances = new Int32Array(a.moves.length * width).fill(-1);
  const queue = new Int32Array(distances.length);
  const goal = a.goal * width + b.goal;
  queue[0] = goal;
  distances[goal] = 0;
  let end = 1;

  for (let i = 0; i < end; i++) {
    const key = queue[i];
    const fromA = a.previous[Math.floor(key / width)];
    const fromB = b.previous[key % width];
    for (let dir = 0; dir < directions.length; dir++) {
      for (const x of fromA[dir]) {
        for (const y of fromB[dir]) {
          const previous = x * width + y;
          if (distances[previous] === -1) {
            distances[previous] = distances[key] + 1;
            queue[end++] = previous;
          }
        }
      }
    }
  }

  return (x, y) => distances[x * width + y];
};

const minimumBroadcast = map => {
  const starts = map.findMultiple(char => char === '@');
  if (starts.length === 1) {
    return minimumInstructions(map);
  }

  const robots = starts.map(start => broadcastRobot(map, start));
  const pairs = [];
  for (let i = 0; i < robots.length; i++) {
    for (let j = i + 1; j < robots.length; j++) {
      pairs.push({i, j, distance: findPairDistances(robots[i], robots[j])});
    }
  }

  const lowerBound = positions => {
    let bound = 0;
    for (const {i, j, distance} of pairs) {
      const steps = distance(positions[i], positions[j]);
      if (steps === -1) {
        return Infinity;
      }
      bound = Math.max(bound, steps);
    }
    return bound;
  };

  const start = robots.map(robot => robot.start);
  let limit = lowerBound(start);
  while (limit !== Infinity) {
    let nextLimit = Infinity;
    const seen = new Map();

    const search = (positions, steps) => {
      const bound = lowerBound(positions);
      if (steps + bound > limit) {
        nextLimit = Math.min(nextLimit, steps + bound);
        return false;
      }
      if (bound === 0) {
        return true;
      }

      const key = positions.join(',');
      if (seen.get(key) <= steps) {
        return false;
      }
      seen.set(key, steps);

      for (let dir = 0; dir < directions.length; dir++) {
        const next = robots.map((robot, i) => robot.moves[positions[i]][dir]);
        if (search(next, steps + 1)) {
          return true;
        }
      }
      return false;
    };

    if (search(start, 0)) {
      return limit;
    }
    limit = nextLimit;
  }
};

const inputFile = 'input.txt';
const regions = utils.processMultiLine(Mapper.byArray, inputFile);
const product = steps => steps.reduce((total, count) => total * BigInt(count), 1n);
const answer1 = product(regions.map(minimumInstructions));
const answer2 = product(regions.map(minimumBroadcast));

console.log("Answer1:", String(answer1), "Answer2:", String(answer2));
