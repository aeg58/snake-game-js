const test = require("node:test");
const assert = require("node:assert/strict");
const SnakeLogic = require("./snakeLogic");

function makeState(overrides) {
  return Object.assign(
    {
      rows: 5,
      cols: 5,
      snake: [{ x: 2, y: 2 }],
      direction: { x: 1, y: 0 },
      pendingDirection: { x: 1, y: 0 },
      food: { x: 4, y: 4 },
      score: 0,
      gameOver: false,
      paused: false,
    },
    overrides
  );
}

test("moves one cell each tick in current direction", function () {
  const state = makeState({
    snake: [
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 0, y: 2 },
    ],
    food: { x: 4, y: 4 },
  });

  const next = SnakeLogic.stepState(state);
  assert.deepEqual(next.snake, [
    { x: 3, y: 2 },
    { x: 2, y: 2 },
    { x: 1, y: 2 },
  ]);
  assert.equal(next.score, 0);
});

test("grows and increments score when eating food", function () {
  const state = makeState({
    snake: [
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 0, y: 2 },
    ],
    food: { x: 3, y: 2 },
  });

  const next = SnakeLogic.stepState(state, () => 0);
  assert.equal(next.score, 1);
  assert.equal(next.snake.length, 4);
  assert.deepEqual(next.snake[0], { x: 3, y: 2 });
  assert.notDeepEqual(next.food, { x: 3, y: 2 });
});

test("marks game over on boundary collision", function () {
  const state = makeState({
    snake: [{ x: 4, y: 2 }],
    direction: { x: 1, y: 0 },
    pendingDirection: { x: 1, y: 0 },
  });
  const next = SnakeLogic.stepState(state);
  assert.equal(next.gameOver, true);
});

test("marks game over on self collision", function () {
  // Head moves into a body segment that is NOT the tail, so nothing frees
  // the cell on this tick. This must end the game.
  const state = makeState({
    snake: [
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
      { x: 1, y: 2 },
      { x: 0, y: 2 },
    ],
    direction: { x: -1, y: 0 },
    pendingDirection: { x: -1, y: 0 },
  });
  const next = SnakeLogic.stepState(state);
  assert.equal(next.gameOver, true);
});

test("moving into the vacating tail cell is allowed", function () {
  // The tail leaves its cell during the same tick the head enters it, so
  // following your own tail is legal. Checking collision against the snake
  // BEFORE the tail is removed would wrongly end the game here.
  const state = makeState({
    snake: [
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
      { x: 1, y: 2 },
    ],
    direction: { x: -1, y: 0 },
    pendingDirection: { x: -1, y: 0 },
  });
  const next = SnakeLogic.stepState(state);
  assert.equal(next.gameOver, false);
  assert.deepEqual(next.snake[0], { x: 1, y: 2 });
});

test("food placement avoids snake cells", function () {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
  ];
  const food = SnakeLogic.pickFoodPosition(2, 2, snake, () => 0);
  assert.deepEqual(food, { x: 1, y: 1 });
});

test("reverse direction input is ignored", function () {
  const state = makeState({
    snake: [
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 0, y: 2 },
    ],
    direction: { x: 1, y: 0 },
    pendingDirection: { x: 1, y: 0 },
  });

  const next = SnakeLogic.setDirection(state, SnakeLogic.DIRECTIONS.left);
  assert.deepEqual(next.pendingDirection, { x: 1, y: 0 });
});
