// Utility Functions

// Game Constants
window.GAMES = {
    'tic-tac-toe': {
        name: 'Tic-Tac-Toe',
        description: 'Classic 3x3 grid game',
        icon: '✕⭕',
        file: 'games/tic-tac-toe/tic-tac-toe.js'
    },
    '4-in-a-row': {
        name: '4 in a Row',
        description: 'Connect four to win',
        icon: '🟡🔴🟡🔴',
        file: 'games/4-in-a-row/4-in-a-row.js'
    },
    'snakes-ladders': {
        name: 'Snakes & Ladders',
        description: 'Race to the finish',
        icon: '🐍🪜',
        file: 'games/snakes-ladders/snakes-ladders.js'
    },
    'chess': {
        name: 'Chess',
        description: 'Strategic board game',
        icon: '♟️',
        file: 'games/chess/chess.js'
    }
};

// Settings
window.settings = {
    musicVolume: 50,
    soundVolume: 70,
    theme: 'light',
    currentGame: null
};

// DOM Elements
window.mainMenu = document.getElementById('main-menu');
window.gameContainer = document.getElementById('game-container');
window.settingsMenu = document.getElementById('settings-menu');
window.backgroundMusic = document.getElementById('background-music');

// Initialize settings from localStorage
function initSettings() {
    const savedSettings = localStorage.getItem('gameHubSettings');
    if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings);
        settings = { ...settings, ...parsedSettings };
    }
    
    // Apply theme
    document.body.setAttribute('data-theme', settings.theme);
    
    // Apply volumes
    backgroundMusic.volume = settings.musicVolume / 100;
    
    // Update UI
    document.getElementById('music-volume').value = settings.musicVolume;
    document.getElementById('music-value').textContent = settings.musicVolume + '%';
    document.getElementById('sound-volume').value = settings.soundVolume;
    document.getElementById('sound-value').textContent = settings.soundVolume + '%';
    
    // Set theme buttons active state
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.toLowerCase() === settings.theme) {
            btn.classList.add('active');
        }
    });
}

// Save settings to localStorage
function saveSettings() {
    localStorage.setItem('gameHubSettings', JSON.stringify(settings));
}

// Update music volume
function updateMusicVolume() {
    const volume = parseInt(document.getElementById('music-volume').value);
    settings.musicVolume = volume;
    backgroundMusic.volume = volume / 100;
    document.getElementById('music-value').textContent = volume + '%';
    saveSettings();
}

// Update sound volume
function updateSoundVolume() {
    const volume = parseInt(document.getElementById('sound-volume').value);
    settings.soundVolume = volume;
    document.getElementById('sound-value').textContent = volume + '%';
    saveSettings();
}

// Set theme
function setTheme(theme) {
    settings.theme = theme;
    document.body.setAttribute('data-theme', theme);
    
    // Update active button
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.toLowerCase() === theme) {
            btn.classList.add('active');
        }
    });
    
    saveSettings();
}

// Open settings menu
function openSettings() {
    settingsMenu.classList.add('active');
    mainMenu.style.filter = 'blur(5px)';
}

// Close settings menu
function closeSettings() {
    settingsMenu.classList.remove('active');
    mainMenu.style.filter = 'none';
    saveSettings();
}

// Play sound effect
function playSound(soundName) {
    if (settings.soundVolume === 0) return;
    
    const sound = new Audio(`assets/sounds/${soundName}.mp3`);
    sound.volume = settings.soundVolume / 100;
    sound.play().catch(e => console.log('Sound error:', e));
}

// Show loading spinner
function showLoading() {
    const spinner = document.createElement('div');
    spinner.className = 'loading-spinner active';
    gameContainer.innerHTML = '';
    gameContainer.appendChild(spinner);
}

// Hide loading spinner
function hideLoading() {
    const spinner = gameContainer.querySelector('.loading-spinner');
    if (spinner) {
        spinner.classList.remove('active');
    }
}

// Show game over modal
function showGameOver(title, message, gameName) {
    const modal = document.createElement('div');
    modal.className = 'game-over-modal active';
    modal.innerHTML = `
        <div class="game-over-content">
            <h2>${title}</h2>
            <p>${message}</p>
            <div class="game-over-buttons">
                <button class="play-again" onclick="restartGame('${gameName}')">PLAY AGAIN</button>
                <button class="main-menu" onclick="returnToMainMenu()">MAIN MENU</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// Hide game over modal
function hideGameOver() {
    const modal = document.querySelector('.game-over-modal');
    if (modal) {
        modal.remove();
    }
}

// Return to main menu
function returnToMainMenu() {
    hideGameOver();
    gameContainer.classList.remove('active');
    mainMenu.classList.add('active');
    settings.currentGame = null;
    
    // Stop any playing sounds
    const sounds = document.querySelectorAll('audio');
    sounds.forEach(sound => {
        if (sound !== backgroundMusic) {
            sound.pause();
            sound.currentTime = 0;
        }
    });
}

// Restart current game
function restartGame(gameName) {
    hideGameOver();
    loadGame(gameName);
}

// Format time (for chess timer)
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Get random integer
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Shuffle array
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Check if element is in viewport
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// Smooth scroll to element
function smoothScrollTo(element) {
    element.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Generate unique ID
function generateId() {
    return 'id-' + Math.random().toString(36).substr(2, 9);
}

// Clone object
function cloneObject(obj) {
    return JSON.parse(JSON.stringify(obj));
}

// Initialize utility functions
function initUtils() {
    initSettings();
    
    // Close settings when clicking outside
    settingsMenu.addEventListener('click', (e) => {
        if (e.target === settingsMenu) {
            closeSettings();
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (settingsMenu.classList.contains('active')) {
                closeSettings();
            } else if (gameContainer.classList.contains('active')) {
                returnToMainMenu();
            }
        }
    });
    
    // Start background music
    backgroundMusic.loop = true;
    backgroundMusic.volume = settings.musicVolume / 100;
    backgroundMusic.play().catch(e => console.log('Music error:', e));
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUtils);
} else {
    initUtils();
}
