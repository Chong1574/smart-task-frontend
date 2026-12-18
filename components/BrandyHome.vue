<template>
  <div class="relative overflow-hidden selection:bg-primary/30">
    <!-- Hero Section -->
    <section class="relative min-h-[85vh] flex items-center justify-center overflow-hidden pt-16 pb-12">
      <div class="absolute inset-0 z-0 flex justify-center items-center opacity-30 pointer-events-none">
        <div class="absolute top-1/4 left-1/4 w-[30rem] h-[30rem] bg-primary/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div class="absolute bottom-1/4 right-1/4 w-[25rem] h-[25rem] bg-[#F2A65A]/20 rounded-full blur-3xl animate-float-slow"></div>
      </div>

      <div class="container relative z-10 text-center max-w-5xl px-4 fade-in-up">
        <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/80 border border-border/50 text-secondary-foreground mb-8 text-sm font-medium shadow-sm backdrop-blur-sm">
          <span class="flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>
          Impresión 3D en Querétaro · Envíos a todo México
        </div>

        <h1 class="text-5xl md:text-7xl font-serif text-foreground font-bold tracking-tight mb-6 leading-[1.1]">
          Piezas en Impresión 3D y <br class="hidden md:block" />
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-[#F2A65A]">
            Diseño a Medida
          </span>
        </h1>

        <p class="text-lg md:text-2xl text-muted-foreground leading-relaxed max-w-3xl mx-auto mb-10 font-light">
          Tienda de creaciones físicas listas para pedir en El Bazar y taller especializado en modelado CAD, prototipos y refacciones impresas en 3D con precisión Bambu Lab.
        </p>

        <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
          <NuxtLink to="/bazar" class="group relative px-8 py-4 bg-primary text-primary-foreground rounded-full overflow-hidden transition-all hover:shadow-[0_0_30px_rgba(224,122,95,0.4)] hover:-translate-y-0.5 font-medium text-lg flex items-center gap-2">
            <span>Explorar El Bazar</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="transition-transform group-hover:translate-x-1"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </NuxtLink>
          <a href="#contacto" @click="trackProjectContactIntent('hero_home_3d')" class="px-8 py-4 bg-secondary border border-border/50 text-secondary-foreground rounded-full transition-all hover:bg-secondary/80 hover:border-border font-medium text-lg flex items-center gap-2">
            Cotizar Pieza Personalizada
          </a>
        </div>

        <!-- Indicadores del Taller 3D -->
        <div class="mt-16 pt-8 border-t border-border/40 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div class="text-2xl md:text-3xl font-bold text-primary">Bambu Lab P1S</div>
            <div class="text-xs text-muted-foreground uppercase tracking-wider mt-1">Alta Precisión</div>
          </div>
          <div>
            <div class="text-2xl md:text-3xl font-bold text-foreground">Multicolor</div>
            <div class="text-xs text-muted-foreground uppercase tracking-wider mt-1">Hasta 4 Colores AMS</div>
          </div>
          <div>
            <div class="text-2xl md:text-3xl font-bold text-foreground">Multimaterial</div>
            <div class="text-xs text-muted-foreground uppercase tracking-wider mt-1">PLA+ · PETG · TPU · Resina</div>
          </div>
          <div>
            <div class="text-2xl md:text-3xl font-bold text-foreground">Querétaro</div>
            <div class="text-xs text-muted-foreground uppercase tracking-wider mt-1">Envíos a todo México</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Nuestras Dos Líneas de Servicio 3D -->
    <section class="py-20 bg-secondary/30 relative" id="servicios">
      <div class="container max-w-6xl">
        <div class="text-center mb-14">
          <h2 class="text-primary text-sm font-bold tracking-widest uppercase mb-2">Manufactura Aditiva</h2>
          <h3 class="font-serif text-3xl md:text-5xl font-bold mb-4">Piezas de Catálogo o a tu Medida</h3>
          <p class="text-muted-foreground max-w-2xl mx-auto text-lg">Elige un diseño curado de nuestro catálogo físico o envíanos tu modelo 3D para fabricarlo bajo demanda.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <NuxtLink to="/bazar" class="group relative overflow-hidden rounded-3xl bg-card border border-border/50 p-8 transition-all hover:shadow-2xl hover:border-primary/30 hover:-translate-y-1 flex flex-col h-full">
            <div class="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 shadow-inner shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            </div>
            <h4 class="font-serif text-2xl font-bold mb-3 group-hover:text-primary transition-colors">El Bazar — Piezas Listas para Pedir</h4>
            <p class="text-muted-foreground leading-relaxed flex-1">
              Catálogo curado de más de 200 piezas físicas: organizadores modulares, lámparas, accesorios de escritorio, gadgets, EDC y herramientas terminadas a mano.
            </p>
            <span class="mt-6 inline-flex items-center gap-2 text-sm font-bold text-primary">
              Ver catálogo completo →
            </span>
          </NuxtLink>

          <a href="#personalizado" class="group relative overflow-hidden rounded-3xl bg-card border border-border/50 p-8 transition-all hover:shadow-2xl hover:border-[#F2A65A]/40 hover:-translate-y-1 flex flex-col h-full">
            <div class="w-14 h-14 rounded-2xl bg-[#F2A65A]/15 flex items-center justify-center text-[#F2A65A] mb-6 shadow-inner shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
            </div>
            <h4 class="font-serif text-2xl font-bold mb-3 group-hover:text-[#F2A65A] transition-colors">Diseño e Impresión Personalizada</h4>
            <p class="text-muted-foreground leading-relaxed flex-1">
              ¿Necesitas una refacción descontinuada, una carcasa exacta o un lote de llaveros con tu logo? Modelamos en CAD desde cero o imprimimos tus archivos .STL, .STEP y .3MF.
            </p>
            <span class="mt-6 inline-flex items-center gap-2 text-sm font-bold text-foreground group-hover:text-primary">
              Ver materiales y proceso →
            </span>
          </a>
        </div>
      </div>
    </section>

    <!-- Sección Diseño Personalizado: Proceso + Comparativa FDM vs Resina -->
    <section class="py-24 bg-background scroll-mt-24" id="personalizado">
      <div class="container max-w-6xl space-y-16">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div class="space-y-6">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
              Servicio a Medida
            </div>
            <h2 class="font-serif text-3xl md:text-4xl font-bold">Del boceto o archivo 3D a la pieza física</h2>
            <p class="text-muted-foreground text-lg leading-relaxed">
              Cada pieza se fabrica con parámetros ajustados al uso real: interior decorativo, esfuerzo mecánico o exposición al sol dentro de un vehículo.
            </p>

            <ol class="space-y-4">
              <li class="flex items-start gap-3">
                <span class="w-7 h-7 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">1</span>
                <div>
                  <h4 class="font-bold text-foreground">Envías tu archivo o idea</h4>
                  <p class="text-sm text-muted-foreground">Aceptamos archivos .STL, .STEP, .OBJ o .3MF, o diseñamos tu pieza a partir de medidas o fotografía de referencia.</p>
                </div>
              </li>
              <li class="flex items-start gap-3">
                <span class="w-7 h-7 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">2</span>
                <div>
                  <h4 class="font-bold text-foreground">Cotización transparente en menos de 2 h</h4>
                  <p class="text-sm text-muted-foreground">Calculamos gramos exactos, horas de máquina y recomendamos el material adecuado (PLA+, PETG, TPU o Resina HD).</p>
                </div>
              </li>
              <li class="flex items-start gap-3">
                <span class="w-7 h-7 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">3</span>
                <div>
                  <h4 class="font-bold text-foreground">Fabricación y envío rastreable</h4>
                  <p class="text-sm text-muted-foreground">Entregamos en Querétaro y enviamos empacado con protección a cualquier código postal de México.</p>
                </div>
              </li>
            </ol>
          </div>

          <!-- Comparativa FDM vs Resina HD -->
          <div class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="rounded-2xl bg-card border border-border p-6 space-y-3 shadow-xs">
                <h3 class="font-serif font-bold text-xl">Filamento FDM</h3>
                <p class="text-xs text-muted-foreground">PLA+ · PETG · TPU · Hasta 4 colores</p>
                <ul class="text-sm space-y-2">
                  <li>✅ Piezas funcionales y resistentes</li>
                  <li>✅ Volumen hasta 256 × 256 × 256 mm</li>
                  <li>✅ Ideal para refacciones, soportes y organizadores</li>
                  <li class="text-muted-foreground">➖ Microtextura sutil de capa</li>
                </ul>
              </div>
              <div class="rounded-2xl bg-card border border-border p-6 space-y-3 shadow-xs">
                <h3 class="font-serif font-bold text-xl">Resina HD</h3>
                <p class="text-xs text-muted-foreground">Fotopolímero curado UV (SLA / MSLA)</p>
                <ul class="text-sm space-y-2">
                  <li>✅ Detalle milimétrico y acabado liso</li>
                  <li>✅ Miniaturas, joyería y maquetas</li>
                  <li>✅ Tolerancias exactas</li>
                  <li class="text-muted-foreground">➖ Piezas pequeñas y mayor fragilidad</li>
                </ul>
              </div>
            </div>
            <p class="text-xs text-center text-muted-foreground italic">
              ¿Dudas entre PLA+ o PETG para calor/exterior? Te asesoramos antes de imprimir.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Call to Action Final -->
    <section class="py-24 relative overflow-hidden" id="contacto">
      <div class="absolute inset-0 bg-primary/5"></div>
      <div class="container max-w-4xl text-center relative z-10">
        <h2 class="font-serif text-4xl md:text-5xl font-bold mb-6">¿Cotizamos tu pieza en 3D?</h2>
        <p class="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
          Cuéntanos qué necesitas imprimir o modelar y te respondemos con material recomendado, tiempo de entrega y precio exacto.
        </p>
        <div class="flex flex-wrap justify-center gap-3 mb-8" role="radiogroup" aria-label="Tipo de pedido 3D">
          <button
            v-for="t in projectTypes"
            :key="t.id"
            type="button"
            role="radio"
            :aria-checked="selectedType === t.id"
            @click="selectedType = t.id"
            class="px-5 py-2.5 rounded-full border text-sm font-medium transition-all cursor-pointer"
            :class="selectedType === t.id ? 'bg-primary text-primary-foreground border-primary shadow-md' : 'bg-card border-border text-foreground hover:border-primary/50'"
          >
            {{ t.label }}
          </button>
        </div>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <a :href="emailHref" @click="trackProjectLead('email', 'home_contacto_' + selectedType)" class="px-8 py-4 bg-primary text-primary-foreground rounded-full font-bold shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all flex items-center justify-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
            Enviar Archivo por Correo
          </a>
          <a :href="whatsappHref" target="_blank" rel="noopener noreferrer" @click="trackProjectLead('whatsapp_3d', 'home_contacto_' + selectedType)" class="px-8 py-4 bg-card border border-border text-foreground rounded-full font-bold shadow-sm hover:bg-secondary transition-all flex items-center justify-center gap-2">
            Cotizar por WhatsApp
          </a>
        </div>

        <div class="mt-12 pt-8 border-t border-border/60 flex flex-col items-center justify-center gap-3">
          <p class="text-xs uppercase tracking-wider text-muted-foreground font-medium">
            Conoce piezas recién salidas de nuestras impresoras
          </p>
          <div class="flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://www.instagram.com/elrincondebrandy/"
              target="_blank"
              rel="noopener noreferrer"
              @click="trackSocialClick('instagram', 'home_contacto_section')"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card/80 hover:bg-primary/10 hover:border-primary/50 text-xs font-semibold text-foreground transition-all group"
            >
              <span>Instagram @elrincondebrandy</span>
            </a>
            <a
              href="https://www.facebook.com/ElRincondeBrandy"
              target="_blank"
              rel="noopener noreferrer"
              @click="trackSocialClick('facebook', 'home_contacto_section')"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card/80 hover:bg-primary/10 hover:border-primary/50 text-xs font-semibold text-foreground transition-all group"
            >
              <span>Facebook El Rincón de Brandy</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { trackProjectContactIntent, trackProjectLead, trackSocialClick } from '~/utils/analytics'

const projectTypes = [
  { id: 'archivo', label: 'Imprimir mi archivo (STL/STEP)', topic: 'la impresión 3D de mi archivo' },
  { id: 'diseno', label: 'Diseño 3D desde cero / Refacción', topic: 'el diseño e impresión 3D de una pieza a medida' },
  { id: 'mayoreo', label: 'Pedido mayoreo / Regalos', topic: 'un pedido por volumen o regalos personalizados en 3D' },
  { id: 'bazar', label: 'Consulta sobre El Bazar', topic: 'un producto de El Bazar' }
]
const selectedType = ref('archivo')
const selectedTopic = computed(() => projectTypes.find(t => t.id === selectedType.value)?.topic ?? 'una pieza en 3D')

const whatsappHref = computed(() =>
  `https://wa.me/524421752026?text=${encodeURIComponent(`Hola, me gustaría cotizar ${selectedTopic.value}.`)}`
)
const emailHref = computed(() =>
  `mailto:contacto@elrincondebrandy.com?subject=${encodeURIComponent('Cotización 3D: ' + selectedTopic.value)}`
)

useSeoMeta({
  title: 'Impresión 3D y Diseño a Medida en Querétaro | El Rincón de Brandy',
  description: 'Tienda online de piezas en impresión 3D multicolor y servicio de modelado CAD bajo demanda en Querétaro con envíos a todo México.',
  ogTitle: 'El Rincón de Brandy — Impresión 3D y Diseño a Medida',
  ogDescription: 'Piezas físicas listas para usar en El Bazar y prototipado 3D a medida en PLA+, PETG, TPU y Resina HD.',
  ogType: 'website',
  ogUrl: 'https://elrincondebrandy.com/',
  ogImage: 'https://elrincondebrandy.com/og-cover.jpg',
  ogImageType: 'image/jpeg',
  ogImageWidth: 2528,
  ogImageHeight: 1696,
  twitterCard: 'summary_large_image',
  twitterTitle: 'El Rincón de Brandy — Impresión 3D y Diseño a Medida',
  twitterDescription: 'Piezas físicas impresas en 3D y modelado personalizado en Querétaro con envíos a todo México.',
  twitterImage: 'https://elrincondebrandy.com/og-cover.jpg'
})

useHead({
  link: [{ rel: 'canonical', href: 'https://elrincondebrandy.com/' }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Store',
        name: 'El Rincón de Brandy',
        image: 'https://elrincondebrandy.com/logo.png',
        url: 'https://elrincondebrandy.com',
        description: 'Tienda online y taller de manufactura aditiva: impresión 3D multicolor, modelado CAD y piezas personalizadas.',
        areaServed: 'MX',
        priceRange: '$$',
        telephone: '+52-442-175-2026',
        email: 'contacto@elrincondebrandy.com',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Santiago de Querétaro',
          addressRegion: 'Querétaro',
          addressCountry: 'MX'
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 20.5888,
          longitude: -100.3899
        }
      })
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'El Rincón de Brandy',
        url: 'https://elrincondebrandy.com',
        inLanguage: 'es-MX'
      })
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: '¿Dónde puedo mandar a imprimir en 3D en Querétaro?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'El Rincón de Brandy ofrece servicio de impresión 3D en Santiago de Querétaro con tecnología multicolor y multimaterial (PLA+, PETG, TPU y Resina HD), desde piezas únicas hasta producción en serie.'
            }
          },
          {
            '@type': 'Question',
            name: '¿Hacen envíos de piezas y productos 3D a todo México?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Sí, realizamos envíos asegurados con número de guía rastreable a cualquier código postal de México, además de entregas locales en Querétaro.'
            }
          },
          {
            '@type': 'Question',
            name: '¿Cómo puedo cotizar una pieza o diseño 3D a medida?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Envía tu archivo STL, STEP, OBJ o 3MF por WhatsApp al +52 442 175 2026 o a contacto@elrincondebrandy.com y recibe tu cotización en menos de 2 horas hábiles.'
            }
          }
        ]
      })
    }
  ]
})
</script>

<style scoped>
.fade-in-up {
  animation: fadeInUp 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-pulse-slow { animation: pulse-slow 8s ease-in-out infinite alternate; }
@keyframes pulse-slow {
  0% { opacity: 0.1; transform: scale(0.95); }
  100% { opacity: 0.3; transform: scale(1.05); }
}
.animate-float-slow { animation: float 9s ease-in-out infinite; }
@keyframes float {
  0% { transform: translateY(0) translateX(0); }
  50% { transform: translateY(-8px) translateX(4px); }
  100% { transform: translateY(0) translateX(0); }
}
</style>
