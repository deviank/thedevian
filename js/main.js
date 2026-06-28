const arena = document.getElementById("arena");
const target = document.getElementById("target");
const startBtn = document.getElementById("startBtn");
const statusText = document.getElementById("status");

const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const comboEl = document.getElementById("combo");
const livesEl = document.getElementById("lives");
const timeEl = document.getElementById("time");

let bestScore = Number(localStorage.getItem("neonTapBest")) || 0;
let score = 0;
let combo = 0;
let lives = 3;
let timeLeft = 20;
let rushActive = false;
let hopDelay = 1300;
let hopTimer = null;
let clockTimer = null;
let orbAlive = false;

bestEl.textContent = bestScore;
target.classList.add("hidden");

function updateHud() {
  scoreEl.textContent = score;
  comboEl.textContent = combo;
  livesEl.textContent = lives;
  timeEl.textContent = timeLeft.toFixed(1);
}

function setStatus(message) {
  statusText.textContent = message;
}

function randomPosition() {
  const rect = arena.getBoundingClientRect();
  const padding = 40;
  const x = padding + Math.random() * Math.max(30, rect.width - padding * 2);
  const y = padding + Math.random() * Math.max(30, rect.height - padding * 2);
  target.style.left = `${x}px`;
  target.style.top = `${y}px`;
}

function updateBest() {
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("neonTapBest", String(bestScore));
    bestEl.textContent = bestScore;
  }
}

function endRush(reason) {
  rushActive = false;
  orbAlive = false;
  target.classList.add("hidden");
  clearTimeout(hopTimer);
  clearInterval(clockTimer);
  updateBest();
  startBtn.textContent = "Play Again";
  setStatus(`${reason} Final score: ${score}.`);
}

function loseLife() {
  lives -= 1;
  combo = 0;
  updateHud();
  if (lives <= 0) {
    endRush("Out of lives.");
  }
}

function placeOrb() {
  if (!rushActive) {
    return;
  }
  orbAlive = true;
  target.classList.remove("hidden");
  randomPosition();
}

function scheduleHop() {
  clearTimeout(hopTimer);
  hopTimer = setTimeout(() => {
    if (!rushActive) {
      return;
    }
    if (orbAlive) {
      loseLife();
      if (!rushActive) {
        return;
      }
      setStatus("Too slow. Catch the next one!");
    }
    placeOrb();
    scheduleHop();
  }, hopDelay);
}

function startRush() {
  clearTimeout(hopTimer);
  clearInterval(clockTimer);

  score = 0;
  combo = 0;
  lives = 3;
  timeLeft = 20;
  hopDelay = 1300;
  rushActive = true;
  orbAlive = false;

  updateHud();
  setStatus("Rush started. Tap fast.");
  startBtn.textContent = "Restart";

  placeOrb();
  scheduleHop();

  clockTimer = setInterval(() => {
    timeLeft -= 0.1;
    if (timeLeft <= 0) {
      timeLeft = 0;
      updateHud();
      endRush("Time up.");
      return;
    }
    updateHud();
  }, 100);
}

target.addEventListener("click", (event) => {
  event.stopPropagation();
  if (!rushActive || !orbAlive) {
    return;
  }

  orbAlive = false;
  combo += 1;

  const burst = 8 + combo * 2;
  score += burst;
  timeLeft = Math.min(30, timeLeft + 0.7);
  hopDelay = Math.max(360, hopDelay - 24);

  updateBest();
  updateHud();
  setStatus(`+${burst} points. Combo x${combo}.`);

  placeOrb();
  scheduleHop();
});

arena.addEventListener("click", () => {
  if (!rushActive) {
    return;
  }
  combo = 0;
  score = Math.max(0, score - 3);
  updateHud();
  setStatus("Missed click. Keep your rhythm.");
});

startBtn.addEventListener("click", startRush);
updateHud();
