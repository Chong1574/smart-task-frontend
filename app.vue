<script setup lang="ts">
import { Toaster } from 'vue-sonner'
import 'vue-sonner/style.css'

const route = useRoute()
const SITE_URL = 'https://shongyi.com'
const defaultOgImage = `${SITE_URL}/og-cover.jpg`

useHead({
  titleTemplate: (titleChunk) => {
    if (!titleChunk || titleChunk === 'undefined' || titleChunk.startsWith('undefined')) {
      return 'ShongYi'
    }
    if (route.path.startsWith('/taskman')) {
      return `${titleChunk} - Taskman`
    }
    return titleChunk
  }
})

const isTaskmanRoute = computed(() => route.path.startsWith('/taskman'))

useSeoMeta({
  title: () => isTaskmanRoute.value
    ? 'TaskMan | Productividad, Finanzas y Operaciones'
    : 'ShongYi | Ingeniería de Software, Automatización e IoT',
  description: () => isTaskmanRoute.value
    ? 'Plataforma de productividad personal, finanzas Safe-to-Spend, hábitos y sincronización con Google Calendar.'
    : 'Ingeniería de software full-stack, automatización con Python y n8n, sistemas IoT y plataformas SaaS a medida.',
  ogTitle: () => isTaskmanRoute.value
    ? 'TaskMan | Productividad y Finanzas'
    : 'ShongYi | Ingeniería de Software, Automatización e IoT',
  ogDescription: () => isTaskmanRoute.value
    ? 'Productividad inteligente, agenda automática y control financiero.'
    : 'Desarrollo full-stack, automatización, control IoT y portafolio de productos digitales.',
  ogImage: defaultOgImage,
  ogImageSecureUrl: defaultOgImage,
  ogImageType: 'image/jpeg',
  ogImageWidth: 1200,
  ogImageHeight: 805,
  twitterCard: 'summary_large_image',
  twitterTitle: () => isTaskmanRoute.value
    ? 'TaskMan | Productividad y Finanzas'
    : 'ShongYi | Ingeniería de Software, Automatización e IoT',
  twitterDescription: () => isTaskmanRoute.value
    ? 'Productividad inteligente, agenda automática y control financiero.'
    : 'Ingeniería de software, automatización e IoT.',
  twitterImage: defaultOgImage
})
</script>

<template>
  <div class="min-h-screen bg-background font-sans antialiased">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <Toaster position="top-right" rich-colors close-button />
    <ConfirmDialog />
    <CookieBanner />
  </div>
</template>

<style>
@import "~/assets/css/tailwind.css";
</style>
