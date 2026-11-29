/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      includeAssets: ['favicon.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'بلادي — خدمات ما بعد البيع',
        short_name: 'بلادي',
        description: 'حجز صيانة، قطع غيار أصلية، عروض وفروع شركة بلادي',
        lang: 'ar',
        dir: 'rtl',
        start_url: '/',
        display: 'standalone',
        background_color: '#F2F2F7',
        theme_color: '#F2F2F7',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,jpg,svg,woff2}'],
        // Only the Arabic + Latin font subsets are used; skip the rest from the offline cache.
        globIgnores: ['**/*vietnamese*', '**/*latin-ext*', '**/*cyrillic*', '**/og.jpg'],
        navigateFallback: '/index.html',
        // registerSW.js only registers the worker, so the worker must activate itself;
        // otherwise every new deploy waits until all tabs are closed.
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  test: {
    environment: 'node',
  },
})
