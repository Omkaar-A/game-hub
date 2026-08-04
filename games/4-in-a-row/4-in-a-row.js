// 4 in a Row Game

class FourInARowGame extends Game {
    constructor(gameContent) {
        super(gameContent, '4-in-a-row');
        this.rows = 6;
        this.cols = 7;
        this.board = [];
        this.winningCells = [];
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
                    <div class="score">🟡</div>
                </div>
                <div class="player-info ${this.currentPlayer === 1 ? 'active' : ''}">
                    <h4>Player 2</h4>
                    <div class="score">🔴</div>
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
                <div class="four-in-a-row-board" id="four-in-a-row-board"></div>
            </div>
            
            <div class="game-message info" id="four-in-a-row-message">Select game mode</div>
            
            <div class="game-controls">
                <button class="btn-secondary" onclick="currentGameInstance.restart()">Restart</button>
            </div>
            
            <div class="move-history" id="four-in-a-row-history"></div>
        `;
        
        // Create board
        this.createBoard();
    }
    
    createBoard() {
        const boardElement = this.gameContent.querySelector('#four-in-a-row-board');
        boardElement.innerHTML = '';
        
        // Create grid
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const cell = document.createElement('div');
                cell.className = 'four-in-a-row-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                cell.addEventListener('click', () => this.handleColumnClick(col));
                boardElement.appendChild(cell);
            }
        }
    }
    
    setupGame() {
        this.board = Array(this.rows).fill().map(() => Array(this.cols).fill(''));
        this.gameOver = false;
        this.currentPlayer = 0;
        this.moveHistory = [];
        this.winningCells = [];
        
        // Set up players
        this.players = [
            { name: 'Player 1', symbol: '🟡', isBot: this.mode === '1p' && this.currentPlayer === 0 },
            { name: this.mode === '1p' ? 'Bot' : 'Player 2', symbol: '🔴', isBot: this.mode === '1p' && this.currentPlayer === 1 }
        ];
        
        // Initialize bot AI
        if (this.mode === '1p') {
            this.botAI = new FourInARowBotAI(this.difficulty, this);
        }
        
        // Update UI
        this.updatePlayerInfo();
        this.updateBoard();
        this.updateMessage();
        this.renderMoveHistory();
        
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
            this.botAI = new FourInARowBotAI(difficulty, this);
        }
        
        // Restart game with new difficulty
        this.restart();
    }
    
    handleColumnClick(col) {
        if (this.gameOver || this.botThinking) return;
        
        // Check if it's a bot's turn
        if (this.players[this.currentPlayer].isBot) return;
        
        // Find the first empty row in this column
        for (let row = this.rows - 1; row >= 0; row--) {
            if (this.board[row][col] === '') {
                this.makeMove(row, col);
                return;
            }
        }
    }
    
    makeMove(row, col) {
        if (this.gameOver || this.board[row][col] !== '') return;
        
        // Make the move
        this.board[row][col] = this.players[this.currentPlayer].symbol;
        this.addToHistory(`placed ${this.players[this.currentPlayer].symbol} at column ${col + 1}`);
        
        // Check for win
        if (this.checkWin(row, col)) {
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
            const { row, col } = bestMove;
            this.makeMove(row, col);
        }
    }
    
    checkWin(row, col) {
        const directions = [
            [0, 1],  // horizontal
            [1, 0],  // vertical
            [1, 1],  // diagonal down-right
            [1, -1]  // diagonal down-left
        ];
        
        const symbol = this.board[row][col];
        
        for (const [dx, dy] of directions) {
            let count = 1;
            this.winningCells = [{ row, col }];
            
            // Check in positive direction
            for (let i = 1; i < 4; i++) {
                const newRow = row + i * dx;
                const newCol = col + i * dy;
                if (newRow >= 0 && newRow < this.rows && newCol >= 0 && newCol < this.cols && 
                    this.board[newRow][newCol] === symbol) {
                    count++;
                    this.winningCells.push({ row: newRow, col: newCol });
                } else {
                    break;
                }
            }
            
            // Check in negative direction
            for (let i = 1; i < 4; i++) {
                const newRow = row - i * dx;
                const newCol = col - i * dy;
                if (newRow >= 0 && newRow < this.rows && newCol >= 0 && newCol < this.cols && 
                    this.board[newRow][newCol] === symbol) {
                    count++;
                    this.winningCells.push({ row: newRow, col: newCol });
                } else {
                    break;
                }
            }
            
            if (count >= 4) {
                return true;
            }
        }
        
        return false;
    }
    
    checkDraw() {
        // Check if all cells are filled
        for (let col = 0; col < this.cols; col++) {
            if (this.board[0][col] === '') {
                return false;
            }
        }
        return true;
    }
    
    highlightWinningCells() {
        this.winningCells.forEach(({ row, col }) => {
            const cell = this.gameContent.querySelector(`.four-in-a-row-cell[data-row="${row}"][data-col="${col}"]`);
            if (cell) {
                cell.classList.add('winning');
            }
        });
    }
    
    updateBoard() {
        const cells = this.gameContent.querySelectorAll('.four-in-a-row-cell');
        cells.forEach(cell => {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            cell.textContent = '';
            cell.className = 'four-in-a-row-cell';
            
            if (this.board[row][col] === '🟡') {
                cell.classList.add('player1');
            } else if (this.board[row][col] === '🔴') {
                cell.classList.add('player2');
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
        const messageElement = this.gameContent.querySelector('#four-in-a-row-message');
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
        this.winningCells = [];
        this.updatePlayerInfo();
        this.updateBoard();
        this.updateMessage();
        this.renderMoveHistory();
        
        // Clear winning highlights
        const cells = this.gameContent.querySelectorAll('.four-in-a-row-cell');
        cells.forEach(cell => {
            cell.classList.remove('winning');
        });
    }
    
    cleanup() {
        // Clean up any event listeners or timers
    }
}

// 4 in a Row Bot AI
class FourInARowBotAI extends BotAI {
    constructor(difficulty, game) {
        super(difficulty, game);
    }
    
    getBestMove() {
        // Find all valid moves (columns that aren't full)
        const validColumns = [];
        for (let col = 0; col < this.game.cols; col++) {
            if (this.game.board[0][col] === '') {
                validColumns.push(col);
            }
        }
        
        if (validColumns.length === 0) return null;
        
        switch (this.difficulty) {
            case 'easy':
                return { row: this.getRowForColumn(validColumns[Math.floor(Math.random() * validColumns.length)]), 
                         col: validColumns[Math.floor(Math.random() * validColumns.length)] };
            case 'medium':
                return this.getMediumMove(validColumns);
            case 'hard':
                return this.getHardMove(validColumns);
            default:
                return this.getMediumMove(validColumns);
        }
    }
    
    getRowForColumn(col) {
        for (let row = this.game.rows - 1; row >= 0; row--) {
            if (this.game.board[row][col] === '') {
                return row;
            }
        }
        return -1;
    }
    
    getSmartMove(validColumns) {
        // Check for winning move
        const winningMove = this.findWinningMove(this.game.players[this.game.currentPlayer].symbol);
        if (winningMove) return winningMove;
        
        // Block opponent's winning move
        const opponentSymbol = this.game.players[this.game.currentPlayer === 0 ? 1 : 0].symbol;
        const blockingMove = this.findWinningMove(opponentSymbol);
        if (blockingMove) return blockingMove;
        
        // Try to create a threat (3 in a row with space)
        const threatMove = this.findThreatMove(this.game.players[this.game.currentPlayer].symbol);
        if (threatMove) return threatMove;
        
        // Try to block opponent's threat
        const opponentThreat = this.findThreatMove(opponentSymbol);
        if (opponentThreat) return opponentThreat;
        
        // Prefer center columns
        const centerColumns = [3, 2, 4, 1, 5, 0, 6];
        for (const col of centerColumns) {
            if (validColumns.includes(col)) {
                return { row: this.getRowForColumn(col), col };
            }
        }
        
        // Take any valid column
        return { row: this.getRowForColumn(validColumns[0]), col: validColumns[0] };
    }
    
    findWinningMove(symbol) {
        for (let col = 0; col < this.game.cols; col++) {
            // Simulate dropping a piece in this column
            const row = this.getRowForColumn(col);
            if (row === -1) continue;
            
            // Temporarily place the piece
            this.game.board[row][col] = symbol;
            
            // Check if this creates a win
            if (this.game.checkWin(row, col)) {
                this.game.board[row][col] = ''; // Undo the move
                return { row, col };
            }
            
            // Undo the move
            this.game.board[row][col] = '';
        }
        return null;
    }
    
    findThreatMove(symbol) {
        // Look for columns that would create 3 in a row with space for a 4th
        for (let col = 0; col < this.game.cols; col++) {
            const row = this.getRowForColumn(col);
            if (row === -1) continue;
            
            this.game.board[row][col] = symbol;
            
            // Check if this creates a threat (3 in a row with space)
            if (this.hasThreat(row, col, symbol)) {
                this.game.board[row][col] = '';
                return { row, col };
            }
            
            this.game.board[row][col] = '';
        }
        return null;
    }
    
    hasThreat(row, col, symbol) {
        const directions = [
            [0, 1],  // horizontal
            [1, 0],  // vertical
            [1, 1],  // diagonal down-right
            [1, -1]  // diagonal down-left
        ];
        
        for (const [dx, dy] of directions) {
            let count = 1;
            let emptyCount = 0;
            
            // Check in positive direction
            for (let i = 1; i < 4; i++) {
                const newRow = row + i * dx;
                const newCol = col + i * dy;
                if (newRow >= 0 && newRow < this.game.rows && newCol >= 0 && newCol < this.game.cols) {
                    if (this.game.board[newRow][newCol] === symbol) {
                        count++;
                    } else if (this.game.board[newRow][newCol] === '') {
                        emptyCount++;
                    } else {
                        break;
                    }
                } else {
                    break;
                }
            }
            
            // Check in negative direction
            for (let i = 1; i < 4; i++) {
                const newRow = row - i * dx;
                const newCol = col - i * dy;
                if (newRow >= 0 && newRow < this.game.rows && newCol >= 0 && newCol < this.game.cols) {
                    if (this.game.board[newRow][newCol] === symbol) {
                        count++;
                    } else if (this.game.board[newRow][newCol] === '') {
                        emptyCount++;
                    } else {
                        break;
                    }
                } else {
                    break;
                }
            }
            
            // If we have 3 pieces and at least one empty space, it's a threat
            if (count >= 3 && emptyCount >= 1) {
                return true;
            }
        }
        
        return false;
    }
    
    getMediumMove(validColumns) {
        // 60% chance to make a smart move, 40% random
        if (Math.random() < 0.4) {
            const col = validColumns[Math.floor(Math.random() * validColumns.length)];
            return { row: this.getRowForColumn(col), col };
        }
        return this.getSmartMove(validColumns);
    }
    
    getHardMove(validColumns) {
        // Always make the best move
        return this.getSmartMove(validColumns);
    }
}

// Initialize 4 in a Row
function init4InARow(gameContent) {
    return new FourInARowGame(gameContent);
}
