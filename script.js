const canvas = document.querySelector("#gameCanvas");
const context = canvas.getContext("2d");
const scoreElement = document.querySelector("#score");
const highScoreElement = document.querySelector("#highScore");
const overlay = document.querySelector("#overlay");
const overlayTitle = document.querySelector("#overlayTitle");
const overlayText = document.querySelector("#overlayText");
const startPauseButton = document.querySelector("#startPauseButton");
const restartButton = document.querySelector("#restartButton");

const gridSize = 24;
const tileCount = canvas.width / gridSize;
const tickMs = 115;
const storageKey = "snakeHighScore";

const directions = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};

let snake;
let food;
let direction;
let nextDirection;
let score;
let highScore;
let gameState;
let timerId;

function loadHighScore() {
  const storedScore = Number.parseInt(localStorage.getItem(storageKey), 10);
  return Number.isFinite(storedScore) ? storedScore : 0;
}

function resetGame() {
  snake = [
    { x: 10, y: 12 },
    { x: 9, y: 12 },
    { x: 8, y: 12 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  gameState = "ready";
  food = createFood();
  stopTimer();
  updateScore();
  updateOverlay();
  draw();
}

function startGame() {
  if (gameState === "game-over") {
    resetGame();
  }

  gameState = "playing";
  startTimer();
  updateOverlay();
}

function pauseGame() {
  if (gameState !== "playing") {
    return;
  }

  gameState = "paused";
  stopTimer();
  updateOverlay();
}

function restartGame() {
  resetGame();
  startGame();
}

function toggleStartPause() {
  if (gameState === "playing") {
    pauseGame();
  } else {
    startGame();
  }
}

function startTimer() {
  stopTimer();
  timerId = window.setInterval(tick, tickMs);
}

function stopTimer() {
  if (timerId) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function tick() {
  direction = nextDirection;

  const head = snake[0];
  const nextHead = {
    x: head.x + direction.x,
    y: head.y + direction.y,
  };

  if (hasCollision(nextHead)) {
    endGame();
    return;
  }

  snake.unshift(nextHead);

  if (nextHead.x === food.x && nextHead.y === food.y) {
    score += 10;
    food = createFood();
    updateScore();
  } else {
    snake.pop();
  }

  draw();
}

function hasCollision(position) {
  const hitWall = position.x < 0 || position.x >= tileCount || position.y < 0 || position.y >= tileCount;
  const hitSelf = snake.some((segment) => segment.x === position.x && segment.y === position.y);
  return hitWall || hitSelf;
}

function createFood() {
  let candidate;

  do {
    candidate = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount),
    };
  } while (snake.some((segment) => segment.x === candidate.x && segment.y === candidate.y));

  return candidate;
}

function endGame() {
  gameState = "game-over";
  stopTimer();

  if (score > highScore) {
    highScore = score;
    localStorage.setItem(storageKey, String(highScore));
  }

  updateScore();
  updateOverlay();
  draw();
}

function updateScore() {
  scoreElement.textContent = score;
  highScoreElement.textContent = highScore;
}

function updateOverlay() {
  overlay.classList.toggle("hidden", gameState === "playing");

  if (gameState === "ready") {
    overlayTitle.textContent = "Ready?";
    overlayText.textContent = "Press Start, Space, or Enter to play.";
    startPauseButton.textContent = "Start";
  }

  if (gameState === "paused") {
    overlayTitle.textContent = "Paused";
    overlayText.textContent = "Press Space, Enter, or Resume to continue.";
    startPauseButton.textContent = "Resume";
  }

  if (gameState === "playing") {
    startPauseButton.textContent = "Pause";
  }

  if (gameState === "game-over") {
    overlayTitle.textContent = "Game over";
    overlayText.textContent = "Press Restart, Space, or Enter to try again.";
    startPauseButton.textContent = "Start";
  }
}

function draw() {
  context.fillStyle = "#11161b";
  context.fillRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  drawFood();
  drawSnake();
}

function drawGrid() {
  context.strokeStyle = "rgba(255, 255, 255, 0.045)";
  context.lineWidth = 1;

  for (let index = 1; index < tileCount; index += 1) {
    const position = index * gridSize;
    context.beginPath();
    context.moveTo(position, 0);
    context.lineTo(position, canvas.height);
    context.stroke();

    context.beginPath();
    context.moveTo(0, position);
    context.lineTo(canvas.width, position);
    context.stroke();
  }
}

function drawSnake() {
  snake.forEach((segment, index) => {
    context.fillStyle = index === 0 ? "#b8ffd6" : "#6ee7a8";
    roundRect(segment.x * gridSize + 2, segment.y * gridSize + 2, gridSize - 4, gridSize - 4, 5);
  });
}

function drawFood() {
  const centerX = food.x * gridSize + gridSize / 2;
  const centerY = food.y * gridSize + gridSize / 2;

  context.fillStyle = "#ff6b6b";
  context.beginPath();
  context.arc(centerX, centerY, gridSize * 0.36, 0, Math.PI * 2);
  context.fill();
}

function roundRect(x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.fill();
}

function changeDirection(key) {
  const requestedDirection = directions[key];

  if (!requestedDirection) {
    return false;
  }

  const isOppositeDirection =
    requestedDirection.x + direction.x === 0 && requestedDirection.y + direction.y === 0;

  if (!isOppositeDirection) {
    nextDirection = requestedDirection;
  }

  if (gameState === "ready") {
    startGame();
  }

  return true;
}

document.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

  if (changeDirection(key)) {
    event.preventDefault();
    return;
  }

  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    toggleStartPause();
  }
});

startPauseButton.addEventListener("click", toggleStartPause);
restartButton.addEventListener("click", restartGame);

highScore = loadHighScore();
resetGame();
