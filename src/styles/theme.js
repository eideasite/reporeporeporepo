export const APP_THEME_OPTIONS = [
  { title: 'Light', value: 'light' },
  { title: 'Dark Green', value: 'dark' },
  { title: 'Classic Dark Blue', value: 'dark-blue' },
  { title: 'Classic Dark Purple', value: 'dark-purple' },
  { title: 'Solarized Dark', value: 'solarized-dark' },
  { title: 'Solarized Light', value: 'solarized-light' },
  { title: 'Dracula', value: 'dracula' },
  { title: 'Nord', value: 'nord' },
  { title: 'Monokai', value: 'monokai' },
  { title: 'One Dark', value: 'one-dark' },
  { title: 'Tokyo Night', value: 'tokyo-night' },
  { title: 'Gruvbox Dark', value: 'gruvbox-dark' },
  { title: 'Catppuccin Mocha', value: 'catppuccin-mocha' },
]

export function applyTheme(value, root = document.documentElement) {
  root.dataset.theme = value
}