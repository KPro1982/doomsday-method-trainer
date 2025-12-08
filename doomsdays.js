// Doomsday dates with explanations
const doomsdays = [
    { month: 'January', day: 3, detail: 'Common years', special: 'common' },
    { month: 'January', day: 4, detail: 'Leap years', special: 'leap' },
    { month: 'February', day: 28, detail: 'Last day (common years)', special: 'common' },
    { month: 'February', day: 29, detail: 'Last day (leap years)', special: 'leap' },
    { month: 'March', day: 14, detail: 'Pi Day', mnemonic: 'π' },
    { month: 'April', day: 4, detail: 'Double date', mnemonic: '4/4' },
    { month: 'May', day: 9, detail: '9-to-5 job', mnemonic: '9-to-5' },
    { month: 'June', day: 6, detail: 'Double date', mnemonic: '6/6' },
    { month: 'July', day: 11, detail: '7-Eleven', mnemonic: '7-11' },
    { month: 'August', day: 8, detail: 'Double date', mnemonic: '8/8' },
    { month: 'September', day: 5, detail: '9-to-5 job', mnemonic: '9-to-5' },
    { month: 'October', day: 10, detail: 'Double date', mnemonic: '10/10' },
    { month: 'November', day: 7, detail: '7-Eleven', mnemonic: '7-11' },
    { month: 'December', day: 12, detail: 'Double date', mnemonic: '12/12' }
];

let score = 0;
let total = 0;
let streak = 0;
let currentQuestion = null;
let answered = false;

// DOM elements
const questionEl = document.getElementById('question');
const optionsEl = document.getElementById('options');
const feedbackEl = document.getElementById('feedback');
const nextBtn = document.getElementById('nextBtn');
const scoreEl = document.getElementById('score');
const totalEl = document.getElementById('total');
const streakEl = document.getElementById('streak');

// Initialize
function init() {
    nextBtn.addEventListener('click', nextQuestion);
    nextQuestion();
}

// Generate a new question
function nextQuestion() {
    answered = false;
    feedbackEl.innerHTML = '';
    feedbackEl.className = '';
    nextBtn.style.display = 'none';
    
    // Pick a random doomsday
    currentQuestion = doomsdays[Math.floor(Math.random() * doomsdays.length)];
    
    // Different question types
    const questionType = Math.random();
    
    if (questionType < 0.5) {
        // Type 1: Given month, find the doomsday
        askForDay();
    } else {
        // Type 2: Given a date, is it a doomsday?
        askIfDoomsday();
    }
}

function askForDay() {
    const { month, day, detail, mnemonic } = currentQuestion;
    
    questionEl.innerHTML = `What is the doomsday in <strong>${month}</strong>?`;
    if (detail && !detail.includes('years')) {
        questionEl.innerHTML += `<br><small style="color: var(--text-muted);">${detail}</small>`;
    }
    
    // Generate options (correct answer + 3 random wrong answers)
    const correctAnswer = day;
    const wrongAnswers = [];
    
    while (wrongAnswers.length < 3) {
        const wrongDay = Math.floor(Math.random() * 28) + 1;
        if (wrongDay !== correctAnswer && !wrongAnswers.includes(wrongDay)) {
            wrongAnswers.push(wrongDay);
        }
    }
    
    const options = [correctAnswer, ...wrongAnswers].sort(() => Math.random() - 0.5);
    
    optionsEl.innerHTML = '';
    options.forEach(option => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = option;
        btn.addEventListener('click', () => checkAnswer(option, correctAnswer, detail));
        optionsEl.appendChild(btn);
    });
}

function askIfDoomsday() {
    const month = ['January', 'February', 'March', 'April', 'May', 'June', 
                   'July', 'August', 'September', 'October', 'November', 'December']
                   [Math.floor(Math.random() * 12)];
    
    const day = Math.floor(Math.random() * 28) + 1;
    
    // Check if this is actually a doomsday
    const isDoomsday = doomsdays.some(d => 
        d.month === month && d.day === day
    );
    
    questionEl.innerHTML = `Is <strong>${month} ${day}</strong> a doomsday?`;
    
    optionsEl.innerHTML = '';
    ['Yes', 'No'].forEach(option => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = option;
        btn.addEventListener('click', () => {
            const userAnswer = (option === 'Yes');
            checkAnswer(userAnswer, isDoomsday, `${month} ${day} is ${isDoomsday ? '' : 'NOT '}a doomsday`);
        });
        optionsEl.appendChild(btn);
    });
}

function checkAnswer(userAnswer, correctAnswer, detail) {
    if (answered) return;
    answered = true;
    
    total++;
    const isCorrect = (userAnswer === correctAnswer);
    
    if (isCorrect) {
        score++;
        streak++;
        showFeedback(true, `Correct! 🎉 ${detail || ''}`);
    } else {
        streak = 0;
        showFeedback(false, `Incorrect. The correct answer is ${correctAnswer}. ${detail || ''}`);
    }
    
    updateStats();
    nextBtn.style.display = 'inline-block';
    
    // Highlight the buttons
    const buttons = optionsEl.querySelectorAll('.option-btn');
    buttons.forEach(btn => {
        btn.disabled = true;
        const btnValue = btn.textContent === 'Yes' ? true : 
                        btn.textContent === 'No' ? false : 
                        parseInt(btn.textContent);
        
        if (btnValue === correctAnswer) {
            btn.classList.add('correct');
        } else if (btnValue === userAnswer && !isCorrect) {
            btn.classList.add('incorrect');
        }
    });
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
    document.title = `Doomsdays (${percentage}%)`;
}

// Start the app
init();




