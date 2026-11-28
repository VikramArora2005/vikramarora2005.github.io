/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        room: '#15100C',     // unlit room, tungsten off
        dusk: '#211812',     // room with the lamp on
        bone: '#EEE7DD',     // paper white under warm light
        ash: '#A69A8C',      // secondary text on room
        gel: '#B4170F',      // his title red
        ultra: '#2213C9',    // his title-card blue
        lamp: '#E99A3D',     // tungsten glow (light only)
        sheet: '#EEF0F3',    // notebook page
        biro: '#2B35A8',     // ballpoint ink / ruled lines
      },
      fontFamily: {
        display: ['Anybody', 'Arial Narrow', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
        tc: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      screens: { xs: '420px' },
    },
  },
  plugins: [],
}
