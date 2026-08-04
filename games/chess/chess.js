// Chess Game

class ChessGame extends Game {
    constructor(gameContent) {
        super(gameContent, 'chess');
        this.boardSize = 8;
        this.board = [];
        this.selectedCell = null;
        this.possibleMoves = [];
        this.whiteTime = 300; // 5 minutes
        this.blackTime = 300;
        this.timerInterval = null;
        this.gameStarted = false;
        this.botAI = null;
        this.castlingRights = {
            white: { kingSide: true, queenSide: true },
            black: { kingSide: true, queenSide: true }
        };
        this.enPassantTarget = null;
        this.halfMoveClock = 0;
        this.fullMoveNumber = 1;
    }
    
    init() {
        this.setupUI();
        this.setupGame();
    }
    
    setupUI() {
        this.gameContent.innerHTML = `
            <div class="chess-info">
                <div class="chess-timer">
                    <h4>White</h4>
                    <div class="time" id="white-time">05:00</div>
                </div>
                <div class="chess-timer">
                    <h4>Black</h4>
                    <div class="time" id="black-time">05:00</div>
                </div>
            </div>
            
            <div class="game-info">
                <div class="player-info ${this.currentPlayer === 0 ? 'active' : ''}">
                    <h4>White</h4>
                    <div class="score">To move</div>
                </div>
                <div class="player-info ${this.currentPlayer === 1 ? 'active' : ''}">
                    <h4>Black</h4>
                    <div class="score">Waiting</div>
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
                <div class="chess-board" id="chess-board"></div>
            </div>
            
            <div class="game-message info" id="chess-message">Select game mode</div>
            
            <div class="game-controls">
                <button class="btn-secondary" onclick="currentGameInstance.restart()">Restart</button>
                <button class="btn-secondary" onclick="currentGameInstance.resetTimers()">Reset Timers</button>
            </div>
            
            <div class="move-history" id="chess-history"></div>
        `;
        
        this.createBoard();
    }
    
    createBoard() {
        const boardElement = this.gameContent.querySelector('#chess-board');
        boardElement.innerHTML = '';
        
        // Create cells
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const cell = document.createElement('div');
                cell.className = `chess-cell ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                cell.dataset.row = row;
                cell.dataset.col = col;
                cell.addEventListener('click', () => this.handleCellClick(row, col));
                boardElement.appendChild(cell);
            }
        }
    }
    
    setupGame() {
        this.initializeBoard();
        this.gameOver = false;
        this.currentPlayer = 0; // 0 = white, 1 = black
        this.moveHistory = [];
        this.selectedCell = null;
        this.possibleMoves = [];
        this.gameStarted = false;
        this.whiteTime = 300;
        this.blackTime = 300;
        this.castlingRights = {
            white: { kingSide: true, queenSide: true },
            black: { kingSide: true, queenSide: true }
        };
        this.enPassantTarget = null;
        this.halfMoveClock = 0;
        this.fullMoveNumber = 1;
        
        // Set up players
        this.players = [
            { name: 'White', color: 'white', isBot: this.mode === '1p' && this.currentPlayer === 0 },
            { name: this.mode === '1p' ? 'Bot (Black)' : 'Black', color: 'black', isBot: this.mode === '1p' && this.currentPlayer === 1 }
        ];
        
        // Initialize bot AI
        if (this.mode === '1p') {
            this.botAI = new ChessBotAI(this.difficulty, this);
        }
        
        // Update UI
        this.updateBoard();
        this.updatePlayerInfo();
        this.updateMessage();
        this.renderMoveHistory();
        this.updateTimers();
        
        // Start timer
        this.startTimer();
        
        // If bot starts first (black), make bot move after a delay
        if (this.mode === '1p' && this.currentPlayer === 1 && this.players[1].isBot) {
            setTimeout(() => this.botMove(), 500);
        }
    }
    
    initializeBoard() {
        // Initialize empty board
        this.board = Array(this.boardSize).fill().map(() => Array(this.boardSize).fill(null));
        
        // Set up pawns
        for (let col = 0; col < this.boardSize; col++) {
            this.board[1][col] = { type: 'pawn', color: 'black' };
            this.board[6][col] = { type: 'pawn', color: 'white' };
        }
        
        // Set up other pieces
        const pieces = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
        
        for (let col = 0; col < this.boardSize; col++) {
            this.board[0][col] = { type: pieces[col], color: 'black' };
            this.board[7][col] = { type: pieces[col], color: 'white' };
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
            this.botAI = new ChessBotAI(difficulty, this);
        }
        
        // Restart game with new difficulty
        this.restart();
    }
    
    handleCellClick(row, col) {
        if (this.gameOver || this.botThinking) return;
        
        // Check if it's a bot's turn
        if (this.players[this.currentPlayer].isBot) return;
        
        const piece = this.board[row][col];
        const currentColor = this.currentPlayer === 0 ? 'white' : 'black';
        
        // If no cell is selected and we clicked on our piece, select it
        if (!this.selectedCell && piece && piece.color === currentColor) {
            this.selectedCell = { row, col };
            this.possibleMoves = this.getPossibleMoves(row, col);
            this.updateBoard();
            return;
        }
        
        // If a cell is selected and we clicked on a possible move, make the move
        if (this.selectedCell && this.isPossibleMove(row, col)) {
            this.makeMove(this.selectedCell.row, this.selectedCell.col, row, col);
            this.selectedCell = null;
            this.possibleMoves = [];
            this.updateBoard();
            return;
        }
        
        // If we clicked on another piece of the same color, select that instead
        if (piece && piece.color === currentColor) {
            this.selectedCell = { row, col };
            this.possibleMoves = this.getPossibleMoves(row, col);
            this.updateBoard();
            return;
        }
        
        // Otherwise, deselect
        this.selectedCell = null;
        this.possibleMoves = [];
        this.updateBoard();
    }
    
    isPossibleMove(row, col) {
        return this.possibleMoves.some(move => move.row === row && move.col === col);
    }
    
    makeMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        if (!piece) return;
        
        const currentColor = piece.color;
        const capturedPiece = this.board[toRow][toCol];
        
        // Move the piece
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;
        
        // Add to history
        const moveNotation = this.getMoveNotation(piece, fromRow, fromCol, toRow, toCol, capturedPiece);
        this.addToHistory(moveNotation);
        
        // Check for special moves
        this.handleSpecialMoves(piece, fromRow, fromCol, toRow, toCol);
        
        // Check for check/checkmate
        const isCheck = this.isInCheck(currentColor === 'white' ? 'black' : 'white');
        const isCheckmate = isCheck && this.isCheckmate(currentColor === 'white' ? 'black' : 'white');
        
        // Check for win
        if (isCheckmate) {
            this.endGame(currentColor === 'white' ? 'player1' : 'player2');
            this.updateMessage(`Checkmate! ${currentColor.toUpperCase()} wins!`);
            this.stopTimer();
            return;
        }
        
        // Check for draw by stalemate
        if (!isCheck && this.isStalemate(currentColor === 'white' ? 'black' : 'white')) {
            this.endGame('draw');
            this.updateMessage('Stalemate! Game drawn.');
            this.stopTimer();
            return;
        }
        
        // Check for draw by insufficient material
        if (this.isInsufficientMaterial()) {
            this.endGame('draw');
            this.updateMessage('Draw by insufficient material.');
            this.stopTimer();
            return;
        }
        
        // Check for draw by threefold repetition
        if (this.isThreefoldRepetition()) {
            this.endGame('draw');
            this.updateMessage('Draw by threefold repetition.');
            this.stopTimer();
            return;
        }
        
        // Check for draw by 50-move rule
        if (this.halfMoveClock >= 100) {
            this.endGame('draw');
            this.updateMessage('Draw by 50-move rule.');
            this.stopTimer();
            return;
        }
        
        // Switch player
        this.switchPlayer();
        this.fullMoveNumber++;
        
        // Update UI
        this.updateBoard();
        this.updatePlayerInfo();
        this.updateMessage();
        this.renderMoveHistory();
        
        // Reset selected cell
        this.selectedCell = null;
        this.possibleMoves = [];
        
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
        
        const move = this.botAI.getBestMove();
        if (move) {
            const { fromRow, fromCol, toRow, toCol } = move;
            this.makeMove(fromRow, fromCol, toRow, toCol);
        }
    }
    
    getPossibleMoves(row, col) {
        const piece = this.board[row][col];
        if (!piece) return [];
        
        const moves = [];
        const currentColor = piece.color;
        const opponentColor = currentColor === 'white' ? 'black' : 'white';
        
        switch (piece.type) {
            case 'pawn':
                moves.push(...this.getPawnMoves(row, col, currentColor));
                break;
            case 'rook':
                moves.push(...this.getRookMoves(row, col, currentColor, opponentColor));
                break;
            case 'knight':
                moves.push(...this.getKnightMoves(row, col, currentColor, opponentColor));
                break;
            case 'bishop':
                moves.push(...this.getBishopMoves(row, col, currentColor, opponentColor));
                break;
            case 'queen':
                moves.push(...this.getQueenMoves(row, col, currentColor, opponentColor));
                break;
            case 'king':
                moves.push(...this.getKingMoves(row, col, currentColor, opponentColor));
                break;
        }
        
        // Filter out moves that would put the king in check
        return moves.filter(move => {
            // Simulate the move
            const originalBoard = cloneObject(this.board);
            const originalCastling = cloneObject(this.castlingRights);
            const originalEnPassant = this.enPassantTarget;
            
            this.board[move.row][move.col] = piece;
            this.board[row][col] = null;
            
            // Check if this move would put our king in check
            const inCheck = this.isInCheck(currentColor);
            
            // Restore board
            this.board = originalBoard;
            this.castlingRights = originalCastling;
            this.enPassantTarget = originalEnPassant;
            
            return !inCheck;
        });
    }
    
    getPawnMoves(row, col, color) {
        const moves = [];
        const direction = color === 'white' ? -1 : 1;
        
        // Forward move
        if (this.isValidPosition(row + direction, col) && !this.board[row + direction][col]) {
            moves.push({ row: row + direction, col });
            
            // Double move from starting position
            const startRow = color === 'white' ? 6 : 1;
            if (row === startRow && !this.board[row + 2 * direction][col]) {
                moves.push({ row: row + 2 * direction, col });
            }
        }
        
        // Capture moves
        for (const dc of [-1, 1]) {
            const newRow = row + direction;
            const newCol = col + dc;
            if (this.isValidPosition(newRow, newCol)) {
                const targetPiece = this.board[newRow][newCol];
                if (targetPiece && targetPiece.color !== color) {
                    moves.push({ row: newRow, col: newCol });
                }
                
                // En passant
                if (this.enPassantTarget && 
                    this.enPassantTarget.row === newRow && 
                    this.enPassantTarget.col === newCol) {
                    moves.push({ row: newRow, col: newCol, enPassant: true });
                }
            }
        }
        
        return moves;
    }
    
    getRookMoves(row, col, color, opponentColor) {
        const moves = [];
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        
        for (const [dr, dc] of directions) {
            for (let i = 1; i < this.boardSize; i++) {
                const newRow = row + i * dr;
                const newCol = col + i * dc;
                
                if (!this.isValidPosition(newRow, newCol)) break;
                
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece) {
                    moves.push({ row: newRow, col: newCol });
                } else if (targetPiece.color !== color) {
                    moves.push({ row: newRow, col: newCol });
                    break;
                } else {
                    break;
                }
            }
        }
        
        return moves;
    }
    
    getKnightMoves(row, col, color, opponentColor) {
        const moves = [];
        const knightMoves = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
        ];
        
        for (const [dr, dc] of knightMoves) {
            const newRow = row + dr;
            const newCol = col + dc;
            
            if (this.isValidPosition(newRow, newCol)) {
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece || targetPiece.color !== color) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }
        
        return moves;
    }
    
    getBishopMoves(row, col, color, opponentColor) {
        const moves = [];
        const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
        
        for (const [dr, dc] of directions) {
            for (let i = 1; i < this.boardSize; i++) {
                const newRow = row + i * dr;
                const newCol = col + i * dc;
                
                if (!this.isValidPosition(newRow, newCol)) break;
                
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece) {
                    moves.push({ row: newRow, col: newCol });
                } else if (targetPiece.color !== color) {
                    moves.push({ row: newRow, col: newCol });
                    break;
                } else {
                    break;
                }
            }
        }
        
        return moves;
    }
    
    getQueenMoves(row, col, color, opponentColor) {
        return [
            ...this.getRookMoves(row, col, color, opponentColor),
            ...this.getBishopMoves(row, col, color, opponentColor)
        ];
    }
    
    getKingMoves(row, col, color, opponentColor) {
        const moves = [];
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1], [0, 1],
            [1, -1], [1, 0], [1, 1]
        ];
        
        for (const [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;
            
            if (this.isValidPosition(newRow, newCol)) {
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece || targetPiece.color !== color) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }
        
        // Castling
        const castlingSide = color === 'white' ? this.castlingRights.white : this.castlingRights.black;
        const kingRow = color === 'white' ? 7 : 0;
        
        if (castlingSide.kingSide && !this.board[kingRow][5] && !this.board[kingRow][6]) {
            // Check if king and rook haven't moved
            if (!this.isInCheck(color) && 
                !this.isSquareAttacked(kingRow, 5, opponentColor) &&
                !this.isSquareAttacked(kingRow, 6, opponentColor)) {
                moves.push({ row: kingRow, col: 6, castling: 'kingSide' });
            }
        }
        
        if (castlingSide.queenSide && !this.board[kingRow][1] && !this.board[kingRow][2] && !this.board[kingRow][3]) {
            // Check if king and rook haven't moved
            if (!this.isInCheck(color) && 
                !this.isSquareAttacked(kingRow, 2, opponentColor) &&
                !this.isSquareAttacked(kingRow, 3, opponentColor)) {
                moves.push({ row: kingRow, col: 2, castling: 'queenSide' });
            }
        }
        
        return moves;
    }
    
    isValidPosition(row, col) {
        return row >= 0 && row < this.boardSize && col >= 0 && col < this.boardSize;
    }
    
    isSquareAttacked(row, col, byColor) {
        // Check if any piece of the specified color can attack this square
        for (let r = 0; r < this.boardSize; r++) {
            for (let c = 0; c < this.boardSize; c++) {
                const piece = this.board[r][c];
                if (piece && piece.color === byColor) {
                    const moves = this.getPossibleMovesForPiece(r, c);
                    if (moves.some(move => move.row === row && move.col === col)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    getPossibleMovesForPiece(row, col) {
        const piece = this.board[row][col];
        if (!piece) return [];
        
        const currentColor = piece.color;
        const opponentColor = currentColor === 'white' ? 'black' : 'white';
        
        switch (piece.type) {
            case 'pawn':
                return this.getPawnMoves(row, col, currentColor);
            case 'rook':
                return this.getRookMoves(row, col, currentColor, opponentColor);
            case 'knight':
                return this.getKnightMoves(row, col, currentColor, opponentColor);
            case 'bishop':
                return this.getBishopMoves(row, col, currentColor, opponentColor);
            case 'queen':
                return this.getQueenMoves(row, col, currentColor, opponentColor);
            case 'king':
                return this.getKingMoves(row, col, currentColor, opponentColor);
        }
        
        return [];
    }
    
    findKing(color) {
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const piece = this.board[row][col];
                if (piece && piece.type === 'king' && piece.color === color) {
                    return { row, col };
                }
            }
        }
        return null;
    }
    
    isInCheck(color) {
        const kingPos = this.findKing(color);
        if (!kingPos) return false;
        
        const opponentColor = color === 'white' ? 'black' : 'white';
        return this.isSquareAttacked(kingPos.row, kingPos.col, opponentColor);
    }
    
    isCheckmate(color) {
        if (!this.isInCheck(color)) return false;
        
        // Check if the player has any legal moves
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const moves = this.getPossibleMoves(row, col);
                    if (moves.length > 0) {
                        return false;
                    }
                }
            }
        }
        
        return true;
    }
    
    isStalemate(color) {
        if (this.isInCheck(color)) return false;
        
        // Check if the player has any legal moves
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const moves = this.getPossibleMoves(row, col);
                    if (moves.length > 0) {
                        return false;
                    }
                }
            }
        }
        
        return true;
    }
    
    isInsufficientMaterial() {
        // Check for common insufficient material scenarios
        const pieces = [];
        
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const piece = this.board[row][col];
                if (piece) {
                    pieces.push(piece);
                }
            }
        }
        
        // King vs King
        if (pieces.length === 2) {
            return pieces.every(p => p.type === 'king');
        }
        
        // King and Bishop vs King
        if (pieces.length === 3) {
            const kings = pieces.filter(p => p.type === 'king');
            const bishops = pieces.filter(p => p.type === 'bishop');
            return kings.length === 2 && bishops.length === 1;
        }
        
        // King and Knight vs King
        if (pieces.length === 3) {
            const kings = pieces.filter(p => p.type === 'king');
            const knights = pieces.filter(p => p.type === 'knight');
            return kings.length === 2 && knights.length === 1;
        }
        
        // King and Bishop vs King and Bishop (same color squares)
        if (pieces.length === 4) {
            const kings = pieces.filter(p => p.type === 'king');
            const bishops = pieces.filter(p => p.type === 'bishop');
            if (kings.length === 2 && bishops.length === 2) {
                // Check if both bishops are on the same color
                const bishop1 = pieces.find(p => p.type === 'bishop' && p.color === 'white');
                const bishop2 = pieces.find(p => p.type === 'bishop' && p.color === 'black');
                if (bishop1 && bishop2) {
                    // Find their positions
                    let bishop1Pos, bishop2Pos;
                    for (let row = 0; row < this.boardSize; row++) {
                        for (let col = 0; col < this.boardSize; col++) {
                            if (this.board[row][col] === bishop1) bishop1Pos = { row, col };
                            if (this.board[row][col] === bishop2) bishop2Pos = { row, col };
                        }
                    }
                    if (bishop1Pos && bishop2Pos) {
                        const color1 = (bishop1Pos.row + bishop1Pos.col) % 2;
                        const color2 = (bishop2Pos.row + bishop2Pos.col) % 2;
                        return color1 === color2;
                    }
                }
            }
        }
        
        return false;
    }
    
    isThreefoldRepetition() {
        // Simplified version - in a real implementation, we'd track the game state history
        // For this implementation, we'll just return false
        return false;
    }
    
    handleSpecialMoves(piece, fromRow, fromCol, toRow, toCol) {
        // Handle castling
        if (piece.type === 'king' && Math.abs(fromCol - toCol) === 2) {
            const row = toRow;
            if (toCol > fromCol) {
                // King side castling
                this.board[row][5] = this.board[row][7];
                this.board[row][7] = null;
            } else {
                // Queen side castling
                this.board[row][3] = this.board[row][0];
                this.board[row][0] = null;
            }
        }
        
        // Handle en passant
        if (piece.type === 'pawn' && toCol !== fromCol && !this.board[toRow][toCol]) {
            // This is an en passant capture
            this.board[fromRow][toCol] = null; // Remove the captured pawn
        }
        
        // Update castling rights
        if (piece.type === 'king') {
            const color = piece.color;
            this.castlingRights[color].kingSide = false;
            this.castlingRights[color].queenSide = false;
        }
        
        if (piece.type === 'rook') {
            if (fromRow === 7 && fromCol === 0) this.castlingRights.white.queenSide = false;
            if (fromRow === 7 && fromCol === 7) this.castlingRights.white.kingSide = false;
            if (fromRow === 0 && fromCol === 0) this.castlingRights.black.queenSide = false;
            if (fromRow === 0 && fromCol === 7) this.castlingRights.black.kingSide = false;
        }
        
        // Update en passant target
        if (piece.type === 'pawn' && Math.abs(fromRow - toRow) === 2) {
            this.enPassantTarget = { row: (fromRow + toRow) / 2, col: fromCol };
        } else {
            this.enPassantTarget = null;
        }
        
        // Update half move clock
        if (piece.type === 'pawn' || this.board[toRow][toCol]) {
            this.halfMoveClock = 0;
        } else {
            this.halfMoveClock++;
        }
    }
    
    getMoveNotation(piece, fromRow, fromCol, toRow, toCol, capturedPiece) {
        const files = 'abcdefgh';
        const ranks = '87654321';
        
        let notation = '';
        
        // Piece abbreviation
        const pieceAbbr = piece.type === 'pawn' ? '' : piece.type.charAt(0).toUpperCase();
        
        // Starting position for disambiguation (simplified)
        if (piece.type !== 'pawn' && piece.type !== 'king') {
            notation += pieceAbbr;
        }
        
        // Capture
        if (capturedPiece || (piece.type === 'pawn' && fromCol !== toCol)) {
            if (piece.type === 'pawn') {
                notation += files[fromCol];
            }
            notation += 'x';
        }
        
        // Destination
        notation += files[toCol] + ranks[toRow];
        
        // Promotion (simplified)
        if (piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
            notation += '=Q'; // Assume queen promotion
        }
        
        // Check/checkmate
        const currentColor = piece.color;
        const opponentColor = currentColor === 'white' ? 'black' : 'white';
        
        if (this.isInCheck(opponentColor)) {
            if (this.isCheckmate(opponentColor)) {
                notation += '#';
            } else {
                notation += '+';
            }
        }
        
        return notation;
    }
    
    updateBoard() {
        const cells = this.gameContent.querySelectorAll('.chess-cell');
        cells.forEach(cell => {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            cell.textContent = '';
            cell.className = `chess-cell ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
            
            // Add piece if present
            const piece = this.board[row][col];
            if (piece) {
                const pieceElement = document.createElement('span');
                pieceElement.className = `chess-piece ${piece.color}`;
                pieceElement.textContent = this.getPieceSymbol(piece);
                cell.appendChild(pieceElement);
            }
            
            // Highlight selected cell
            if (this.selectedCell && this.selectedCell.row === row && this.selectedCell.col === col) {
                cell.classList.add('selected');
            }
            
            // Highlight possible moves
            if (this.possibleMoves.some(move => move.row === row && move.col === col)) {
                cell.classList.add('possible-move');
            }
        });
    }
    
    getPieceSymbol(piece) {
        const symbols = {
            pawn: '♙',
            rook: '♖',
            knight: '♘',
            bishop: '♗',
            queen: '♕',
            king: '♔'
        };
        
        if (piece.color === 'black') {
            return String.fromCharCode(symbols[piece.type].charCodeAt(0) + 6);
        }
        
        return symbols[piece.type];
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
            const statusElement = element.querySelector('.score');
            if (nameElement && statusElement) {
                const player = this.players[index];
                nameElement.textContent = player.name + (player.isBot ? ' 🤖' : '');
                statusElement.textContent = index === this.currentPlayer ? 'To move' : 'Waiting';
            }
        });
    }
    
    updateMessage() {
        const messageElement = this.gameContent.querySelector('#chess-message');
        if (!messageElement) return;
        
        if (this.gameOver) return;
        
        if (this.mode === '1p' && this.players[this.currentPlayer].isBot) {
            messageElement.textContent = 'Bot is thinking...';
            messageElement.className = 'game-message info';
        } else if (!this.gameStarted) {
            messageElement.textContent = 'Select a piece to move';
            messageElement.className = 'game-message info';
        } else {
            const currentColor = this.currentPlayer === 0 ? 'White' : 'Black';
            messageElement.textContent = `${currentColor}'s turn`;
            messageElement.className = 'game-message info';
        }
    }
    
    updateTimers() {
        document.getElementById('white-time').textContent = formatTime(this.whiteTime);
        document.getElementById('black-time').textContent = formatTime(this.blackTime);
    }
    
    startTimer() {
        this.stopTimer();
        
        this.timerInterval = setInterval(() => {
            if (this.currentPlayer === 0) {
                this.whiteTime--;
            } else {
                this.blackTime--;
            }
            
            this.updateTimers();
            
            // Check for timeout
            if ((this.currentPlayer === 0 && this.whiteTime <= 0) || 
                (this.currentPlayer === 1 && this.blackTime <= 0)) {
                this.stopTimer();
                this.endGame(this.currentPlayer === 0 ? 'player2' : 'player1');
                this.updateMessage(`Timeout! ${this.currentPlayer === 0 ? 'Black' : 'White'} wins on time!`);
            }
        }, 1000);
    }
    
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    resetTimers() {
        this.whiteTime = 300;
        this.blackTime = 300;
        this.updateTimers();
    }
    
    restart() {
        super.restart();
        this.gameStarted = false;
        this.stopTimer();
        this.resetTimers();
        this.initializeBoard();
        this.castlingRights = {
            white: { kingSide: true, queenSide: true },
            black: { kingSide: true, queenSide: true }
        };
        this.enPassantTarget = null;
        this.halfMoveClock = 0;
        this.fullMoveNumber = 1;
        this.updateBoard();
        this.updatePlayerInfo();
        this.updateMessage();
        this.renderMoveHistory();
        this.startTimer();
    }
    
    cleanup() {
        this.stopTimer();
    }
}

// Chess Bot AI
class ChessBotAI extends BotAI {
    constructor(difficulty, game) {
        super(difficulty, game);
    }
    
    getBestMove() {
        const allMoves = this.getAllLegalMoves();
        
        if (allMoves.length === 0) return null;
        
        switch (this.difficulty) {
            case 'easy':
                return this.getRandomMove(allMoves);
            case 'medium':
                return this.getMediumMove(allMoves);
            case 'hard':
                return this.getHardMove(allMoves);
            default:
                return this.getMediumMove(allMoves);
        }
    }
    
    getAllLegalMoves() {
        const moves = [];
        const currentColor = this.game.currentPlayer === 0 ? 'black' : 'white';
        
        for (let row = 0; row < this.game.boardSize; row++) {
            for (let col = 0; col < this.game.boardSize; col++) {
                const piece = this.game.board[row][col];
                if (piece && piece.color === currentColor) {
                    const possibleMoves = this.game.getPossibleMoves(row, col);
                    possibleMoves.forEach(move => {
                        moves.push({ fromRow: row, fromCol: col, toRow: move.row, toCol: move.col });
                    });
                }
            }
        }
        
        return moves;
    }
    
    getRandomMove(allMoves) {
        return allMoves[Math.floor(Math.random() * allMoves.length)];
    }
    
    getMediumMove(allMoves) {
        // 70% chance to make a smart move, 30% random
        if (Math.random() < 0.3) {
            return this.getRandomMove(allMoves);
        }
        return this.getSmartMove(allMoves);
    }
    
    getHardMove(allMoves) {
        // Always make the best move (simplified evaluation)
        return this.getSmartMove(allMoves);
    }
    
    getSmartMove(allMoves) {
        // Simple evaluation: prioritize captures, checks, and good piece development
        let bestMove = null;
        let bestScore = -Infinity;
        
        for (const move of allMoves) {
            const score = this.evaluateMove(move);
            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }
        
        return bestMove || this.getRandomMove(allMoves);
    }
    
    evaluateMove(move) {
        let score = 0;
        const piece = this.game.board[move.fromRow][move.fromCol];
        const capturedPiece = this.game.board[move.toRow][move.toCol];
        
        // Piece values
        const pieceValues = {
            pawn: 1,
            knight: 3,
            bishop: 3,
            rook: 5,
            queen: 9,
            king: 0
        };
        
        // Capture value
        if (capturedPiece) {
            score += pieceValues[capturedPiece.type] * 10;
            
            // Bonus for capturing higher value pieces
            if (pieceValues[capturedPiece.type] > pieceValues[piece.type]) {
                score += 5;
            }
        }
        
        // Check if this move gives check
        const originalBoard = cloneObject(this.game.board);
        const originalPlayer = this.game.currentPlayer;
        
        // Simulate the move
        this.game.board[move.toRow][move.toCol] = piece;
        this.game.board[move.fromRow][move.fromCol] = null;
        this.game.currentPlayer = originalPlayer === 0 ? 1 : 0;
        
        const opponentColor = originalPlayer === 0 ? 'black' : 'white';
        const givesCheck = this.game.isInCheck(opponentColor);
        
        // Restore board
        this.game.board = originalBoard;
        this.game.currentPlayer = originalPlayer;
        
        if (givesCheck) {
            score += 50;
            
            // Check if it's checkmate
            const isCheckmate = this.game.isCheckmate(opponentColor);
            if (isCheckmate) {
                score += 1000;
            }
        }
        
        // Development bonuses
        if (piece.type === 'knight' || piece.type === 'bishop') {
            // Bonus for moving towards center
            const centerDistance = Math.abs(move.toRow - 3.5) + Math.abs(move.toCol - 3.5);
            score += (4 - centerDistance);
        }
        
        if (piece.type === 'pawn') {
            // Bonus for advancing
            const direction = piece.color === 'white' ? -1 : 1;
            score += (move.toRow - move.fromRow) * direction * 0.5;
        }
        
        // Small random factor to avoid predictable play
        score += Math.random() * 0.1;
        
        return score;
    }
}

// Initialize Chess
function initChess(gameContent) {
    return new ChessGame(gameContent);
}
