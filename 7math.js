let score = 0;
let total = 0;
let streak = 0;
let currentAnswer = null;
let answered = false;

// Difficulty levels
let difficulty = 'easy'; // easy, medium, hard

// DOM elements
const questionEl = document.getElementById('question');
const answerInput = document.getElementById('answerInput');
const submitBtn = document.getElementById('submitBtn');
const feedbackEl = document.getElementById('feedback');
const nextBtn = document.getElementById('nextBtn');
const scoreEl = document.getElementById('score');
const totalEl = document.getElementById('total');
const streakEl = document.getElementById('streak');

// Initialize
function init() {
    submitBtn.addEventListener('click', checkAnswer);
    nextBtn.addEventListener('click', nextQuestion);
    answerInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !answered) {
            checkAnswer();
        } else if (e.key === 'Enter' && answered) {
            nextQuestion();
        }
    });
    
    nextQuestion();
}

// Generate a new question based on difficulty
function nextQuestion() {
    answered = false;
    feedbackEl.innerHTML = '';
    feedbackEl.className = '';
    nextBtn.style.display = 'none';
    answerInput.value = '';
    answerInput.disabled = false;
    submitBtn.disabled = false;
    answerInput.focus();
    
    // Adjust difficulty based on streak
    if (streak >= 10) {
        difficulty = 'hard';
    } else if (streak >= 5) {
        difficulty = 'medium';
    } else {
        difficulty = 'easy';
    }
    
    const questionType = Math.random();
    
    if (questionType < 0.3) {
        // Simple mod 7
        generateSimpleMod();
    } else if (questionType < 0.6) {
        // Addition then mod 7
        generateAdditionMod();
    } else if (questionType < 0.85) {
        // Multiple operations
        generateComplexMod();
    } else {
        // Day of week mapping
        generateDayMapping();
    }
}

function generateSimpleMod() {
    let num;
    
    if (difficulty === 'easy') {
        num = Math.floor(Math.random() * 30) + 1; // 1-30
    } else if (difficulty === 'medium') {
        num = Math.floor(Math.random() * 70) + 1; // 1-70
    } else {
        num = Math.floor(Math.random() * 150) + 1; // 1-150
    }
    
    currentAnswer = num % 7;
    questionEl.innerHTML = `What is <strong>${num} mod 7</strong>?`;
}

function generateAdditionMod() {
    let a, b;
    
    if (difficulty === 'easy') {
        a = Math.floor(Math.random() * 20) + 1;
        b = Math.floor(Math.random() * 20) + 1;
    } else if (difficulty === 'medium') {
        a = Math.floor(Math.random() * 50) + 1;
        b = Math.floor(Math.random() * 50) + 1;
    } else {
        a = Math.floor(Math.random() * 100) + 1;
        b = Math.floor(Math.random() * 100) + 1;
    }
    
    currentAnswer = (a + b) % 7;
    questionEl.innerHTML = `What is <strong>(${a} + ${b}) mod 7</strong>?`;
}

function generateComplexMod() {
    if (difficulty === 'easy') {
        // Subtraction
        const a = Math.floor(Math.random() * 30) + 10;
        const b = Math.floor(Math.random() * 10) + 1;
        currentAnswer = ((a - b) % 7 + 7) % 7; // Handle negative
        questionEl.innerHTML = `What is <strong>(${a} - ${b}) mod 7</strong>?`;
    } else if (difficulty === 'medium') {
        // Division then mod (year/12 style)
        const year = Math.floor(Math.random() * 80) + 20;
        const quotient = Math.floor(year / 12);
        const remainder = year % 12;
        currentAnswer = (quotient + remainder) % 7;
        questionEl.innerHTML = `Calculate: <strong>(${year} ÷ 12 + ${year} mod 12) mod 7</strong>
                                <br><small style="color: var(--text-muted);">Hint: ${year} ÷ 12 = ${quotient}, ${year} mod 12 = ${remainder}</small>`;
    } else {
        // Full year calculation simulation
        const year = Math.floor(Math.random() * 80) + 20;
        const a = Math.floor(year / 12);
        const b = year % 12;
        const c = Math.floor(b / 4);
        currentAnswer = (a + b + c) % 7;
        questionEl.innerHTML = `Year anchor formula: <strong>(${year} ÷ 12 + ${year} mod 12 + (${year} mod 12) ÷ 4) mod 7</strong>
                                <br><small style="color: var(--text-muted);">Break it down step by step!</small>`;
    }
}

function generateDayMapping() {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayIndex = Math.floor(Math.random() * 7);
    
    const isReverse = Math.random() < 0.5;
    
    if (isReverse) {
        // Given number, find day
        currentAnswer = days[dayIndex];
        questionEl.innerHTML = `In the Doomsday algorithm, <strong>${dayIndex}</strong> represents which day?
                                <br><small style="color: var(--text-muted);">Type the day name</small>`;
        answerInput.type = 'text';
    } else {
        // Given day, find number
        currentAnswer = dayIndex;
        questionEl.innerHTML = `In the Doomsday algorithm, what number represents <strong>${days[dayIndex]}</strong>?`;
        answerInput.type = 'number';
    }
}

function checkAnswer() {
    if (answered) return;
    
    const userAnswer = answerInput.value.trim();
    
    if (!userAnswer) {
        showFeedback(false, 'Please enter an answer!');
        return;
    }
    
    answered = true;
    total++;
    
    let isCorrect = false;
    
    // Check if current answer is a string (day name) or number
    if (typeof currentAnswer === 'string') {
        isCorrect = userAnswer.toLowerCase() === currentAnswer.toLowerCase();
    } else {
        isCorrect = parseInt(userAnswer) === currentAnswer;
    }
    
    if (isCorrect) {
        score++;
        streak++;
        showFeedback(true, `Correct! 🎉 Great job!`);
    } else {
        streak = 0;
        showFeedback(false, `Incorrect. The correct answer is ${currentAnswer}.`);
    }
    
    updateStats();
    answerInput.disabled = true;
    submitBtn.disabled = true;
    nextBtn.style.display = 'inline-block';
    nextBtn.focus();
}

function showFeedback(isCorrect, message) {
    feedbackEl.className = `feedback ${isCorrect ? 'correct' : 'incorrect'}`;
    feedbackEl.textContent = message;
}

function updateStats() {
    scoreEl.textContent = score;
    totalEl.textContent = total;
    streakEl.textContent = streak;
    
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    document.title = `7 Math (${percentage}%)`;
    
    // Show difficulty level
    if (streak >= 10) {
        streakEl.parentElement.style.background = 'linear-gradient(135deg, var(--danger), var(--warning))';
    } else if (streak >= 5) {
        streakEl.parentElement.style.background = 'linear-gradient(135deg, var(--warning), var(--success))';
    } else {
        streakEl.parentElement.style.background = '';
    }
}

// Start the app
init();




