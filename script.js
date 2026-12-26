const QUESTION_BANK = [
  {
    category: "CRICKET",
    question: "Who holds the record for the highest individual score in Men's ODI cricket (264)?",
    options: ["Virat Kohli", "Rohit Sharma", "Martin Guptill", "Virender Sehwag"],
    answer: 1
  },
  {
    category: "CODING",
    question: "Which JavaScript method converts a JSON string into a native JavaScript object?",
    options: ["JSON.stringify()", "JSON.parse()", "JSON.toObject()", "JSON.decode()"],
    answer: 1
  },
  {
    category: "ANIME",
    question: "In Attack on Titan, what is the name of Levi Ackerman's elite squad?",
    options: ["Special Operations Squad", "Garrison Vanguard", "Royal Guard", "Black Bulls"],
    answer: 0
  },
  {
    category: "BOLLYWOOD",
    question: "Which film featured the iconic dialogue 'Mogambo khush hua'?",
    options: ["Sholay", "Mr. India", "Deewaar", "Don"],
    answer: 1
  },
  {
    category: "TECH",
    question: "What does HTTP status code 429 indicate?",
    options: ["Page Not Found", "Too Many Requests", "Unauthorized Access", "Bad Gateway"],
    answer: 1
  },
  {
    category: "CRICKET",
    question: "Which bowler has taken the most wickets in Test cricket history (800)?",
    options: ["Shane Warne", "James Anderson", "Muttiah Muralitharan", "Anil Kumble"],
    answer: 2
  },
  {
    category: "ANIME",
    question: "What is the name of Naruto Uzumaki's signature wind-style rasengan technique?",
    options: ["Chidori", "Rasenshuriken", "Getsuga Tensho", "Kamehameha"],
    answer: 1
  },
  {
    category: "CODING",
    question: "In CSS, which property creates space inside an element's border?",
    options: ["margin", "gap", "padding", "outline"],
    answer: 2
  },
  {
    category: "GENERAL KNOWLEDGE",
    question: "Which planet in our solar system has the shortest day (about 10 hours)?",
    options: ["Mercury", "Mars", "Jupiter", "Neptune"],
    answer: 2
  },
  {
    category: "BOLLYWOOD",
    question: "Who composed the Oscar-winning song 'Jai Ho' for Slumdog Millionaire?",
    options: ["Pritam", "A.R. Rahman", "Amit Trivedi", "Shankar-Ehsaan-Loy"],
    answer: 1
  },
  {
    category: "TECH",
    question: "Which Git command downloads commits and refs from a remote repository without merging?",
    options: ["git pull", "git fetch", "git clone", "git sync"],
    answer: 1
  },
  {
    category: "CRICKET",
    question: "In which year did India win its first ICC Men's T20 World Cup?",
    options: ["2007", "2011", "2013", "2024"],
    answer: 0
  }
];

const TOTAL_QUESTIONS = 10;
const TIME_PER_QUESTION = 15;
const RING_CIRCUMFERENCE = 150.8;

// DOM Elements
const startScreen = document.getElementById("startScreen");
const quizScreen = document.getElementById("quizScreen");
const resultScreen = document.getElementById("resultScreen");

const startHighScore = document.getElementById("startHighScore");
const startBestStreak = document.getElementById("startBestStreak");
const startBtn = document.getElementById("startBtn");

const qCurrent = document.getElementById("qCurrent");
const timerWrap = document.getElementById("timerWrap");
const ringProgress = document.getElementById("ringProgress");
const timerText = document.getElementById("timerText");
const liveScore = document.getElementById("liveScore");
const progressSegments = document.getElementById("progressSegments");

const questionCard = document.getElementById("questionCard");
const categoryTag = document.getElementById("categoryTag");
const streakBadge = document.getElementById("streakBadge");
const questionText = document.getElementById("questionText");
const optionsGrid = document.getElementById("optionsGrid");

const feedbackNote = document.getElementById("feedbackNote");
const nextBtn = document.getElementById("nextBtn");

const newRecordBadge = document.getElementById("newRecordBadge");
const rankTag = document.getElementById("rankTag");
const finalScoreDisplay = document.getElementById("finalScoreDisplay");
const accuracyText = document.getElementById("accuracyText");
const statCorrect = document.getElementById("statCorrect");
const statWrong = document.getElementById("statWrong");
const statBest = document.getElementById("statBest");
const reviewList = document.getElementById("reviewList");
const restartBtn = document.getElementById("restartBtn");

// Game State
let activeQuestions = [];
let currentIndex = 0;
let score = 0;
let correctCount = 0;
let streak = 0;
let maxSessionStreak = 0;
let timeLeft = TIME_PER_QUESTION;
let timerInterval = null;
let isAnswered = false;
let sessionHistory = [];

// Load saved records
let savedHighScore = Number(localStorage.getItem("rapidFireHighScore") || 0);
let savedBestStreak = Number(localStorage.getItem("rapidFireBestStreak") || 0);

function updateStartRecords() {
  startHighScore.textContent = savedHighScore + " PTS";
  startBestStreak.textContent = savedBestStreak + "x";
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function switchScreen(target) {
  [startScreen, quizScreen, resultScreen].forEach((s) => s.classList.remove("active"));
  target.classList.add("active");
}

function buildSegments() {
  progressSegments.innerHTML = "";
  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
    const seg = document.createElement("div");
    seg.className = "seg";
    progressSegments.appendChild(seg);
  }
}

function startGame() {
  activeQuestions = shuffleArray(QUESTION_BANK).slice(0, TOTAL_QUESTIONS);
  currentIndex = 0;
  score = 0;
  correctCount = 0;
  streak = 0;
  maxSessionStreak = 0;
  sessionHistory = [];

  liveScore.textContent = "0";
  buildSegments();
  switchScreen(quizScreen);
  loadQuestion();
}

function loadQuestion() {
  clearInterval(timerInterval);
  isAnswered = false;
  timeLeft = TIME_PER_QUESTION;

  const currentQ = activeQuestions[currentIndex];
  const segments = progressSegments.querySelectorAll(".seg");
  segments[currentIndex].classList.add("current");

  // Re-trigger card entrance animation
  questionCard.classList.remove("slide-in");
  void questionCard.offsetWidth;
  questionCard.classList.add("slide-in");

  qCurrent.textContent = String(currentIndex + 1).padStart(2, "0");
  categoryTag.textContent = currentQ.category;
  questionText.textContent = currentQ.question;

  if (streak >= 2) {
    streakBadge.textContent = "🔥 " + streak + "x STREAK";
    streakBadge.classList.remove("hidden");
  } else {
    streakBadge.classList.add("hidden");
  }

  feedbackNote.textContent = "Select an answer before time runs out";
  feedbackNote.className = "feedback-note";
  nextBtn.classList.add("hidden");

  // Render Options
  optionsGrid.innerHTML = "";
  const letters = ["A", "B", "C", "D"];

  currentQ.options.forEach((optText, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-btn";

    const keySpan = document.createElement("span");
    keySpan.className = "opt-key";
    keySpan.textContent = letters[idx];

    const labelSpan = document.createElement("span");
    labelSpan.className = "opt-label";
    labelSpan.textContent = optText;

    btn.appendChild(keySpan);
    btn.appendChild(labelSpan);
    btn.addEventListener("click", () => handleAnswer(idx));
    optionsGrid.appendChild(btn);
  });

  updateTimerVisual();
  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerVisual();
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      handleTimeout();
    }
  }, 1000);
}

function updateTimerVisual() {
  timerText.textContent = timeLeft;
  const ratio = Math.max(0, timeLeft / TIME_PER_QUESTION);
  const offset = RING_CIRCUMFERENCE * (1 - ratio);
  ringProgress.style.strokeDashoffset = offset;

  if (timeLeft <= 5) {
    timerWrap.classList.add("danger");
  } else {
    timerWrap.classList.remove("danger");
  }
}

function handleAnswer(selectedIndex) {
  if (isAnswered) return;
  isAnswered = true;
  clearInterval(timerInterval);
  timerWrap.classList.remove("danger");

  const currentQ = activeQuestions[currentIndex];
  const buttons = optionsGrid.querySelectorAll(".option-btn");
  const segments = progressSegments.querySelectorAll(".seg");
  const isCorrect = selectedIndex === currentQ.answer;

  buttons.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === currentQ.answer) {
      btn.classList.add("correct");
    } else if (idx === selectedIndex) {
      btn.classList.add("wrong");
    } else {
      btn.classList.add("dimmed");
    }
  });

  segments[currentIndex].classList.remove("current");

  if (isCorrect) {
    correctCount++;
    streak++;
    if (streak > maxSessionStreak) maxSessionStreak = streak;

    // Base 100 pts + speed bonus (up to 45 pts)
    const speedBonus = timeLeft * 3;
    const earned = 100 + speedBonus;
    score += earned;

    liveScore.textContent = score;
    liveScore.classList.remove("pop");
    void liveScore.offsetWidth;
    liveScore.classList.add("pop");

    segments[currentIndex].classList.add("correct");
    feedbackNote.textContent = "+" + earned + " pts (includes +" + speedBonus + " speed bonus)";
    feedbackNote.className = "feedback-note safe";
  } else {
    streak = 0;
    streakBadge.classList.add("hidden");
    segments[currentIndex].classList.add("wrong");
    feedbackNote.textContent = "Wrong — Correct: " + currentQ.options[currentQ.answer];
    feedbackNote.className = "feedback-note warn";
  }

  sessionHistory.push({
    question: currentQ.question,
    correctAnswer: currentQ.options[currentQ.answer],
    isCorrect: isCorrect
  });

  revealNextButton();
}

function handleTimeout() {
  if (isAnswered) return;
  isAnswered = true;
  timerWrap.classList.remove("danger");

  const currentQ = activeQuestions[currentIndex];
  const buttons = optionsGrid.querySelectorAll(".option-btn");
  const segments = progressSegments.querySelectorAll(".seg");

  buttons.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === currentQ.answer) {
      btn.classList.add("correct");
    } else {
      btn.classList.add("dimmed");
    }
  });

  streak = 0;
  streakBadge.classList.add("hidden");
  segments[currentIndex].classList.remove("current");
  segments[currentIndex].classList.add("wrong");

  feedbackNote.textContent = "Time's up! Answer: " + currentQ.options[currentQ.answer];
  feedbackNote.className = "feedback-note warn";

  sessionHistory.push({
    question: currentQ.question,
    correctAnswer: currentQ.options[currentQ.answer],
    isCorrect: false
  });

  revealNextButton();
}

function revealNextButton() {
  const isLast = currentIndex === TOTAL_QUESTIONS - 1;
  nextBtn.querySelector("span").textContent = isLast ? "See Results" : "Next";
  nextBtn.classList.remove("hidden");
}

function nextStep() {
  if (currentIndex < TOTAL_QUESTIONS - 1) {
    currentIndex++;
    loadQuestion();
  } else {
    showResults();
  }
}

function animateCounter(el, target) {
  const duration = 650;
  const startTime = performance.now();

  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased);
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function showResults() {
  switchScreen(resultScreen);

  let isNewRecord = false;
  if (score > savedHighScore) {
    savedHighScore = score;
    localStorage.setItem("rapidFireHighScore", String(savedHighScore));
    isNewRecord = true;
  }

  if (maxSessionStreak > savedBestStreak) {
    savedBestStreak = maxSessionStreak;
    localStorage.setItem("rapidFireBestStreak", String(savedBestStreak));
  }

  newRecordBadge.classList.toggle("hidden", !isNewRecord);

  if (correctCount >= 9) rankTag.textContent = "TRIVIA LEGEND";
  else if (correctCount >= 7) rankTag.textContent = "SHARP SHOOTER";
  else if (correctCount >= 5) rankTag.textContent = "SOLID RUN";
  else rankTag.textContent = "WARMUP ROUND";

  animateCounter(finalScoreDisplay, score);
  accuracyText.textContent = correctCount + " of " + TOTAL_QUESTIONS + " correct · Best Streak " + maxSessionStreak + "x";
  statCorrect.textContent = correctCount;
  statWrong.textContent = TOTAL_QUESTIONS - correctCount;
  statBest.textContent = savedHighScore;

  // Render Compact Recap
  reviewList.innerHTML = "";
  sessionHistory.forEach((item, i) => {
    const row = document.createElement("div");
    row.className = "review-item";

    const left = document.createElement("div");
    const qEl = document.createElement("div");
    qEl.className = "review-q";
    qEl.textContent = (i + 1) + ". " + item.question;

    const aEl = document.createElement("div");
    aEl.className = "review-ans";
    aEl.textContent = "Answer: " + item.correctAnswer;

    left.appendChild(qEl);
    left.appendChild(aEl);

    const badge = document.createElement("span");
    badge.className = "review-badge " + (item.isCorrect ? "ok" : "no");
    badge.textContent = item.isCorrect ? "✓" : "✕";

    row.appendChild(left);
    row.appendChild(badge);
    reviewList.appendChild(row);
  });

  updateStartRecords();
}

// Keyboard Shortcuts (1-4 or A-D to answer, Enter/Space for Next)
document.addEventListener("keydown", (e) => {
  if (!quizScreen.classList.contains("active")) return;

  const key = e.key.toLowerCase();
  if (!isAnswered) {
    if (key === "1" || key === "a") handleAnswer(0);
    else if (key === "2" || key === "b") handleAnswer(1);
    else if (key === "3" || key === "c") handleAnswer(2);
    else if (key === "4" || key === "d") handleAnswer(3);
  } else if (key === "enter" || key === " ") {
    e.preventDefault();
    nextStep();
  }
});

startBtn.addEventListener("click", startGame);
nextBtn.addEventListener("click", nextStep);
restartBtn.addEventListener("click", startGame);

updateStartRecords();
