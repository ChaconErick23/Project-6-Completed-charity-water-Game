// Project 5: Clean Water Quest
// This prototype focuses on core game mechanics:
// clicking, score tracking, timer updates, obstacles, reset, and win celebration.

const tiles = document.querySelectorAll(".tile");
const scoreDisplay = document.querySelector("#score");
const timerDisplay = document.querySelector("#timer");
const goalDisplay = document.querySelector("#goal");
const progressFill = document.querySelector("#progress-fill");
const progressPercent = document.querySelector("#progress-percent");
const message = document.querySelector("#message");
const startButton = document.querySelector("#start-btn");
const resetButton = document.querySelector("#reset-btn");
const confettiContainer = document.querySelector("#confetti-container");

const gameSettings = {
  goal: 100,
  startTime: 30,
  spawnSpeed: 850,
  jerryCanPoints: 10,
  waterDropPoints: 5,
  dirtyWaterPenalty: 8
};

let score = 0;
let timeLeft = gameSettings.startTime;
let gameRunning = false;
let spawnInterval;
let timerInterval;
let nextMilestone = 30;
let winCelebrated = false;

goalDisplay.textContent = gameSettings.goal;
resetBoard();

startButton.addEventListener("click", startGame);
resetButton.addEventListener("click", resetGame);

tiles.forEach((tile) => {
  tile.addEventListener("click", () => handleTileClick(tile));
});

function startGame() {
  resetGame(false);

  gameRunning = true;
  startButton.disabled = true;
  startButton.textContent = "Game Running...";

  setMessage("Go! Collect clean water before time runs out.", "");

  spawnRound();

  spawnInterval = setInterval(spawnRound, gameSettings.spawnSpeed);
  timerInterval = setInterval(updateTimer, 1000);
}

function handleTileClick(tile) {
  if (!gameRunning) {
    setMessage("Press Start Game before clicking tiles.", "warning");
    return;
  }

  if (tile.classList.contains("can")) {
    score += gameSettings.jerryCanPoints;
    setMessage(
      `Nice! +${gameSettings.jerryCanPoints} points for collecting a jerry can.`,
      ""
    );
    clearTile(tile);
  } else if (tile.classList.contains("drop")) {
    score += gameSettings.waterDropPoints;
    setMessage(
      `Great! +${gameSettings.waterDropPoints} points for clean water.`,
      ""
    );
    clearTile(tile);
  } else if (tile.classList.contains("dirty")) {
    score = Math.max(0, score - gameSettings.dirtyWaterPenalty);
    setMessage(
      `Careful! Polluted water is -${gameSettings.dirtyWaterPenalty} points.`,
      "warning"
    );
    clearTile(tile);
  } else {
    setMessage("That tile is empty. Wait for a clean water item to appear.", "warning");
  }

  updateScoreAndProgress();
  checkMilestones();
}

function spawnRound() {
  resetBoard();

  const cleanTileIndex = getRandomTileIndex();
  const cleanType = Math.random() < 0.7 ? "can" : "drop";

  setTileType(tiles[cleanTileIndex], cleanType);

  // LevelUp challenge:
  // Polluted water appears sometimes and reduces the player's score.
  if (Math.random() < 0.55) {
    let dirtyTileIndex = getRandomTileIndex();

    while (dirtyTileIndex === cleanTileIndex) {
      dirtyTileIndex = getRandomTileIndex();
    }

    setTileType(tiles[dirtyTileIndex], "dirty");
  }
}

function setTileType(tile, type) {
  tile.className = `tile ${type} pop`;

  if (type === "can") {
    tile.innerHTML = `
      <img
        src="img/water-can-transparent.png"
        alt="Yellow charity: water jerry can"
        class="tile-image"
      />
    `;

    tile.setAttribute(
      "aria-label",
      `Jerry can, worth ${gameSettings.jerryCanPoints} points`
    );
  } else if (type === "drop") {
    tile.innerHTML = "";

    tile.setAttribute(
      "aria-label",
      `Clean water drop, worth ${gameSettings.waterDropPoints} points`
    );
  } else if (type === "dirty") {
    tile.innerHTML = "";

    tile.setAttribute(
      "aria-label",
      `Polluted water, minus ${gameSettings.dirtyWaterPenalty} points`
    );
  }

  setTimeout(() => tile.classList.remove("pop"), 300);
}

function clearTile(tile) {
  tile.className = "tile";
  tile.innerHTML = "";
  tile.setAttribute("aria-label", "empty tile");
}

function resetBoard() {
  tiles.forEach((tile) => clearTile(tile));
}

function getRandomTileIndex() {
  return Math.floor(Math.random() * tiles.length);
}

function updateTimer() {
  timeLeft -= 1;
  timerDisplay.textContent = timeLeft;

  if (timeLeft <= 5 && timeLeft > 0) {
    setMessage(`Hurry! Only ${timeLeft} seconds left.`, "warning");
  }

  if (timeLeft <= 0) {
    endGame(false);
  }
}

function updateScoreAndProgress() {
  scoreDisplay.textContent = score;

  const progress = Math.min(100, Math.round((score / gameSettings.goal) * 100));

  progressFill.style.width = `${progress}%`;
  progressPercent.textContent = `${progress}%`;
}

function checkMilestones() {
  if (score >= nextMilestone && score < gameSettings.goal) {
    setMessage(`Milestone reached: ${score} points! Keep going.`, "win");
    nextMilestone += 30;
  }

  if (score >= gameSettings.goal && !winCelebrated) {
    winCelebrated = true;
    endGame(true);
  }
}

function endGame(playerWon) {
  gameRunning = false;

  clearInterval(spawnInterval);
  clearInterval(timerInterval);
  resetBoard();

  startButton.disabled = false;
  startButton.textContent = "Play Again";

  if (playerWon || score >= gameSettings.goal) {
    setMessage(
      `You won with ${score} points! Clean water goal complete.`,
      "win"
    );
    launchConfetti();
  } else {
    setMessage(
      `Time is up! You scored ${score}. Try again to reach ${gameSettings.goal}.`,
      "warning"
    );
  }
}

function resetGame(showReadyMessage = true) {
  clearInterval(spawnInterval);
  clearInterval(timerInterval);

  score = 0;
  timeLeft = gameSettings.startTime;
  gameRunning = false;
  nextMilestone = 30;
  winCelebrated = false;

  scoreDisplay.textContent = score;
  timerDisplay.textContent = timeLeft;
  progressFill.style.width = "0%";
  progressPercent.textContent = "0%";

  startButton.disabled = false;
  startButton.textContent = "Start Game";

  confettiContainer.innerHTML = "";

  resetBoard();

  if (showReadyMessage) {
    setMessage("Game reset. Press Start Game to try again.", "");
  }
}

function setMessage(text, type) {
  message.textContent = text;
  message.className = "message";

  if (type === "win") {
    message.classList.add("win");
  }

  if (type === "warning") {
    message.classList.add("warning");
  }
}

function launchConfetti() {
  confettiContainer.innerHTML = "";

  for (let i = 0; i < 80; i += 1) {
    const piece = document.createElement("span");

    piece.classList.add("confetti-piece");
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDelay = `${Math.random() * 0.6}s`;
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;

    confettiContainer.appendChild(piece);
  }

  setTimeout(() => {
    confettiContainer.innerHTML = "";
  }, 3200);
}