<template>
  <div class="min-h-screen flex flex-col font-sans text-foreground bg-background">
    <!-- Header flotante minimalista -->
    <header class="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div class="container flex h-20 items-center justify-between">

        <!-- Izquierda: Logo y Nombre según dominio -->
        <div class="flex items-center gap-3">
          <NuxtLink to="/" class="flex items-center gap-3 group transition-opacity hover:opacity-80">
            <svg v-if="isShongyi" xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="url(#logo-gradient-sy)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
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
            <svg v-else xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="url(#logo-gradient-rb)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sprout">
              <defs>
                <linearGradient id="logo-gradient-rb" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#E07A5F" />
                  <stop offset="100%" stop-color="#3B2C23" />
                </linearGradient>
              </defs>
              <path d="M7 20h10"/>
              <path d="M10 20c5.5-2.5.8-6.4 3-10"/>
              <path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/>
              <path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>
            </svg>
            <span class="font-serif text-2xl font-semibold tracking-tight text-foreground">
              {{ isShongyi ? 'ShongYi' : 'El Rincón de Brandy' }}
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
          <!-- Rastrear Pedido + Carrito solo en El Rincón de Brandy -->
          <template v-if="isBrandy">
            <NuxtLink
              to="/rastreo"
              class="p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-accent transition-colors flex items-center justify-center"
              title="Rastrear mi Pedido"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>
            </NuxtLink>

            <button
              v-if="cartStore.totalItems > 0"
              @click="cartStore.openCart()"
              class="relative p-2 rounded-full hover:bg-accent transition-colors flex items-center justify-center"
              aria-label="Abrir carrito"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              <span class="absolute 0 top-0 right-0 translate-x-1/4 -translate-y-1/4 bg-destructive text-destructive-foreground text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {{ cartStore.totalItems }}
              </span>
            </button>
          </template>

          <NuxtLink
            to="/#contacto"
            @click="trackProjectContactIntent('header_cta')"
            class="hidden lg:inline-flex items-center justify-center rounded-full border border-primary text-primary px-6 py-2.5 text-sm font-medium transition-all hover:bg-gradient-to-tr hover:from-[#F2A65A] hover:to-[#E07A5F] hover:text-white hover:border-transparent hover:shadow-lg hover:shadow-primary/20"
          >
            {{ isShongyi ? 'Contactar' : 'Cotizar Pieza 3D' }}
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
            {{ isShongyi ? 'Contactar' : 'Cotizar Pieza 3D' }}
          </NuxtLink>
        </div>
      </nav>
    </header>

    <!-- Main Content -->
    <main class="flex-1">
      <slot />
    </main>

    <!-- Footer según dominio -->
    <footer class="border-t border-border/40 py-12 mt-20">
      <div v-if="isShongyi" class="container flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-muted-foreground">
        <p>© 2026 ShongYi · Ingeniería de Software, Automatización e IoT.</p>
        <div class="flex flex-wrap justify-center gap-6">
          <NuxtLink to="/taskman" class="hover:text-primary transition-colors">Taskman</NuxtLink>
          <a href="https://elrincondebrandy.com" target="_blank" rel="noopener noreferrer" class="hover:text-primary transition-colors">El Rincón de Brandy</a>
          <a href="https://arveck.com" target="_blank" rel="noopener noreferrer" class="hover:text-primary transition-colors">Arveck</a>
          <NuxtLink to="/privacidad" class="hover:text-primary transition-colors">Privacidad</NuxtLink>
          <NuxtLink to="/terminos" class="hover:text-primary transition-colors">Términos</NuxtLink>
        </div>
      </div>

      <div v-else class="container flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-muted-foreground">
        <div class="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
          <p>© 2026 El Rincón de Brandy. Impresión 3D y diseño a medida en Querétaro.</p>
        </div>

        <!-- Redes Sociales Oficiales -->
        <div class="flex items-center gap-3">
          <span class="text-xs uppercase tracking-wider font-semibold text-muted-foreground/70 hidden sm:inline-block">Síguenos:</span>
          <a
            href="https://www.instagram.com/elrincondebrandy/"
            target="_blank"
            rel="noopener noreferrer"
            @click="trackSocialClick('instagram', 'footer')"
            class="p-2 rounded-full border border-border/60 bg-card hover:bg-primary/10 hover:border-primary/40 text-muted-foreground hover:text-primary transition-all shadow-xs"
            aria-label="Instagram de El Rincón de Brandy"
            title="Instagram @elrincondebrandy"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-instagram"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
          </a>
          <a
            href="https://www.facebook.com/ElRincondeBrandy"
            target="_blank"
            rel="noopener noreferrer"
            @click="trackSocialClick('facebook', 'footer')"
            class="p-2 rounded-full border border-border/60 bg-card hover:bg-primary/10 hover:border-primary/40 text-muted-foreground hover:text-primary transition-all shadow-xs"
            aria-label="Facebook de El Rincón de Brandy"
            title="Facebook El Rincón de Brandy"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-facebook"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
          </a>
        </div>

        <div class="flex flex-wrap justify-center gap-6">
          <NuxtLink to="/bazar" class="hover:text-primary transition-colors">El Bazar</NuxtLink>
          <NuxtLink to="/rastreo" class="hover:text-primary transition-colors">Rastrear Pedido</NuxtLink>
          <NuxtLink to="/privacidad" class="hover:text-primary transition-colors">Aviso de Privacidad</NuxtLink>
          <NuxtLink to="/terminos" class="hover:text-primary transition-colors">Términos y Condiciones</NuxtLink>
        </div>
      </div>
    </footer>

    <CartDrawer v-if="isBrandy" />
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useCartStore } from '~/stores/cart'
import CartDrawer from '~/components/CartDrawer.vue'
import { trackProjectContactIntent, trackSocialClick } from '~/utils/analytics'

const cartStore = useCartStore()
const route = useRoute()
const { isShongyi, isBrandy } = useSiteBrand()

const mobileMenuOpen = ref(false)
watch(() => route.fullPath, () => { mobileMenuOpen.value = false })

const navItems = computed(() => {
  if (isShongyi.value) {
    return [
      { name: 'Inicio', path: '/' },
      { name: 'Servicios', path: '/#servicios' },
      { name: 'Portafolio', path: '/#portafolio' },
      { name: 'Laboratorio', path: '/#laboratorio' },
      { name: 'Taskman', path: '/taskman' },
    ]
  }
  return [
    { name: 'Inicio', path: '/' },
    { name: 'El Bazar', path: '/bazar' },
    { name: 'Diseño a Medida', path: '/#personalizado' },
  ]
})
</script>
