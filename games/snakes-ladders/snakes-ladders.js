// Snakes and Ladders Game

class SnakesLaddersGame extends Game {
    constructor(gameContent) {
        super(gameContent, 'snakes-ladders');
        this.boardSize = 10;
        this.totalCells = this.boardSize * this.boardSize;
        this.playerPositions = [0, 0]; // 0-based index, 0 = start, 99 = finish
        this.diceValue = 1;
        this.rolling = false;
        this.snakes = [];
        this.ladders = [];
        this.botAI = null;
        this.gameStarted = false;
    }
    
    init() {
        this.setupSnakesAndLadders();
        this.setupUI();
        this.setupGame();
    }
    
    setupSnakesAndLadders() {
        // Classic snakes and ladders configuration
        this.snakes = [
            { head: 16, tail: 6 },
            { head: 47, tail: 26 },
            { head: 49, tail: 11 },
            { head: 56, tail: 53 },
            { head: 62, tail: 19 },
            { head: 64, tail: 60 },
            { head: 87, tail: 24 },
            { head: 93, tail: 73 },
            { head: 95, tail: 75 },
            { head: 98, tail: 78 }
        ];
        
        this.ladders = [
            { bottom: 1, top: 38 },
            { bottom: 4, top: 14 },
            { bottom: 9, top: 31 },
            { bottom: 21, top: 42 },
            { bottom: 28, top: 84 },
            { bottom: 36, top: 44 },
            { bottom: 51, top: 67 },
            { bottom: 71, top: 91 },
            { bottom: 80, top: 100 }
        ];
    }
    
    setupUI() {
        this.gameContent.innerHTML = `
            <div class="game-info">
                <div class="player-info ${this.currentPlayer === 0 ? 'active' : ''}">
                    <h4>Player 1</h4>
                    <div class="score">Position: <span id="player1-pos">1</span></div>
                </div>
                <div class="player-info ${this.currentPlayer === 1 ? 'active' : ''}">
                    <h4>Player 2</h4>
                    <div class="score">Position: <span id="player2-pos">1</span></div>
                </div>
            </div>
            
            <div class="mode-select">
                <button class="mode-btn ${this.mode === '1p' ? 'active' : ''}" onclick="currentGameInstance.setMode('1p')">1 Player</button>
                <button class="mode-btn ${this.mode === '2p' ? 'active' : ''}" onclick="currentGameInstance.setMode('2p')">2 Players</button>
            </div>
            
            <div class="difficulty-select ${this.mode === '1p' ? '' : 'hidden'}">
                <button class="difficulty-btn ${this.difficulty === 'easy' ? 'active' : ''}" onclick="currentGameInstance.setDifficulty('easy')">Easy</button>
                <button class="difficulty-btn ${this.difficulty === 'medium' ? 'active' : ''}" onclick="currentGameInstance.setDifficulty('medium')">Medium</button>
                <button class="difficulty-btn ${this.difficulty === 'hard' ? 'active' : ''}" onclick="currentGameInstance.setDifficulty('hard')">Hard</button>
            </div>
            
            <div class="game-board-container">
                <div class="snakes-ladders-board" id="snakes-ladders-board"></div>
            </div>
            
            <div class="dice-container">
                <div class="dice" id="dice" onclick="currentGameInstance.rollDice()">1</div>
                <p id="dice-message">Click the dice to roll</p>
            </div>
            
            <div class="game-message info" id="snakes-ladders-message">Select game mode and roll the dice!</div>
            
            <div class="game-controls">
                <button class="btn-secondary" onclick="currentGameInstance.restart()">Restart</button>
            </div>
            
            <div class="move-history" id="snakes-ladders-history"></div>
        `;
        
        this.createBoard();
    }
    
    createBoard() {
        const boardElement = this.gameContent.querySelector('#snakes-ladders-board');
        boardElement.innerHTML = '';
        
        // Create cells
        for (let i = 0; i < this.totalCells; i++) {
            const cell = document.createElement('div');
            const row = Math.floor(i / this.boardSize);
            const col = i % this.boardSize;
            
            // Alternate cell colors (checkerboard pattern)
            const isEven = (row + col) % 2 === 0;
            cell.className = `snakes-ladders-cell ${isEven ? 'even' : 'odd'}`;
            cell.dataset.position = i + 1; // 1-based position
            
            // Position the cell
            const cellSize = 45;
            const startX = (this.boardSize - 1 - col) * cellSize;
            const startY = row * cellSize;
            cell.style.left = `${startX}px`;
            cell.style.top = `${startY}px`;
            
            // Add position number
            cell.textContent = i + 1;
            
            boardElement.appendChild(cell);
        }
        
        // Add snakes
        this.snakes.forEach(snake => {
            const snakeElement = document.createElement('div');
            snakeElement.className = 'snake';
            
            // Position snake from head to tail
            const headPos = snake.head;
            const tailPos = snake.tail;
            const headRow = Math.floor((headPos - 1) / this.boardSize);
            const headCol = (headPos - 1) % this.boardSize;
            const tailRow = Math.floor((tailPos - 1) / this.boardSize);
            const tailCol = (tailPos - 1) % this.boardSize;
            
            const headX = (this.boardSize - 1 - headCol) * 45 + 20;
            const headY = headRow * 45 + 20;
            const tailX = (this.boardSize - 1 - tailCol) * 45 + 20;
            const tailY = tailRow * 45 + 20;
            
            // Calculate angle and distance
            const angle = Math.atan2(tailY - headY, tailX - headX);
            const distance = Math.sqrt(Math.pow(tailX - headX, 2) + Math.pow(tailY - headY, 2));
            
            snakeElement.style.left = `${headX}px`;
            snakeElement.style.top = `${headY}px`;
            snakeElement.style.width = `${distance}px`;
            snakeElement.style.transform = `rotate(${angle}rad)`;
            snakeElement.style.transformOrigin = '0 0';
            
            boardElement.appendChild(snakeElement);
        });
        
        // Add ladders
        this.ladders.forEach(ladder => {
            const ladderElement = document.createElement('div');
            ladderElement.className = 'ladder';
            
            // Position ladder from bottom to top
            const bottomPos = ladder.bottom;
            const topPos = ladder.top;
            const bottomRow = Math.floor((bottomPos - 1) / this.boardSize);
            const bottomCol = (bottomPos - 1) % this.boardSize;
            const topRow = Math.floor((topPos - 1) / this.boardSize);
            const topCol = (topPos - 1) % this.boardSize;
            
            const bottomX = (this.boardSize - 1 - bottomCol) * 45 + 20;
            const bottomY = bottomRow * 45 + 20;
            const topX = (this.boardSize - 1 - topCol) * 45 + 20;
            const topY = topRow * 45 + 20;
            
            // Calculate angle and distance
            const angle = Math.atan2(topY - bottomY, topX - bottomX);
            const distance = Math.sqrt(Math.pow(topX - bottomX, 2) + Math.pow(topY - bottomY, 2));
            
            ladderElement.style.left = `${bottomX}px`;
            ladderElement.style.top = `${bottomY}px`;
            ladderElement.style.width = `${distance}px`;
            ladderElement.style.transform = `rotate(${angle}rad)`;
            ladderElement.style.transformOrigin = '0 0';
            ladderElement.style.background = 'linear-gradient(to right, #4caf50, #8bc34a)';
            
            boardElement.appendChild(ladderElement);
        });
        
        // Create player pieces
        this.playerPieces = [];
        for (let i = 0; i < 2; i++) {
            const piece = document.createElement('div');
            piece.className = `player-piece player${i + 1}`;
            piece.textContent = i + 1;
            piece.style.left = '10px';
            piece.style.top = '10px';
            piece.style.transform = 'translate(-50%, -50%)';
            boardElement.appendChild(piece);
            this.playerPieces.push(piece);
        }
    }
    
    setupGame() {
        this.playerPositions = [0, 0];
        this.gameOver = false;
        this.currentPlayer = 0;
        this.moveHistory = [];
        this.gameStarted = false;
        this.rolling = false;
        this.diceValue = 1;
        
        // Set up players
        this.players = [
            { name: 'Player 1', symbol: '1', isBot: this.mode === '1p' && this.currentPlayer === 0 },
            { name: this.mode === '1p' ? 'Bot' : 'Player 2', symbol: '2', isBot: this.mode === '1p' && this.currentPlayer === 1 }
        ];
        
        // Initialize bot AI
        if (this.mode === '1p') {
            this.botAI = new SnakesLaddersBotAI(this.difficulty, this);
        }
        
        // Update UI
        this.updatePlayerInfo();
        this.updatePlayerPieces();
        this.updateMessage();
        this.renderMoveHistory();
        
        // Update dice
        this.updateDice();
    }
    
    setMode(mode) {
        this.mode = mode;
        this.gameContent.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        this.gameContent.querySelector(`.mode-btn[onclick*="'${mode}'"]`).classList.add('active');
        
        // Show/hide difficulty select
        const difficultySelect = this.gameContent.querySelector('.difficulty-select');
        if (mode === '1p') {
            difficultySelect.classList.remove('hidden');
        } else {
            difficultySelect.classList.add('hidden');
        }
        
        // Restart game with new mode
        this.restart();
    }
    
    setDifficulty(difficulty) {
        this.difficulty = difficulty;
        this.gameContent.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        this.gameContent.querySelector(`.difficulty-btn[onclick*="'${difficulty}'"]`).classList.add('active');
        
        // Update bot AI
        if (this.mode === '1p') {
            this.botAI = new SnakesLaddersBotAI(difficulty, this);
        }
        
        // Restart game with new difficulty
        this.restart();
    }
    
    rollDice() {
        if (this.rolling || this.gameOver) return;
        
        // Check if it's a bot's turn
        if (this.mode === '1p' && this.players[this.currentPlayer].isBot) return;
        
        this.rolling = true;
        const diceElement = this.gameContent.querySelector('#dice');
        const diceMessage = this.gameContent.querySelector('#dice-message');
        
        diceElement.classList.add('rolling');
        diceMessage.textContent = 'Rolling...';
        
        // Simulate dice rolling
        let rollCount = 0;
        const rollInterval = setInterval(() => {
            this.diceValue = getRandomInt(1, 6);
            diceElement.textContent = this.diceValue;
            rollCount++;
            
            if (rollCount >= 10) {
                clearInterval(rollInterval);
                diceElement.classList.remove('rolling');
                diceMessage.textContent = `You rolled ${this.diceValue}!`;
                this.rolling = false;
                this.gameStarted = true;
                
                // Make the move
                this.movePlayer(this.diceValue);
            }
        }, 100);
    }
    
    movePlayer(steps) {
        if (this.gameOver) return;
        
        const currentPos = this.playerPositions[this.currentPlayer];
        let newPos = currentPos + steps;
        
        // Check if move exceeds 100
        if (newPos > 100) {
            // Bounce back
            newPos = 100 - (newPos - 100);
            this.addToHistory(`rolled ${steps}, bounced back to ${newPos}`);
        } else {
            this.addToHistory(`rolled ${steps}, moved to ${newPos}`);
        }
        
        this.playerPositions[this.currentPlayer] = newPos;
        
        // Check for snakes or ladders
        let snakeOrLadder = null;
        
        // Check snakes
        for (const snake of this.snakes) {
            if (snake.head === newPos) {
                newPos = snake.tail;
                snakeOrLadder = { type: 'snake', from: snake.head, to: snake.tail };
                this.addToHistory(`bitten by snake from ${snake.head} to ${snake.tail}`);
                break;
            }
        }
        
        // Check ladders
        if (!snakeOrLadder) {
            for (const ladder of this.ladders) {
                if (ladder.bottom === newPos) {
                    newPos = ladder.top;
                    snakeOrLadder = { type: 'ladder', from: ladder.bottom, to: ladder.top };
                    this.addToHistory(`climbed ladder from ${ladder.bottom} to ${ladder.top}`);
                    break;
                }
            }
        }
        
        this.playerPositions[this.currentPlayer] = newPos;
        
        // Update UI
        this.updatePlayerPieces();
        this.updatePlayerInfo();
        this.updateMessage();
        this.renderMoveHistory();
        
        // Check for win
        if (newPos === 100) {
            this.endGame(`player${this.currentPlayer + 1}`);
            return;
        }
        
        // Switch player
        this.switchPlayer();
        
        // If next player is bot, make bot move
        if (this.mode === '1p' && this.players[this.currentPlayer].isBot && !this.gameOver) {
            setTimeout(() => {
                this.botMove();
            }, this.getBotDelay());
        }
    }
    
    botMove() {
        if (this.gameOver) return;
        
        const move = this.botAI.getBestMove();
        if (move) {
            this.diceValue = move;
            this.movePlayer(move);
        }
    }
    
    updatePlayerPieces() {
        this.playerPositions.forEach((pos, playerIndex) => {
            if (pos === 0) {
                // At start position
                this.playerPieces[playerIndex].style.left = '10px';
                this.playerPieces[playerIndex].style.top = '10px';
            } else {
                const row = Math.floor((pos - 1) / this.boardSize);
                const col = (pos - 1) % this.boardSize;
                const x = (this.boardSize - 1 - col) * 45 + 22.5;
                const y = row * 45 + 22.5;
                
                this.playerPieces[playerIndex].style.left = `${x}px`;
                this.playerPieces[playerIndex].style.top = `${y}px`;
            }
            
            // Add bounce animation if this player just moved
            if (playerIndex === this.currentPlayer) {
                this.playerPieces[playerIndex].classList.add('bounce');
                setTimeout(() => {
                    this.playerPieces[playerIndex].classList.remove('bounce');
                }, 500);
            }
        });
    }
    
    updateDice() {
        const diceElement = this.gameContent.querySelector('#dice');
        diceElement.textContent = this.diceValue;
    }
    
    updatePlayerInfo() {
        const playerInfoElements = this.gameContent.querySelectorAll('.player-info');
        playerInfoElements.forEach((element, index) => {
            element.classList.remove('active');
            if (index === this.currentPlayer) {
                element.classList.add('active');
            }
            
            // Update player names and positions
            const nameElement = element.querySelector('h4');
            const posElement = element.querySelector('.score span');
            if (nameElement && posElement) {
                const player = this.players[index];
                nameElement.textContent = player.name + (player.isBot ? ' 🤖' : '');
                posElement.textContent = this.playerPositions[index] === 0 ? '1' : this.playerPositions[index];
            }
        });
    }
    
    updateMessage() {
        const messageElement = this.gameContent.querySelector('#snakes-ladders-message');
        if (!messageElement) return;
        
        if (this.gameOver) return;
        
        if (this.mode === '1p' && this.players[this.currentPlayer].isBot) {
            messageElement.textContent = 'Bot is thinking...';
            messageElement.className = 'game-message info';
        } else if (!this.gameStarted) {
            messageElement.textContent = 'Click the dice to start!';
            messageElement.className = 'game-message info';
        } else {
            messageElement.textContent = `${this.players[this.currentPlayer].name}'s turn - Click the dice to roll`;
            messageElement.className = 'game-message info';
        }
    }
    
    restart() {
        super.restart();
        this.gameStarted = false;
        this.rolling = false;
        this.diceValue = 1;
        this.updatePlayerInfo();
        this.updatePlayerPieces();
        this.updateDice();
        this.updateMessage();
        this.renderMoveHistory();
    }
    
    cleanup() {
        // Clean up any event listeners or timers
    }
}

// Snakes and Ladders Bot AI
class SnakesLaddersBotAI extends BotAI {
    constructor(difficulty, game) {
        super(difficulty, game);
    }
    
    getBestMove() {
        switch (this.difficulty) {
            case 'easy':
                return this.getRandomMove();
            case 'medium':
                return this.getMediumMove();
            case 'hard':
                return this.getHardMove();
            default:
                return this.getMediumMove();
        }
    }
    
    getRandomMove() {
        return getRandomInt(1, 6);
    }
    
    getMediumMove() {
        // 50% chance to make a smart move, 50% random
        if (Math.random() < 0.5) {
            return this.getRandomMove();
        }
        return this.getSmartMove();
    }
    
    getHardMove() {
        // Always make the best move
        return this.getSmartMove();
    }
    
    getSmartMove() {
        const currentPos = this.game.playerPositions[this.game.currentPlayer];
        
        // If we can win, roll the exact number needed
        if (currentPos + 6 >= 100) {
            const needed = 100 - currentPos;
            if (needed >= 1 && needed <= 6) {
                return needed;
            }
        }
        
        // If we're close to 100, avoid overshooting
        if (currentPos > 94) {
            return Math.min(6, 100 - currentPos);
        }
        
        // Try to land on a ladder bottom
        for (const ladder of this.game.ladders) {
            const needed = ladder.bottom - currentPos;
            if (needed >= 1 && needed <= 6) {
                return needed;
            }
        }
        
        // Try to avoid landing on a snake head
        const safeMoves = [];
        for (let i = 1; i <= 6; i++) {
            const newPos = currentPos + i;
            let isSafe = true;
            
            // Check if this position has a snake
            for (const snake of this.game.snakes) {
                if (snake.head === newPos) {
                    isSafe = false;
                    break;
                }
            }
            
            // Check if this position is a ladder bottom (good)
            for (const ladder of this.game.ladders) {
                if (ladder.bottom === newPos) {
                    isSafe = true; // Override, ladders are good
                    break;
                }
            }
            
            if (isSafe) {
                safeMoves.push(i);
            }
        }
        
        if (safeMoves.length > 0) {
            return safeMoves[Math.floor(Math.random() * safeMoves.length)];
        }
        
        // If no safe moves, just pick a random one
        return getRandomInt(1, 6);
    }
}

// Initialize Snakes and Ladders
function initSnakesLadders(gameContent) {
    return new SnakesLaddersGame(gameContent);
}
