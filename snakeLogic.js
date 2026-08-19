(function (global) {
  "use strict";

  var DIRECTIONS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  function clonePoint(point) {
    return { x: point.x, y: point.y };
  }

  function isOppositeDirection(a, b) {
    return a.x + b.x === 0 && a.y + b.y === 0;
  }

  function pointKey(point) {
    return point.x + ":" + point.y;
  }

  function pickFoodPosition(rows, cols, snake, rng) {
    var occupied = new Set(snake.map(pointKey));
    var available = [];
    var y;
    var x;

    for (y = 0; y < rows; y += 1) {
      for (x = 0; x < cols; x += 1) {
        if (!occupied.has(x + ":" + y)) {
          available.push({ x: x, y: y });
        }
      }
    }

    if (available.length === 0) {
      return null;
    }

    return available[Math.floor(rng() * available.length)];
  }

  function createInitialState(options) {
    var config = options || {};
    var rows = config.rows || 20;
    var cols = config.cols || 20;
    var rng = config.rng || Math.random;
    var centerY = Math.floor(rows / 2);
    var centerX = Math.floor(cols / 2);
    var snake = [
      { x: centerX, y: centerY },
      { x: centerX - 1, y: centerY },
      { x: centerX - 2, y: centerY },
    ];
    var food = pickFoodPosition(rows, cols, snake, rng);

    return {
      rows: rows,
      cols: cols,
      snake: snake,
      direction: clonePoint(DIRECTIONS.right),
      pendingDirection: clonePoint(DIRECTIONS.right),
      food: food,
      score: 0,
      gameOver: false,
      paused: false,
    };
  }

  function setDirection(state, nextDirection) {
    if (state.gameOver) {
      return state;
    }

    if (isOppositeDirection(state.direction, nextDirection)) {
      return state;
    }

    return {
      rows: state.rows,
      cols: state.cols,
      snake: state.snake,
      direction: state.direction,
      pendingDirection: clonePoint(nextDirection),
      food: state.food,
      score: state.score,
      gameOver: state.gameOver,
      paused: state.paused,
    };
  }

  function togglePaused(state) {
    if (state.gameOver) {
      return state;
    }

    return {
      rows: state.rows,
      cols: state.cols,
      snake: state.snake,
      direction: state.direction,
      pendingDirection: state.pendingDirection,
      food: state.food,
      score: state.score,
      gameOver: state.gameOver,
      paused: !state.paused,
    };
  }

  function stepState(state, rng) {
    var random = rng || Math.random;

    if (state.gameOver || state.paused) {
      return state;
    }

    var direction = state.pendingDirection;
    var head = state.snake[0];
    var nextHead = { x: head.x + direction.x, y: head.y + direction.y };
    var outOfBounds =
      nextHead.x < 0 ||
      nextHead.y < 0 ||
      nextHead.x >= state.cols ||
      nextHead.y >= state.rows;
    var didEat =
      state.food && nextHead.x === state.food.x && nextHead.y === state.food.y;
    var nextSnake = [nextHead].concat(
      didEat ? state.snake : state.snake.slice(0, state.snake.length - 1)
    );
    var hitsSelf = nextSnake
      .slice(1)
      .some(function (segment) {
        return segment.x === nextHead.x && segment.y === nextHead.y;
      });

    if (outOfBounds || hitsSelf) {
      return {
        rows: state.rows,
        cols: state.cols,
        snake: state.snake,
        direction: direction,
        pendingDirection: direction,
        food: state.food,
        score: state.score,
        gameOver: true,
        paused: false,
      };
    }

    return {
      rows: state.rows,
      cols: state.cols,
      snake: nextSnake,
      direction: direction,
      pendingDirection: direction,
      food: didEat ? pickFoodPosition(state.rows, state.cols, nextSnake, random) : state.food,
      score: didEat ? state.score + 1 : state.score,
      gameOver: false,
      paused: false,
    };
  }

  var SnakeLogic = {
    DIRECTIONS: DIRECTIONS,
    createInitialState: createInitialState,
    setDirection: setDirection,
    stepState: stepState,
    togglePaused: togglePaused,
    pickFoodPosition: pickFoodPosition,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = SnakeLogic;
  } else {
    global.SnakeLogic = SnakeLogic;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
