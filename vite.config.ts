import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import {
  SUPPORTED_SEO_LANGS,
  buildRobotsTxt,
  buildSitemapXml,
  extractLangFromPath,
  injectSeoIntoHtml,
  normalizeSeoLang,
} from './services/seoData';

const DEV_HMR_MOCK_SCRIPT = `
      // Mock Vite HMR WebSocket in cloud container dev environment to prevent connection failures
      (function() {
        var OrigWebSocket = window.WebSocket;
        if (OrigWebSocket) {
          window.WebSocket = function(url, protocols) {
            var isViteHmr = (Array.isArray(protocols) && protocols.indexOf('vite-hmr') !== -1) ||
                            protocols === 'vite-hmr' ||
                            (typeof url === 'string' && (url.indexOf('token=') !== -1 || url.indexOf('/@vite') !== -1));
            if (isViteHmr) {
              var listeners = {};
              return {
                CONNECTING: 0,
                OPEN: 1,
                CLOSING: 2,
                CLOSED: 3,
                readyState: 1,
                bufferedAmount: 0,
                extensions: '',
                protocol: 'vite-hmr',
                url: String(url),
                binaryType: 'blob',
                send: function() {},
                close: function() {},
                addEventListener: function(type, fn) {
                  listeners[type] = listeners[type] || [];
                  listeners[type].push(fn);
                },
                removeEventListener: function(type, fn) {
                  if (!listeners[type]) return;
                  listeners[type] = listeners[type].filter(function(f) { return f !== fn; });
                },
                dispatchEvent: function() { return true; },
                onopen: null,
                onmessage: null,
                onerror: null,
                onclose: null
              };
            }
            return new OrigWebSocket(url, protocols);
          };
          window.WebSocket.prototype = OrigWebSocket.prototype;
          window.WebSocket.CONNECTING = 0;
          window.WebSocket.OPEN = 1;
          window.WebSocket.CLOSING = 2;
          window.WebSocket.CLOSED = 3;
        }

        window.addEventListener('unhandledrejection', function(event) {
          if (event.reason && (
            (event.reason.message && event.reason.message.indexOf('WebSocket') !== -1) ||
            (event.reason.stack && event.reason.stack.indexOf('@vite/client') !== -1)
          )) {
            if (event.stopImmediatePropagation) event.stopImmediatePropagation();
            if (event.preventDefault) event.preventDefault();
          }
        }, true);

        window.addEventListener('error', function(event) {
          if ((event.message && event.message.indexOf('WebSocket') !== -1) ||
              (event.filename && event.filename.indexOf('@vite/client') !== -1)) {
            if (event.stopImmediatePropagation) event.stopImmediatePropagation();
            if (event.preventDefault) event.preventDefault();
          }
        }, true);
      })();
`;

const devHmrMockPlugin = (): Plugin => ({
  name: 'dev-hmr-websocket-mock',
  apply: 'serve',
  transformIndexHtml() {
    return [
      {
        tag: 'script',
        children: DEV_HMR_MOCK_SCRIPT,
        injectTo: 'head-prepend',
      },
    ];
  },
});

const multilingualSeoPlugin = (): Plugin => ({
  name: 'multilingual-seo-pages',
  transformIndexHtml(html, ctx) {
    let lang = normalizeSeoLang('en');
    const urlStr = ctx.originalUrl || '';
    if (urlStr) {
      const [pathname, search = ''] = urlStr.split('?');
      const pathLang = extractLangFromPath(pathname);
      const queryLang = new URLSearchParams(search).get('lang');
      if (queryLang) {
        lang = normalizeSeoLang(queryLang);
      } else if (pathLang) {
        lang = pathLang;
      }
    }
    const baseUrl = process.env.APP_URL || '';
    return injectSeoIntoHtml(html, lang, baseUrl);
  },
  closeBundle() {
    const distDir = path.resolve(__dirname, 'dist');
    const baseIndexPath = path.join(distDir, 'index.html');
    if (!fs.existsSync(baseIndexPath)) return;

    const baseHtml = fs.readFileSync(baseIndexPath, 'utf-8');
    const baseUrl = process.env.APP_URL || '';

    // Pre-generate static crawlable HTML entry points for every non-default language
    for (const lang of SUPPORTED_SEO_LANGS) {
      if (lang === 'en') {
        fs.writeFileSync(baseIndexPath, injectSeoIntoHtml(baseHtml, 'en', baseUrl), 'utf-8');
        continue;
      }
      const langDir = path.join(distDir, lang);
      fs.mkdirSync(langDir, { recursive: true });
      fs.writeFileSync(path.join(langDir, 'index.html'), injectSeoIntoHtml(baseHtml, lang, baseUrl), 'utf-8');
    }

    // Generate static sitemap.xml & robots.txt for static/CDN hosting
    fs.writeFileSync(path.join(distDir, 'sitemap.xml'), buildSitemapXml(baseUrl), 'utf-8');
    fs.writeFileSync(path.join(distDir, 'robots.txt'), buildRobotsTxt(baseUrl), 'utf-8');
  },
});

export default defineConfig(() => {
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
        hmr: false,
      },
      plugins: [
        devHmrMockPlugin(),
        multilingualSeoPlugin(),
        tailwindcss(),
        react(),
        VitePWA({
          registerType: 'autoUpdate',
          workbox: {
            maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
            skipWaiting: true,
            clientsClaim: true,
            cleanupOutdatedCaches: true,
            globIgnores: ['portraits/**', 'sitemap.xml', 'robots.txt'],
            navigateFallbackDenylist: [/^\/api\//, /^\/sitemap\.xml$/, /^\/robots\.txt$/],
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
          includeAssets: ['favicon.svg', 'images/og-rulers-of-france.jpg'],
          manifest: {
            name: 'Rulers of France Timeline',
            short_name: 'RulersOfFrance',
            description: 'Test your knowledge of 101 French rulers from Clovis I (420) to today.',
            theme_color: '#0f172a',
            background_color: '#0f172a',
            display: 'standalone',
            start_url: '/',
            icons: [
              {
                src: '/favicon.svg',
                sizes: 'any',
                type: 'image/svg+xml',
                purpose: 'any maskable'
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
