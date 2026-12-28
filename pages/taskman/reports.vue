<template>
  <PremiumGate
    v-if="!authStore.isPremium"
    title="Reportes de Ejecución"
    description="Las gráficas de productividad semanal, tasa de cumplimiento, burn por proyecto y exportación CSV están disponibles en Plan Premium."
  />
  <div v-else class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-serif font-bold">Reportes de Ejecución</h1>
        <p class="text-muted-foreground">Horas completadas, puntualidad y desviación de presupuesto por proyecto.</p>
      </div>
      <div class="flex items-center gap-2 flex-wrap">
        <div class="inline-flex rounded-xl bg-secondary/50 p-1 border border-border/50">
          <button
            type="button"
            @click="weeksRange = 6"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer"
            :class="weeksRange === 6 ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'"
          >
            6 semanas
          </button>
          <button
            type="button"
            @click="weeksRange = 12"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer"
            :class="weeksRange === 12 ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'"
          >
            12 semanas
          </button>
        </div>
        <button
          type="button"
          @click="exportCsv"
          class="bg-card hover:bg-secondary/70 border border-border/60 px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Download class="w-4 h-4" />
          Exportar CSV
        </button>
      </div>
    </div>

    <!-- 4 KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="stagger-item bg-primary text-primary-foreground rounded-3xl p-6 shadow-md shadow-primary/20 flex flex-col justify-between gap-3" style="--stagger-idx: 0">
        <span class="text-xs font-semibold opacity-90 uppercase tracking-wider">Horas completadas ({{ weeksRange }} sem)</span>
        <div>
          <p class="text-3xl font-bold font-mono tabular-nums">{{ totalHoursCompleted.toFixed(1) }}h</p>
          <p class="text-xs opacity-90 mt-1">
            {{ hoursDeltaLabel }}
          </p>
        </div>
      </div>

      <div class="stagger-item bg-card border border-border/40 rounded-3xl p-6 shadow-sm flex flex-col justify-between gap-3" style="--stagger-idx: 1">
        <span class="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Cumplimiento a tiempo</span>
        <div>
          <p class="text-3xl font-bold font-mono tabular-nums">{{ onTimeRate }}%</p>
          <p class="text-xs text-muted-foreground mt-1">{{ onTimeStats.onTime }} de {{ onTimeStats.withDeadline }} con deadline</p>
        </div>
      </div>

      <div class="stagger-item bg-card border border-border/40 rounded-3xl p-6 shadow-sm flex flex-col justify-between gap-3" style="--stagger-idx: 2">
        <span class="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Mejor semana</span>
        <div>
          <p class="text-3xl font-bold font-mono tabular-nums">{{ bestWeek.hours.toFixed(1) }}h</p>
          <p class="text-xs text-muted-foreground mt-1">{{ bestWeek.label || 'Sin datos' }}</p>
        </div>
      </div>

      <div class="stagger-item bg-card border border-border/40 rounded-3xl p-6 shadow-sm flex flex-col justify-between gap-3" style="--stagger-idx: 3">
        <span class="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Presupuesto ejecutado</span>
        <div>
          <p class="text-2xl font-bold font-mono tabular-nums" :class="totalFinalCost > totalBudget && totalBudget > 0 ? 'text-destructive' : 'text-foreground'">
            {{ formatMoney(totalFinalCost) }}
          </p>
          <p class="text-xs text-muted-foreground mt-1">de {{ formatMoney(totalBudget) }} planeado</p>
        </div>
      </div>
    </div>

    <!-- Charts -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-card border border-border/40 rounded-3xl p-6 shadow-sm">
        <div class="mb-4">
          <h3 class="font-bold text-lg">Horas completadas por semana</h3>
          <p class="text-xs text-muted-foreground">Evolución en las últimas {{ weeksRange }} semanas.</p>
        </div>
        <div class="h-64 relative">
          <ClientOnly fallback="Cargando gráfica...">
            <LineChart :data="hoursLineData" :options="lineOptions" />
          </ClientOnly>
        </div>
      </div>

      <div class="bg-card border border-border/40 rounded-3xl p-6 shadow-sm">
        <div class="mb-4">
          <h3 class="font-bold text-lg">Tareas cerradas por semana</h3>
          <p class="text-xs text-muted-foreground">Volumen semanal de entregables terminados.</p>
        </div>
        <div class="h-64 relative">
          <ClientOnly fallback="Cargando gráfica...">
            <Bar :data="tasksBarData" :options="barOptions" />
          </ClientOnly>
        </div>
      </div>
    </div>

    <!-- Burn por proyecto -->
    <div class="bg-card border border-border/40 rounded-3xl p-6 shadow-sm space-y-5">
      <div>
        <h3 class="font-bold text-lg">Burn por proyecto</h3>
        <p class="text-xs text-muted-foreground">
          Compara el avance (% tareas completadas) contra el consumo de presupuesto o tiempo. En rojo si el gasto supera el avance en más de 10%.
        </p>
      </div>

      <div v-if="projectBurnRows.length === 0" class="py-8 text-center text-sm text-muted-foreground">
        Aún no hay proyectos con tareas registradas.
      </div>

      <div v-else class="space-y-4">
        <div
          v-for="row in projectBurnRows"
          :key="row.id"
          class="p-4 rounded-2xl border bg-secondary/20 space-y-2.5"
          :class="row.isOverburning ? 'border-destructive/40 bg-destructive/5' : 'border-border/40'"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="font-bold text-sm">{{ row.name }}</span>
              <span
                v-if="row.isOverburning"
                class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-destructive/15 text-destructive border border-destructive/25"
              >
                Sobreconsumo
              </span>
            </div>
            <span class="text-xs font-mono text-muted-foreground">
              <template v-if="row.budget > 0">
                {{ formatMoney(row.finalCost) }} / {{ formatMoney(row.budget) }} ({{ row.burnPct }}%)
              </template>
              <template v-else>
                {{ row.completedHours.toFixed(1) }}h / {{ row.plannedHours.toFixed(1) }}h ({{ row.burnPct }}%)
              </template>
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
            <div class="space-y-1">
              <div class="flex justify-between text-muted-foreground">
                <span>Avance de tareas</span>
                <span class="font-mono font-bold text-foreground">{{ row.progressPct }}% ({{ row.completedTasks }}/{{ row.totalTasks }})</span>
              </div>
              <div class="h-2 bg-secondary rounded-full overflow-hidden">
                <div class="h-full bg-emerald-500 rounded-full transition-all duration-500" :style="{ width: `${row.progressPct}%` }"></div>
              </div>
            </div>
            <div class="space-y-1">
              <div class="flex justify-between text-muted-foreground">
                <span>{{ row.budget > 0 ? 'Presupuesto consumido' : 'Tiempo completado' }}</span>
                <span class="font-mono font-bold" :class="row.isOverburning ? 'text-destructive' : 'text-foreground'">{{ row.burnPct }}%</span>
              </div>
              <div class="h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-500"
                  :class="row.isOverburning ? 'bg-destructive' : 'bg-primary'"
                  :style="{ width: `${Math.min(100, row.burnPct)}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'taskman' })

import { ref, computed, onMounted } from 'vue'
import { Download } from 'lucide-vue-next'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
  Tooltip,
  Legend
} from 'chart.js'
import { Bar, Line as LineChart } from 'vue-chartjs'
import { useTaskStore } from '~/stores/tasks'
import { useAuthStore } from '~/stores/auth'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Filler, Tooltip, Legend)

const taskStore = useTaskStore()
const authStore = useAuthStore()
const weeksRange = ref<6 | 12>(6)

onMounted(() => {
  if (!authStore.isPremium) return
  taskStore.fetchTasks()
  taskStore.fetchProjects()
})

const getWeekStart = (date: Date) => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

const buildBuckets = (weeks: number, offsetWeeks = 0) => {
  const currentMonday = getWeekStart(new Date())
  const buckets: Array<{ key: string; label: string; start: number; end: number; hours: number; tasks: number }> = []
  for (let i = weeks - 1; i >= 0; i--) {
    const start = new Date(currentMonday)
    start.setDate(start.getDate() - (i + offsetWeeks) * 7)
    const end = new Date(start)
    end.setDate(end.getDate() + 7)
    const label = start.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })
    buckets.push({
      key: start.toISOString().slice(0, 10),
      label,
      start: start.getTime(),
      end: end.getTime(),
      hours: 0,
      tasks: 0,
    })
  }
  return buckets
}

const taskTimestamp = (t: any) => {
  const raw = t.updatedAt || t.deadline || t.createdAt
  return raw ? new Date(raw).getTime() : 0
}

const weeklyBuckets = computed(() => {
  const buckets = buildBuckets(weeksRange.value, 0)
  for (const t of taskStore.tasks) {
    if (t.status !== 'completed') continue
    const ts = taskTimestamp(t)
    const b = buckets.find(x => ts >= x.start && ts < x.end)
    if (b) {
      b.hours += (Number(t.duration_minutes || 0) / 60)
      b.tasks += 1
    }
  }
  return buckets
})

const previousPeriodHours = computed(() => {
  const prev = buildBuckets(weeksRange.value, weeksRange.value)
  let total = 0
  for (const t of taskStore.tasks) {
    if (t.status !== 'completed') continue
    const ts = taskTimestamp(t)
    if (prev.some(x => ts >= x.start && ts < x.end)) {
      total += Number(t.duration_minutes || 0) / 60
    }
  }
  return total
})

const totalHoursCompleted = computed(() => weeklyBuckets.value.reduce((s, b) => s + b.hours, 0))

const hoursDeltaLabel = computed(() => {
  if (previousPeriodHours.value <= 0) {
    return totalHoursCompleted.value > 0 ? 'Primer periodo con registro' : 'Sin horas registradas'
  }
  const pct = Math.round(((totalHoursCompleted.value - previousPeriodHours.value) / previousPeriodHours.value) * 100)
  return `${pct >= 0 ? '+' : ''}${pct}% vs las ${weeksRange.value} sem previas`
})

const bestWeek = computed(() => {
  let best = { label: '', hours: 0 }
  for (const b of weeklyBuckets.value) {
    if (b.hours > best.hours) best = { label: `Semana del ${b.label}`, hours: b.hours }
  }
  return best
})

const onTimeStats = computed(() => {
  const completedWithDeadline = taskStore.tasks.filter(t => t.status === 'completed' && t.deadline)
  const onTime = completedWithDeadline.filter(t => {
    const completedAt = t.updatedAt ? new Date(t.updatedAt).getTime() : Date.now()
    return completedAt <= new Date(t.deadline!).getTime()
  }).length
  return { onTime, withDeadline: completedWithDeadline.length }
})

const onTimeRate = computed(() => {
  if (onTimeStats.value.withDeadline === 0) return 100
  return Math.round((onTimeStats.value.onTime / onTimeStats.value.withDeadline) * 100)
})

const totalBudget = computed(() => taskStore.tasks.reduce((s, t) => s + Number(t.budget || 0), 0))
const totalFinalCost = computed(() => taskStore.tasks.reduce((s, t) => s + Number(t.finalCost || 0), 0))

const projectBurnRows = computed(() => {
  return taskStore.projects.map(p => {
    const pts = taskStore.tasks.filter(t => t.projectId === p.id)
    const completed = pts.filter(t => t.status === 'completed')
    const totalTasks = pts.length
    const progressPct = totalTasks > 0 ? Math.round((completed.length / totalTasks) * 100) : 0
    const budget = pts.reduce((s, t) => s + Number(t.budget || 0), 0)
    const finalCost = pts.reduce((s, t) => s + Number(t.finalCost || 0), 0)
    const plannedHours = pts.reduce((s, t) => s + Number(t.duration_minutes || 0) / 60, 0)
    const completedHours = completed.reduce((s, t) => s + Number(t.duration_minutes || 0) / 60, 0)
    const burnPct = budget > 0
      ? Math.round((finalCost / budget) * 100)
      : plannedHours > 0
        ? Math.round((completedHours / plannedHours) * 100)
        : 0
    const isOverburning = budget > 0 && burnPct > progressPct + 10
    return {
      id: p.id,
      name: p.name,
      totalTasks,
      completedTasks: completed.length,
      progressPct,
      budget,
      finalCost,
      plannedHours,
      completedHours,
      burnPct,
      isOverburning,
    }
  }).filter(r => r.totalTasks > 0)
})

const hoursLineData = computed(() => ({
  labels: weeklyBuckets.value.map(b => b.label),
  datasets: [{
    label: 'Horas',
    data: weeklyBuckets.value.map(b => Number(b.hours.toFixed(1))),
    borderColor: '#E07A5F',
    backgroundColor: 'rgba(224, 122, 95, 0.16)',
    tension: 0.35,
    fill: true,
    pointRadius: 4,
    pointBackgroundColor: '#E07A5F',
  }]
}))

const tasksBarData = computed(() => ({
  labels: weeklyBuckets.value.map(b => b.label),
  datasets: [{
    label: 'Tareas cerradas',
    data: weeklyBuckets.value.map(b => b.tasks),
    backgroundColor: '#E07A5F',
    borderRadius: 8,
  }]
}))

const lineOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: { y: { beginAtZero: true } }
}

const barOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
}

const formatMoney = (v: number) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(v || 0)

const exportCsv = () => {
  if (typeof window === 'undefined') return
  const header = ['ID', 'Titulo', 'Proyecto', 'Estado', 'Prioridad', 'Minutos', 'Presupuesto', 'CostoReal', 'Deadline']
  const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const rows = taskStore.tasks.map(t => {
    const pName = taskStore.projects.find(p => p.id === t.projectId)?.name || ''
    return [t.id, t.title, pName, t.status, t.priority, t.duration_minutes, t.budget ?? 0, t.finalCost ?? 0, t.deadline ?? ''].map(esc).join(',')
  })
  const csv = '\uFEFF' + [header.join(','), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `taskman-reportes-${weeksRange.value}w.csv`
  a.click()
  URL.revokeObjectURL(url)
}
</script>
