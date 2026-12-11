import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// المسارات النسبية في base مهمة: Capacitor يحمّل dist بمخطط محلي، فالمسارات المطلقة بتكسر الخطوط والصور.
export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
  },
})
