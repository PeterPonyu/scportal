import { defineNuxtConfig } from 'nuxt/config'
import { PUBLIC_ROUTES } from './config/site.ts'

const buildRelease = (globalThis as typeof globalThis & {
  process?: { env?: { GITHUB_SHA?: string } }
}).process?.env?.GITHUB_SHA ?? 'local'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-01-30',
  devtools: { enabled: true },
  
  // Modules
  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/color-mode',
    '@vueuse/nuxt',
    '@nuxt/eslint'
  ],

  // App Configuration
  app: {
    baseURL: '/scportal/',
    head: {
      title: 'SCPortal | Single-Cell Datasets and Benchmarks',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { 
          name: 'description', 
          content: 'Browse curated single-cell datasets, compare continuity views, and review benchmark metrics in SCPortal.'
        },
        { name: 'theme-color', content: '#059669' },
        { name: 'robots', content: 'index,follow' },
        { property: 'og:title', content: 'SCPortal | Single-Cell Datasets and Benchmarks' },
        { property: 'og:description', content: 'Browse curated single-cell datasets, compare continuity views, and review benchmark metrics in SCPortal.' },
        { name: 'twitter:title', content: 'SCPortal | Single-Cell Datasets and Benchmarks' },
        { name: 'twitter:description', content: 'Browse curated single-cell datasets, compare continuity views, and review benchmark metrics in SCPortal.' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap'
        },
        { rel: 'icon', type: 'image/svg+xml', href: '/scportal/favicon.svg' }
      ],
      // the strip that joins the public sites; it lives in the homepage repository
      script: [{ src: '/assets/chain/chain.js', defer: true }]
    },
    pageTransition: { name: 'page', mode: 'out-in' }
  },

  colorMode: {
    classSuffix: '',
    preference: 'system',
    fallback: 'dark'
  },

  // Runtime Configuration
  runtimeConfig: {
    public: {
      iaodeBaseUrl: 'https://peterponyu.github.io/iAODE',
      lioraBaseUrl: 'https://peterponyu.github.io/liora-ui',
      siteUrl: 'https://peterponyu.github.io/scportal/',
      release: buildRelease
    }
  },

  // SSR Configuration for Static Generation
  ssr: true,
  
  // Nitro Configuration for Static Deployment
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: [...PUBLIC_ROUTES],
    }
  },

  // TypeScript Configuration
  typescript: {
    strict: true,
    typeCheck: true
  },

})
