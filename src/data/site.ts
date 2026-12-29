// src/data/site.ts
// Datos del sitio que usa SEO.astro. La URL pública está en astro.config.mjs (site).
import { portfolioData } from './portfolio';

const contactUrl = (label: string) =>
  portfolioData.contacts.find((c) => c.label.en === label)?.url;

export const siteConfig = {
  author: portfolioData.profile.name,
  jobTitle: {
    es: portfolioData.profile.role.es.trim(),
    en: portfolioData.profile.role.en.trim(),
  },
  // Imagen para compartir en redes. TODO: si querés una imagen 1200x630 propia,
  // subila a public/ (por ej. public/og-image.jpg) y cambiá esta ruta.
  ogImage: portfolioData.profile.photo,
  // Perfiles públicos para el JSON-LD (schema.org "sameAs").
  // TODO: sumá otros perfiles reales si los tenés (por ej. X/Twitter).
  sameAs: [contactUrl('GitHub'), contactUrl('LinkedIn')].filter(
    (u): u is string => Boolean(u)
  ),
};
