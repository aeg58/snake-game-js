# Snake — unit-tested game logic

Started as a university course assignment, then restructured around a testable core and documented as a standalone project.

A browser Snake game in plain JavaScript. No framework, no build step, no dependencies.

The reason this repository exists is the **separation between game rules and rendering**, and the test suite that separation makes possible.

## Architecture

```
snakeLogic.js       pure game rules — no DOM, no canvas, no timers
snake.js            rendering, keyboard input, game loop
snakeLogic.test.js  unit tests against snakeLogic.js
index.html          canvas + markup
style.css
```

`snakeLogic.js` is a pure state-transition module: it takes a game state object and returns the next state. It never touches the DOM, never reads the clock, and never draws anything. It is dual-exported — as a browser global for `snake.js`, and via `module.exports` for Node.

That is what makes the rules testable without a browser, a headless Chrome, or a DOM shim.

## Tests

Run with Node's built-in test runner — **no Jest, no Mocha, no `npm install`**:

```bash
node --test
```

Seven behaviours are covered:

| Test | What it pins down |
|---|---|
| moves one cell each tick | basic movement in the current direction |
| grows and increments score when eating food | length and score both change, exactly once |
| marks game over on boundary collision | wall detection |
| marks game over on self collision | the snake's own body counts as an obstacle |
| moving into the vacating tail cell is allowed | following your own tail is legal — the tail leaves that cell on the same tick |
| food placement avoids snake cells | new food never spawns inside the snake |
| reverse direction input is ignored | pressing the opposite key does not cause instant self-collision |

The last three are the ones worth pointing at. These are classic Snake bugs, trivial to reintroduce during a refactor, and invisible in a screenshot — the only way to keep them fixed is a test.

The tail case is the subtle one. Collision is checked against the snake **after** the tail has been removed, not before, because the tail vacates its cell during the same tick the head enters it. Checking in the wrong order ends the game on a perfectly legal move.

Direction input is buffered as `pendingDirection` and validated at tick time rather than at keypress time. Without that, two fast key presses inside a single tick can turn the snake 180° into its own neck.

## Run the game

Open `index.html` in a browser. That is the whole setup.

## CI

`.github/workflows/test.yml` runs `node --test` on every push and pull request.

---

**Author:** Ali Erdem Gedik · [github.com/aeg58](https://github.com/aeg58)
