<template>
  <div class="relative overflow-hidden selection:bg-primary/30">
    <!-- Hero: Tarjeta de Presentación de Ingeniería -->
    <section class="relative min-h-[82vh] flex items-center justify-center overflow-hidden pt-16 pb-12">
      <div class="absolute inset-0 z-0 flex justify-center items-center opacity-25 pointer-events-none">
        <div class="absolute top-1/4 left-1/4 w-[28rem] h-[28rem] bg-primary/20 rounded-full blur-3xl"></div>
        <div class="absolute bottom-1/4 right-1/4 w-[24rem] h-[24rem] bg-[#F2A65A]/20 rounded-full blur-3xl"></div>
      </div>

      <div class="container relative z-10 text-center max-w-5xl px-4">
        <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/80 border border-border/50 text-secondary-foreground mb-8 text-sm font-medium shadow-sm">
          <span class="flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>
          ShongYi · Ingeniería de Software, Automatización e IoT
        </div>

        <h1 class="text-5xl md:text-7xl font-serif text-foreground font-bold tracking-tight mb-6 leading-[1.1]">
          Desarrollo de Software, <br class="hidden md:block" />
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-[#F2A65A]">
            Automatización y Sistemas IoT
          </span>
        </h1>

        <p class="text-lg md:text-2xl text-muted-foreground leading-relaxed max-w-3xl mx-auto mb-10 font-light">
          Diseño y construyo plataformas web full-stack, flujos automatizados con IA, backends escalables y sistemas de control físico en Querétaro, México.
        </p>

        <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a href="#portafolio" class="px-8 py-4 bg-primary text-primary-foreground rounded-full font-bold text-base shadow-lg hover:bg-primary/90 transition-all flex items-center gap-2">
            <span>Ver Portafolio</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </a>
          <NuxtLink to="/taskman" class="px-8 py-4 bg-secondary border border-border/60 text-secondary-foreground rounded-full font-semibold text-base hover:bg-secondary/80 transition-all">
            Explorar Taskman
          </NuxtLink>
          <a href="#contacto" class="px-8 py-4 bg-card border border-border text-foreground rounded-full font-semibold text-base hover:bg-secondary transition-all">
            Contactar
          </a>
        </div>

        <!-- Stack Técnico -->
        <div class="mt-14 pt-8 border-t border-border/40 flex flex-wrap items-center justify-center gap-2.5 text-xs font-mono text-muted-foreground">
          <span v-for="tech in techStack" :key="tech" class="px-3 py-1.5 rounded-lg bg-card border border-border/60">
            {{ tech }}
          </span>
        </div>
      </div>
    </section>

    <!-- Servicios de Ingeniería -->
    <section class="py-20 bg-secondary/30 scroll-mt-24" id="servicios">
      <div class="container max-w-6xl">
        <div class="text-center mb-14">
          <h2 class="text-primary text-sm font-bold tracking-widest uppercase mb-2">Especialidades</h2>
          <h3 class="font-serif text-3xl md:text-5xl font-bold mb-4">Ingeniería de Punta a Punta</h3>
          <p class="text-muted-foreground max-w-2xl mx-auto text-lg">Desde la arquitectura de base de datos y APIs hasta la interfaz web, automatizaciones y hardware conectado.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <article class="rounded-3xl bg-card border border-border/50 p-7 space-y-4">
            <div class="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>
            </div>
            <h4 class="font-serif text-2xl font-bold">Software Web & SaaS</h4>
            <p class="text-sm text-muted-foreground leading-relaxed">
              Aplicaciones web rápidas con Vue/Nuxt, Node.js, TypeScript, Cloudflare Edge/D1, PostgreSQL y pasarelas de pago como Mercado Pago y PayPal.
            </p>
          </article>

          <article class="rounded-3xl bg-card border border-border/50 p-7 space-y-4">
            <div class="w-12 h-12 rounded-2xl bg-[#F2A65A]/15 text-[#F2A65A] flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/></svg>
            </div>
            <h4 class="font-serif text-2xl font-bold">Automatización e IA</h4>
            <p class="text-sm text-muted-foreground leading-relaxed">
              Orquestación con n8n, bots de mensajería, LLMs locales (Ollama) y sincronización entre APIs externas, marketplaces y CRMs.
            </p>
          </article>

          <article class="rounded-3xl bg-card border border-border/50 p-7 space-y-4">
            <div class="w-12 h-12 rounded-2xl bg-foreground/5 text-foreground flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/></svg>
            </div>
            <h4 class="font-serif text-2xl font-bold">Control, Electrónica e IoT</h4>
            <p class="text-sm text-muted-foreground leading-relaxed">
              Sistemas embebidos con Python y C/C++, telemetría de sensores, control de accesos TTLock, servidores Linux y túneles Cloudflare.
            </p>
          </article>
        </div>
      </div>
    </section>

    <!-- Portafolio de Proyectos Desarrollados -->
    <section class="py-24 bg-background scroll-mt-24" id="portafolio">
      <div class="container max-w-6xl space-y-12">
        <div class="text-center max-w-3xl mx-auto">
          <h2 class="text-primary text-sm font-bold tracking-widest uppercase mb-2">Portafolio</h2>
          <h3 class="font-serif text-3xl md:text-5xl font-bold mb-4">Plataformas Construidas en Producción</h3>
          <p class="text-muted-foreground text-lg">Sistemas reales diseñados, desarrollados y operados de inicio a fin.</p>
        </div>

        <!-- Proyecto Destacado: Taskman + Video Tour -->
        <div class="flex flex-col lg:flex-row items-center gap-8 md:gap-12 bg-secondary/20 p-6 md:p-10 rounded-[2rem] border border-border/60">
          <div class="lg:w-1/2 space-y-5">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
              Producto SaaS Propio
            </div>
            <h4 class="text-3xl md:text-4xl font-serif font-bold">Taskman</h4>
            <p class="text-muted-foreground leading-relaxed">
              Centro de control personal y financiero con sincronización bidireccional hacia Google Calendar, seguimiento de hábitos con rachas, cálculo de presupuesto seguro Safe-to-Spend y telemetría de combustible.
            </p>
            <div class="flex flex-wrap gap-2">
              <span class="px-2.5 py-1 bg-background border border-border rounded-md text-xs font-medium">Nuxt 3 SSR/SPA</span>
              <span class="px-2.5 py-1 bg-background border border-border rounded-md text-xs font-medium">Node.js + Drizzle</span>
              <span class="px-2.5 py-1 bg-background border border-border rounded-md text-xs font-medium">Google OAuth</span>
              <span class="px-2.5 py-1 bg-background border border-border rounded-md text-xs font-medium">Capacitor Android</span>
            </div>
            <div class="pt-2">
              <NuxtLink to="/taskman" class="inline-flex px-6 py-3 bg-primary text-primary-foreground rounded-full font-bold text-sm shadow-md hover:bg-primary/90 transition-all">
                Abrir Taskman →
              </NuxtLink>
            </div>
          </div>

          <div class="lg:w-1/2 w-full">
            <div class="relative w-full aspect-video bg-black rounded-2xl overflow-hidden border border-border shadow-xl">
              <video
                controls
                preload="metadata"
                poster="/videos/taskman-tour.jpg"
                class="w-full h-full object-cover"
              >
                <source src="/videos/taskman-tour.mp4" type="video/mp4">
                <track kind="captions" src="/videos/taskman-tour.es.vtt" srclang="es" label="Español" default />
                Tu navegador no soporta la reproducción de video.
              </video>
            </div>
            <p class="text-xs text-center text-muted-foreground mt-3 italic">
              Recorrido oficial de 50s por Taskman.
            </p>
            <details class="mt-3 rounded-xl border border-border/60 bg-card/60 px-4 py-2.5 text-xs text-muted-foreground">
              <summary class="cursor-pointer font-semibold text-foreground select-none">
                Ver transcripción del video
              </summary>
              <p class="mt-2 leading-relaxed">
                ¿Sientes que el día a día se te escapa entre pendientes dispersos, notas olvidadas y metas sin cumplir? Te presentamos Taskman, el espacio inteligente diseñado para transformar tu productividad diaria. Con Taskman organizas tus proyectos personales y profesionales, definiendo prioridades y avances claros paso a paso. Construyes hábitos diarios sólidos y mides tus rachas para mantener tu disciplina al máximo. Y mantienes tus finanzas personales bajo control con un registro ágil de gastos, presupuestos y ahorros en una sola vista. Todo en una interfaz moderna, rápida y pensada para darte foco y tranquilidad en cada jornada. Deja atrás el desorden y enfócate en tus metas reales. Comienza hoy mismo con Taskman en shongyi.com/taskman.
              </p>
            </details>
          </div>
        </div>

        <!-- Otros 2 Proyectos de Portafolio: El Rincón de Brandy & Arveck -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <article class="rounded-3xl bg-card border border-border/60 p-8 flex flex-col justify-between space-y-6 hover:border-primary/40 transition-colors">
            <div class="space-y-4">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
                E-Commerce 3D & Automatización
              </div>
              <h4 class="font-serif text-2xl font-bold">El Rincón de Brandy</h4>
              <p class="text-sm text-muted-foreground leading-relaxed">
                Tienda online de manufactura aditiva e impresión 3D con catálogo curado paginado en servidor, fichas técnicas dinámicas, cálculo automatizado de costos y envíos, Mercado Pago / PayPal y pipelines en n8n.
              </p>
              <div class="flex flex-wrap gap-1.5 text-[11px] font-mono text-muted-foreground">
                <span class="px-2 py-0.5 rounded bg-secondary/60">Cloudflare Pages + D1</span>
                <span class="px-2 py-0.5 rounded bg-secondary/60">Mercado Pago / PayPal</span>
                <span class="px-2 py-0.5 rounded bg-secondary/60">n8n Sync</span>
              </div>
            </div>
            <div>
              <a
                href="https://elrincondebrandy.com"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
              >
                Visitar elrincondebrandy.com ↗
              </a>
            </div>
          </article>

          <article class="rounded-3xl bg-[#1C232B] text-white border border-white/10 p-8 flex flex-col justify-between space-y-6">
            <div class="space-y-4">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white/90 text-xs font-bold">
                Plataforma Web & CRM (Proyecto Desarrollado)
              </div>
              <h4 class="font-serif text-2xl font-bold">Arveck</h4>
              <p class="text-sm text-white/75 leading-relaxed">
                Diseño y desarrollo de la plataforma digital y CRM interno para Arveck, enfocada en gestión comercial, seguimiento de clientes y asesoría patrimonial independiente.
              </p>
              <div class="flex flex-wrap gap-1.5 text-[11px] font-mono text-white/70">
                <span class="px-2 py-0.5 rounded bg-white/10">Frontend Web</span>
                <span class="px-2 py-0.5 rounded bg-white/10">CRM D1</span>
                <span class="px-2 py-0.5 rounded bg-white/10">Flujos de Leads</span>
              </div>
            </div>
            <div>
              <a
                href="https://arveck.com"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 text-sm font-bold text-white hover:underline"
              >
                Visitar arveck.com ↗
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- Laboratorio de Control e IoT (Interactivo) -->
    <section class="py-20 bg-secondary/20 scroll-mt-24" id="laboratorio">
      <div class="container max-w-6xl">
        <div class="flex flex-col lg:flex-row items-center gap-10">
          <div class="lg:w-5/12 space-y-5">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-border text-xs font-bold">
              Laboratorio de Control & Automatización
            </div>
            <h3 class="text-3xl font-serif font-bold">Código conectado al mundo real</h3>
            <p class="text-muted-foreground leading-relaxed">
              Ejemplos ilustrativos de integraciones que operan en producción: control de accesos inteligentes, webhooks de pedidos con n8n y telemetría en Linux/Raspberry Pi.
            </p>
            <div class="flex flex-wrap gap-2">
              <span class="px-3 py-1 bg-card border border-border rounded-md text-xs font-medium">Python</span>
              <span class="px-3 py-1 bg-card border border-border rounded-md text-xs font-medium">C / C++</span>
              <span class="px-3 py-1 bg-card border border-border rounded-md text-xs font-medium">TTLock / IoT</span>
              <span class="px-3 py-1 bg-card border border-border rounded-md text-xs font-medium">Docker + Cloudflare</span>
            </div>
          </div>

          <div class="lg:w-7/12 w-full">
            <div class="relative w-full bg-[#0d1117] rounded-2xl overflow-hidden border border-[#30363d] shadow-xl font-mono text-sm text-[#c9d1d9] flex flex-col">
              <div class="flex items-center gap-2 px-5 pt-4 border-b border-[#30363d]">
                <div class="w-3 h-3 rounded-full bg-red-500/80"></div>
                <div class="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                <div class="w-3 h-3 rounded-full bg-green-500/80 mr-3"></div>
                <div class="flex gap-1 overflow-x-auto" role="tablist">
                  <button
                    v-for="c in controlCases"
                    :key="c.id"
                    type="button"
                    role="tab"
                    :aria-selected="activeCase === c.id"
                    @click="activeCase = c.id"
                    class="px-3 py-2 text-xs whitespace-nowrap border-b-2 transition-colors cursor-pointer"
                    :class="activeCase === c.id ? 'border-primary text-white' : 'border-transparent text-[#8b949e] hover:text-white'"
                  >{{ c.tab }}</button>
                </div>
              </div>
              <div class="p-5 min-h-[15rem] select-none whitespace-pre font-light tracking-wide text-xs md:text-sm overflow-x-auto">
                <div
                  v-for="(line, i) in currentCase.lines"
                  :key="activeCase + i"
                  :class="lineClass(line.t)"
                >{{ line.s }}</div>
              </div>
            </div>
            <p class="text-xs text-center text-muted-foreground mt-3 italic">{{ currentCase.caption }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Contacto Ingeniería -->
    <section class="py-24 relative overflow-hidden" id="contacto">
      <div class="absolute inset-0 bg-primary/5"></div>
      <div class="container max-w-4xl text-center relative z-10">
        <h2 class="font-serif text-4xl md:text-5xl font-bold mb-6">¿Construimos tu siguiente sistema?</h2>
        <p class="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
          Cuéntame qué proceso quieres automatizar o qué plataforma necesitas desarrollar.
        </p>
        <div class="flex flex-wrap justify-center gap-3 mb-8" role="radiogroup" aria-label="Tipo de proyecto de ingeniería">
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
          <a :href="emailHref" @click="trackProjectLead('email', 'shongyi_contacto_' + selectedType)" class="px-8 py-4 bg-primary text-primary-foreground rounded-full font-bold shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all flex items-center justify-center gap-2">
            Escríbeme un Correo
          </a>
          <a :href="whatsappHref" target="_blank" rel="noopener noreferrer" @click="trackProjectLead('whatsapp_eng', 'shongyi_contacto_' + selectedType)" class="px-8 py-4 bg-card border border-border text-foreground rounded-full font-bold shadow-sm hover:bg-secondary transition-all flex items-center justify-center gap-2">
            Agendar Videollamada
          </a>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { trackProjectLead } from '~/utils/analytics'

const techStack = ['TypeScript', 'Vue / Nuxt', 'Node.js', 'Python', 'C / C++', 'n8n', 'Cloudflare Edge / D1', 'PostgreSQL', 'Docker / Linux']

const controlCases = [
  {
    id: 'cerraduras',
    tab: 'cerraduras.py',
    caption: 'Ejemplo ilustrativo: control de cerraduras inteligentes TTLock.',
    lines: [
      { t: 'k', s: 'from ttlock import Lock, Gateway' },
      { t: 'p', s: '' },
      { t: 'k', s: 'def open_for_guest(guest, hours=24):' },
      { t: 'p', s: '    lock = Lock.get("entrada-principal")' },
      { t: 'p', s: '    code = lock.create_passcode(guest, hours)' },
      { t: 'p', s: '    notify(guest, code)' },
      { t: 'p', s: '' },
      { t: 'c', s: '# Terminal' },
      { t: 'o', s: '>> Código temporal generado... OK [200]' }
    ]
  },
  {
    id: 'n8n',
    tab: 'flujo_n8n.py',
    caption: 'Ejemplo ilustrativo: automatización de webhooks y notificaciones con n8n.',
    lines: [
      { t: 'k', s: 'from n8n import Webhook, Flow' },
      { t: 'p', s: '' },
      { t: 'k', s: '@Webhook("/pago-confirmado")' },
      { t: 'k', s: 'def on_payment(order):' },
      { t: 'p', s: '    Flow.update_status(order.id, "IN_PROGRESS")' },
      { t: 'p', s: '    Flow.send_whatsapp(order.phone, "Confirmación enviada")' },
      { t: 'p', s: '' },
      { t: 'c', s: '# Terminal' },
      { t: 'o', s: '>> Webhook procesado... OK [200]' }
    ]
  },
  {
    id: 'sensores',
    tab: 'telemetria.py',
    caption: 'Ejemplo ilustrativo: telemetría de sensores en una Raspberry Pi.',
    lines: [
      { t: 'k', s: 'import automation_engine as ae' },
      { t: 'k', s: 'from sensors import Telemetry' },
      { t: 'p', s: '' },
      { t: 'k', s: 'def monitor_system():' },
      { t: 'p', s: '    engine = ae.Controller(port=8080)' },
      { t: 'p', s: '    while True:' },
      { t: 'p', s: '        if Telemetry.read().threshold_exceeded():' },
      { t: 'p', s: '            engine.trigger_alert()' },
      { t: 'c', s: '# Terminal' },
      { t: 'o', s: '>> Conectando a sensores... OK [200]' }
    ]
  }
]

const activeCase = ref('cerraduras')
const currentCase = computed(() => controlCases.find(c => c.id === activeCase.value) || controlCases[0])

function lineClass(t: string) {
  if (t === 'k') return 'text-[#ff7b72]'
  if (t === 'c') return 'text-[#8b949e] mt-2'
  if (t === 'o') return 'text-[#7ee787] animate-pulse'
  return ''
}

const projectTypes = [
  { id: 'software', label: 'Desarrollo Web / SaaS', topic: 'una plataforma web o SaaS a medida' },
  { id: 'automatizacion', label: 'Automatización / IA / n8n', topic: 'un flujo de automatización e integración con IA' },
  { id: 'iot', label: 'Electrónica / Control / IoT', topic: 'un sistema de control electrónico o IoT' },
  { id: 'consultoria', label: 'Consultoría técnica', topic: 'una consultoría de ingeniería de software' }
]
const selectedType = ref('software')
const selectedTopic = computed(() => projectTypes.find(t => t.id === selectedType.value)?.topic ?? 'un proyecto de ingeniería')

const whatsappHref = computed(() =>
  `https://wa.me/524421752026?text=${encodeURIComponent(`Hola, me interesa cotizar ${selectedTopic.value}.`)}`
)
const emailHref = computed(() =>
  `mailto:contacto@shongyi.com?subject=${encodeURIComponent('Contacto Ingeniería: ' + selectedTopic.value)}`
)

useSeoMeta({
  title: 'ShongYi — Ingeniería de Software, Automatización e IoT',
  description: 'Tarjeta de presentación y portafolio de ingeniería de ShongYi: desarrollo web full-stack, Taskman, automatización con n8n/Python, sistemas IoT y plataformas a medida.',
  ogTitle: 'ShongYi — Ingeniería de Software, Automatización e IoT',
  ogDescription: 'Desarrollo full-stack, automatización, control IoT y plataformas en producción como Taskman, El Rincón de Brandy y Arveck.',
  ogType: 'website',
  ogUrl: 'https://shongyi.com/',
  ogImage: 'https://shongyi.com/og-cover.jpg',
  twitterCard: 'summary_large_image',
  twitterTitle: 'ShongYi — Ingeniería de Software y Automatización',
  twitterDescription: 'Desarrollo full-stack, Taskman, automatización con IA/n8n e IoT.',
  twitterImage: 'https://shongyi.com/og-cover.jpg'
})

useHead({
  link: [{ rel: 'canonical', href: 'https://shongyi.com/' }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ProfessionalService',
        name: 'ShongYi — Ingeniería de Software y Automatización',
        url: 'https://shongyi.com',
        email: 'contacto@shongyi.com',
        telephone: '+52-442-175-2026',
        areaServed: 'MX',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Santiago de Querétaro',
          addressRegion: 'Querétaro',
          addressCountry: 'MX'
        },
        sameAs: [
          'https://elrincondebrandy.com',
          'https://arveck.com'
        ],
        knowsAbout: [
          'Desarrollo Web Full-Stack',
          'Vue / Nuxt / TypeScript',
          'Node.js / Python / C++',
          'Automatización n8n e IA',
          'Electrónica e IoT'
        ]
      })
    }
  ]
})
</script>
