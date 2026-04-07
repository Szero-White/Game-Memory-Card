const cardSet = [
  { id: "ball", label: "Ball" },
  { id: "music", label: "Music" },
  { id: "crown", label: "Crown" },
  { id: "game", label: "Game" },
  { id: "rocket", label: "Rocket" },
  { id: "gift", label: "Gift" },
  { id: "fire", label: "Fire" },
  { id: "star", label: "Star" }
];

const board = document.getElementById("gameBoard");
const movesEl = document.getElementById("moves");
const matchedEl = document.getElementById("matched");
const timeEl = document.getElementById("time");
const scoreEl = document.getElementById("score");
const restartBtn = document.getElementById("restartBtn");
const winDialog = document.getElementById("winDialog");
const winText = document.getElementById("winText");
const playAgainBtn = document.getElementById("playAgainBtn");

let cards = [];
let openedCards = [];
let matchedCount = 0;
let moves = 0;
let score = 1000;
let lockBoard = false;
let timer = null;
let seconds = 0;

function shuffle(arr) {
  const next = [...arr];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function formatTime(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const s = String(totalSeconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function startTimer() {
  if (timer) {
    return;
  }
  timer = setInterval(() => {
    seconds += 1;
    timeEl.textContent = formatTime(seconds);
    score = Math.max(100, score - 2);
    scoreEl.textContent = score;
  }, 1000);
}

function stopTimer() {
  clearInterval(timer);
  timer = null;
}

function updateStats() {
  movesEl.textContent = moves;
  matchedEl.textContent = `${matchedCount} / ${cardSet.length}`;
  scoreEl.textContent = score;
}

function getIconSvg(iconId) {
  const base = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const map = {
    ball: `<svg ${base}><circle cx="12" cy="12" r="9"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/><path d="M3 12h18"/></svg>`,
    music: `<svg ${base}><path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>`,
    crown: `<svg ${base}><path d="m3 8 5 5 4-7 4 7 5-5-2 11H5z"/></svg>`,
    game: `<svg ${base}><rect x="3" y="8" width="18" height="10" rx="5"/><path d="M8 13h4"/><path d="M10 11v4"/><circle cx="16.5" cy="12.5" r="1"/><circle cx="18.5" cy="14.5" r="1"/></svg>`,
    rocket: `<svg ${base}><path d="M5 19c3-1 5-3 6-6l4-4c2-2 3-5 3-8-3 0-6 1-8 3l-4 4c-3 1-5 3-6 6l3 2z"/><path d="M14 10l-2-2"/></svg>`,
    gift: `<svg ${base}><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13"/><path d="M3 12h18"/><path d="M12 8c-2-1-3-2-3-3a2 2 0 0 1 4 0v3"/><path d="M12 8c2-1 3-2 3-3a2 2 0 0 0-4 0v3"/></svg>`,
    fire: `<svg ${base}><path d="M12 3c2 3 4 4 4 8a4 4 0 1 1-8 0c0-2 1-4 4-8z"/><path d="M12 13a2 2 0 1 1-2 2"/></svg>`,
    star: `<svg ${base}><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17l-5.5 3.2 1-6.2L3 9.6l6.2-.9z"/></svg>`
  };

  return map[iconId] || map.star;
}

function createCard(cardData, index) {
  const button = document.createElement("button");
  button.className = "card";
  button.type = "button";
  button.dataset.cardId = cardData.id;
  button.dataset.index = String(index);
  button.style.animationDelay = `${index * 40}ms`;
  button.innerHTML = `
    <span class="card-face card-back">CARD</span>
    <span class="card-face card-front" aria-hidden="true">
      <span class="card-icon" role="img" aria-label="${cardData.label}">${getIconSvg(cardData.id)}</span>
    </span>
  `;

  button.addEventListener("click", () => onCardClick(button));
  return button;
}

function resetState() {
  openedCards = [];
  matchedCount = 0;
  moves = 0;
  score = 1000;
  lockBoard = false;
  seconds = 0;
  stopTimer();
  timeEl.textContent = "00:00";
  updateStats();
}

function buildBoard() {
  resetState();
  board.innerHTML = "";
  const pairData = shuffle([...cardSet, ...cardSet]);
  cards = pairData.map((cardData, index) => createCard(cardData, index));
  cards.forEach((card) => board.append(card));
}

function markWin() {
  stopTimer();
  const bonus = Math.max(0, 300 - moves * 4);
  const finalScore = score + bonus;
  winText.textContent = `Ban da hoan thanh trong ${formatTime(seconds)} voi ${moves} nuoc di. Tong diem: ${finalScore}.`;
  winDialog.showModal();
}

function checkMatch() {
  const [first, second] = openedCards;
  if (!first || !second) {
    return;
  }

  moves += 1;
  score = Math.max(100, score - 8);

  if (first.dataset.cardId === second.dataset.cardId) {
    first.classList.add("is-matched");
    second.classList.add("is-matched");
    first.disabled = true;
    second.disabled = true;
    openedCards = [];
    matchedCount += 1;
    lockBoard = false;
    updateStats();

    if (matchedCount === cardSet.length) {
      markWin();
    }
    return;
  }

  updateStats();

  setTimeout(() => {
    first.classList.remove("is-flipped");
    second.classList.remove("is-flipped");
    openedCards = [];
    lockBoard = false;
  }, 680);
}

function onCardClick(card) {
  if (lockBoard || card.classList.contains("is-flipped") || card.classList.contains("is-matched")) {
    return;
  }

  if (!timer) {
    startTimer();
  }

  card.classList.add("is-flipped");
  openedCards.push(card);

  if (openedCards.length === 2) {
    lockBoard = true;
    checkMatch();
  }
}

restartBtn.addEventListener("click", buildBoard);
playAgainBtn.addEventListener("click", () => {
  winDialog.close();
  buildBoard();
});

buildBoard();
