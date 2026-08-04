// Tic-Tac-Toe Game

class TicTacToeGame extends Game {
    constructor(gameContent) {
        super(gameContent, 'tic-tac-toe');
        this.board = ['', '', '', '', '', '', '', '', ''];
        this.winningCombinations = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
            [0, 4, 8], [2, 4, 6]             // diagonals
        ];
        this.botAI = null;
    }
    
    init() {
        this.setupUI();
        this.setupGame();
    }
    
    setupUI() {
        this.gameContent.innerHTML = `
            <div class="game-info">
                <div class="player-info ${this.currentPlayer === 0 ? 'active' : ''}">
                    <h4>Player 1</h4>
                    <div class="score">✕</div>
                </div>
                <div class="player-info ${this.currentPlayer === 1 ? 'active' : ''}">
                    <h4>Player 2</h4>
                    <div class="score">⭕</div>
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
                <div class="ttt-board" id="ttt-board"></div>
            </div>
            
            <div class="game-message info" id="ttt-message">Select game mode</div>
            
            <div class="game-controls">
                <button class="btn-secondary" onclick="currentGameInstance.restart()">Restart</button>
            </div>
            
            <div class="move-history" id="ttt-history"></div>
        `;
        
        // Create board cells
        const boardElement = this.gameContent.querySelector('#ttt-board');
        boardElement.innerHTML = '';
        for (let i = 0; i < 9; i++) {
            const cell = document.createElement('div');
            cell.className = 'ttt-cell';
            cell.dataset.index = i;
            cell.addEventListener('click', () => this.handleCellClick(i));
            boardElement.appendChild(cell);
        }
    }
    
    setupGame() {
        this.board = ['', '', '', '', '', '', '', '', ''];
        this.gameOver = false;
        this.currentPlayer = 0;
        this.moveHistory = [];
        
        // Set up players
        this.players = [
            { name: 'Player 1', symbol: '✕', isBot: this.mode === '1p' && this.currentPlayer === 0 },
            { name: this.mode === '1p' ? 'Bot' : 'Player 2', symbol: '⭕', isBot: this.mode === '1p' && this.currentPlayer === 1 }
        ];
        
        // Initialize bot AI
        if (this.mode === '1p') {
            this.botAI = new TicTacToeBotAI(this.difficulty, this);
        }
        
        // Update UI
        this.updatePlayerInfo();
        this.updateBoard();
        this.updateMessage();
        
        // If bot starts first, make bot move after a delay
        if (this.mode === '1p' && this.currentPlayer === 0 && this.players[0].isBot) {
            setTimeout(() => this.botMove(), 500);
        }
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
            this.botAI = new TicTacToeBotAI(difficulty, this);
        }
        
        // Restart game with new difficulty
        this.restart();
    }
    
    handleCellClick(index) {
        if (this.gameOver || this.board[index] !== '' || this.botThinking) return;
        
        // Check if it's a bot's turn
        if (this.players[this.currentPlayer].isBot) return;
        
        this.makeMove(index);
    }
    
    makeMove(index) {
        if (this.gameOver || this.board[index] !== '') return;
        
        // Make the move
        this.board[index] = this.players[this.currentPlayer].symbol;
        this.addToHistory(`placed ${this.players[this.currentPlayer].symbol} at position ${index + 1}`);
        
        // Check for win
        if (this.checkWin()) {
            this.endGame(`player${this.currentPlayer + 1}`);
            this.highlightWinningCells();
            return;
        }
        
        // Check for draw
        if (this.checkDraw()) {
            this.endGame('draw');
            return;
        }
        
        // Switch player
        this.switchPlayer();
        this.updatePlayerInfo();
        this.updateBoard();
        this.updateMessage();
        this.renderMoveHistory();
        
        // If next player is bot, make bot move
        if (this.mode === '1p' && this.players[this.currentPlayer].isBot && !this.gameOver) {
            this.botThinking = true;
            this.updateMessage('Bot is thinking...');
            
            setTimeout(() => {
                this.botThinking = false;
                this.botMove();
            }, this.getBotDelay());
        }
    }
    
    botMove() {
        if (this.gameOver) return;
        
        const bestMove = this.botAI.getBestMove();
        if (bestMove !== null) {
            this.makeMove(bestMove);
        }
    }
    
    checkWin() {
        for (const combo of this.winningCombinations) {
            const [a, b, c] = combo;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                this.winningCombo = combo;
                return true;
            }
        }
        return false;
    }
    
    checkDraw() {
        return !this.board.includes('') && !this.checkWin();
    }
    
    highlightWinningCells() {
        if (this.winningCombo) {
            this.winningCombo.forEach(index => {
                const cell = this.gameContent.querySelector(`.ttt-cell[data-index="${index}"]`);
                if (cell) {
                    cell.classList.add('winning');
                }
            });
        }
    }
    
    updateBoard() {
        const cells = this.gameContent.querySelectorAll('.ttt-cell');
        cells.forEach((cell, index) => {
            cell.textContent = this.board[index];
            cell.className = 'ttt-cell';
            if (this.board[index] === '✕') {
                cell.classList.add('x');
            } else if (this.board[index] === '⭕') {
                cell.classList.add('o');
            }
        });
    }
    
    updatePlayerInfo() {
        const playerInfoElements = this.gameContent.querySelectorAll('.player-info');
        playerInfoElements.forEach((element, index) => {
            element.classList.remove('active');
            if (index === this.currentPlayer) {
                element.classList.add('active');
            }
            
            // Update player names
            const nameElement = element.querySelector('h4');
            if (nameElement) {
                const player = this.players[index];
                nameElement.textContent = player.name + (player.isBot ? ' 🤖' : '');
            }
        });
    }
    
    updateMessage() {
        const messageElement = this.gameContent.querySelector('#ttt-message');
        if (!messageElement) return;
        
        if (this.gameOver) return;
        
        if (this.mode === '1p' && this.players[this.currentPlayer].isBot) {
            messageElement.textContent = 'Bot is thinking...';
            messageElement.className = 'game-message info';
        } else {
            messageElement.textContent = `${this.players[this.currentPlayer].name}'s turn (${this.players[this.currentPlayer].symbol})`;
            messageElement.className = 'game-message info';
        }
    }
    
    restart() {
        super.restart();
        this.winningCombo = null;
        this.updatePlayerInfo();
        this.updateBoard();
        this.updateMessage();
        this.renderMoveHistory();
        
        // Clear winning highlights
        const cells = this.gameContent.querySelectorAll('.ttt-cell');
        cells.forEach(cell => {
            cell.classList.remove('winning');
        });
    }
    
    cleanup() {
        // Clean up any event listeners or timers
    }
}

// Tic-Tac-Toe Bot AI
class TicTacToeBotAI extends BotAI {
    constructor(difficulty, game) {
        super(difficulty, game);
    }
    
    getBestMove() {
        const emptyCells = this.game.board
            .map((cell, index) => cell === '' ? index : null)
            .filter(val => val !== null);
        
        if (emptyCells.length === 0) return null;
        
        switch (this.difficulty) {
            case 'easy':
                return this.getRandomMove(emptyCells);
            case 'medium':
                return this.getMediumMove(emptyCells);
            case 'hard':
                return this.getHardMove(emptyCells);
            default:
                return this.getMediumMove(emptyCells);
        }
    }
    
    getSmartMove(validMoves) {
        // Check for winning move
        const winningMove = this.findWinningMove(this.game.players[this.game.currentPlayer].symbol);
        if (winningMove !== null) return winningMove;
        
        // Block opponent's winning move
        const opponentSymbol = this.game.players[this.game.currentPlayer === 0 ? 1 : 0].symbol;
        const blockingMove = this.findWinningMove(opponentSymbol);
        if (blockingMove !== null) return blockingMove;
        
        // Try to take center
        if (validMoves.includes(4)) return 4;
        
        // Try to take a corner
        const corners = [0, 2, 6, 8];
        const availableCorners = corners.filter(corner => validMoves.includes(corner));
        if (availableCorners.length > 0) {
            return availableCorners[Math.floor(Math.random() * availableCorners.length)];
        }
        
        // Take any available move
        return validMoves[0];
    }
    
    findWinningMove(symbol) {
        for (const combo of this.game.winningCombinations) {
            const [a, b, c] = combo;
            const board = this.game.board;
            
            // Check if two cells have the symbol and one is empty
            if (board[a] === symbol && board[b] === symbol && board[c] === '') return c;
            if (board[a] === symbol && board[c] === symbol && board[b] === '') return b;
            if (board[b] === symbol && board[c] === symbol && board[a] === '') return a;
        }
        return null;
    }
    
    getMediumMove(validMoves) {
        // 70% chance to make a smart move, 30% random
        if (Math.random() < 0.3) {
            return this.getRandomMove(validMoves);
        }
        return this.getSmartMove(validMoves);
    }
    
    getHardMove(validMoves) {
        // Always make the best move
        return this.getSmartMove(validMoves);
    }
}

// Initialize Tic-Tac-Toe
function initTicTacToe(gameContent) {
    return new TicTacToeGame(gameContent);
}
