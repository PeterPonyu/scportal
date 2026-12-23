import { defineNuxtConfig } from 'nuxt/config'
import { PUBLIC_ROUTES } from './config/site.ts'

const buildRelease = (globalThis as typeof globalThis & {
  process?: { env?: { GITHUB_SHA?: string } }
}).process?.env?.GITHUB_SHA ?? 'local'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-01-30',
  devtools: { enabled: false },
  modules: ['@nuxt/eslint'],

  // the styles of this site; the shared look of all sites is public/family.css
  css: ['~/assets/scportal.css'],

  app: {
    baseURL: '/scportal/',
    head: {
      htmlAttrs: { lang: 'en' },
      bodyAttrs: { class: 'f-page' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'robots', content: 'index,follow' },
        { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#0d1116', media: '(prefers-color-scheme: dark)' }
      ],
      link: [
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/scportal/fonts/atkinson-hyperlegible-latin-400-normal.woff2', crossorigin: 'anonymous' },
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/scportal/fonts/atkinson-hyperlegible-latin-700-normal.woff2', crossorigin: 'anonymous' },
        { rel: 'stylesheet', href: '/scportal/family.css' },
        { rel: 'icon', type: 'image/svg+xml', href: '/scportal/favicon.svg' }
      ],
      script: [
        // light or dark, before anything is drawn
        { src: '/scportal/theme.js', tagPriority: 'critical' },
        // the strip that joins the public sites; it lives in the homepage repository
        { src: '/assets/chain/chain.js', defer: true }
      ]
    }
  },

  runtimeConfig: {
    public: {
      siteUrl: 'https://peterponyu.github.io/scportal/',
      release: buildRelease
    }
  },

  // every page is written to a file once, at build time
  ssr: true,
  nitro: {
    prerender: {
      crawlLinks: false,
      routes: [...PUBLIC_ROUTES]
    }
  },

  typescript: {
    strict: true,
    typeCheck: true
  }
})
