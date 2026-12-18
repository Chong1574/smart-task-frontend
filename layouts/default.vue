<template>
  <div class="min-h-screen flex flex-col font-sans text-foreground bg-background">
    <!-- Header flotante minimalista -->
    <header class="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div class="container flex h-20 items-center justify-between">
        <div class="flex items-center gap-3">
          <NuxtLink to="/" class="flex items-center gap-3 group transition-opacity hover:opacity-80">
            <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="url(#logo-gradient-sy)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <defs>
                <linearGradient id="logo-gradient-sy" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#E07A5F" />
                  <stop offset="100%" stop-color="#3B2C23" />
                </linearGradient>
              </defs>
              <path d="m18 16 4-4-4-4"/>
              <path d="m6 8-4 4 4 4"/>
              <path d="m14.5 4-5 16"/>
            </svg>
            <span class="font-serif text-2xl font-semibold tracking-tight text-foreground">
              ShongYi
            </span>
          </NuxtLink>
        </div>

        <!-- Centro: Navegación -->
        <nav class="hidden md:flex items-center gap-8">
          <NuxtLink
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            class="text-sm font-medium tracking-wide transition-colors hover:text-primary relative group"
            active-class="text-primary font-semibold"
          >
            {{ item.name }}
            <span class="absolute -bottom-1 left-0 w-0 h-[2px] bg-primary transition-all duration-300 group-hover:w-full" :class="{ 'w-full': $route.path === item.path }"></span>
          </NuxtLink>
        </nav>

        <!-- Derecha: CTA -->
        <div class="flex items-center gap-4">
          <NuxtLink
            to="/#contacto"
            @click="trackProjectContactIntent('header_cta')"
            class="hidden lg:inline-flex items-center justify-center rounded-full border border-primary text-primary px-6 py-2.5 text-sm font-medium transition-all hover:bg-gradient-to-tr hover:from-[#F2A65A] hover:to-[#E07A5F] hover:text-white hover:border-transparent hover:shadow-lg hover:shadow-primary/20"
          >
            Contactar
          </NuxtLink>

          <!-- Botón menú móvil -->
          <button
            class="md:hidden p-2 rounded-full hover:bg-accent transition-colors flex items-center justify-center"
            :aria-label="mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'"
            :aria-expanded="mobileMenuOpen"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <svg v-if="!mobileMenuOpen" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>
      </div>

      <!-- Panel de navegación móvil -->
      <nav v-if="mobileMenuOpen" class="md:hidden border-t border-border/40 bg-background/95 backdrop-blur-md">
        <div class="container flex flex-col py-4 gap-1">
          <NuxtLink
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            class="px-2 py-3 text-base font-medium rounded-lg hover:bg-accent hover:text-primary transition-colors"
            active-class="text-primary font-semibold"
            @click="mobileMenuOpen = false"
          >
            {{ item.name }}
          </NuxtLink>
          <NuxtLink
            to="/#contacto"
            class="mt-2 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm font-medium"
            @click="trackProjectContactIntent('header_cta_mobile'); mobileMenuOpen = false"
          >
            Contactar
          </NuxtLink>
        </div>
      </nav>
    </header>

    <!-- Main Content -->
    <main class="flex-1">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="border-t border-border/40 py-12 mt-20">
      <div class="container flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-muted-foreground">
        <p>© 2026 ShongYi · Ingeniería de Software, Automatización e IoT.</p>
        <div class="flex flex-wrap justify-center gap-6">
          <NuxtLink to="/taskman" class="hover:text-primary transition-colors">Taskman</NuxtLink>
          <a href="https://elrincondebrandy.com" target="_blank" rel="noopener noreferrer" class="hover:text-primary transition-colors">El Rincón de Brandy</a>
          <a href="https://arveck.com" target="_blank" rel="noopener noreferrer" class="hover:text-primary transition-colors">Arveck</a>
          <NuxtLink to="/privacidad" class="hover:text-primary transition-colors">Privacidad</NuxtLink>
          <NuxtLink to="/terminos" class="hover:text-primary transition-colors">Términos</NuxtLink>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { trackProjectContactIntent } from '~/utils/analytics'

const route = useRoute()
const mobileMenuOpen = ref(false)
watch(() => route.fullPath, () => { mobileMenuOpen.value = false })

const navItems = [
  { name: 'Inicio', path: '/' },
  { name: 'Servicios', path: '/#servicios' },
  { name: 'Portafolio', path: '/#portafolio' },
  { name: 'Laboratorio', path: '/#laboratorio' },
  { name: 'Taskman', path: '/taskman' },
]
</script>
