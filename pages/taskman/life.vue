<template>
  <div class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-serif font-bold">Mi Vida</h1>
        <p class="text-muted-foreground">Equilibra tus 8 áreas clave y agenda tiempo real para lo que más importa.</p>
      </div>
      <div class="flex items-center gap-2">
        <span v-if="latestDate" class="text-xs text-muted-foreground">
          Última evaluación: <strong class="text-foreground">{{ latestDate }}</strong>
        </span>
        <button
          type="button"
          @click="saveAssessment"
          :disabled="saving"
          class="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:opacity-95 disabled:opacity-50 cursor-pointer"
        >
          {{ saving ? 'Guardando...' : 'Guardar evaluación' }}
        </button>
      </div>
    </div>

    <!-- Rueda de la Vida + Diagnóstico -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <!-- Rueda SVG de 8 pétalos -->
      <div class="lg:col-span-6 bg-card border border-border/40 rounded-3xl p-6 shadow-sm flex flex-col items-center justify-center">
        <svg viewBox="0 0 360 360" class="w-full max-w-[360px] h-auto select-none">
          <!-- Anillos guía -->
          <circle v-for="ring in [2, 4, 6, 8, 10]" :key="ring" cx="180" cy="180" :r="ring * 12" fill="none" stroke="currentColor" stroke-opacity="0.1" stroke-dasharray="3 3" />

          <!-- Pétalos / Sectores -->
          <path
            v-for="(area, idx) in AREAS"
            :key="area.key"
            :d="petalPath(idx, scores[area.key])"
            :fill="area.color"
            fill-opacity="0.72"
            :stroke="area.color"
            stroke-width="2"
            class="transition-all duration-300"
          />

          <!-- Etiquetas externas -->
          <g v-for="(area, idx) in AREAS" :key="'lbl-' + area.key">
            <text
              :x="labelPos(idx).x"
              :y="labelPos(idx).y"
              text-anchor="middle"
              dominant-baseline="middle"
              class="fill-foreground text-[11px] font-semibold"
            >
              {{ area.label }}
            </text>
            <text
              :x="labelPos(idx).x"
              :y="labelPos(idx).y + 13"
              text-anchor="middle"
              dominant-baseline="middle"
              class="fill-muted-foreground text-[10px] font-mono"
            >
              {{ scores[area.key] }}/10
            </text>
          </g>

          <!-- Núcleo promedio -->
          <circle cx="180" cy="180" r="32" class="fill-card stroke-border" stroke-width="2" />
          <text x="180" y="177" text-anchor="middle" dominant-baseline="middle" class="fill-foreground text-xl font-bold font-mono">
            {{ averageScore }}
          </text>
          <text x="180" y="195" text-anchor="middle" dominant-baseline="middle" class="fill-muted-foreground text-[9px] uppercase tracking-wider">
            Promedio
          </text>
        </svg>
      </div>

      <!-- Diagnóstico y Sliders -->
      <div class="lg:col-span-6 bg-card border border-border/40 rounded-3xl p-6 shadow-sm flex flex-col justify-between gap-5">
        <!-- Insight principal -->
        <div class="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p class="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Área prioritaria</p>
            <p class="text-sm font-bold text-foreground mt-0.5">
              Lo más bajo: {{ lowestArea.label }} ({{ scores[lowestArea.key] }}/10). Empieza por ahí.
            </p>
          </div>
          <button
            type="button"
            @click="scheduleLowestArea"
            :disabled="scheduling"
            class="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-colors cursor-pointer shrink-0 disabled:opacity-60"
          >
            {{ scheduling ? 'Agendando...' : `Ponle hora a ${lowestArea.label}` }}
          </button>
        </div>

        <!-- 8 dimensiones con puntos 1..10 -->
        <div class="space-y-3">
          <div v-for="area in AREAS" :key="'row-' + area.key" class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-2 min-w-[92px]">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ backgroundColor: area.color }"></span>
              <span class="text-xs font-semibold">{{ area.label }}</span>
            </div>
            <div class="flex items-center gap-1 flex-1 justify-end">
              <button
                v-for="n in 10"
                :key="n"
                type="button"
                @click="scores[area.key] = n"
                class="w-4 h-4 sm:w-5 sm:h-5 rounded-full transition-all cursor-pointer border"
                :style="n <= scores[area.key] ? { backgroundColor: area.color, borderColor: area.color } : {}"
                :class="n <= scores[area.key] ? 'scale-100' : 'bg-secondary/60 border-border/50 hover:border-foreground/40'"
                :title="`${area.label}: ${n}/10`"
              ></button>
              <span class="w-6 text-right text-xs font-mono font-bold tabular-nums ml-1">{{ scores[area.key] }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Mapa anual combinado: Hábitos + Clima diario -->
    <div class="bg-card border border-border/40 rounded-3xl p-6 shadow-sm space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 class="text-xl font-serif font-bold">Mi año, día por día</h2>
          <p class="text-xs text-muted-foreground">Cumplimiento diario de hábitos y check-ins de {{ currentYear }}.</p>
        </div>
        <div class="flex items-center gap-2 text-[10px] text-muted-foreground">
          <span>Menos</span>
          <span class="w-2.5 h-2.5 rounded-full bg-secondary"></span>
          <span class="w-2.5 h-2.5 rounded-full bg-primary/35"></span>
          <span class="w-2.5 h-2.5 rounded-full bg-primary/70"></span>
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          <span>Más</span>
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <div v-for="month in yearMonths" :key="month.index" class="p-3 rounded-2xl bg-secondary/25 border border-border/30 space-y-2">
          <div class="flex items-center justify-between text-[11px] font-bold">
            <span>{{ month.name }}</span>
            <span class="text-muted-foreground font-mono">{{ month.activeDays }}d</span>
          </div>
          <div class="grid grid-cols-7 gap-1">
            <span
              v-for="cell in month.days"
              :key="cell.dateKey"
              class="w-2.5 h-2.5 rounded-full transition-transform hover:scale-125"
              :class="cell.colorClass"
              :title="cell.tooltip"
            ></span>
          </div>
        </div>
      </div>
    </div>

    <!-- Historial de evaluaciones -->
    <div v-if="taskStore.lifeAssessments.length > 0" class="bg-card border border-border/40 rounded-3xl p-6 shadow-sm space-y-3">
      <h3 class="font-bold text-base">Historial de evaluaciones</h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div v-for="ev in taskStore.lifeAssessments.slice(0, 8)" :key="ev.id" class="p-3.5 rounded-2xl bg-secondary/30 border border-border/40 flex items-center justify-between">
          <div>
            <p class="text-xs font-mono text-muted-foreground">{{ ev.date }}</p>
            <p class="text-xs font-medium mt-0.5">{{ lowestOf(ev.scores) }}</p>
          </div>
          <span class="text-xl font-bold font-mono text-primary">{{ ev.average }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'taskman' })

import { ref, reactive, computed, onMounted } from 'vue'
import { toast } from 'vue-sonner'
import { useTaskStore, type LifeScores } from '~/stores/tasks'

const taskStore = useTaskStore()

const AREAS: Array<{ key: keyof LifeScores; label: string; color: string }> = [
  { key: 'cuerpo', label: 'Cuerpo', color: '#10b981' },
  { key: 'mente', label: 'Mente', color: '#6366f1' },
  { key: 'familia', label: 'Familia', color: '#f59e0b' },
  { key: 'pareja', label: 'Pareja', color: '#ec4899' },
  { key: 'amigos', label: 'Amigos', color: '#06b6d4' },
  { key: 'trabajo', label: 'Trabajo', color: '#E07A5F' },
  { key: 'dinero', label: 'Dinero', color: '#eab308' },
  { key: 'descanso', label: 'Descanso', color: '#8b5cf6' },
]

const scores = reactive<LifeScores>({
  cuerpo: 7,
  mente: 6,
  familia: 7,
  pareja: 7,
  amigos: 5,
  trabajo: 7,
  dinero: 6,
  descanso: 5,
})

const saving = ref(false)
const scheduling = ref(false)
const currentYear = new Date().getFullYear()

onMounted(async () => {
  await Promise.all([
    taskStore.fetchLifeAssessments(),
    taskStore.fetchHabits('year'),
    taskStore.fetchCheckins(366),
  ])
  if (taskStore.lifeAssessments.length > 0) {
    Object.assign(scores, taskStore.lifeAssessments[0].scores)
  }
})

const latestDate = computed(() => taskStore.lifeAssessments[0]?.date || '')

const averageScore = computed(() => {
  const vals = Object.values(scores)
  return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)
})

const lowestArea = computed(() => {
  let min = AREAS[0]
  for (const a of AREAS) {
    if (scores[a.key] < scores[min.key]) min = a
  }
  return min
})

const lowestOf = (s: LifeScores) => {
  let min = AREAS[0]
  for (const a of AREAS) {
    if ((s[a.key] ?? 10) < (s[min.key] ?? 10)) min = a
  }
  return `Foco: ${min.label}`
}

const petalPath = (idx: number, score: number) => {
  const cx = 180
  const cy = 180
  const step = (Math.PI * 2) / AREAS.length
  const startAngle = idx * step - Math.PI / 2 - step * 0.42
  const endAngle = idx * step - Math.PI / 2 + step * 0.42
  const radius = Math.max(16, (score / 10) * 120)
  const x1 = cx + Math.cos(startAngle) * radius
  const y1 = cy + Math.sin(startAngle) * radius
  const x2 = cx + Math.cos(endAngle) * radius
  const y2 = cy + Math.sin(endAngle) * radius
  return `M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${radius} ${radius} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`
}

const labelPos = (idx: number) => {
  const step = (Math.PI * 2) / AREAS.length
  const angle = idx * step - Math.PI / 2
  return {
    x: 180 + Math.cos(angle) * 148,
    y: 180 + Math.sin(angle) * 148,
  }
}

const saveAssessment = async () => {
  saving.value = true
  await taskStore.saveLifeAssessment({ scores: { ...scores } })
  saving.value = false
}

const scheduleLowestArea = async () => {
  scheduling.value = true
  try {
    const deadline = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
    const ok = await taskStore.addTask({
      title: `Dedicar tiempo a ${lowestArea.value.label}`,
      description: `Bloque prioritario generado desde Mi Vida (puntaje actual: ${scores[lowestArea.value.key]}/10).`,
      duration_minutes: 60,
      priority: 'high',
      deadline,
      auto_distribute: true,
      category: 'Vida',
      status: 'pending',
    })
    if (ok) {
      toast.success(`Bloque agendado para ${lowestArea.value.label}`, {
        action: {
          label: 'Ver Timeline',
          onClick: () => navigateTo('/taskman/activities?view=timeline')
        }
      })
    }
  } finally {
    scheduling.value = false
  }
}

// Mapa anual (hábitos + mood)
const MOOD_LABELS: Record<string, string> = {
  soleado: 'Soleado',
  despejado: 'Despejado',
  nublado: 'Nublado',
  lluvia: 'Lluvia',
  tormenta: 'Tormenta',
}

const yearMonths = computed(() => {
  const habitCountByDay = new Map<string, number>()
  for (const h of taskStore.habits) {
    for (const l of h.logs || []) {
      const dk = (l.date || l.completedAt || '').split('T')[0]
      if (!dk) continue
      habitCountByDay.set(dk, (habitCountByDay.get(dk) || 0) + 1)
    }
  }
  const checkinByDay = new Map(taskStore.checkins.map(c => [c.date, c]))
  const totalHabits = Math.max(1, taskStore.habits.length)

  return Array.from({ length: 12 }, (_, mIdx) => {
    const dt = new Date(currentYear, mIdx, 1)
    const daysInMonth = new Date(currentYear, mIdx + 1, 0).getDate()
    const name = dt.toLocaleDateString('es-MX', { month: 'short' }).replace('.', '')
    let activeDays = 0
    const days = Array.from({ length: daysInMonth }, (_, dIdx) => {
      const dayNum = dIdx + 1
      const dateKey = `${currentYear}-${String(mIdx + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`
      const done = habitCountByDay.get(dateKey) || 0
      const ci = checkinByDay.get(dateKey)
      if (done > 0 || ci) activeDays++
      const ratio = done / totalHabits
      let colorClass = 'bg-secondary/80'
      if (ratio >= 0.8) colorClass = 'bg-emerald-500'
      else if (ratio >= 0.45) colorClass = 'bg-primary/70'
      else if (ratio > 0 || ci) colorClass = 'bg-primary/35'

      const moodStr = ci?.mood ? ` · ${MOOD_LABELS[ci.mood] || ci.mood}` : ''
      const sleepStr = ci?.sleepHours ? ` · ${ci.sleepHours}h sueño` : ''
      return {
        dateKey,
        colorClass,
        tooltip: `${dateKey}: ${done} hábito(s)${moodStr}${sleepStr}`,
      }
    })
    return { index: mIdx, name: name.charAt(0).toUpperCase() + name.slice(1), activeDays, days }
  })
})
</script>
