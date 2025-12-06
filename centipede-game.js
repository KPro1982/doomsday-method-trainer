// Centipede Doomsday Game Logic for 2025

// Basic doomsdays for 2025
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

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Generate all doomsdays for hard mode
function generateAllDoomsdays() {
    const allDoomsdays = [];
    BASIC_DOOMSDAYS.forEach(base => {
        const maxDay = DAYS_IN_MONTH[base.month - 1];
        for (let day = base.day; day <= maxDay; day += 7) {
            allDoomsdays.push({ month: base.month, day: day, display: `${MONTHS[base.month - 1]} ${day}` });
        }
        for (let day = base.day - 7; day >= 1; day -= 7) {
            allDoomsdays.push({ month: base.month, day: day, display: `${MONTHS[base.month - 1]} ${day}` });
        }
    });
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

// Game state
let score = 0;
let lives = 3;
let wave = 1;
let gameRunning = false;
let centipede = [];
let gameLoopId = null;
const SEGMENT_SIZE = 50;
let GRID_COLS = 14; // Will be calculated dynamically
let GRID_ROWS = 12; // Will be calculated dynamically
let wrongAnswerCount = 0;

// DOM elements
const gameArea = document.getElementById('gameArea');
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const scoreEl = document.getElementById('score');
const waveEl = document.getElementById('wave');
const finalScoreEl = document.getElementById('finalScore');
const finalWaveEl = document.getElementById('finalWave');
const modeToggleBtn = document.getElementById('modeToggle');
const difficultySelect = document.getElementById('difficultySelect');

// Initialize
function init() {
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', restartGame);
    modeToggleBtn.addEventListener('click', toggleDifficulty);
    document.addEventListener('keydown', handleKeyPress);
}

function toggleDifficulty() {
    if (!gameRunning) return;
    difficulty = difficulty === 'easy' ? 'hard' : 'easy';
    CURRENT_DOOMSDAYS = difficulty === 'easy' ? BASIC_DOOMSDAYS : generateAllDoomsdays();
    modeToggleBtn.textContent = difficulty === 'easy' ? 'Easy' : 'Hard';
    modeToggleBtn.style.background = difficulty === 'easy' ? 'var(--success)' : 'var(--danger)';
}

function startGame() {
    score = 0;
    lives = 3;
    wave = 1;
    gameRunning = true;
    wrongAnswerCount = 0;
    
    // Calculate grid size based on actual game area dimensions
    const gameAreaRect = gameArea.getBoundingClientRect();
    GRID_COLS = Math.floor(gameAreaRect.width / SEGMENT_SIZE);
    GRID_ROWS = Math.floor(gameAreaRect.height / SEGMENT_SIZE);
    
    difficulty = difficultySelect.value;
    CURRENT_DOOMSDAYS = difficulty === 'easy' ? BASIC_DOOMSDAYS : generateAllDoomsdays();
    
    modeToggleBtn.textContent = difficulty === 'easy' ? 'Easy' : 'Hard';
    modeToggleBtn.style.background = difficulty === 'easy' ? 'var(--success)' : 'var(--danger)';
    
    startScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    
    updateStats();
    
    // Start with 5 segments
    spawnCentipede(5);
    
    gameLoop();
}

function restartGame() {
    centipede.forEach(segment => {
        if (segment.element && segment.element.parentNode) {
            segment.element.remove();
        }
    });
    centipede = [];
    if (gameLoopId) cancelAnimationFrame(gameLoopId);
    startGame();
}

function spawnCentipede(segmentCount) {
    centipede = [];
    
    // Start from left edge moving right
    const startX = 0;
    const startY = 0;
    
    for (let i = 0; i < segmentCount; i++) {
        const dateObj = generateRandomDate();
        const segment = {
            x: startX + i, // Start from left, go right
            y: startY,
            dateObj: dateObj,
            isDoomsday: isDoomsdayDate(dateObj),
            element: null,
            isHead: i === 0
        };
        
        // Wrap to next row if needed
        while (segment.x >= GRID_COLS) {
            segment.x -= GRID_COLS;
            segment.y += 1;
        }
        
        const element = document.createElement('div');
        element.className = 'centipede-segment' + (i === 0 ? ' head' : '');
        element.textContent = dateObj.display;
        element.style.left = (segment.x * SEGMENT_SIZE) + 'px';
        element.style.top = (segment.y * SEGMENT_SIZE) + 'px';
        gameArea.appendChild(element);
        
        segment.element = element;
        centipede.push(segment);
    }
}

function generateRandomDate() {
    const useDoomsday = Math.random() < 0.5;
    
    if (useDoomsday) {
        return CURRENT_DOOMSDAYS[Math.floor(Math.random() * CURRENT_DOOMSDAYS.length)];
    } else {
        const month = Math.floor(Math.random() * 12) + 1;
        const maxDay = DAYS_IN_MONTH[month - 1];
        let day;
        let attempts = 0;
        do {
            day = Math.floor(Math.random() * maxDay) + 1;
            attempts++;
            if (attempts > 50) { day = 1; break; }
        } while (CURRENT_DOOMSDAYS.some(d => d.month === month && d.day === day));
        
        return { month: month, day: day, display: `${MONTHS[month - 1]} ${day}` };
    }
}

function isDoomsdayDate(dateObj) {
    return CURRENT_DOOMSDAYS.some(d => d.month === dateObj.month && d.day === dateObj.day);
}

let direction = 1; // 1 = right, -1 = left
let moveCounter = 0;
let moveDelay = 30; // frames between moves

function gameLoop() {
    if (!gameRunning) return;
    
    moveCounter++;
    
    // Calculate speed based on head position (faster as it goes down)
    const headY = centipede.length > 0 ? centipede[0].y : 0;
    const speedMultiplier = 1 + (headY / GRID_ROWS) * 2; // Up to 3x faster at bottom
    const currentDelay = Math.max(5, moveDelay / speedMultiplier);
    
    if (moveCounter >= currentDelay) {
        moveCounter = 0;
        moveCentipede();
    }
    
    gameLoopId = requestAnimationFrame(gameLoop);
}

function moveCentipede() {
    if (centipede.length === 0) return;
    
    // Move each segment to the position of the one before it
    for (let i = centipede.length - 1; i > 0; i--) {
        centipede[i].x = centipede[i - 1].x;
        centipede[i].y = centipede[i - 1].y;
        updateSegmentPosition(centipede[i]);
    }
    
    // Move the head
    const head = centipede[0];
    let newX = head.x + direction;
    
    // Check if we've hit the edge or about to go out of bounds
    if (newX < 0 || newX >= GRID_COLS) {
        // At the edge - reverse direction, move down, AND move in new direction
        direction *= -1; // Reverse direction
        head.y += 1; // Move down one row
        
        // Move one step in the NEW direction (not just stay at edge)
        if (newX < 0) {
            // Was moving left, hit left edge, now move right
            head.x = 0 + direction; // Start moving right from left edge
        } else {
            // Was moving right, hit right edge, now move left
            head.x = (GRID_COLS - 1) + direction; // Start moving left from right edge
        }
        
        // Make sure we don't go out of bounds after the adjustment
        head.x = Math.max(0, Math.min(GRID_COLS - 1, head.x));
        
        // Check if reached bottom - GAME OVER!
        if (head.y >= GRID_ROWS) {
            endGame();
            return;
        }
    } else {
        // Normal horizontal movement
        head.x = newX;
    }
    
    updateSegmentPosition(head);
}

function updateSegmentPosition(segment) {
    if (segment.element) {
        segment.element.style.left = (segment.x * SEGMENT_SIZE) + 'px';
        segment.element.style.top = (segment.y * SEGMENT_SIZE) + 'px';
    }
}

function handleKeyPress(e) {
    if (!gameRunning || centipede.length === 0) return;
    
    if (e.key === 'ArrowLeft') {
        answerHead(false); // Not a doomsday
    } else if (e.key === 'ArrowRight') {
        answerHead(true); // Is a doomsday
    }
}

function answerHead(userAnswer) {
    if (centipede.length === 0) return;
    
    const head = centipede[0];
    const correct = (userAnswer === head.isDoomsday);
    
    if (correct) {
        score += 10 * wave;
        head.element.classList.add('exploding');
        
        setTimeout(() => {
            if (head.element && head.element.parentNode) {
                head.element.remove();
            }
            centipede.shift(); // Remove head
            
            // Update the new head
            if (centipede.length > 0) {
                centipede[0].isHead = true;
                centipede[0].element.classList.add('head');
            } else {
                // Centipede destroyed! Spawn new one
                wave++;
                updateStats();
                // Each wave adds 2 more segments: wave 1 = 5, wave 2 = 7, wave 3 = 9, etc.
                const newSegmentCount = 5 + (wave - 1) * 2;
                spawnCentipede(newSegmentCount);
            }
        }, 300);
    } else {
        // Wrong answer: add a segment to the back!
        head.element.classList.add('incorrect');
        
        setTimeout(() => {
            head.element.classList.remove('incorrect');
        }, 300);
        
        // Add new segment at the tail
        addSegmentToTail();
    }
    
    updateStats();
}

function addSegmentToTail() {
    if (centipede.length === 0) return;
    
    wrongAnswerCount++;
    
    const tail = centipede[centipede.length - 1];
    const dateObj = generateRandomDate();
    
    // Calculate position behind the tail
    let newX = tail.x;
    let newY = tail.y;
    
    if (centipede.length > 1) {
        const secondLast = centipede[centipede.length - 2];
        const dx = tail.x - secondLast.x;
        const dy = tail.y - secondLast.y;
        
        newX = tail.x - dx;
        newY = tail.y - dy;
        
        // Handle wrapping
        if (newX < 0) {
            newX = GRID_COLS - 1;
            newY -= 1;
        } else if (newX >= GRID_COLS) {
            newX = 0;
            newY += 1;
        }
    } else {
        newX = tail.x - direction;
        if (newX < 0) newX = GRID_COLS - 1;
        if (newX >= GRID_COLS) newX = 0;
    }
    
    const newSegment = {
        x: newX,
        y: newY,
        dateObj: dateObj,
        isDoomsday: isDoomsdayDate(dateObj),
        element: null,
        isHead: false,
        isWrongAnswer: true // Mark as wrong answer segment
    };
    
    const element = document.createElement('div');
    element.className = 'centipede-segment new-segment wrong-answer-segment';
    element.textContent = dateObj.display;
    element.style.left = (newSegment.x * SEGMENT_SIZE) + 'px';
    element.style.top = (newSegment.y * SEGMENT_SIZE) + 'px';
    gameArea.appendChild(element);
    
    newSegment.element = element;
    centipede.push(newSegment);
    
    // Remove animation class after animation completes
    setTimeout(() => {
        element.classList.remove('new-segment');
    }, 500);
}

function updateStats() {
    scoreEl.textContent = score;
    waveEl.textContent = wave;
}

function endGame() {
    gameRunning = false;
    if (gameLoopId) {
        cancelAnimationFrame(gameLoopId);
    }
    
    finalScoreEl.textContent = score;
    finalWaveEl.textContent = wave;
    
    centipede.forEach(segment => {
        if (segment.element && segment.element.parentNode) {
            segment.element.remove();
        }
    });
    centipede = [];
    
    gameOverScreen.style.display = 'flex';
}

// Start the app
init();

