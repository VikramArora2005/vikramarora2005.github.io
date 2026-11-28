import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base so the build runs from any folder or static host.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2020',
    // Fonts are inlined so they load under any host's font policy; media stays as files.
    assetsInlineLimit: (file: string) => file.endsWith('.woff2'),
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        manualChunks: { gsap: ['gsap', 'gsap/ScrollTrigger', 'lenis'] },
      },
    },
  },
})
