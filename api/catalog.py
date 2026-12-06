"""Shared catalog and progression definitions for Pixel Pop Arcade."""

GAMES = [
    {"id": "tic-tac-toe", "name": "Tic-Tac-Toe", "category": "Strategy", "description": "Outsmart the arcade bot and claim three in a row.", "icon": "grid-3x3", "color": "mint", "players": "1 player", "duration": "2–4 min"},
    {"id": "memory-match", "name": "Memory Match", "category": "Puzzle", "description": "Flip the cards, find every pair, beat your best moves.", "icon": "brain", "color": "pink", "players": "1 player", "duration": "2–5 min"},
    {"id": "quick-math", "name": "Quick Math", "category": "Brain", "description": "Solve ten speedy sums before the clock runs out.", "icon": "zap", "color": "yellow", "players": "1 player", "duration": "1–2 min"},
    {"id": "reaction-tap", "name": "Reaction Tap", "category": "Reflex", "description": "Wait for the signal, then tap as fast as you can.", "icon": "mouse-pointer-2", "color": "blue", "players": "1 player", "duration": "1 min"},
    {"id": "blackjack", "name": "Blackjack", "category": "Cards", "description": "Get closer to 21 than the dealer without going over.", "icon": "brain", "color": "mint", "players": "1 player", "duration": "2–5 min"},
    {"id": "dice-rolling", "name": "Dice Rolling Simulator", "category": "Luck", "description": "Pick your dice and roll for a high total.", "icon": "zap", "color": "yellow", "players": "1 player", "duration": "1 min"},
    {"id": "mad-libs", "name": "Mad Libs", "category": "Creative", "description": "Fill in a few words and make a wonderfully weird story.", "icon": "brain", "color": "pink", "players": "1 player", "duration": "2 min"},
    {"id": "magic-8-ball", "name": "Magic 8-Ball", "category": "Luck", "description": "Ask a yes-or-no question and get a mysterious answer.", "icon": "zap", "color": "blue", "players": "1 player", "duration": "1 min"},
    {"id": "pet-simulator", "name": "Pet Simulator", "category": "Cozy", "description": "Feed, play with, and tuck in your tiny virtual pet.", "icon": "brain", "color": "pink", "players": "1 player", "duration": "2 min"},
    {"id": "quiz", "name": "Quick Quiz", "category": "Brain", "description": "Answer five bite-sized trivia questions.", "icon": "zap", "color": "yellow", "players": "1 player", "duration": "2 min"},
    {"id": "random-number", "name": "Number Guesser", "category": "Puzzle", "description": "Find the secret number in seven guesses or fewer.", "icon": "grid-3x3", "color": "blue", "players": "1 player", "duration": "1–2 min"},
    {"id": "rock-paper-scissors", "name": "Rock Paper Scissors", "category": "Arcade", "description": "Challenge the arcade bot in a first-to-three match.", "icon": "mouse-pointer-2", "color": "pink", "players": "1 player", "duration": "1–2 min"},
    {"id": "word-scramble", "name": "Word Scramble", "category": "Puzzle", "description": "Untangle a scrambled word before your tries run out.", "icon": "brain", "color": "mint", "players": "1 player", "duration": "1–2 min"},
    {"id": "connect-four", "name": "Connect Four", "category": "Strategy", "description": "Drop tokens and connect four before the arcade bot does.", "icon": "grid-3x3", "color": "yellow", "players": "1 player", "duration": "2–4 min"},
    {"id": "snake", "name": "Snake", "category": "Arcade", "description": "Guide your pixel snake, collect fruit, and grow without crashing.", "icon": "gamepad-2", "color": "mint", "players": "1 player", "duration": "2–5 min"},
    {"id": "2048", "name": "2048", "category": "Puzzle", "description": "Slide and merge matching tiles to reach 2048. Undo is included.", "icon": "grid-3x3", "color": "yellow", "players": "1 player", "duration": "3–8 min"},
    {"id": "falling-blocks", "name": "Falling Blocks", "category": "Arcade", "description": "Rotate falling blocks, clear lines, and keep the stack low.", "icon": "grid-3x3", "color": "blue", "players": "1 player", "duration": "2–6 min"},
    {"id": "flappy-pixel", "name": "Flappy Pixel", "category": "Arcade", "description": "Tap to fly through gaps and keep your pixel airborne.", "icon": "zap", "color": "pink", "players": "1 player", "duration": "1–3 min"},
    {"id": "minesweeper", "name": "Minesweeper", "category": "Logic", "description": "Use clues and careful reasoning to clear a hidden minefield.", "icon": "brain", "color": "blue", "players": "1 player", "duration": "3–8 min"},
    {"id": "sudoku", "name": "Sudoku", "category": "Logic", "description": "Fill every row, column, and box with digits one through nine.", "icon": "grid-3x3", "color": "mint", "players": "1 player", "duration": "5–15 min"},
    {"id": "wordle", "name": "Wordle", "category": "Word", "description": "Guess the hidden five-letter word in six tries.", "icon": "brain", "color": "yellow", "players": "1 player", "duration": "2–5 min"},
    {"id": "hangman", "name": "Hangman", "category": "Word", "description": "Reveal the word one letter at a time before the sketch is complete.", "icon": "brain", "color": "pink", "players": "1 player", "duration": "2–4 min"},
    {"id": "brick-breaker", "name": "Brick Breaker", "category": "Arcade", "description": "Move your paddle, bounce the ball, and clear the colorful bricks.", "icon": "gamepad-2", "color": "blue", "players": "1 player", "duration": "2–6 min"},
    {"id": "pong", "name": "Pong", "category": "Arcade", "description": "Play a quick local two-player rally or challenge the bot.", "icon": "gamepad-2", "color": "mint", "players": "1–2 players", "duration": "2–5 min"},
    {"id": "maze-runner", "name": "Maze Runner", "category": "Puzzle", "description": "Find the exit in a generated maze, then compare BFS and DFS routes.", "icon": "grid-3x3", "color": "yellow", "players": "1 player", "duration": "2–5 min"},
    {"id": "simon-says", "name": "Simon Says", "category": "Memory", "description": "Repeat the growing color sequence without missing a beat.", "icon": "zap", "color": "pink", "players": "1 player", "duration": "1–4 min"},
    {"id": "whack-a-mole", "name": "Whack-a-Mole", "category": "Reflex", "description": "Tap the pop-up moles before the round timer runs out.", "icon": "mouse-pointer-2", "color": "mint", "players": "1 player", "duration": "1 min"},
    {"id": "typing-speed", "name": "Typing Speed Test", "category": "Word", "description": "Type a short passage and see your speed and accuracy.", "icon": "zap", "color": "blue", "players": "1 player", "duration": "1 min"},
    {"id": "sliding-puzzle", "name": "Sliding Tile Puzzle", "category": "Puzzle", "description": "Slide numbered tiles into order from a solvable shuffled board.", "icon": "grid-3x3", "color": "pink", "players": "1 player", "duration": "2–6 min"},
    {"id": "asteroid-dash", "name": "Asteroid Dash", "category": "Arcade", "description": "Dodge the asteroid field for as long as you can.", "icon": "gamepad-2", "color": "yellow", "players": "1 player", "duration": "1–3 min"},
    {"id": "chess", "name": "Chess", "category": "Strategy", "description": "Play a local pass-and-play chess match in Battle Arena.", "icon": "grid-3x3", "color": "coral", "players": "2 players", "duration": "5–20 min"},
    {"id": "checkers", "name": "Checkers", "category": "Strategy", "description": "Take turns across the checkerboard in a local match.", "icon": "grid-3x3", "color": "coral", "players": "2 players", "duration": "3–10 min"},
    {"id": "space-invaders", "name": "Space Invaders", "category": "Arcade", "description": "Move your ship and clear three waves of alien invaders.", "icon": "gamepad-2", "color": "purple", "players": "1 player", "duration": "2–5 min"},
    {"id": "pixel-maze-chase", "name": "Pixel Maze Chase", "category": "Arcade", "description": "Collect every dot in a compact neon maze.", "icon": "gamepad-2", "color": "purple", "players": "1 player", "duration": "2–4 min"},
    {"id": "bubble-shooter", "name": "Bubble Shooter", "category": "Arcade", "description": "Clear color groups and pop every bubble.", "icon": "zap", "color": "pink", "players": "1 player", "duration": "1–3 min"},
    {"id": "fruit-slice", "name": "Fruit Slice", "category": "Reflex", "description": "Slice falling fruit before it escapes the screen.", "icon": "mouse-pointer-2", "color": "mint", "players": "1 player", "duration": "1 min"},
    {"id": "ludo", "name": "Ludo", "category": "Board", "description": "Race around the board in a local two-player match.", "icon": "grid-3x3", "color": "yellow", "players": "2 players", "duration": "5–15 min"},
    {"id": "solitaire", "name": "Solitaire", "category": "Cards", "description": "Draw cards and build a foundation in this solo card game.", "icon": "brain", "color": "mint", "players": "1 player", "duration": "3–10 min"},
    {"id": "nonogram", "name": "Nonogram", "category": "Logic", "description": "Use the clues to reveal a tiny pixel heart.", "icon": "brain", "color": "pink", "players": "1 player", "duration": "2–5 min"},
    {"id": "beat-rush", "name": "Beat Rush", "category": "Music", "description": "Follow the neon lanes and tap each beat in time.", "icon": "zap", "color": "blue", "players": "1 player", "duration": "1–2 min"},
]

GAME_IDS = {game["id"] for game in GAMES}
GAME_SCORE_LIMITS = {
    "tic-tac-toe": 1_000, "memory-match": 2_000, "quick-math": 2_000,
    "reaction-tap": 5_000, "blackjack": 1_200, "dice-rolling": 10_000,
    "mad-libs": 500, "magic-8-ball": 100,
    "pet-simulator": 1_000, "quiz": 1_000, "random-number": 1_050,
    "rock-paper-scissors": 900, "word-scramble": 700, "connect-four": 1_000,
    "snake": 5_000, "2048": 20_000, "falling-blocks": 15_000,
    "flappy-pixel": 5_000, "minesweeper": 2_000, "sudoku": 2_000,
    "wordle": 1_000, "hangman": 1_000, "brick-breaker": 5_000,
    "pong": 1_000, "maze-runner": 2_000, "simon-says": 3_000,
    "whack-a-mole": 5_000, "typing-speed": 3_000, "sliding-puzzle": 2_000,
    "asteroid-dash": 5_000, "chess": 1_000, "checkers": 1_000,
    "space-invaders": 3_000, "pixel-maze-chase": 2_000, "bubble-shooter": 1_500,
    "fruit-slice": 3_000, "ludo": 1_000, "solitaire": 1_500,
    "nonogram": 1_500, "beat-rush": 2_000,
}

BONUS_TOOLS = [
    {"id": "password-generator", "name": "Password Generator", "category": "Private", "description": "Create a strong password with the options you choose.", "icon": "🔐", "color": "mint"},
    {"id": "spin-wheel", "name": "Spin the Wheel", "category": "Decide", "description": "Add your choices and let the wheel pick one.", "icon": "🎡", "color": "pink"},
    {"id": "color-palette", "name": "Color Palette", "category": "Creative", "description": "Build a palette, lock colors, and copy or export it.", "icon": "🎨", "color": "yellow"},
    {"id": "focus-timer", "name": "Focus Timer", "category": "Focus", "description": "Run a focus sprint, short break, or stopwatch.", "icon": "⏳", "color": "blue"},
    {"id": "random-picker", "name": "Random Picker", "category": "Decide", "description": "Pick names or numbers, flip a coin, make teams, or shuffle a list.", "icon": "🎲", "color": "purple"},
    {"id": "pixel-art-studio", "name": "Pixel Art Studio", "category": "Creative", "description": "Draw pixel art, undo strokes, and export a PNG.", "icon": "🖌️", "color": "coral"},
    {"id": "smart-calculator", "name": "Smart Calculator", "category": "Everyday", "description": "Calculate, explore scientific functions, and convert lengths.", "icon": "🧮", "color": "mint"},
    {"id": "qr-generator", "name": "QR Generator", "category": "Everyday", "description": "Turn text or a link into a downloadable QR code.", "icon": "📱", "color": "pink"},
    {"id": "mini-music-studio", "name": "Mini Music Studio", "category": "Creative", "description": "Play notes, tap drum pads, and loop a small beat.", "icon": "🎹", "color": "yellow"},
]

ACHIEVEMENTS = [
    {"id": "first-pop", "name": "First Pop", "description": "Finish your first game.", "metric": "plays", "threshold": 1, "icon": "sparkles"},
    {"id": "quick-starter", "name": "Quick Starter", "description": "Finish five games.", "metric": "plays", "threshold": 5, "icon": "zap"},
    {"id": "arcade-regular", "name": "Arcade Regular", "description": "Finish 10 games.", "metric": "plays", "threshold": 10, "icon": "gamepad-2"},
    {"id": "marathon-player", "name": "Marathon Player", "description": "Finish 25 games.", "metric": "plays", "threshold": 25, "icon": "flame"},
    {"id": "century-club", "name": "Century Club", "description": "Finish 100 games.", "metric": "plays", "threshold": 100, "icon": "trophy"},
    {"id": "curious-five", "name": "Curious Five", "description": "Try five different games.", "metric": "games", "threshold": 5, "icon": "compass"},
    {"id": "curious-ten", "name": "Curious Ten", "description": "Try 10 different games.", "metric": "games", "threshold": 10, "icon": "map"},
    {"id": "arcade-explorer", "name": "Arcade Explorer", "description": "Try 15 different games.", "metric": "games", "threshold": 15, "icon": "telescope"},
    {"id": "completionist", "name": "Completionist", "description": "Play all 40 games.", "metric": "games", "threshold": 40, "icon": "crown"},
    {"id": "category-hopper", "name": "Category Hopper", "description": "Play games from five categories.", "metric": "categories", "threshold": 5, "icon": "shapes"},
    {"id": "coin-pouch", "name": "Coin Pouch", "description": "Earn 100 PopCoins.", "metric": "coins_earned", "threshold": 100, "icon": "coins"},
    {"id": "coin-collector", "name": "Coin Collector", "description": "Earn 500 PopCoins.", "metric": "coins_earned", "threshold": 500, "icon": "badge-dollar-sign"},
    {"id": "level-two", "name": "On the Board", "description": "Reach level 2.", "metric": "level", "threshold": 2, "icon": "arrow-up"},
    {"id": "level-five", "name": "Rising Star", "description": "Reach level 5.", "metric": "level", "threshold": 5, "icon": "star"},
    {"id": "level-ten", "name": "Pixel Legend", "description": "Reach level 10.", "metric": "level", "threshold": 10, "icon": "crown"},
    {"id": "score-500", "name": "Big Number", "description": "Score 500 points in one game.", "metric": "best_score", "threshold": 500, "icon": "trending-up"},
    {"id": "score-1000", "name": "High Scorer", "description": "Score 1,000 points in one game.", "metric": "best_score", "threshold": 1000, "icon": "trophy"},
    {"id": "score-2500", "name": "Score Chaser", "description": "Score 2,500 points in one game.", "metric": "best_score", "threshold": 2500, "icon": "medal"},
    {"id": "daily-first", "name": "Daily Dash", "description": "Complete a daily challenge.", "metric": "daily_challenges", "threshold": 1, "icon": "calendar-check"},
    {"id": "daily-five", "name": "Daily Devotee", "description": "Complete five daily challenges.", "metric": "daily_challenges", "threshold": 5, "icon": "calendar-days"},
    {"id": "weekly-first", "name": "Weekly Win", "description": "Complete a weekly challenge.", "metric": "weekly_challenges", "threshold": 1, "icon": "calendar-range"},
    {"id": "weekly-four", "name": "Weekly Warrior", "description": "Complete four weekly challenges.", "metric": "weekly_challenges", "threshold": 4, "icon": "calendar-check-2"},
    {"id": "memory-master", "name": "Memory Master", "description": "Finish Memory Match.", "metric": "game:memory-match", "threshold": 1, "icon": "brain"},
    {"id": "math-mind", "name": "Math Mind", "description": "Finish Quick Math.", "metric": "game:quick-math", "threshold": 1, "icon": "calculator"},
    {"id": "reflex-ready", "name": "Reflex Ready", "description": "Finish Reaction Tap.", "metric": "game:reaction-tap", "threshold": 1, "icon": "mouse-pointer-2"},
    {"id": "snake-charmer", "name": "Snake Charmer", "description": "Finish Snake.", "metric": "game:snake", "threshold": 1, "icon": "move"},
    {"id": "2048-club", "name": "2048 Club", "description": "Finish a 2048 run.", "metric": "game:2048", "threshold": 1, "icon": "grid-3x3"},
    {"id": "wordsmith", "name": "Wordsmith", "description": "Finish a Wordle or Hangman round.", "metric": "gameset:wordle,hangman", "threshold": 1, "icon": "book-open"},
    {"id": "logic-lover", "name": "Logic Lover", "description": "Finish Minesweeper or Sudoku.", "metric": "gameset:minesweeper,sudoku", "threshold": 1, "icon": "lightbulb"},
    {"id": "party-starter", "name": "Party Starter", "description": "Finish Pong or Tic-Tac-Toe.", "metric": "gameset:pong,tic-tac-toe", "threshold": 1, "icon": "party-popper"},
    {"id": "favorite-five", "name": "Picked for You", "description": "Save five favorite games.", "metric": "favorites", "threshold": 5, "icon": "heart"},
    {"id": "shopper", "name": "Style Points", "description": "Unlock a cosmetic.", "metric": "cosmetics", "threshold": 1, "icon": "shirt"},
    {"id": "fashion-five", "name": "Theme Collector", "description": "Unlock five cosmetics.", "metric": "cosmetics", "threshold": 5, "icon": "palette"},
    {"id": "five-in-a-day", "name": "Five Alive", "description": "Finish five games in one day.", "metric": "daily_plays", "threshold": 5, "icon": "sun"},
    {"id": "week-streak", "name": "Everyday Energy", "description": "Finish a game on five different days.", "metric": "active_days", "threshold": 5, "icon": "flame"},
    {"id": "all-brain", "name": "Brain Buffet", "description": "Try five Brain, Logic, or Puzzle games.", "metric": "brain_games", "threshold": 5, "icon": "brain"},
    {"id": "all-arcade", "name": "Arcade Mode", "description": "Try five Arcade games.", "metric": "arcade_games", "threshold": 5, "icon": "gamepad-2"},
    {"id": "all-words", "name": "Word Collector", "description": "Finish three Word games.", "metric": "word_games", "threshold": 3, "icon": "type"},
    {"id": "first-favorite", "name": "Bookmark Buddy", "description": "Save a favorite game.", "metric": "favorites", "threshold": 1, "icon": "bookmark"},
    {"id": "shop-starter", "name": "Fresh Look", "description": "Purchase your first cosmetic.", "metric": "cosmetics", "threshold": 1, "icon": "sparkles"},
]

WORLD_GAME_IDS = {
    "arcade-city": {"snake", "pong", "falling-blocks", "brick-breaker", "flappy-pixel", "whack-a-mole", "reaction-tap", "bubble-shooter", "fruit-slice"},
    "puzzle-planet": {"2048", "minesweeper", "sudoku", "sliding-puzzle", "maze-runner", "random-number", "word-scramble", "wordle", "hangman", "pixel-maze-chase", "nonogram"},
    "brain-lab": {"memory-match", "quick-math", "quiz", "typing-speed", "simon-says", "beat-rush", "solitaire"},
    "cozy-corner": {"pet-simulator", "mad-libs", "magic-8-ball", "dice-rolling"},
    "battle-arena": {"tic-tac-toe", "connect-four", "blackjack", "rock-paper-scissors", "chess", "checkers", "ludo"},
    "space-zone": {"asteroid-dash", "space-invaders"},
}
ACHIEVEMENTS.extend(
    {"id": f"game-master-{game['id']}", "name": f"{game['name']} Rookie", "description": f"Finish a round of {game['name']}.", "metric": f"game:{game['id']}", "threshold": 1, "icon": game["icon"]}
    for game in GAMES
)
ACHIEVEMENTS.extend(
    {"id": f"world-master-{world_id}", "name": f"{world_id.replace('-', ' ').title()} Master", "description": f"Finish a game from every activity in {world_id.replace('-', ' ').title()}.", "metric": f"world:{world_id}", "threshold": len(game_ids), "icon": "map"}
    for world_id, game_ids in WORLD_GAME_IDS.items()
)
ACHIEVEMENTS.extend([
    {"id": f"arcade-marathon-{plays}", "name": f"Marathon {plays}", "description": f"Finish {plays} arcade rounds.", "metric": "plays", "threshold": plays, "icon": "flame"}
    for plays in (150, 200, 250, 300, 400, 500)
])
ACHIEVEMENTS.extend([
    {"id": f"coin-vault-{coins}", "name": f"Coin Vault {coins}", "description": f"Earn {coins} PopCoins.", "metric": "coins_earned", "threshold": coins, "icon": "coins"}
    for coins in (1000, 2500, 5000, 10000)
])
ACHIEVEMENTS.extend([
    {"id": f"steady-player-{days}", "name": f"Steady Player {days}", "description": f"Play on {days} different days.", "metric": "active_days", "threshold": days, "icon": "calendar-days"}
    for days in (14, 30, 60, 100)
])

CHALLENGE_TEMPLATES = {
    "daily": {"name": "Three-Game Shuffle", "description": "Finish three different games today.", "target": 3, "reward_xp": 150, "reward_coins": 25},
    "weekly": {"name": "Arcade Adventurer", "description": "Finish ten games this week.", "target": 10, "reward_xp": 300, "reward_coins": 60},
}

COSMETICS = [
    {"id": "frame-candy", "name": "Candy Border", "type": "Avatar frame", "price": 40, "color": "#ff7fbe"},
    {"id": "frame-neon", "name": "Neon Orbit", "type": "Avatar frame", "price": 80, "color": "#8d7bff"},
    {"id": "theme-mint", "name": "Mint Arcade", "type": "Theme", "price": 120, "color": "#73dfbd"},
    {"id": "theme-sunset", "name": "Pixel Sunset", "type": "Theme", "price": 160, "color": "#ffad70"},
    {"id": "title-stargazer", "name": "Stargazer title", "type": "Profile title", "price": 200, "color": "#f7d774"},
    {"id": "mascot-poppy", "name": "Poppy Companion", "type": "Mascot", "price": 240, "color": "#ff8fb3"},
    {"id": "mascot-orbit", "name": "Orbit Buddy", "type": "Mascot", "price": 220, "color": "#82b9ff"},
    {"id": "accessory-starry-crown", "name": "Starry Crown", "type": "Avatar accessory", "price": 180, "color": "#f7d774"},
    {"id": "accessory-rainbow-trail", "name": "Rainbow Trail", "type": "Avatar accessory", "price": 260, "color": "#ff8fb3"},
    {"id": "title-world-walker", "name": "World Walker", "type": "Profile title", "price": 300, "color": "#a78bfa"},
    {"id": "victory-stars", "name": "Starburst Finish", "type": "Victory effect", "price": 240, "color": "#f7d774"},
    {"id": "victory-rainbow", "name": "Rainbow Pop", "type": "Victory effect", "price": 300, "color": "#ff8fb3"},
    {"id": "theme-space-zone", "name": "Space Zone Theme", "type": "Theme", "price": 320, "color": "#a78bfa"},
    {"id": "theme-cozy-corner", "name": "Cozy Corner Theme", "type": "Theme", "price": 320, "color": "#ff8fb3"},
]
