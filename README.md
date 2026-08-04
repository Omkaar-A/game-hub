# Game Hub - Classic Games Collection

A comprehensive collection of classic board games with single-player and multi-player modes, featuring AI opponents with adjustable difficulty levels.

## Features

### Games Included
- **Tic-Tac-Toe**: Classic 3x3 grid game
- **4 in a Row**: Connect four pieces to win
- **Snakes and Ladders**: Race to the finish with dice rolls
- **Chess**: Strategic board game with full rules

### Game Modes
- **1 Player Mode**: Play against an AI bot
- **2 Player Mode**: Play against a friend

### Bot Difficulty Levels
- **Easy**: Simple AI with random moves
- **Medium**: Balanced AI with some strategy
- **Hard**: Advanced AI with optimal moves

### Settings
- **Music Volume**: Adjust background music volume
- **Sound Effects**: Control sound effect volume
- **Themes**: Choose between Light, Dark, and Retro themes

## How to Play

1. Open `index.html` in your web browser
2. Select a game from the main menu
3. Choose game mode (1 Player or 2 Players)
4. If playing 1 Player mode, select difficulty level
5. Start playing!

## Controls

- **Mouse**: Click to make moves
- **ESC Key**: Return to main menu or close settings
- **Settings Button**: Access volume and theme controls

## Game Rules

### Tic-Tac-Toe
- Players take turns placing X and O on a 3x3 grid
- First player to get 3 in a row (horizontally, vertically, or diagonally) wins
- If all cells are filled with no winner, the game is a draw

### 4 in a Row
- Players take turns dropping pieces into columns
- First player to connect 4 pieces in a row (horizontally, vertically, or diagonally) wins
- If all columns are filled with no winner, the game is a draw

### Snakes and Ladders
- Players take turns rolling a dice and moving their piece
- Land on the bottom of a ladder to climb up
- Land on the head of a snake to slide down
- First player to reach position 100 wins

### Chess
- Standard chess rules apply
- Players take turns moving pieces
- Goal is to checkmate the opponent's king
- Includes castling, en passant, pawn promotion, and all standard chess rules
- 5-minute timer for each player

## Technical Details

### Project Structure
```
game-hub/
├── index.html          # Main HTML file
├── README.md           # This file
├── css/
│   └── styles.css      # Main stylesheet
├── js/
│   ├── utils.js        # Utility functions
│   └── game-manager.js # Game management
└── games/
    ├── tic-tac-toe/
    │   └── tic-tac-toe.js
    ├── 4-in-a-row/
    │   └── 4-in-a-row.js
    ├── snakes-ladders/
    │   └── snakes-ladders.js
    └── chess/
        └── chess.js
```

### Browser Compatibility
- Chrome (recommended)
- Firefox
- Safari
- Edge

### Dependencies
- No external dependencies required
- Uses vanilla JavaScript, HTML5, and CSS3
- Google Fonts for typography

## Customization

### Adding New Games
1. Create a new folder in the `games/` directory
2. Create a JavaScript file with the game implementation
3. Extend the `Game` base class
4. Add the game to the `GAMES` object in `utils.js`
5. Add the game card to the main menu in `index.html`

### Modifying AI Difficulty
Each game has its own AI implementation in the `BotAI` class. You can:
- Adjust the difficulty levels
- Modify the move evaluation logic
- Add new difficulty levels

## License

This project is free to use for personal and educational purposes.

## Credits

- Fonts: Google Fonts (Press Start 2P, Roboto)
- Game Logic: Custom implementation
- AI: Custom bot implementations with different difficulty levels

## Notes

- The bot API key mentioned in the request is not used in this implementation as the AI is self-contained
- For production use, consider adding proper sound files and music
- The chess implementation includes full rules but may have some edge cases not covered

---

Enjoy the games!
