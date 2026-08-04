// Game Manager - Handles loading and managing games

// Current game instance
window.currentGameInstance = null;

// Load a game
function loadGame(gameName) {
    showLoading();
    mainMenu.classList.remove('active');
    gameContainer.classList.add('active');
    settings.currentGame = gameName;
    
    // Hide any existing game over modals
    hideGameOver();
    
    // Clean up previous game instance
    if (window.currentGameInstance && window.currentGameInstance.cleanup) {
        window.currentGameInstance.cleanup();
    }
    
    // Load the game script dynamically if not already loaded
    const game = GAMES[gameName];
    if (game) {
        // Create game container
        const gameWrapper = document.createElement('div');
        gameWrapper.id = `${gameName}-game`;
        gameWrapper.className = 'game-wrapper';
        
        // Create game header
        const gameHeader = document.createElement('div');
        gameHeader.className = 'game-header';
        gameHeader.innerHTML = `
            <button class="back-btn" onclick="returnToMainMenu()">←</button>
            <h2>${game.name}</h2>
            <div></div>
        `;
        
        // Create game content container
        const gameContent = document.createElement('div');
        gameContent.className = 'game-content';
        gameContent.id = `${gameName}-content`;
        
        gameWrapper.appendChild(gameHeader);
        gameWrapper.appendChild(gameContent);
        
        gameContainer.innerHTML = '';
        gameContainer.appendChild(gameWrapper);
        
        // Initialize the game
        setTimeout(() => {
            try {
                if (window[`init${gameName.charAt(0).toUpperCase() + gameName.slice(1)}`]) {
                    window.currentGameInstance = window[`init${gameName.charAt(0).toUpperCase() + gameName.slice(1)}`](gameContent);
                } else {
                    throw new Error(`Game initialization function not found for ${gameName}`);
                }
            } catch (error) {
                console.error('Error loading game:', error);
                showGameOver('ERROR', 'Failed to load game. Please try again.', gameName);
            }
            hideLoading();
        }, 100);
    } else {
        console.error('Game not found:', gameName);
        showGameOver('ERROR', 'Game not found. Please try again.', gameName);
        hideLoading();
    }
}

// Game Base Class
class Game {
    constructor(gameContent, gameName) {
        this.gameContent = gameContent;
        this.gameName = gameName;
        this.players = [];
        this.currentPlayer = 0;
        this.gameOver = false;
        this.mode = '2p'; // '1p' or '2p'
        this.difficulty = 'medium'; // 'easy', 'medium', 'hard'
        this.moveHistory = [];
        this.botThinking = false;
        
        // Initialize
        this.init();
    }
    
    init() {
        // To be implemented by each game
    }
    
    setupGame() {
        // To be implemented by each game
    }
    
    makeMove(move) {
        // To be implemented by each game
    }
    
    botMove() {
        // To be implemented by each game
    }
    
    checkWin() {
        // To be implemented by each game
        return false;
    }
    
    checkDraw() {
        // To be implemented by each game
        return false;
    }
    
    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 0 ? 1 : 0;
    }
    
    endGame(result) {
        this.gameOver = true;
        let title, message;
        
        switch (result) {
            case 'player1':
                title = this.players[0].isBot ? 'BOT WINS' : 'PLAYER 1 WINS';
                message = `${this.players[0].name} wins the game!`;
                break;
            case 'player2':
                title = this.players[1].isBot ? 'BOT WINS' : 'PLAYER 2 WINS';
                message = `${this.players[1].name} wins the game!`;
                break;
            case 'draw':
                title = 'DRAW';
                message = 'The game ended in a draw!';
                break;
            default:
                title = 'GAME OVER';
                message = 'Game has ended.';
        }
        
        showGameOver(title, message, this.gameName);
    }
    
    restart() {
        this.gameOver = false;
        this.currentPlayer = 0;
        this.moveHistory = [];
        this.setupGame();
    }
    
    cleanup() {
        // Clean up event listeners, timers, etc.
    }
    
    // Bot difficulty levels
    getBotDelay() {
        const delays = {
            easy: 500,
            medium: 1000,
            hard: 1500
        };
        return delays[this.difficulty] || 1000;
    }
    
    // Add move to history
    addToHistory(move) {
        const playerName = this.players[this.currentPlayer].name;
        this.moveHistory.push({
            player: playerName,
            move: move,
            turn: this.moveHistory.length + 1
        });
    }
    
    // Render move history
    renderMoveHistory() {
        const historyContainer = this.gameContent.querySelector('.move-history');
        if (!historyContainer) return;
        
        historyContainer.innerHTML = this.moveHistory.map(item => `
            <div class="move-history-item">
                Turn ${item.turn}: ${item.player} ${item.move}
            </div>
        `).join('');
        
        // Scroll to bottom
        historyContainer.scrollTop = historyContainer.scrollHeight;
    }
}

// Make Game class globally accessible
window.Game = Game;

// Bot AI Base Class
class BotAI {
    constructor(difficulty, game) {
        this.difficulty = difficulty;
        this.game = game;
    }
    
    getBestMove() {
        // To be implemented by each game's bot
        return null;
    }
    
    // Easy: Random moves
    getRandomMove(validMoves) {
        return validMoves[Math.floor(Math.random() * validMoves.length)];
    }
    
    // Medium: Some strategy with randomness
    getMediumMove(validMoves) {
        // 50% chance to make a smart move, 50% random
        if (Math.random() < 0.5) {
            return this.getRandomMove(validMoves);
        }
        return this.getSmartMove(validMoves);
    }
    
    // Hard: Best possible move
    getHardMove(validMoves) {
        return this.getSmartMove(validMoves);
    }
    
    getSmartMove(validMoves) {
        // To be implemented by each game
        return this.getRandomMove(validMoves);
    }
}

// Make BotAI class globally accessible
window.BotAI = BotAI;

// Game Factory
function createGame(gameName, gameContent) {
    switch (gameName) {
        case 'tic-tac-toe':
            return new TicTacToeGame(gameContent);
        case '4-in-a-row':
            return new FourInARowGame(gameContent);
        case 'snakes-ladders':
            return new SnakesLaddersGame(gameContent);
        case 'chess':
            return new ChessGame(gameContent);
        default:
            throw new Error(`Unknown game: ${gameName}`);
    }
}

// Initialize game functions
function initTicTacToe(gameContent) {
    return createGame('tic-tac-toe', gameContent);
}

function init4InARow(gameContent) {
    return createGame('4-in-a-row', gameContent);
}

function initSnakesLadders(gameContent) {
    return createGame('snakes-ladders', gameContent);
}

function initChess(gameContent) {
    return createGame('chess', gameContent);
}
