"use strict";

// Difficulty settings
const difficulties = {
  easy: {
    goal: 60,
    time: 60,
    spawnSpeed: 1200,
    itemLife: 1800,
    lives: 5,
    description: "Easy Mode: Reach 60 points in 60 seconds."
  },
  normal: {
    goal: 100,
    time: 45,
    spawnSpeed: 900,
    itemLife: 1400,
    lives: 3,
    description: "Normal Mode: Reach 100 points in 45 seconds."
  },
  hard: {
    goal: 140,
    time: 30,
    spawnSpeed: 650,
    itemLife: 1000,
    lives: 2,
    description: "Hard Mode: Reach 140 points in 30 seconds."
  }
};

// Game variables
let currentMode = "normal";
let score = 0;
let timeLeft = difficulties[currentMode].time;
let lives = difficulties[currentMode].lives;
let goal = difficulties[currentMode].goal;
let gameRunning = false;
let gameTimer;
let spawnTimer;

// Milestone messages LevelUp
const milestones = [
  {
    score: 25,
    message: "Great start! Every drop counts."
  },
  {
    score: 50,
    message: "Halfway energy! Keep collecting clean water."
  },
  {
    score: 75,
    message: "You're making a real impact!"
  },
  {
    score: 100,
    message: "Amazing work! Clean water changes lives."
  }
];

let shownMilestones = [];

// DOM elements
const scoreDisplay = document.querySelector("#score");
const timerDisplay = document.querySelector("#timer");
const livesDisplay = document.querySelector("#lives");
const goalDisplay = document.querySelector("#goal");
const messageDisplay = document.querySelector("#message");
const milestoneDisplay = document.querySelector("#milestoneMessage");
const gameArea = document.querySelector("#gameArea");
const startBtn = document.querySelector("#startBtn");
const resetBtn = document.querySelector("#resetBtn");
const difficultyInfo = document.querySelector("#difficultyInfo");
const difficultyButtons = document.querySelectorAll(".difficulty-btn");

// Difficulty buttons
difficultyButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    if (gameRunning) {
      return;
    }

    currentMode = button.dataset.mode;

    difficultyButtons.forEach(function (btn) {
      btn.classList.remove("selected");
    });

    button.classList.add("selected");
    setDifficulty();
  });
});

// Start and reset buttons
startBtn.addEventListener("click", startGame);
resetBtn.addEventListener("click", resetGame);

// Set difficulty values
function setDifficulty() {
  goal = difficulties[currentMode].goal;
  timeLeft = difficulties[currentMode].time;
  lives = difficulties[currentMode].lives;

  difficultyInfo.textContent = difficulties[currentMode].description;

  updateDisplay();
}

// Start game
function startGame() {
  if (gameRunning) {
    return;
  }

  resetGameValues();

  gameRunning = true;
  messageDisplay.textContent = "Collect clean water! Avoid polluted water.";
  milestoneDisplay.textContent = "";

  gameTimer = setInterval(updateTimer, 1000);
  spawnTimer = setInterval(createGameItem, difficulties[currentMode].spawnSpeed);

  createGameItem();
}

// Reset game
function resetGame() {
  clearInterval(gameTimer);
  clearInterval(spawnTimer);

  gameRunning = false;
  resetGameValues();

  gameArea.innerHTML = '<p class="game-placeholder">Game items will appear here.</p>';
  messageDisplay.textContent = "Choose a difficulty and press Start Game!";
  milestoneDisplay.textContent = "";
}

// Reset values
function resetGameValues() {
  score = 0;
  timeLeft = difficulties[currentMode].time;
  lives = difficulties[currentMode].lives;
  goal = difficulties[currentMode].goal;
  shownMilestones = [];

  updateDisplay();
}

// Update timer
function updateTimer() {
  timeLeft--;
  updateDisplay();

  if (timeLeft <= 0) {
    endGame(false);
  }
}

// Create clickable game item
function createGameItem() {
  if (!gameRunning) {
    return;
  }

  const placeholder = document.querySelector(".game-placeholder");

  if (placeholder) {
    placeholder.remove();
  }

  const item = document.createElement("div");
  item.classList.add("game-item");

  const itemType = getRandomItemType();

  item.dataset.type = itemType.type;
  item.dataset.points = itemType.points;
  item.textContent = itemType.symbol;

  const maxX = gameArea.clientWidth - 55;
  const maxY = gameArea.clientHeight - 55;

  item.style.left = Math.random() * maxX + "px";
  item.style.top = Math.random() * maxY + "px";

  item.addEventListener("click", function () {
    handleItemClick(item);
  });

  gameArea.appendChild(item);

  setTimeout(function () {
    if (item.parentElement && gameRunning) {
      item.remove();
    }
  }, difficulties[currentMode].itemLife);
}

// Random item type
function getRandomItemType() {
  const randomNumber = Math.random();

  if (randomNumber < 0.45) {
    return {
      type: "drop",
      symbol: "💧",
      points: 10
    };
  } else if (randomNumber < 0.75) {
    return {
      type: "can",
      symbol: "🟨",
      points: 20
    };
  } else {
    return {
      type: "polluted",
      symbol: "🦠",
      points: -15
    };
  }
}

// Handle clicking an item
function handleItemClick(item) {
  const type = item.dataset.type;
  const points = Number(item.dataset.points);

  if (type === "polluted") {
    score += points;
    lives--;
    playSound("bad");
    messageDisplay.textContent = "Oh no! Polluted water lowers your score and costs a life.";
  } else {
    score += points;
    playSound("good");

    if (type === "drop") {
      messageDisplay.textContent = "Nice! You collected a clean water drop.";
    } else {
      messageDisplay.textContent = "Great! You collected a jerry can for extra points.";
    }
  }

  if (score < 0) {
    score = 0;
  }

  item.remove();

  checkMilestones();
  updateDisplay();

  if (score >= goal) {
    endGame(true);
  }

  if (lives <= 0) {
    endGame(false);
  }
}

// Update score, time, lives, and goal
function updateDisplay() {
  scoreDisplay.textContent = score;
  timerDisplay.textContent = timeLeft;
  livesDisplay.textContent = lives;
  goalDisplay.textContent = goal;
}

// Check milestone messages
function checkMilestones() {
  milestones.forEach(function (milestone) {
    if (score >= milestone.score && !shownMilestones.includes(milestone.score)) {
      milestoneDisplay.textContent = milestone.message;
      shownMilestones.push(milestone.score);
    }
  });
}

// End game
function endGame(playerWon) {
  clearInterval(gameTimer);
  clearInterval(spawnTimer);

  gameRunning = false;

  const items = document.querySelectorAll(".game-item");

  items.forEach(function (item) {
    item.remove();
  });

  if (playerWon) {
    playSound("win");
    messageDisplay.textContent = "You win! You helped bring clean water closer to communities in need.";
  } else {
    playSound("bad");
    messageDisplay.textContent = "Game over! Try again and collect more clean water.";
  }
}

// Simple sound effects with JavaScript
function playSound(type) {
  const audioContext = new AudioContext();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  if (type === "good") {
    oscillator.frequency.value = 700;
  } else if (type === "bad") {
    oscillator.frequency.value = 180;
  } else if (type === "win") {
    oscillator.frequency.value = 900;
  }

  gainNode.gain.value = 0.08;

  oscillator.start();

  setTimeout(function () {
    oscillator.stop();
  }, 120);
}

// Load normal mode when page first opens
setDifficulty();