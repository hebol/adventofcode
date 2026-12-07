const utils = require('../../utils');

const parseExpression = (line) => {
  const expression = line.trim();

  const at = /^(\S+) is at ([+-]?\d+),([+-]?\d+)$/.exec(expression);
  if (at) {
    const [, name, x, y] = at;
    return { name, op: 'at', x: Number(x), y: Number(y) };
  }

  const from = /^(\S+) is ([+-]?\d+),([+-]?\d+) from (\S+)$/.exec(expression);
  if (from) {
    const [, name, dx, dy, origin] = from;
    return { name, op: 'from', dx: Number(dx), dy:Number(dy), origin};
  }

  const between = /^(\S+) is between (\S+) and (\S+)$/.exec(expression);
  if (between) {
    const [, name, first, second] = between;
    return { name, op: 'between', first, second };
  }
}

const expressions = utils.processLine(parseExpression, 'input.txt');
let arrayList = expressions;
const data = {}

const isDetermined = expr => {
  return expr.op === 'at' || (expr.op === 'from' && data[expr.origin]) || (expr.op === 'between' && data[expr.first] && data[expr.second]);
}

let hasProcessed = true;
const calculateExpression = expr => {
  switch (expr.op) {
    case 'at':
      data[expr.name] = {x:expr.x, y:expr.y};
      break;
    case 'between':
      const pos1 = data[expr.first];
      const pos2 = data[expr.second];
      data[expr.name] = {x:(pos1.x+pos2.x)/2, y:(pos1.y+pos2.y)/2};
      break;
    case 'from':
      const pos = data[expr.origin];
      data[expr.name] = {x:pos.x+expr.dx, y:pos.y+expr.dy};
      break;
  }
};

while (!data['SHOVEL'] && hasProcessed) {
  const canBeDetermined = arrayList.filter(isDetermined);
  arrayList = arrayList.filter(expr => !isDetermined(expr));
  canBeDetermined.forEach(calculateExpression);
  hasProcessed = canBeDetermined.length > 0;
}

const findX = (expressions, data) => {
  const knownNames = new Set(Object.keys(data));
  const names = [...new Set(expressions.flatMap(expr =>
    [expr.name, expr.origin, expr.first, expr.second].filter(Boolean)
  ))].filter(name => name !== 'X' && !knownNames.has(name));
  names.push('X');

  const index = new Map(names.map((name, i) => [name, i]));
  const xCol = index.get('X');
  const n = names.length;

  const addPoint = (row, name, coefficient) => {
    const col = index.get(name);
    if (col !== undefined) {
      row[col] += coefficient;
    } else {
      // Flytta den kända punkten till högerledet.
      row[n] -= coefficient * data[name].x;
      row[n + 1] -= coefficient * data[name].y;
    }
  };

  const rows = expressions.map(expr => {
    const row = new Float64Array(n + 2);

    switch (expr.op) {
      case 'at':
        row[n] = expr.x;
        row[n + 1] = expr.y;
        addPoint(row, expr.name, 1);
        break;
      case 'from':
        row[n] = expr.dx;
        row[n + 1] = expr.dy;
        addPoint(row, expr.name, 1);
        addPoint(row, expr.origin, -1);
        break;
      case 'between':
        addPoint(row, expr.name, 2);
        addPoint(row, expr.first, -1);
        addPoint(row, expr.second, -1);
        break;
    }

    return row;
  }).filter(row => row.some(value => value !== 0));

  let next = 0;
  const epsilon = 1e-9;

  for (let col = 0; col <= xCol && next < rows.length; col++) {
    let best = next;
    for (let i = next + 1; i < rows.length; i++) {
      if (Math.abs(rows[i][col]) > Math.abs(rows[best][col])) best = i;
    }

    const pivot = rows[best];
    if (Math.abs(pivot[col]) < epsilon) continue;

    if (col === xCol) {
      return { x: pivot[n] / pivot[col], y: pivot[n + 1] / pivot[col] };
    }

    rows[best] = rows[next];
    rows[next] = pivot;

    for (let i = next + 1; i < rows.length; i++) {
      const row = rows[i];
      if (Math.abs(row[col]) < epsilon) continue;

      const factor = row[col] / pivot[col];
      for (let j = col; j < row.length; j++) {
        row[j] -= factor * pivot[j];
      }
    }

    next++;
  }
};

let answer1 = data['SHOVEL'].x + ',' + data['SHOVEL'].y;

const xPos = findX(expressions, data);
let answer2 = xPos ? xPos.x + ',' + xPos.y : -1;


console.log("Answer1:", answer1, "Answer2:", answer2);
// Answer1:  Answer2:
