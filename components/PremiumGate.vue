<template>
  <div class="max-w-lg mx-auto my-12 bg-card border border-border/50 rounded-3xl p-8 text-center shadow-sm space-y-5 animate-in fade-in duration-200">
    <div class="w-14 h-14 rounded-2xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center mx-auto">
      <Lock class="w-7 h-7" />
    </div>
    <div class="space-y-2">
      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25">
        Función Premium
      </span>
      <h1 class="text-2xl font-serif font-bold text-foreground">{{ title }}</h1>
      <p class="text-sm text-muted-foreground leading-relaxed">
        {{ description }}
      </p>
    </div>
    <div class="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
      <NuxtLink
        to="/taskman"
        class="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-95 transition-opacity w-full sm:w-auto"
      >
        Volver al Dashboard
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Lock } from 'lucide-vue-next'

withDefaults(defineProps<{
  title?: string
  description?: string
}>(), {
  title: 'Módulo disponible en Plan Premium',
  description: 'Tu cuenta Free incluye lo esencial: tareas, proyectos, hábitos binarios, finanzas básicas y garage con límites reducidos.'
})
</script>
