import { defineConfig } from 'astro/config';
// En desarrollo, /api se reenvía al servicio de contacto (contenedor "api"). En producción lo hace Nginx.
export default defineConfig({
  site: process.env.SITE_URL || 'https://luis-pingo.github.io',
  base: process.env.BASE_PATH || '/',
  server: { host: true, port: 4321 },
  vite: { server: { allowedHosts: ['host.docker.internal'], watch: { usePolling: true }, proxy: { '/api': { target: process.env.API_URL || 'http://api:3000', changeOrigin: false, xfwd: true } } } },
});
