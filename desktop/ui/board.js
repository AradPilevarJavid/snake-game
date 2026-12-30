const CELL = 12;
const colors = [
  { light: '#d3ffa9', fill: '#8acb80', shade: '#406b46' },
  { light: '#ffdb91', fill: '#ed9b59', shade: '#9a5039' },
];
const powered = { light: '#f5ecff', fill: '#cba6f6', shade: '#8057a9' };

const fruit = [
  '......##....', '.....###....', '....##......', '..###.###...',
  '.#+++##++#..', '.#+#+++++#..', '.#+++++++#..', '.#+++++++#..',
  '..#+++++#...', '..#######...', '............', '............',
];

const box = [
  '............', '.##########.', '.#+++++++#%.', '.#+%##%++#%.',
  '.#+++#%++#%.', '.#++#%+++#%.', '.#++#%+++#%.', '.#+++++++#%.',
  '.#++#%+++#%.', '.#########%.', '..%%%%%%%%%.', '............',
];

function sprite(ctx, [x, y], pixels, palette) {
  pixels.forEach((row, py) => {
    Array.from(row).forEach((pixel, px) => {
      if (!palette[pixel]) return;
      ctx.fillStyle = palette[pixel];
      ctx.fillRect(x * CELL + px, y * CELL + py, 1, 1);
    });
  });
}

function background(ctx, width, height) {
  ctx.fillStyle = '#111c16';
  ctx.fillRect(0, 0, width * CELL, height * CELL);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#18251d' : '#1a281f';
      ctx.fillRect(x * CELL, y * CELL, CELL - 1, CELL - 1);
      if (x % 5 === 0 && y % 5 === 0) {
        ctx.fillStyle = '#48604b';
        ctx.fillRect(x * CELL, y * CELL, 1, 1);
      }
    }
  }
  ctx.fillStyle = '#617e60';
  for (const [x, y, dx, dy] of [[4, 4, 1, 1], [width * CELL - 5, 4, -1, 1],
    [4, height * CELL - 5, 1, -1], [width * CELL - 5, height * CELL - 5, -1, -1]]) {
    ctx.fillRect(Math.min(x, x + dx * 6), y, 7, 1);
    ctx.fillRect(x, Math.min(y, y + dy * 6), 1, 7);
  }
}

function snake(ctx, player, index, size = 1) {
  if (!player.alive) return;
  const scale = CELL * size;
  const inset = size;
  const palette = player.invincible ? powered : colors[index];
  const direction = player.direction;
  player.segments.forEach(([x, y], i) => {
    const left = x * scale;
    const top = y * scale;
    ctx.fillStyle = palette.shade;
    ctx.fillRect(left + inset, top + inset, scale - inset, scale - inset);
    ctx.fillStyle = i === 0 ? palette.light : palette.fill;
    ctx.fillRect(left, top, scale - inset, scale - inset * 2);
    ctx.fillStyle = i === 0 ? palette.fill : palette.light;
    ctx.fillRect(left + inset, top + inset, scale - 4 * inset, inset);
    if (i !== 0) return;
    ctx.save();
    ctx.translate(left + scale / 2, top + scale / 2);
    ctx.rotate({ RIGHT: 0, DOWN: Math.PI / 2, LEFT: Math.PI, UP: -Math.PI / 2 }[direction]);
    ctx.fillStyle = '#15231b';
    ctx.fillRect(2 * inset, -3 * inset, 2 * inset, inset);
    ctx.fillRect(2 * inset, inset, 2 * inset, inset);
    ctx.restore();
  });
}

function trace(points) {
  const segments = [points[0]];
  for (const [tx, ty] of points.slice(1)) {
    let [x, y] = segments.at(-1);
    while (x !== tx || y !== ty) {
      x += Math.sign(tx - x);
      y += Math.sign(ty - y);
      segments.push([x, y]);
    }
  }
  return segments;
}

const preview = trace([[11, 5], [4, 5], [4, 8], [9, 8], [9, 11], [5, 11]]);
const fruitPalette = { '#': '#ed7059', '+': '#ff9780' };
const boxPalette = { '#': '#fbc065', '+': '#9e6937', '%': '#664d2b' };

function drawFruit(ctx, position) {
  sprite(ctx, position, fruit, fruitPalette);
  ctx.fillStyle = '#b6e695';
  ctx.fillRect(position[0] * CELL + 6, position[1] * CELL + 1, 3, 2);
}

export function paint(ctx, width, height, game) {
  background(ctx, width, height);
  if (!game) {
    ctx.fillStyle = '#243a29';
    ctx.fillRect(55, 75, 250, 1);
    ctx.fillRect(55, 271, 250, 1);
    snake(ctx, { alive: true, direction: 'RIGHT', segments: preview }, 0, 2);
    ctx.save();
    ctx.scale(2, 2);
    drawFruit(ctx, [13, 5]);
    ctx.restore();
    [[2, 4], [26, 22], [8, 24]].forEach((position) => sprite(ctx, position, box, boxPalette));
    return;
  }

  for (const [x, y] of game.obstacles) {
    const left = x * CELL; const top = y * CELL;
    ctx.fillStyle = '#89958a';
    ctx.fillRect(left + 1, top + 1, 10, 10);
    ctx.fillStyle = '#59645b';
    ctx.fillRect(left + 2, top + 4, 8, 2);
    ctx.fillRect(left + 5, top + 4, 2, 6);
  }
  if (game.fruit) drawFruit(ctx, game.fruit);
  if (game.box) sprite(ctx, game.box, box, boxPalette);
  game.snakes.forEach((player, index) => snake(ctx, player, index));
}
