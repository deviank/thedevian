const ROUND_SECONDS = 30;
const BEST_SCORE_KEY = "bop-bloom-best-score";
const SPARK_COLORS = ["#ff4fd8", "#ffc857", "#55f7ff", "#7cff6b", "#ffffff"];

const scoreEl = document.getElementById("score");
const comboEl = document.getElementById("combo");
const timeEl = document.getElementById("time");
const bestScoreEl = document.getElementById("best-score");
const playfield = document.getElementById("playfield");
const bloom = document.getElementById("bloom");
const toast = document.getElementById("toast");
const startButton = document.getElementById("start-button");
const resetButton = document.getElementById("reset-button");

let score = 0;
let combo = 1;
let streak = 0;
let timeLeft = ROUND_SECONDS;
let isPlaying = false;
let roundTimer = null;
let bestScore = Number(localStorage.getItem(BEST_SCORE_KEY)) || 0;

bestScoreEl.textContent = bestScore;

function updateStats() {
  scoreEl.textContent = score;
  comboEl.textContent = `x${combo}`;
  timeEl.textContent = timeLeft;
}

function showToast(message, shouldHide = false) {
  toast.textContent = message;
  toast.classList.toggle("is-hidden", shouldHide);
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function moveBloom() {
  const fieldRect = playfield.getBoundingClientRect();
  const size = randomBetween(58, 122);
  const pad = size / 2 + 12;
  const x = randomBetween(pad, Math.max(pad, fieldRect.width - pad));
  const y = randomBetween(pad, Math.max(pad, fieldRect.height - pad));

  bloom.style.setProperty("--size", `${size}px`);
  bloom.style.setProperty("--x", `${x}px`);
  bloom.style.setProperty("--y", `${y}px`);
}

function createScorePop(points) {
  const pop = document.createElement("div");
  pop.className = "pop";
  pop.textContent = `+${points}`;
  pop.style.left = bloom.style.getPropertyValue("--x");
  pop.style.top = bloom.style.getPropertyValue("--y");
  playfield.appendChild(pop);
  pop.addEventListener("animationend", () => pop.remove(), { once: true });
}

function createSparks() {
  const x = bloom.style.getPropertyValue("--x");
  const y = bloom.style.getPropertyValue("--y");

  for (let index = 0; index < 14; index += 1) {
    const spark = document.createElement("span");
    const angle = randomBetween(0, Math.PI * 2);
    const distance = randomBetween(46, 148);

    spark.className = "spark";
    spark.style.left = x;
    spark.style.top = y;
    spark.style.setProperty(
      "--spark-color",
      SPARK_COLORS[index % SPARK_COLORS.length],
    );
    spark.style.setProperty("--spark-x", `${Math.cos(angle) * distance}px`);
    spark.style.setProperty("--spark-y", `${Math.sin(angle) * distance}px`);

    playfield.appendChild(spark);
    spark.addEventListener("animationend", () => spark.remove(), { once: true });
  }
}

function endRound() {
  isPlaying = false;
  clearInterval(roundTimer);
  roundTimer = null;
  bloom.classList.remove("is-ready");
  startButton.textContent = "Play again";

  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem(BEST_SCORE_KEY, String(bestScore));
    bestScoreEl.textContent = bestScore;
    showToast(`New best: ${bestScore}!`);
    return;
  }

  showToast(`Round over. You scored ${score}.`);
}

function tick() {
  timeLeft -= 1;
  updateStats();

  if (timeLeft <= 0) {
    endRound();
  }
}

function startRound() {
  score = 0;
  combo = 1;
  streak = 0;
  timeLeft = ROUND_SECONDS;
  isPlaying = true;

  clearInterval(roundTimer);
  roundTimer = setInterval(tick, 1000);

  updateStats();
  moveBloom();
  bloom.classList.add("is-ready");
  bloom.focus({ preventScroll: true });
  startButton.textContent = "Restart";
  showToast("Go!", true);
}

function bopBloom(event) {
  event.stopPropagation();

  if (!isPlaying) {
    startRound();
    return;
  }

  streak += 1;
  combo = Math.min(12, 1 + Math.floor(streak / 4));

  const points = 10 * combo;
  score += points;

  createScorePop(points);
  createSparks();
  moveBloom();
  updateStats();
}

function missBloom() {
  if (!isPlaying) {
    return;
  }

  streak = 0;
  combo = 1;
  score = Math.max(0, score - 5);
  showToast("Miss! Combo reset.", false);
  setTimeout(() => {
    if (isPlaying) {
      showToast("Miss! Combo reset.", true);
    }
  }, 450);
  updateStats();
}

function resetBestScore() {
  bestScore = 0;
  localStorage.removeItem(BEST_SCORE_KEY);
  bestScoreEl.textContent = bestScore;
  showToast("Best score reset.");
}

bloom.addEventListener("click", bopBloom);
playfield.addEventListener("click", missBloom);
startButton.addEventListener("click", startRound);
resetButton.addEventListener("click", resetBestScore);

document.addEventListener("keydown", (event) => {
  if (event.code !== "Space" && event.code !== "Enter") {
    return;
  }

  if (event.target.closest("#start-button, #reset-button")) {
    return;
  }

  event.preventDefault();
  bopBloom(event);
});

window.addEventListener("resize", () => {
  if (isPlaying) {
    moveBloom();
  }
});

updateStats();
