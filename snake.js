(function () {
  "use strict";

  var TICK_MS = 140;
  var board = document.getElementById("board");
  var scoreNode = document.getElementById("score");
  var statusNode = document.getElementById("status");
  var pauseButton = document.getElementById("pauseBtn");
  var restartButton = document.getElementById("restartBtn");
  var rows = 20;
  var cols = 20;
  var state = SnakeLogic.createInitialState({ rows: rows, cols: cols });
  var timer = null;
  var cells = [];

  function createBoard() {
    var total = rows * cols;
    var i;
    var cell;

    board.innerHTML = "";
    cells = [];

    for (i = 0; i < total; i += 1) {
      cell = document.createElement("div");
      cell.className = "cell";
      board.appendChild(cell);
      cells.push(cell);
    }
  }

  function toIndex(point) {
    return point.y * cols + point.x;
  }

  function render() {
    var i;
    var snakeSegment;

    for (i = 0; i < cells.length; i += 1) {
      cells[i].className = "cell";
    }

    for (i = 0; i < state.snake.length; i += 1) {
      snakeSegment = state.snake[i];
      cells[toIndex(snakeSegment)].classList.add("snake");
    }

    if (state.food) {
      cells[toIndex(state.food)].classList.add("food");
    }

    scoreNode.textContent = String(state.score);
    if (state.gameOver) {
      statusNode.textContent = "Game over";
    } else if (state.paused) {
      statusNode.textContent = "Paused";
    } else {
      statusNode.textContent = "Running";
    }

    pauseButton.textContent = state.paused ? "Resume" : "Pause";
  }

  function setDirectionByName(name) {
    var direction = SnakeLogic.DIRECTIONS[name];
    if (!direction) {
      return;
    }
    state = SnakeLogic.setDirection(state, direction);
  }

  function onKeyDown(event) {
    var key = event.key.toLowerCase();

    if (key === "arrowup" || key === "w") {
      event.preventDefault();
      setDirectionByName("up");
      return;
    }
    if (key === "arrowdown" || key === "s") {
      event.preventDefault();
      setDirectionByName("down");
      return;
    }
    if (key === "arrowleft" || key === "a") {
      event.preventDefault();
      setDirectionByName("left");
      return;
    }
    if (key === "arrowright" || key === "d") {
      event.preventDefault();
      setDirectionByName("right");
      return;
    }
    if (key === " ") {
      event.preventDefault();
      state = SnakeLogic.togglePaused(state);
      render();
    }
  }

  function tick() {
    state = SnakeLogic.stepState(state);
    render();
  }

  function restartGame() {
    state = SnakeLogic.createInitialState({ rows: rows, cols: cols });
    render();
  }

  function start() {
    createBoard();
    render();

    if (timer) {
      clearInterval(timer);
    }
    timer = setInterval(tick, TICK_MS);

    window.addEventListener("keydown", onKeyDown);
    pauseButton.addEventListener("click", function () {
      state = SnakeLogic.togglePaused(state);
      render();
    });
    restartButton.addEventListener("click", restartGame);
    document.querySelectorAll(".control-btn").forEach(function (button) {
      button.addEventListener("click", function () {
        setDirectionByName(button.dataset.dir);
      });
    });
  }

  start();
})();
