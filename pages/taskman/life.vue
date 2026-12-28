<template>
  <PremiumGate
    v-if="!authStore.isPremium"
    title="Mi Vida & Cuerpo"
    description="La Rueda de la Vida, el mapa anual combinado y el registro de peso y entrenamiento están disponibles en Plan Premium."
  />
  <div v-else class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto">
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

    <!-- Cuerpo & Entrenamiento (ligero · 8 semanas) -->
    <div class="bg-card border border-border/40 rounded-3xl p-6 shadow-sm space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 class="text-xl font-serif font-bold">Cuerpo & Entrenamiento</h2>
          <p class="text-xs text-muted-foreground">Seguimiento ligero de peso, rutina y progreso de las últimas 8 semanas.</p>
        </div>
        <div class="flex items-center gap-2 text-xs">
          <span class="px-2.5 py-1 rounded-full bg-secondary font-mono font-bold">
            {{ latestWeightLabel }}
          </span>
          <span v-if="weightDeltaLabel" class="px-2.5 py-1 rounded-full font-mono font-bold" :class="weightDeltaClass">
            {{ weightDeltaLabel }}
          </span>
          <span class="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono font-bold">
            {{ workoutsCount8w }} entreno(s)
          </span>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <!-- Form rápido de hoy + checklist rutina -->
        <div class="lg:col-span-5 space-y-4">
          <form @submit.prevent="saveTodayBody" class="space-y-3 p-4 rounded-2xl bg-secondary/25 border border-border/40">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-medium mb-1">Peso hoy (kg)</label>
                <input v-model="bodyForm.weightKg" type="number" step="0.1" min="20" max="300" placeholder="74.5" class="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-primary/50 focus:outline-none" />
              </div>
              <div>
                <label class="block text-[11px] font-medium mb-1">% Grasa (opcional)</label>
                <input v-model="bodyForm.bodyFatPct" type="number" step="0.1" min="2" max="70" placeholder="18" class="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-primary/50 focus:outline-none" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-medium mb-1">Rutina del día</label>
                <select v-model="bodyForm.workoutName" class="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none">
                  <option value="Push">Push</option>
                  <option value="Pull">Pull</option>
                  <option value="Pierna">Pierna</option>
                  <option value="Cardio">Cardio</option>
                  <option value="Full Body">Full Body</option>
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-medium mb-1">Minutos</label>
                <input v-model.number="bodyForm.workoutMinutes" type="number" min="0" max="300" placeholder="45" class="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-primary/50 focus:outline-none" />
              </div>
            </div>
            <label class="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input v-model="bodyForm.workoutDone" type="checkbox" class="w-4 h-4 rounded text-primary focus:ring-primary" />
              Marcar entrenamiento de hoy como completado
            </label>
            <button type="submit" :disabled="savingBody" class="w-full bg-primary text-primary-foreground py-2.5 rounded-xl text-xs font-bold hover:opacity-95 active:scale-[0.98] disabled:opacity-50 cursor-pointer">
              {{ savingBody ? 'Guardando...' : 'Guardar registro de hoy' }}
            </button>
          </form>

          <!-- Checklist rápido de ejercicios (localStorage) -->
          <div class="p-4 rounded-2xl bg-secondary/20 border border-border/30 space-y-2">
            <p class="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Checklist rápido ({{ bodyForm.workoutName }})</p>
            <label v-for="(ex, i) in workoutChecklist" :key="i" class="flex items-center gap-2 text-xs cursor-pointer">
              <input v-model="ex.done" @change="persistChecklist" type="checkbox" class="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-500" />
              <span :class="ex.done ? 'line-through text-muted-foreground' : 'text-foreground'">{{ ex.name }}</span>
            </label>
          </div>
        </div>

        <!-- Gráfica 8 semanas -->
        <div class="lg:col-span-7 h-64 relative">
          <ClientOnly fallback="Cargando gráfica...">
            <LineChart v-if="weightChartPoints.length > 0" :data="weightChartData" :options="weightChartOptions" />
            <div v-else class="h-full flex items-center justify-center text-sm text-muted-foreground border border-dashed border-border/50 rounded-2xl">
              Registra tu peso para ver la curva de 8 semanas.
            </div>
          </ClientOnly>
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
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip
} from 'chart.js'
import { Line as LineChart } from 'vue-chartjs'
import { useTaskStore, type LifeScores } from '~/stores/tasks'
import { useAuthStore } from '~/stores/auth'
import { getLocalTodayStr } from '~/utils/date'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip)

const taskStore = useTaskStore()
const authStore = useAuthStore()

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
  if (!authStore.isPremium) return
  await Promise.all([
    taskStore.fetchLifeAssessments(),
    taskStore.fetchHabits('year'),
    taskStore.fetchCheckins(366),
    taskStore.fetchBodyLogs(56),
  ])
  if (taskStore.lifeAssessments.length > 0) {
    Object.assign(scores, taskStore.lifeAssessments[0].scores)
  }
  const todayLog = taskStore.bodyLogs.find(b => b.date === getLocalTodayStr())
  if (todayLog) {
    bodyForm.weightKg = todayLog.weightKg ?? ''
    bodyForm.bodyFatPct = todayLog.bodyFatPct ?? ''
    bodyForm.workoutName = todayLog.workoutName || 'Push'
    bodyForm.workoutMinutes = todayLog.workoutMinutes ?? 45
    bodyForm.workoutDone = Boolean(todayLog.workoutDone)
  }
  loadChecklist()
})

// --- Cuerpo & Entrenamiento (ligero) ---
const savingBody = ref(false)
const bodyForm = reactive({
  weightKg: '' as number | string,
  bodyFatPct: '' as number | string,
  workoutName: 'Push',
  workoutMinutes: 45,
  workoutDone: false,
})

const CHECKLIST_KEY = 'taskman_workout_checklist_v1'
const workoutChecklist = ref([
  { name: 'Calentamiento y movilidad (8 min)', done: false },
  { name: 'Ejercicio compuesto principal (4x8)', done: false },
  { name: 'Accesorios secundarios (3x12)', done: false },
  { name: 'Estiramiento final (5 min)', done: false },
])

const loadChecklist = () => {
  if (typeof window === 'undefined') return
  try {
    const raw = localStorage.getItem(CHECKLIST_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as { date: string; items: Array<{ name: string; done: boolean }> }
      if (parsed.date === getLocalTodayStr() && Array.isArray(parsed.items)) {
        workoutChecklist.value = parsed.items
      }
    }
  } catch {}
}

const persistChecklist = () => {
  if (typeof window === 'undefined') return
  localStorage.setItem(CHECKLIST_KEY, JSON.stringify({
    date: getLocalTodayStr(),
    items: workoutChecklist.value,
  }))
}

const saveTodayBody = async () => {
  savingBody.value = true
  await taskStore.saveTodayBodyLog({
    date: getLocalTodayStr(),
    weightKg: bodyForm.weightKg !== '' ? Number(bodyForm.weightKg) : null,
    bodyFatPct: bodyForm.bodyFatPct !== '' ? Number(bodyForm.bodyFatPct) : null,
    workoutName: bodyForm.workoutName,
    workoutMinutes: bodyForm.workoutMinutes ? Number(bodyForm.workoutMinutes) : null,
    workoutDone: bodyForm.workoutDone,
  })
  savingBody.value = false
}

const weightChartPoints = computed(() =>
  taskStore.bodyLogs.filter(b => b.weightKg !== null && b.weightKg !== undefined)
)

const latestWeightLabel = computed(() => {
  const last = weightChartPoints.value[weightChartPoints.value.length - 1]
  return last?.weightKg ? `${Number(last.weightKg).toFixed(1)} kg` : 'Sin peso'
})

const weightDeltaLabel = computed(() => {
  if (weightChartPoints.value.length < 2) return ''
  const first = Number(weightChartPoints.value[0].weightKg)
  const last = Number(weightChartPoints.value[weightChartPoints.value.length - 1].weightKg)
  const diff = Number((last - first).toFixed(1))
  return `${diff > 0 ? '+' : ''}${diff} kg (8s)`
})

const weightDeltaClass = computed(() => {
  if (weightChartPoints.value.length < 2) return 'bg-secondary'
  const diff = Number(weightChartPoints.value[weightChartPoints.value.length - 1].weightKg) - Number(weightChartPoints.value[0].weightKg)
  return diff <= 0 ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
})

const workoutsCount8w = computed(() => taskStore.bodyLogs.filter(b => b.workoutDone).length)

const weightChartData = computed(() => ({
  labels: weightChartPoints.value.map(p => p.date.slice(5)),
  datasets: [{
    label: 'Peso (kg)',
    data: weightChartPoints.value.map(p => Number(p.weightKg)),
    borderColor: '#10b981',
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    tension: 0.35,
    fill: true,
    pointRadius: 4,
    pointBackgroundColor: '#10b981',
  }]
}))

const weightChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
}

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
