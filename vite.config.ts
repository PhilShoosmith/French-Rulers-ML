import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
        hmr: false,
      },
      plugins: [
        react(),
        VitePWA({
          registerType: 'autoUpdate',
          workbox: {
            maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
            skipWaiting: true,
            clientsClaim: true,
            cleanupOutdatedCaches: true,
            globIgnores: ['portraits/**'],
            runtimeCaching: [
              {
                urlPattern: /\/portraits\/.*\.jpg(\?.*)?$/,
                handler: 'NetworkFirst',
                options: {
                  cacheName: 'monarch-portraits-v3',
                  networkTimeoutSeconds: 4,
                  cacheableResponse: {
                    statuses: [200],
                  },
                  expiration: {
                    maxEntries: 150,
                    maxAgeSeconds: 60 * 60 * 24 * 7,
                  },
                },
              },
            ],
          },
          includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'vite.svg'],
          manifest: {
            name: 'Rulers of France Timeline',
            short_name: 'RulersOfFrance',
            description: 'A historical guessing game about the rulers of France.',
            theme_color: '#0f172a',
            icons: [
              {
                src: 'pwa-192x192.png',
                sizes: '192x192',
                type: 'image/png'
              },
              {
                src: 'pwa-512x512.png',
                sizes: '512x512',
                type: 'image/png'
              }
            ]
          }
        })
      ],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
