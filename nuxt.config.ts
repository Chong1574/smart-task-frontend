// https://nuxt.com/docs/api/configuration/nuxt-config
const SITE_URL = 'https://elrincondebrandy.com'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: true,
  routeRules: {
    '/taskman': { ssr: true },
    '/taskman/': { ssr: true },
    '/taskman/**': { ssr: false }
  },
  devtools: { enabled: true },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || process.env.VITE_API_BASE_URL || '',
      turnstileSiteKey: process.env.NUXT_PUBLIC_TURNSTILE_SITE_KEY || process.env.VITE_TURNSTILE_SITE_KEY || ''
    }
  },
  modules: [
    '@nuxtjs/tailwindcss',
    'shadcn-nuxt',
    '@pinia/nuxt',
    '@nuxtjs/color-mode',
    '@nuxtjs/google-fonts',
    '@nuxtjs/sitemap',
    '@nuxtjs/robots',
    '@sentry/nuxt/module'
  ],
  sentry: {
    sourceMapsUploadOptions: {
      enabled: false
    }
  },
  site: {
    url: SITE_URL,
    name: 'El Rincón de Brandy'
  },
  sitemap: {
    exclude: [
      '/taskman/**',
      '/estudio',
      '/proteccion',
      '/login',
      '/register',
      '/forgot-password',
      '/auth-callback',
      '/checkout',
      '/rastreo'
    ],
    sources: [
      '/api/__sitemap__/urls'
    ]
  },
  robots: {
    disallow: [
      '/taskman/',
      '/proteccion',
      '/login',
      '/register',
      '/forgot-password',
      '/auth-callback',
      '/checkout',
      '/rastreo'
    ]
  },
  googleFonts: {
    families: {
      'Playfair+Display': [400, 500, 600, 700, 800],
      'Inter': [300, 400, 500, 600]
    }
  },
  colorMode: {
    classSuffix: ''
  },
  shadcn: {
    prefix: '',
    componentDir: './components/ui'
  },
  devServer: {
    port: 5173,
    host: '0.0.0.0'
  },
  nitro: {
    preset: 'cloudflare-pages',
    prerender: {
      // Rutas dinámicas y redirecciones de dominio se resuelven en edge SSR
      routes: ['/privacidad', '/terminos'],
      crawlLinks: false
    }
  },
  app: {
    head: {
      htmlAttrs: { lang: 'es' },
      viewport: 'width=device-width, initial-scale=1.0, viewport-fit=cover',
      link: [
        { rel: 'icon', type: 'image/png', href: '/logo.png' },
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'help', href: '/llms.txt', type: 'text/plain', title: 'LLM Knowledge Base' }
      ],
      meta: [
        { property: 'og:site_name', content: 'El Rincón de Brandy' },
        { property: 'og:type', content: 'website' }
      ],
      script: []
    },
    pageTransition: { name: 'page', mode: 'out-in' },
    layoutTransition: { name: 'layout', mode: 'out-in' }
  }
})
