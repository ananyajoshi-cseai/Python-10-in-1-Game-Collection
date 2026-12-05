import type { Game } from "../api"

export const GAMES: Game[] = [
  {
    "id": "tic-tac-toe",
    "name": "Tic-Tac-Toe",
    "category": "Strategy",
    "description": "Outsmart the arcade bot and claim three in a row.",
    "icon": "grid-3x3",
    "color": "mint",
    "players": "1 player",
    "duration": "2–4 min"
  },
  {
    "id": "memory-match",
    "name": "Memory Match",
    "category": "Puzzle",
    "description": "Flip the cards, find every pair, beat your best moves.",
    "icon": "brain",
    "color": "pink",
    "players": "1 player",
    "duration": "2–5 min"
  },
  {
    "id": "quick-math",
    "name": "Quick Math",
    "category": "Brain",
    "description": "Solve ten speedy sums before the clock runs out.",
    "icon": "zap",
    "color": "yellow",
    "players": "1 player",
    "duration": "1–2 min"
  },
  {
    "id": "reaction-tap",
    "name": "Reaction Tap",
    "category": "Reflex",
    "description": "Wait for the signal, then tap as fast as you can.",
    "icon": "mouse-pointer-2",
    "color": "blue",
    "players": "1 player",
    "duration": "1 min"
  },
  {
    "id": "blackjack",
    "name": "Blackjack",
    "category": "Cards",
    "description": "Get closer to 21 than the dealer without going over.",
    "icon": "brain",
    "color": "mint",
    "players": "1 player",
    "duration": "2–5 min"
  },
  {
    "id": "dice-rolling",
    "name": "Dice Rolling Simulator",
    "category": "Luck",
    "description": "Pick your dice and roll for a high total.",
    "icon": "zap",
    "color": "yellow",
    "players": "1 player",
    "duration": "1 min"
  },
  {
    "id": "mad-libs",
    "name": "Mad Libs",
    "category": "Creative",
    "description": "Fill in a few words and make a wonderfully weird story.",
    "icon": "brain",
    "color": "pink",
    "players": "1 player",
    "duration": "2 min"
  },
  {
    "id": "magic-8-ball",
    "name": "Magic 8-Ball",
    "category": "Luck",
    "description": "Ask a yes-or-no question and get a mysterious answer.",
    "icon": "zap",
    "color": "blue",
    "players": "1 player",
    "duration": "1 min"
  },
  {
    "id": "pet-simulator",
    "name": "Pet Simulator",
    "category": "Cozy",
    "description": "Feed, play with, and tuck in your tiny virtual pet.",
    "icon": "brain",
    "color": "pink",
    "players": "1 player",
    "duration": "2 min"
  },
  {
    "id": "quiz",
    "name": "Quick Quiz",
    "category": "Brain",
    "description": "Answer five bite-sized trivia questions.",
    "icon": "zap",
    "color": "yellow",
    "players": "1 player",
    "duration": "2 min"
  },
  {
    "id": "random-number",
    "name": "Number Guesser",
    "category": "Puzzle",
    "description": "Find the secret number in seven guesses or fewer.",
    "icon": "grid-3x3",
    "color": "blue",
    "players": "1 player",
    "duration": "1–2 min"
  },
  {
    "id": "rock-paper-scissors",
    "name": "Rock Paper Scissors",
    "category": "Arcade",
    "description": "Challenge the arcade bot in a first-to-three match.",
    "icon": "mouse-pointer-2",
    "color": "pink",
    "players": "1 player",
    "duration": "1–2 min"
  },
  {
    "id": "word-scramble",
    "name": "Word Scramble",
    "category": "Puzzle",
    "description": "Untangle a scrambled word before your tries run out.",
    "icon": "brain",
    "color": "mint",
    "players": "1 player",
    "duration": "1–2 min"
  },
  {
    "id": "connect-four",
    "name": "Connect Four",
    "category": "Strategy",
    "description": "Drop tokens and connect four before the arcade bot does.",
    "icon": "grid-3x3",
    "color": "yellow",
    "players": "1 player",
    "duration": "2–4 min"
  },
  {
    "id": "snake",
    "name": "Snake",
    "category": "Arcade",
    "description": "Guide your pixel snake, collect fruit, and grow without crashing.",
    "icon": "gamepad-2",
    "color": "mint",
    "players": "1 player",
    "duration": "2–5 min"
  },
  {
    "id": "2048",
    "name": "2048",
    "category": "Puzzle",
    "description": "Slide and merge matching tiles to reach 2048. Undo is included.",
    "icon": "grid-3x3",
    "color": "yellow",
    "players": "1 player",
    "duration": "3–8 min"
  },
  {
    "id": "falling-blocks",
    "name": "Falling Blocks",
    "category": "Arcade",
    "description": "Rotate falling blocks, clear lines, and keep the stack low.",
    "icon": "grid-3x3",
    "color": "blue",
    "players": "1 player",
    "duration": "2–6 min"
  },
  {
    "id": "flappy-pixel",
    "name": "Flappy Pixel",
    "category": "Arcade",
    "description": "Tap to fly through gaps and keep your pixel airborne.",
    "icon": "zap",
    "color": "pink",
    "players": "1 player",
    "duration": "1–3 min"
  },
  {
    "id": "minesweeper",
    "name": "Minesweeper",
    "category": "Logic",
    "description": "Use clues and careful reasoning to clear a hidden minefield.",
    "icon": "brain",
    "color": "blue",
    "players": "1 player",
    "duration": "3–8 min"
  },
  {
    "id": "sudoku",
    "name": "Sudoku",
    "category": "Logic",
    "description": "Fill every row, column, and box with digits one through nine.",
    "icon": "grid-3x3",
    "color": "mint",
    "players": "1 player",
    "duration": "5–15 min"
  },
  {
    "id": "wordle",
    "name": "Wordle",
    "category": "Word",
    "description": "Guess the hidden five-letter word in six tries.",
    "icon": "brain",
    "color": "yellow",
    "players": "1 player",
    "duration": "2–5 min"
  },
  {
    "id": "hangman",
    "name": "Hangman",
    "category": "Word",
    "description": "Reveal the word one letter at a time before the sketch is complete.",
    "icon": "brain",
    "color": "pink",
    "players": "1 player",
    "duration": "2–4 min"
  },
  {
    "id": "brick-breaker",
    "name": "Brick Breaker",
    "category": "Arcade",
    "description": "Move your paddle, bounce the ball, and clear the colorful bricks.",
    "icon": "gamepad-2",
    "color": "blue",
    "players": "1 player",
    "duration": "2–6 min"
  },
  {
    "id": "pong",
    "name": "Pong",
    "category": "Arcade",
    "description": "Play a quick local two-player rally or challenge the bot.",
    "icon": "gamepad-2",
    "color": "mint",
    "players": "1–2 players",
    "duration": "2–5 min"
  },
  {
    "id": "maze-runner",
    "name": "Maze Runner",
    "category": "Puzzle",
    "description": "Find the exit in a generated maze, then compare BFS and DFS routes.",
    "icon": "grid-3x3",
    "color": "yellow",
    "players": "1 player",
    "duration": "2–5 min"
  },
  {
    "id": "simon-says",
    "name": "Simon Says",
    "category": "Memory",
    "description": "Repeat the growing color sequence without missing a beat.",
    "icon": "zap",
    "color": "pink",
    "players": "1 player",
    "duration": "1–4 min"
  },
  {
    "id": "whack-a-mole",
    "name": "Whack-a-Mole",
    "category": "Reflex",
    "description": "Tap the pop-up moles before the round timer runs out.",
    "icon": "mouse-pointer-2",
    "color": "mint",
    "players": "1 player",
    "duration": "1 min"
  },
  {
    "id": "typing-speed",
    "name": "Typing Speed Test",
    "category": "Word",
    "description": "Type a short passage and see your speed and accuracy.",
    "icon": "zap",
    "color": "blue",
    "players": "1 player",
    "duration": "1 min"
  },
  {
    "id": "sliding-puzzle",
    "name": "Sliding Tile Puzzle",
    "category": "Puzzle",
    "description": "Slide numbered tiles into order from a solvable shuffled board.",
    "icon": "grid-3x3",
    "color": "pink",
    "players": "1 player",
    "duration": "2–6 min"
  },
  {
    "id": "asteroid-dash",
    "name": "Asteroid Dash",
    "category": "Arcade",
    "description": "Dodge the asteroid field for as long as you can.",
    "icon": "gamepad-2",
    "color": "yellow",
    "players": "1 player",
    "duration": "1–3 min"
  },
  { "id": "chess", "name": "Chess", "category": "Strategy", "description": "Play a local pass-and-play chess match in Battle Arena.", "icon": "grid-3x3", "color": "coral", "players": "2 players", "duration": "5–20 min" },
  { "id": "checkers", "name": "Checkers", "category": "Strategy", "description": "Take turns across the checkerboard in a local match.", "icon": "grid-3x3", "color": "coral", "players": "2 players", "duration": "3–10 min" },
  { "id": "space-invaders", "name": "Space Invaders", "category": "Arcade", "description": "Move your ship and clear three waves of alien invaders.", "icon": "gamepad-2", "color": "purple", "players": "1 player", "duration": "2–5 min" },
  { "id": "pixel-maze-chase", "name": "Pixel Maze Chase", "category": "Arcade", "description": "Collect every dot in a compact neon maze.", "icon": "gamepad-2", "color": "purple", "players": "1 player", "duration": "2–4 min" },
  { "id": "bubble-shooter", "name": "Bubble Shooter", "category": "Arcade", "description": "Clear color groups and pop every bubble.", "icon": "zap", "color": "pink", "players": "1 player", "duration": "1–3 min" },
  { "id": "fruit-slice", "name": "Fruit Slice", "category": "Reflex", "description": "Slice falling fruit before it escapes the screen.", "icon": "mouse-pointer-2", "color": "mint", "players": "1 player", "duration": "1 min" },
  { "id": "ludo", "name": "Ludo", "category": "Board", "description": "Race around the board in a local two-player match.", "icon": "grid-3x3", "color": "yellow", "players": "2 players", "duration": "5–15 min" },
  { "id": "solitaire", "name": "Solitaire", "category": "Cards", "description": "Draw cards and build a foundation in this solo card game.", "icon": "brain", "color": "mint", "players": "1 player", "duration": "3–10 min" },
  { "id": "nonogram", "name": "Nonogram", "category": "Logic", "description": "Use the clues to reveal a tiny pixel heart.", "icon": "brain", "color": "pink", "players": "1 player", "duration": "2–5 min" },
  { "id": "beat-rush", "name": "Beat Rush", "category": "Music", "description": "Follow the neon lanes and tap each beat in time.", "icon": "zap", "color": "blue", "players": "1 player", "duration": "1–2 min" }
]

export const BONUS_TOOLS: Game[] = [
  {
    "id": "password-generator",
    "name": "Password Generator",
    "category": "Tools",
    "description": "Make a strong password locally in your browser.",
    "icon": "brain",
    "color": "mint",
    "players": "1 player",
    "duration": "1 min"
  }
]

