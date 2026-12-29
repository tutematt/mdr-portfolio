// astro.config.mjs
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  // URL pública (la del README de perfil). SEO.astro arma canonical y og:url con esto.
  site: 'https://mdr-portfolio.vercel.app',
  integrations: [
    react({
      // Solo React en componentes específicos
      include: ['**/components/*.tsx'],
    }),
  ],
  
  // Configuración de build
  build: {
    inlineStylesheets: 'auto',
  },
  
  // Configuración de servidor de desarrollo
  server: {
    port: 3000,
    host: true,
  },
  
  // Optimizaciones
  vite: {
    build: {
      cssMinify: true,
      minify: 'terser',
    },
  },
});