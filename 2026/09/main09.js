const Mapper = require('../../Mapper');
let map = new Mapper(process.argv[2] || 'input.txt');

const dirs = Mapper.getOrtoDir();
const dirOrder = dirs.map(([, , dir]) => dir);
const opposite = {N: 'S', E: 'W', S: 'N', W: 'E'};
const connections = {'|': 'NS', '-': 'EW', F: 'ES', 7: 'SW', L: 'NE', J: 'NW'};
const printTime = {'|': 2, '-': 3, F: 5, 7: 7, L: 11, J: 13};
const traceByDirs = Object.fromEntries(Object.entries(connections).map(([char, dir]) => [dir, char]));

let modified = true;
while (modified) {
  modified = false;
  map.transform((char, x, y) => {
    if (char !== '.') {
      return char;
    }

    const can = [];
    const must = [];
    for (const [dx, dy, dir] of dirs) {
      const foundC = map.get(x + dx, y + dy);
      if (connections[foundC]?.includes(opposite[dir])) {
        must.push(dir);
        can.push(dir);
      } else if (foundC === '.') {
        can.push(dir);
      }
    }

    let match = can;
    if (must.length === 2) {
      match = must;
    }
    if (match.length !== 2) {
      return char;
    }

    modified = true;
    return traceByDirs[match.join('')];
  });
}

const calculatePrintTime = map => {
  let total = 0;
  map.transform((char, x, y) => {
    total += (printTime[char] || 0) * (1 + y + 1000 * x);
    return char;
  });
  return total;
};

let answer1 = calculatePrintTime(map);

const repairCircuit = map => {
  const unknown = 0;
  const blocked = 1;
  const connected = 2;
  const cells = map.findMultiple(char => char !== '#');
  const cellIndex = Mapper.byDimensions(map.width, map.height, -1);
  cells.forEach(({x, y}, i) => cellIndex.set(x, y, i));

  const edges = [];
  const initial = [];
  const cellEdges = cells.map(() => []);
  cells.forEach(({x, y}, i) => {
    const a = map.get(x, y);
    for (const [dx, dy, dir] of dirs) {
      const neighbor = cellIndex.get(x + dx, y + dy);
      if (neighbor === undefined || neighbor <= i) {
        continue;
      }

      const b = map.get(x + dx, y + dy);
      const aConnects = connections[a]?.includes(dir);
      const bConnects = connections[b]?.includes(opposite[dir]);
      let state = unknown;
      if (aConnects || bConnects) {
        state = connected;
      } else if (aConnects === false || bConnects === false) {
        state = blocked;
      }
      initial.push(state);

      const edge = edges.length;
      edges.push([i, neighbor]);
      cellEdges[i].push([edge, dir]);
      cellEdges[neighbor].push([edge, opposite[dir]]);
    }
  });

  const propagate = state => {
    let modified = true;
    while (modified) {
      modified = false;

      for (const adjacent of cellEdges) {
        const must = adjacent.filter(([edge]) => state[edge] === connected);
        const can = adjacent.filter(([edge]) => state[edge] === unknown);
        if (must.length > 2 || must.length + can.length < 2) {
          return false;
        }

        if (can.length && (must.length === 2 || must.length + can.length === 2)) {
          let value = connected;
          if (must.length === 2) {
            value = blocked;
          }
          for (const [edge] of can) {
            state[edge] = value;
          }
          modified = true;
        }
      }

      const parent = cells.map((_, i) => i);
      const size = cells.map(() => 1);
      const find = i => {
        while (parent[i] !== i) {
          parent[i] = parent[parent[i]];
          i = parent[i];
        }
        return i;
      };

      for (const [edge, [a, b]] of edges.entries()) {
        if (state[edge] !== connected) {
          continue;
        }

        const first = find(a);
        const second = find(b);
        if (first === second) {
          if (size[first] < cells.length) {
            return false;
          }
        } else {
          parent[second] = first;
          size[first] += size[second];
        }
      }

      for (const [edge, [a, b]] of edges.entries()) {
        if (state[edge] !== unknown) {
          continue;
        }

        const first = find(a);
        if (first === find(b) && size[first] < cells.length) {
          state[edge] = blocked;
          modified = true;
        }
      }
    }
    return true;
  };

  const solve = state => {
    if (!propagate(state)) {
      return;
    }

    const edge = state.indexOf(unknown);
    if (edge === -1) {
      return state;
    }

    for (const value of [connected, blocked]) {
      const next = state.slice();
      next[edge] = value;
      const result = solve(next);
      if (result) {
        return result;
      }
    }
  };

  const state = solve(Uint8Array.from(initial));

  map.transform((char, x, y) => {
    if (char === '#') {
      return char;
    }

    const connectedDirs = cellEdges[cellIndex.get(x, y)]
      .filter(([edge]) => state[edge] === connected)
      .map(([, dir]) => dir);
    const match = dirOrder.filter(dir => connectedDirs.includes(dir));
    return traceByDirs[match.join('')];
  });
};

repairCircuit(map);
let answer2 = calculatePrintTime(map);

console.log("Answer1:", answer1, "Answer2:", answer2);
