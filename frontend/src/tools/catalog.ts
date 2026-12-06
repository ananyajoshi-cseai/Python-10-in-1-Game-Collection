export type ArcadeTool = {
  id: string
  name: string
  icon: string
  color: string
  category: string
  description: string
  tagline: string
}

export const TOOLS: ArcadeTool[] = [
  { id: 'password-generator', name: 'Password Generator', icon: '🔐', color: 'mint', category: 'Private', description: 'Create a strong password with the options you choose.', tagline: 'Your password stays on this device.' },
  { id: 'spin-wheel', name: 'Spin the Wheel', icon: '🎡', color: 'pink', category: 'Decide', description: 'Add your choices and let the wheel pick one.', tagline: 'For the tiny decisions.' },
  { id: 'color-palette', name: 'Color Palette', icon: '🎨', color: 'yellow', category: 'Creative', description: 'Build a palette, lock colors, and copy or export it.', tagline: 'Find your next favorite shades.' },
  { id: 'focus-timer', name: 'Focus Timer', icon: '⏳', color: 'blue', category: 'Focus', description: 'Run a focus sprint, short break, or stopwatch.', tagline: 'One calm minute at a time.' },
  { id: 'random-picker', name: 'Random Picker', icon: '🎲', color: 'purple', category: 'Decide', description: 'Pick names or numbers, flip a coin, make teams, or shuffle a list.', tagline: 'Fair little random choices.' },
  { id: 'pixel-art-studio', name: 'Pixel Art Studio', icon: '🖌️', color: 'coral', category: 'Creative', description: 'Draw pixel art, undo strokes, and export a PNG.', tagline: 'Make something delightfully tiny.' },
  { id: 'smart-calculator', name: 'Smart Calculator', icon: '🧮', color: 'mint', category: 'Everyday', description: 'Calculate, explore scientific functions, and convert lengths.', tagline: 'A tidy little desk calculator.' },
  { id: 'qr-generator', name: 'QR Generator', icon: '📱', color: 'pink', category: 'Everyday', description: 'Turn text or a link into a downloadable QR code.', tagline: 'Generated in your browser.' },
  { id: 'mini-music-studio', name: 'Mini Music Studio', icon: '🎹', color: 'yellow', category: 'Creative', description: 'Play notes, tap drum pads, and loop a small beat.', tagline: 'Make a little noise.' },
]

export const toolForId = (id: string) => TOOLS.find(tool => tool.id === id)
