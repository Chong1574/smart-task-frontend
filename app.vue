<script setup lang="ts">
import { Toaster } from 'vue-sonner'
import 'vue-sonner/style.css'

const route = useRoute()
const { isShongyi, brandName, siteUrl } = useSiteBrand()

useHead({
  titleTemplate: (titleChunk) => {
    if (!titleChunk || titleChunk === 'undefined' || titleChunk.startsWith('undefined')) {
      return brandName.value
    }
    if (route.path.startsWith('/taskman')) {
      return `${titleChunk} - Taskman`
    }
    return titleChunk
  }
})

const isTaskmanRoute = computed(() => route.path.startsWith('/taskman'))
const defaultOgImage = computed(() => `${siteUrl.value}/og-cover.jpg`)

useSeoMeta({
  title: () => isTaskmanRoute.value
    ? 'TaskMan | Productividad, Finanzas y Operaciones'
    : (isShongyi.value
      ? 'ShongYi | Ingeniería de Software, Automatización e IoT'
      : 'El Rincón de Brandy | Impresión 3D y Diseño a Medida'),
  description: () => isTaskmanRoute.value
    ? 'Plataforma de productividad personal, finanzas Safe-to-Spend, hábitos y sincronización con Google Calendar.'
    : (isShongyi.value
      ? 'Ingeniería de software full-stack, automatización con Python y n8n, sistemas IoT y plataformas SaaS a medida.'
      : 'Tienda online de impresión 3D multicolor y diseño personalizado en Querétaro con envíos a todo México.'),
  ogTitle: () => isTaskmanRoute.value
    ? 'TaskMan | Productividad y Finanzas'
    : (isShongyi.value
      ? 'ShongYi | Ingeniería de Software, Automatización e IoT'
      : 'El Rincón de Brandy | Impresión 3D y Diseño a Medida'),
  ogDescription: () => isTaskmanRoute.value
    ? 'Productividad inteligente, agenda automática y control financiero.'
    : (isShongyi.value
      ? 'Desarrollo full-stack, automatización, control IoT y portafolio de productos digitales.'
      : 'Piezas impresas en 3D con precisión Bambu Lab y modelado CAD a medida.'),
  ogImage: defaultOgImage,
  ogImageSecureUrl: defaultOgImage,
  ogImageType: 'image/jpeg',
  ogImageWidth: 1200,
  ogImageHeight: 805,
  twitterCard: 'summary_large_image',
  twitterTitle: () => isTaskmanRoute.value
    ? 'TaskMan | Productividad y Finanzas'
    : (isShongyi.value
      ? 'ShongYi | Ingeniería de Software, Automatización e IoT'
      : 'El Rincón de Brandy | Impresión 3D y Diseño a Medida'),
  twitterDescription: () => isTaskmanRoute.value
    ? 'Productividad inteligente, agenda automática y control financiero.'
    : (isShongyi.value
      ? 'Ingeniería de software, automatización e IoT.'
      : 'Piezas impresas en 3D y diseño personalizado.'),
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
