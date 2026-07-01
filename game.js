// 6-Bubble Crossing Game Logic and UI Controller

// Game State variables
let redBubble = 4; // Default, will be randomized or selected
let crossedSet = new Set();
let selectedBubble = null;
let gameState = 'PLAYING'; // PLAYING, WON, LOST
let isAnimating = false; // Flag to disable inputs during path animation

// DOM Elements
const svgBoard = document.getElementById('svg-board');
const terminalOutput = document.getElementById('terminal-output');
const terminalInput = document.getElementById('terminal-input');
const gameStatusBadge = document.getElementById('game-status-badge');
const crossedCountDisplay = document.getElementById('crossed-count');
const redSeedSelect = document.getElementById('red-seed-select');
const btnRestart = document.getElementById('btn-restart');

// Action Card Elements
const actionCard = document.getElementById('action-card');
const selectedBubbleNum = document.getElementById('selected-bubble-num');
const actionCardStatus = document.getElementById('action-card-status');
const btnMoveCw = document.getElementById('btn-move-cw');
const btnMoveCcw = document.getElementById('btn-move-ccw');
const cwPreview = document.getElementById('cw-preview');
const ccwPreview = document.getElementById('ccw-preview');
const invalidReasonBox = document.getElementById('invalid-reason-box');
const invalidReasonText = document.getElementById('invalid-reason-text');

// SVG Configuration
const svgSize = 300;
const center = svgSize / 2;
const radius = 100;
const bubbleRadius = 22;

// ASCII Art Board
const getAsciiBoard = () => {
    const getSymbol = (num) => {
        if (num === redBubble) return 'R';
        if (crossedSet.has(num)) return 'X';
        return num.toString();
    };
    
    return `
         (${getSymbol(1)})
      (${getSymbol(7)})   (${getSymbol(2)})
    (${getSymbol(6)})       (${getSymbol(3)})
      (${getSymbol(5)})   (${getSymbol(4)})
    `;
};

// Initialize Game
function initGame() {
    crossedSet.clear();
    selectedBubble = null;
    gameState = 'PLAYING';
    isAnimating = false;
    
    // Determine Red Bubble seed
    const seed = redSeedSelect.value;
    if (seed === 'random') {
        redBubble = Math.floor(Math.random() * 7) + 1;
    } else {
        redBubble = parseInt(seed);
    }
    
    // Update Badge
    gameStatusBadge.textContent = 'In Progress';
    gameStatusBadge.className = 'badge badge-playing';
    
    // Update Stats
    updateStats();
    
    // Hide Action Card
    actionCard.classList.remove('active');
    
    // Draw SVG
    drawSvgBoard();
    
    // Clear & Welcome Terminal
    terminalOutput.innerHTML = '';
    writeToTerminal(`Welcome to the 6-Bubble Crossing Game!`, 'terminal-welcome');
    writeToTerminal(`Setting: Bubble ${redBubble} is the RED Bubble.`, 'log-info');
    writeToTerminal(`Type 'help' to print rules and command listings.`, 'log-info');
    
    printTextBoard();
    
    writeToTerminal(`Pick a starting bubble and direction to begin.`, 'log-info');
    terminalInput.disabled = false;
    terminalInput.focus();
}

function updateStats() {
    crossedCountDisplay.textContent = `${crossedSet.size}/6`;
}

// Write line to terminal output
function writeToTerminal(text, className = '') {
    const line = document.createElement('div');
    line.className = `terminal-log-entry ${className}`;
    line.textContent = text;
    terminalOutput.appendChild(line);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

// Print ASCII representation of board to terminal
function printTextBoard() {
    writeToTerminal(`\nBoard State:`, 'log-info');
    
    const pre = document.createElement('pre');
    pre.className = 'terminal-board-ascii';
    pre.textContent = getAsciiBoard();
    terminalOutput.appendChild(pre);
    
    writeToTerminal(`Legend: (R)=Red Bubble, (X)=Crossed, (1-7)=Uncrossed Empty\n`, 'log-info');
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

// Draw Circular SVG Board
function drawSvgBoard() {
    svgBoard.innerHTML = '';
    
    // 1. Draw connections between bubbles in circle
    for (let i = 0; i < 7; i++) {
        const nextIdx = (i + 1) % 7;
        const angle1 = -Math.PI / 2 + (2 * Math.PI / 7) * i;
        const angle2 = -Math.PI / 2 + (2 * Math.PI / 7) * nextIdx;
        
        const x1 = center + radius * Math.cos(angle1);
        const y1 = center + radius * Math.sin(angle1);
        const x2 = center + radius * Math.cos(angle2);
        const y2 = center + radius * Math.sin(angle2);
        
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x1);
        line.setAttribute('y1', y1);
        line.setAttribute('x2', x2);
        line.setAttribute('y2', y2);
        line.setAttribute('class', 'svg-connection');
        svgBoard.appendChild(line);
    }
    
    // 2. Draw bubble nodes
    for (let i = 0; i < 7; i++) {
        const bubbleNum = i + 1;
        const angle = -Math.PI / 2 + (2 * Math.PI / 7) * i;
        const x = center + radius * Math.cos(angle);
        const y = center + radius * Math.sin(angle);
        
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', `bubble-node`);
        g.setAttribute('id', `node-${bubbleNum}`);
        g.dataset.number = bubbleNum;
        
        // Add specific classes
        if (bubbleNum === redBubble) {
            g.classList.add('red');
        } else if (crossedSet.has(bubbleNum)) {
            g.classList.add('crossed');
        }
        
        if (selectedBubble === bubbleNum) {
            g.classList.add('selected');
        }
        
        // Circle element
        const circ = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circ.setAttribute('cx', x);
        circ.setAttribute('cy', y);
        circ.setAttribute('r', bubbleRadius);
        circ.setAttribute('class', 'bubble-circle');
        g.appendChild(circ);
        
        // Text element
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x);
        text.setAttribute('y', y);
        text.setAttribute('class', 'bubble-text');
        text.textContent = bubbleNum;
        g.appendChild(text);
        
        // Add click listener
        g.addEventListener('click', () => {
            if (isAnimating || gameState !== 'PLAYING') return;
            selectBubbleNode(bubbleNum);
        });
        
        svgBoard.appendChild(g);
    }
}

// Select a bubble in the SVG interface
function selectBubbleNode(bubbleNum) {
    selectedBubble = bubbleNum;
    
    // Redraw board to update selection class
    drawSvgBoard();
    
    // Populate Action Card
    selectedBubbleNum.textContent = bubbleNum;
    actionCard.classList.add('active');
    
    // Validate both directions from this bubble
    const cwRes = validateMove(bubbleNum, 'CW');
    const ccwRes = validateMove(bubbleNum, 'CCW');
    
    // Update CW Button
    if (cwRes.valid) {
        btnMoveCw.disabled = false;
        btnMoveCw.classList.remove('invalid-move');
        cwPreview.textContent = `Lands on Bubble ${cwRes.dest}`;
        cwPreview.style.color = '#42826a';
    } else {
        btnMoveCw.disabled = true;
        btnMoveCw.classList.add('invalid-move');
        cwPreview.textContent = `Blocked`;
        cwPreview.style.color = '#c9525a';
    }
    
    // Update CCW Button
    if (ccwRes.valid) {
        btnMoveCcw.disabled = false;
        btnMoveCcw.classList.remove('invalid-move');
        ccwPreview.textContent = `Lands on Bubble ${ccwRes.dest}`;
        ccwPreview.style.color = '#42826a';
    } else {
        btnMoveCcw.disabled = true;
        btnMoveCcw.classList.add('invalid-move');
        ccwPreview.textContent = `Blocked`;
        ccwPreview.style.color = '#c9525a';
    }
    
    // Update Card Header status badge and validation warnings
    if (crossedSet.has(bubbleNum)) {
        actionCardStatus.textContent = 'Already Crossed';
        actionCardStatus.className = 'badge badge-lost';
        showInvalidReason(`Bubble ${bubbleNum} is already crossed. You cannot start from a crossed bubble.`);
    } else {
        if (bubbleNum === redBubble) {
            actionCardStatus.textContent = 'Red Bubble Start';
            actionCardStatus.className = 'badge badge-playing';
        } else {
            actionCardStatus.textContent = 'Valid Start';
            actionCardStatus.className = 'badge badge-playing';
        }
        
        // Show reason if BOTH directions are blocked
        if (!cwRes.valid && !ccwRes.valid) {
            showInvalidReason(`Both directions are invalid (e.g. landing on Red Bubble).`);
        } else {
            invalidReasonBox.style.display = 'none';
        }
    }
}

function showInvalidReason(text) {
    invalidReasonText.textContent = text;
    invalidReasonBox.style.display = 'flex';
}

// Generate path array (Count 6 steps)
function getPath(start, direction, redBubble, pathLen = 6) {
    let path = [];
    let curr = start;
    let steps = 0;
    
    while (steps < pathLen) {
        path.push(curr);
        steps++;
        
        // Advance
        if (direction === 'CW') {
            curr = (curr % 7) + 1;
        } else {
            curr = ((curr - 2 + 7) % 7) + 1;
        }
    }
    return path;
}

// Validate move
function validateMove(start, direction) {
    // Basic range validation
    start = parseInt(start);
    if (isNaN(start) || start < 1 || start > 7) {
        return { valid: false, error: "Bubble number must be 1 to 7." };
    }
    
    direction = direction.toUpperCase();
    if (direction !== 'CW' && direction !== 'CCW') {
        return { valid: false, error: "Direction must be CW or CCW." };
    }
    
    // 2. Cannot start from crossed bubble
    if (crossedSet.has(start)) {
        return { valid: false, error: "Bubble is already crossed" };
    }
    
    const path = getPath(start, direction, redBubble);
    const dest = path[path.length - 1];
    
    // 3. Destination cannot be Red Bubble
    if (dest === redBubble) {
        return { valid: false, error: `Destination is the Red Bubble` };
    }
    
    return { valid: true, path: path, dest: dest };
}

// Animate path traversal and apply updates
async function executeMove(start, direction) {
    if (isAnimating || gameState !== 'PLAYING') return;
    
    const res = validateMove(start, direction);
    if (!res.valid) {
        writeToTerminal(`> start ${start} ${direction.toLowerCase()}`, 'log-command');
        writeToTerminal(`ERROR: Move invalid! ${res.error}.`, 'log-error');
        return;
    }
    
    // Start Animation block
    isAnimating = true;
    terminalInput.disabled = true;
    actionCard.classList.remove('active');
    
    writeToTerminal(`> start ${start} ${direction.toLowerCase()}`, 'log-command');
    writeToTerminal(`Validating move: starting from Bubble ${start} going ${direction}...`, 'log-info');
    
    const path = res.path;
    
    // Traverse path step-by-step
    for (let stepIdx = 0; stepIdx < path.length; stepIdx++) {
        const currNode = path[stepIdx];
        
        // Highlight in SVG
        highlightCountingNode(currNode);
        
        // Log in Console
        const label = (stepIdx === 0) ? `Step 1 (Start): Bubble ${currNode}` : `Step ${stepIdx + 1}: Bubble ${currNode}`;
        writeToTerminal(`  ${label}`, 'log-step');
        
        // Animation delay
        await new Promise(resolve => setTimeout(resolve, 400));
    }
    
    // Apply destination crossing
    const dest = res.dest;
    crossedSet.add(dest);
    
    writeToTerminal(`Destination reached! Bubble ${dest} is now crossed.`, 'log-success');
    
    // Reset selected bubble
    selectedBubble = null;
    
    // Check game over
    const statusCheck = evaluateGameOver();
    
    // Draw final board
    drawSvgBoard();
    updateStats();
    
    // Unlock input
    isAnimating = false;
    terminalInput.disabled = false;
    
    if (statusCheck.status !== 'PLAYING') {
        gameState = statusCheck.status;
        gameStatusBadge.textContent = (gameState === 'WON') ? 'Victory' : 'No Moves Left';
        gameStatusBadge.className = (gameState === 'WON') ? 'badge badge-won' : 'badge badge-lost';
        
        writeToTerminal(statusCheck.message, (gameState === 'WON') ? 'log-success' : 'log-error');
    } else {
        printTextBoard();
        writeToTerminal(`Enter next move or select a bubble.`, 'log-info');
    }
    
    terminalInput.focus();
}

// Highlight node currently being visited in the counting animation
function highlightCountingNode(num) {
    // Remove counting class from all
    document.querySelectorAll('.bubble-node').forEach(node => {
        node.classList.remove('counting');
    });
    
    // Add to current
    const activeNode = document.getElementById(`node-${num}`);
    if (activeNode) {
        activeNode.classList.add('counting');
    }
}

// Check if win or loss conditions met
function evaluateGameOver() {
    if (crossedSet.size === 6) {
        return { status: 'WON', message: `VICTORY! All 6 empty bubbles have been crossed!` };
    }
    
    return { status: 'PLAYING' };
}

// Handle Terminal Commands
function handleTerminalCommand(cmdString) {
    const raw = cmdString.trim();
    if (!raw) return;
    
    const tokens = raw.toLowerCase().split(/\s+/);
    const cmd = tokens[0];
    
    if (cmd === 'help') {
        writeToTerminal(`> ${raw}`, 'log-command');
        writeToTerminal(`Game Rules:`, 'log-info');
        writeToTerminal(`  - Choose a start bubble (1-7) that is not crossed.`, 'log-info');
        writeToTerminal(`  - Select CW (clockwise) or CCW (counter-clockwise).`, 'log-info');
        writeToTerminal(`  - Count exactly 6 steps (including starting bubble).`, 'log-info');
        writeToTerminal(`  - Red Bubble can be started from or counted over, but you cannot land on it.`, 'log-info');
        writeToTerminal(`Available Commands:`, 'log-info');
        writeToTerminal(`  - start <num> <cw|ccw> : Make a move (e.g. 'start 5 cw')`, 'log-info');
        writeToTerminal(`  - restart              : Restart/Reset the game board`, 'log-info');
        writeToTerminal(`  - help                 : Display this help message`, 'log-info');
    } else if (cmd === 'restart') {
        writeToTerminal(`> ${raw}`, 'log-command');
        initGame();
    } else if (cmd === 'start') {
        if (tokens.length < 3) {
            writeToTerminal(`> ${raw}`, 'log-command');
            writeToTerminal(`ERROR: Syntax is 'start <bubble_number> <direction>'. Example: 'start 5 cw'`, 'log-error');
            return;
        }
        
        const bubble = parseInt(tokens[1]);
        const dir = tokens[2].toUpperCase();
        
        if (isNaN(bubble) || bubble < 1 || bubble > 7) {
            writeToTerminal(`> ${raw}`, 'log-command');
            writeToTerminal(`ERROR: Invalid bubble number. Must be 1 to 7.`, 'log-error');
            return;
        }
        
        if (dir !== 'CW' && dir !== 'CCW') {
            writeToTerminal(`> ${raw}`, 'log-command');
            writeToTerminal(`ERROR: Invalid direction. Must be 'cw' or 'ccw'.`, 'log-error');
            return;
        }
        
        executeMove(bubble, dir);
    } else {
        writeToTerminal(`> ${raw}`, 'log-command');
        writeToTerminal(`ERROR: Unknown command '${cmd}'. Type 'help' for command listings.`, 'log-error');
    }
}

// Set up UI listeners
terminalInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const val = terminalInput.value;
        terminalInput.value = '';
        handleTerminalCommand(val);
    }
});

btnRestart.addEventListener('click', initGame);

btnMoveCw.addEventListener('click', () => {
    if (selectedBubble) {
        executeMove(selectedBubble, 'CW');
    }
});

btnMoveCcw.addEventListener('click', () => {
    if (selectedBubble) {
        executeMove(selectedBubble, 'CCW');
    }
});

redSeedSelect.addEventListener('change', initGame);

// Start Game on load
document.addEventListener('DOMContentLoaded', () => {
    initGame();
});
