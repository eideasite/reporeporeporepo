// Colors follow the official palettes of these open-source themes.
// Order: background, surface, text, mutedText, accent, border, mode
const PALETTES = {
  'solarized-dark': ['Solarized Dark', '#002b36', '#073642', '#839496', '#586e75', '#268bd2', '#094552', 'dark'],
  'solarized-light': ['Solarized Light', '#fdf6e3', '#eee8d5', '#657b83', '#93a1a1', '#268bd2', '#ddd6c1', 'light'],
  dracula: ['Dracula', '#282a36', '#343746', '#f8f8f2', '#6272a4', '#bd93f9', '#44475a', 'dark'],
  nord: ['Nord', '#2e3440', '#3b4252', '#d8dee9', '#7b88a1', '#88c0d0', '#4c566a', 'dark'],
  monokai: ['Monokai', '#272822', '#3e3d32', '#f8f8f2', '#88846f', '#a6e22e', '#49483e', 'dark'],
  'one-dark': ['One Dark', '#282c34', '#21252b', '#abb2bf', '#5c6370', '#61afef', '#3e4451', 'dark'],
  'tokyo-night': ['Tokyo Night', '#1a1b26', '#24283b', '#c0caf5', '#565f89', '#7aa2f7', '#414868', 'dark'],
  'gruvbox-dark': ['Gruvbox Dark', '#282828', '#3c3836', '#ebdbb2', '#928374', '#fabd2f', '#504945', 'dark'],
  'catppuccin-mocha': ['Catppuccin Mocha', '#1e1e2e', '#313244', '#cdd6f4', '#7f849c', '#cba6f7', '#45475a', 'dark'],
}

const COLOR_VARIABLES = ['--bg', '--surface', '--text', '--text-muted', '--accent', '--border']

export const APP_THEME_OPTIONS = [
  { title: 'Light', value: 'light' },
  { title: 'Dark Green', value: 'dark' },
  { title: 'Classic Dark Blue', value: 'dark-blue' },
  { title: 'Classic Dark Purple', value: 'dark-purple' },
  ...Object.entries(PALETTES).map(([value, [title]]) => ({ title, value })),
]

// Sets CSS variables for the new themes. The original four keep using your CSS.
export function applyTheme(value, root = document.documentElement) {
  const palette = Object.hasOwn(PALETTES, value) ? PALETTES[value] : null

  root.dataset.theme = value
  COLOR_VARIABLES.forEach((name, index) => {
    if (palette) root.style.setProperty(name, palette[index + 1])
    else root.style.removeProperty(name)
  })
  if (palette) root.style.colorScheme = palette.at(-1)
  else root.style.removeProperty('color-scheme')
}