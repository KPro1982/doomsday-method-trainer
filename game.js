// Doomsday Game Logic for 2025
// In 2025, all doomsdays fall on Friday

// Basic doomsdays for 2025 (not a leap year, so 2/28 not 2/29)
const BASIC_DOOMSDAYS = [
    { month: 1, day: 3, display: 'Jan 3' },
    { month: 2, day: 28, display: 'Feb 28' },
    { month: 3, day: 14, display: 'Mar 14' },
    { month: 4, day: 4, display: 'Apr 4' },
    { month: 5, day: 9, display: 'May 9' },
    { month: 6, day: 6, display: 'Jun 6' },
    { month: 7, day: 11, display: 'Jul 11' },
    { month: 8, day: 8, display: 'Aug 8' },
    { month: 9, day: 5, display: 'Sep 5' },
    { month: 10, day: 10, display: 'Oct 10' },
    { month: 11, day: 7, display: 'Nov 7' },
    { month: 12, day: 12, display: 'Dec 12' }
];

// Days in each month for 2025 (not a leap year)
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Generate all doomsdays for hard mode (every 7 days from basic doomsdays)
function generateAllDoomsdays() {
    const allDoomsdays = [];
    
    BASIC_DOOMSDAYS.forEach(base => {
        const maxDay = DAYS_IN_MONTH[base.month - 1];
        
        // Add dates going forward (every 7 days)
        for (let day = base.day; day <= maxDay; day += 7) {
            allDoomsdays.push({
                month: base.month,
                day: day,
                display: `${MONTHS[base.month - 1]} ${day}`
            });
        }
        
        // Add dates going backward (every 7 days)
        for (let day = base.day - 7; day >= 1; day -= 7) {
            allDoomsdays.push({
                month: base.month,
                day: day,
                display: `${MONTHS[base.month - 1]} ${day}`
            });
        }
    });
    
    // Remove duplicates
    const uniqueDoomsdays = [];
    const seen = new Set();
    
    allDoomsdays.forEach(d => {
        const key = `${d.month}-${d.day}`;
        if (!seen.has(key)) {
            seen.add(key);
            uniqueDoomsdays.push(d);
        }
    });
    
    return uniqueDoomsdays;
}

let CURRENT_DOOMSDAYS = BASIC_DOOMSDAYS;
let difficulty = 'easy';

let score = 0;
let lives = 3;
let level = 1;
let gameRunning = false;
let fallingDates = [];
let spawnInterval;
let baseSpeed = 0.8; // pixels per frame (reduced from 1.5 for slower fall)
let speedMultiplier = 1;
let consecutiveCorrect = 0; // Track consecutive correct answers

// DOM elements
const gameArea = document.getElementById('gameArea');
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const levelEl = document.getElementById('level');
const finalScoreEl = document.getElementById('finalScore');
const finalLevelEl = document.getElementById('finalLevel');
const toggleRefBtn = document.getElementById('toggleRef');
const refContent = document.getElementById('refContent');
const modeToggleBtn = document.getElementById('modeToggle');
const difficultySelect = document.getElementById('difficultySelect');

// Initialize
function init() {
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', restartGame);
    toggleRefBtn.addEventListener('click', () => {
        refContent.style.display = refContent.style.display === 'none' ? 'block' : 'none';
    });
    
    modeToggleBtn.addEventListener('click', toggleDifficulty);
    
    document.addEventListener('keydown', handleKeyPress);
}

function toggleDifficulty() {
    if (!gameRunning) return; // Only allow toggle during game
    
    difficulty = difficulty === 'easy' ? 'hard' : 'easy';
    CURRENT_DOOMSDAYS = difficulty === 'easy' ? BASIC_DOOMSDAYS : generateAllDoomsdays();
    modeToggleBtn.textContent = difficulty === 'easy' ? 'Easy' : 'Hard';
    modeToggleBtn.style.background = difficulty === 'easy' ? 'var(--success)' : 'var(--danger)';
}

function startGame() {
    score = 0;
    lives = 3;
    level = 1;
    speedMultiplier = 1;
    fallingDates = [];
    gameRunning = true;
    consecutiveCorrect = 0;
    
    // Get selected difficulty
    difficulty = difficultySelect.value;
    CURRENT_DOOMSDAYS = difficulty === 'easy' ? BASIC_DOOMSDAYS : generateAllDoomsdays();
    
    // Update mode button
    modeToggleBtn.textContent = difficulty === 'easy' ? 'Easy' : 'Hard';
    modeToggleBtn.style.background = difficulty === 'easy' ? 'var(--success)' : 'var(--danger)';
    
    startScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    
    updateStats();
    spawnDate();
    
    // Spawn new dates periodically
    spawnInterval = setInterval(() => {
        if (gameRunning && fallingDates.length < 5) { // Increased from 3 to 5 max dates
            spawnDate();
        }
    }, 2000 / speedMultiplier);
    
    // Start game loop
    gameLoop();
}

function restartGame() {
    // Clear existing dates
    fallingDates.forEach(date => {
        if (date.element.parentNode) {
            date.element.remove();
        }
    });
    clearInterval(spawnInterval);
    startGame();
}

function spawnDate() {
    // Calculate probability of doomsday based on consecutive correct answers
    // More correct answers = lower chance of doomsday = more non-doomsdays to filter through
    let doomsdayProbability = 0.5; // Start at 50/50
    
    // Reduce doomsday probability as player gets more correct answers
    // After 5 correct: 40%, 10 correct: 30%, 20 correct: 20%, 30+ correct: 15%
    if (consecutiveCorrect >= 30) {
        doomsdayProbability = 0.15;
    } else if (consecutiveCorrect >= 20) {
        doomsdayProbability = 0.20;
    } else if (consecutiveCorrect >= 10) {
        doomsdayProbability = 0.30;
    } else if (consecutiveCorrect >= 5) {
        doomsdayProbability = 0.40;
    }
    
    const isDoomsday = Math.random() < doomsdayProbability;
    let dateObj;
    
    if (isDoomsday) {
        // Pick a random doomsday from current difficulty level
        dateObj = CURRENT_DOOMSDAYS[Math.floor(Math.random() * CURRENT_DOOMSDAYS.length)];
    } else {
        // Generate a random non-doomsday date
        const month = Math.floor(Math.random() * 12) + 1;
        const maxDay = DAYS_IN_MONTH[month - 1];
        let day;
        let attempts = 0;
        
        do {
            day = Math.floor(Math.random() * maxDay) + 1;
            attempts++;
            // Safety check to avoid infinite loop
            if (attempts > 50) {
                day = 1;
                break;
            }
        } while (CURRENT_DOOMSDAYS.some(d => d.month === month && d.day === day));
        
        dateObj = {
            month: month,
            day: day,
            display: `${MONTHS[month - 1]} ${day}`
        };
    }
    
    // Create falling date element
    const element = document.createElement('div');
    element.className = 'falling-date';
    element.textContent = dateObj.display;
    element.style.left = '50%';
    element.style.top = '-40px';
    
    gameArea.appendChild(element);
    
    fallingDates.push({
        element: element,
        isDoomsday: isDoomsday,
        y: -40,
        answered: false
    });
}

function gameLoop() {
    if (!gameRunning) return;
    
    const currentSpeed = baseSpeed * speedMultiplier;
    
    // Update falling dates
    for (let i = fallingDates.length - 1; i >= 0; i--) {
        const date = fallingDates[i];
        
        if (!date.answered) {
            date.y += currentSpeed;
            date.element.style.top = date.y + 'px';
            
            // Check if date reached bottom
            if (date.y > 500) {
                // Missed the date - lose a life
                lives--;
                updateStats();
                
                date.element.remove();
                fallingDates.splice(i, 1);
                
                if (lives <= 0) {
                    endGame();
                    return;
                }
            }
        }
    }
    
    requestAnimationFrame(gameLoop);
}

function handleKeyPress(e) {
    if (!gameRunning) return;
    
    if (e.key === 'ArrowLeft') {
        answerDate(false); // Not a doomsday
    } else if (e.key === 'ArrowRight') {
        answerDate(true); // Is a doomsday
    }
}

function answerDate(userAnswer) {
    // Find the lowest unanswered date
    let lowestDate = null;
    let lowestY = -Infinity;
    
    for (const date of fallingDates) {
        if (!date.answered && date.y > lowestY) {
            lowestY = date.y;
            lowestDate = date;
        }
    }
    
    if (!lowestDate) return;
    
    lowestDate.answered = true;
    
    const correct = (userAnswer === lowestDate.isDoomsday);
    
    if (correct) {
        score += 10 * level;
        consecutiveCorrect++;
        lowestDate.element.classList.add('correct');
        
        // Level up every 50 points
        const newLevel = Math.floor(score / 50) + 1;
        if (newLevel > level) {
            level = newLevel;
            speedMultiplier = 1 + (level - 1) * 0.2; // Reduced from 0.3 for slower speed increase
        }
    } else {
        lives--;
        consecutiveCorrect = 0; // Reset consecutive correct on mistake
        lowestDate.element.classList.add('incorrect');
        
        if (lives <= 0) {
            endGame();
            return;
        }
    }
    
    updateStats();
    
    // Remove the date after animation
    setTimeout(() => {
        lowestDate.element.remove();
        const index = fallingDates.indexOf(lowestDate);
        if (index > -1) {
            fallingDates.splice(index, 1);
        }
    }, 300);
}

function updateStats() {
    scoreEl.textContent = score;
    livesEl.textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives);
    levelEl.textContent = level;
}

function endGame() {
    gameRunning = false;
    clearInterval(spawnInterval);
    
    finalScoreEl.textContent = score;
    finalLevelEl.textContent = level;
    
    // Clear remaining dates
    fallingDates.forEach(date => {
        if (date.element.parentNode) {
            date.element.remove();
        }
    });
    fallingDates = [];
    
    gameOverScreen.style.display = 'flex';
}

// Start the app
init();

