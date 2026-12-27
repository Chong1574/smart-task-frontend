<template>
  <div class="space-y-4">
    <!-- Barra de navegación semanal y filtros -->
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-card border border-border/40 rounded-3xl p-4 shadow-sm">
      <div class="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
        <button
          type="button"
          @click="shiftWeek(-1)"
          class="p-2 rounded-xl border border-border/50 hover:bg-secondary transition-colors shrink-0"
          title="Semana anterior"
          aria-label="Semana anterior"
        >
          <ChevronLeft class="w-4 h-4" />
        </button>
        <div class="flex items-center gap-1.5">
          <button
            v-for="day in weekDays"
            :key="day.key"
            type="button"
            @click="selectedDateKey = day.key"
            class="px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex flex-col items-center min-w-[56px] border cursor-pointer shrink-0"
            :class="selectedDateKey === day.key
              ? 'bg-primary text-primary-foreground border-primary shadow-sm'
              : day.isToday
                ? 'bg-primary/10 text-primary border-primary/30'
                : 'bg-background/60 text-muted-foreground border-border/40 hover:border-primary/40 hover:text-foreground'"
          >
            <span class="uppercase text-[10px] opacity-80">{{ day.shortDay }}</span>
            <span class="font-bold tabular-nums">{{ day.dayNum }}</span>
          </button>
        </div>
        <button
          type="button"
          @click="shiftWeek(1)"
          class="p-2 rounded-xl border border-border/50 hover:bg-secondary transition-colors shrink-0"
          title="Semana siguiente"
          aria-label="Semana siguiente"
        >
          <ChevronRight class="w-4 h-4" />
        </button>
      </div>

      <div class="flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          @click="selectedProjectFilter = null"
          class="px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer"
          :class="selectedProjectFilter === null ? 'bg-foreground text-background border-foreground' : 'bg-background border-border/50 text-muted-foreground hover:text-foreground'"
        >
          Todos
        </button>
        <button
          v-for="p in activeProjects"
          :key="p.id"
          type="button"
          @click="selectedProjectFilter = p.id!"
          class="px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer"
          :class="selectedProjectFilter === p.id ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border/50 text-muted-foreground hover:text-foreground'"
        >
          {{ p.name }}
        </button>
      </div>
    </div>

    <!-- Layout Principal: Timeline + Sidebar Día en números -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
      <!-- Cuadrícula Timeline -->
      <div class="xl:col-span-9 bg-card border border-border/40 rounded-3xl shadow-sm overflow-hidden">
        <div class="px-5 py-3 border-b border-border/40 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            <strong class="text-foreground">{{ selectedDateLabel }}</strong> · Arrastra un bloque para moverlo (snap 15 min). Sus dependientes se recorren automáticamente.
          </span>
          <span v-if="isTodaySelected" class="inline-flex items-center gap-1.5 text-primary font-semibold">
            <span class="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            Ahora {{ nowTimeStr }}
          </span>
        </div>

        <div class="overflow-x-auto">
          <div class="min-w-[780px] relative">
            <!-- Encabezado horas -->
            <div class="grid grid-cols-[170px_1fr] border-b border-border/40 bg-secondary/20">
              <div class="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Proyecto
              </div>
              <div class="grid relative" :style="{ gridTemplateColumns: `repeat(${HOUR_COUNT}, minmax(0, 1fr))` }">
                <div
                  v-for="hour in hours"
                  :key="hour"
                  class="text-[10px] font-mono text-muted-foreground py-2 pl-1.5 border-l border-border/30 first:border-l-0"
                >
                  {{ String(hour).padStart(2, '0') }}:00
                </div>
              </div>
            </div>

            <!-- Filas por Proyecto -->
            <div v-if="projectRows.length === 0" class="py-12 text-center text-sm text-muted-foreground">
              No hay proyectos ni bloques para este día. Usa "Espacios libres" a la derecha para agendar una tarea.
            </div>

            <div
              v-for="row in projectRows"
              :key="row.key"
              class="grid grid-cols-[170px_1fr] border-b border-border/30 last:border-b-0 min-h-[76px]"
            >
              <!-- Etiqueta del proyecto -->
              <div class="px-4 py-3 flex flex-col justify-center bg-secondary/10 border-r border-border/30">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="w-2.5 h-2.5 rounded-full shrink-0" :class="row.colorClass"></span>
                  <span class="text-sm font-semibold truncate">{{ row.name }}</span>
                </div>
                <span class="text-[11px] text-muted-foreground font-mono mt-0.5 tabular-nums">
                  {{ formatHours(row.bookedMinutes) }} agendadas
                </span>
              </div>

              <!-- Pista horaria -->
              <div
                class="relative"
                :data-row="row.key"
              >
                <!-- Líneas verticales de guía -->
                <div
                  class="absolute inset-0 grid pointer-events-none"
                  :style="{ gridTemplateColumns: `repeat(${HOUR_COUNT}, minmax(0, 1fr))` }"
                >
                  <div
                    v-for="hour in hours"
                    :key="hour"
                    class="border-l border-border/25 first:border-l-0"
                  ></div>
                </div>

                <!-- Línea vertical hora actual -->
                <div
                  v-if="isTodaySelected && nowPercent !== null"
                  class="absolute top-0 bottom-0 w-0.5 bg-primary/80 pointer-events-none z-20"
                  :style="{ left: `${nowPercent}%` }"
                ></div>

                <!-- Bloques de tarea -->
                <div
                  v-for="item in row.blocks"
                  :key="item.block.id"
                  class="absolute top-2 bottom-2 rounded-2xl border px-2.5 py-1.5 flex flex-col justify-between shadow-xs select-none cursor-grab active:cursor-grabbing group transition-shadow hover:shadow-md z-10 overflow-hidden"
                  :class="[
                    blockClass(item.task),
                    dragging?.blockId === item.block.id ? 'ring-2 ring-primary opacity-90 z-30 shadow-lg' : ''
                  ]"
                  :style="blockStyle(item.block)"
                  @pointerdown="startDrag($event, item.block, item.task)"
                >
                  <div class="flex items-start justify-between gap-1 min-w-0">
                    <span class="text-xs font-semibold leading-tight truncate">
                      {{ item.task.title }}
                    </span>
                    <div
                      class="hidden group-hover:flex items-center gap-0.5 shrink-0"
                      @pointerdown.stop
                    >
                      <button
                        type="button"
                        @click.stop="nudgeBlock(item.block, item.task, -30)"
                        class="px-1 py-0.5 text-[9px] rounded bg-background/70 hover:bg-background text-foreground font-mono"
                        title="Mover -30 min"
                      >-30</button>
                      <button
                        type="button"
                        @click.stop="nudgeBlock(item.block, item.task, 30)"
                        class="px-1 py-0.5 text-[9px] rounded bg-background/70 hover:bg-background text-foreground font-mono"
                        title="Mover +30 min"
                      >+30</button>
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5 text-[10px] opacity-85 font-mono truncate">
                    <span>{{ formatRange(item.block) }}</span>
                    <span v-if="item.task.dependsOnTaskId" class="inline-flex items-center gap-0.5 px-1 rounded bg-background/40" :title="`Depende de: ${getTaskTitle(item.task.dependsOnTaskId)}`">
                      ↳ {{ getTaskTitle(item.task.dependsOnTaskId).slice(0, 12) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar Derecho: Día en números -->
      <aside class="xl:col-span-3 space-y-4">
        <div class="bg-card border border-border/40 rounded-3xl p-5 shadow-sm space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-sm">Día en números</h3>
            <span class="text-[11px] font-mono text-muted-foreground tabular-nums">{{ capacityPct }}%</span>
          </div>

          <div class="space-y-1.5">
            <div class="flex justify-between text-xs">
              <span class="text-muted-foreground">Horas agendadas</span>
              <span class="font-mono font-bold tabular-nums">{{ formatHours(totalBookedMinutes) }} / 10h</span>
            </div>
            <div class="w-full h-2 bg-secondary rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-500"
                :class="capacityPct > 90 ? 'bg-destructive' : 'bg-primary'"
                :style="{ width: `${Math.min(100, capacityPct)}%` }"
              ></div>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="p-2.5 rounded-2xl bg-secondary/40 border border-border/30">
              <span class="text-lg font-bold font-mono block tabular-nums">{{ dayBlocks.length }}</span>
              <span class="text-[10px] text-muted-foreground">Bloques</span>
            </div>
            <div class="p-2.5 rounded-2xl bg-secondary/40 border border-border/30">
              <span class="text-lg font-bold font-mono block text-emerald-500 tabular-nums">{{ completedBlocksCount }}</span>
              <span class="text-[10px] text-muted-foreground">Listos</span>
            </div>
            <div class="p-2.5 rounded-2xl bg-secondary/40 border border-border/30">
              <span class="text-lg font-bold font-mono block text-destructive tabular-nums">{{ highPriorityCount }}</span>
              <span class="text-[10px] text-muted-foreground">Alta</span>
            </div>
          </div>
        </div>

        <div class="bg-card border border-border/40 rounded-3xl p-5 shadow-sm space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-sm">Espacios libres</h3>
            <span class="text-[11px] text-muted-foreground font-mono">{{ freeSlots.length }} huecos</span>
          </div>

          <div v-if="freeSlots.length === 0" class="text-xs text-muted-foreground py-2">
            Agenda llena en horario laboral (08:00–21:00).
          </div>
          <div v-else class="space-y-2 max-h-60 overflow-y-auto pr-1">
            <div
              v-for="slot in freeSlots"
              :key="slot.key"
              class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-secondary/30 border border-border/30"
            >
              <div>
                <p class="text-xs font-mono font-semibold">{{ slot.label }}</p>
                <p class="text-[10px] text-muted-foreground">{{ formatHours(slot.durationMin) }} disponibles</p>
              </div>
              <button
                type="button"
                @click="openQuickSchedule(slot)"
                class="px-2.5 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground text-[11px] font-bold transition-colors cursor-pointer shrink-0"
              >
                + Agendar
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <!-- Modal rápido: Agendar tarea en un hueco libre -->
    <div v-if="quickSlot" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm" @click.self="quickSlot = null">
      <div class="bg-card w-full max-w-md rounded-3xl p-6 border border-border/50 shadow-2xl space-y-4">
        <div class="flex items-start justify-between gap-2">
          <div>
            <h3 class="font-serif font-bold text-lg">Agendar en {{ quickSlot.label }}</h3>
            <p class="text-xs text-muted-foreground">Elige una tarea pendiente para crear un bloque de hasta {{ quickSlot.durationMin }} min.</p>
          </div>
          <button type="button" @click="quickSlot = null" class="text-muted-foreground hover:text-foreground">✕</button>
        </div>

        <div v-if="unscheduledPendingTasks.length === 0" class="py-6 text-center text-sm text-muted-foreground">
          No hay tareas pendientes disponibles.
        </div>
        <div v-else class="space-y-2 max-h-64 overflow-y-auto pr-1">
          <button
            v-for="t in unscheduledPendingTasks"
            :key="t.id"
            type="button"
            @click="scheduleTaskInSlot(t)"
            class="w-full text-left p-3 rounded-xl border border-border/40 hover:border-primary/50 hover:bg-primary/5 transition-colors flex items-center justify-between gap-2 cursor-pointer"
          >
            <div class="min-w-0">
              <p class="text-sm font-medium truncate">{{ t.title }}</p>
              <p class="text-[11px] text-muted-foreground">{{ getProjectName(t.projectId) || t.category || 'Sin proyecto' }} · {{ t.duration_minutes }} min</p>
            </div>
            <span class="text-xs text-primary font-bold shrink-0">Elegir</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { useTaskStore, type Task } from '~/stores/tasks'
import { getLocalTodayStr } from '~/utils/date'

const taskStore = useTaskStore()

const START_HOUR = 8
const END_HOUR = 21
const HOUR_COUNT = END_HOUR - START_HOUR
const TOTAL_MINUTES = HOUR_COUNT * 60

const hours = Array.from({ length: HOUR_COUNT }, (_, i) => START_HOUR + i)
const selectedDateKey = ref(getLocalTodayStr())
const selectedProjectFilter = ref<number | null>(null)
const nowTick = ref(new Date())
let tickTimer: ReturnType<typeof setInterval> | null = null

const PROJECT_BG: Record<string, string> = {
  blue: 'bg-blue-500',
  purple: 'bg-purple-500',
  emerald: 'bg-emerald-500',
  orange: 'bg-orange-500',
  pink: 'bg-pink-500',
  cyan: 'bg-cyan-500',
  amber: 'bg-amber-500',
  indigo: 'bg-indigo-500',
}

onMounted(() => {
  tickTimer = setInterval(() => { nowTick.value = new Date() }, 60_000)
})
onUnmounted(() => {
  if (tickTimer) clearInterval(tickTimer)
  cleanupDragListeners()
})

const activeProjects = computed(() => taskStore.projects.filter(p => p.status === 'active'))

const weekDays = computed(() => {
  const [y, m, d] = selectedDateKey.value.split('-').map(Number)
  const base = new Date(y, m - 1, d)
  const dayOfWeek = base.getDay()
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const monday = new Date(y, m - 1, d + mondayOffset)
  const todayKey = getLocalTodayStr()

  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)
    const key = getLocalTodayStr(dt)
    return {
      key,
      shortDay: dt.toLocaleDateString('es-MX', { weekday: 'short' }).replace('.', ''),
      dayNum: dt.getDate(),
      isToday: key === todayKey,
    }
  })
})

const shiftWeek = (dir: number) => {
  const [y, m, d] = selectedDateKey.value.split('-').map(Number)
  const next = new Date(y, m - 1, d + dir * 7)
  selectedDateKey.value = getLocalTodayStr(next)
}

const isTodaySelected = computed(() => selectedDateKey.value === getLocalTodayStr())

const selectedDateLabel = computed(() => {
  const [y, m, d] = selectedDateKey.value.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })
})

const nowTimeStr = computed(() =>
  nowTick.value.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
)

const nowPercent = computed(() => {
  const mins = nowTick.value.getHours() * 60 + nowTick.value.getMinutes() - START_HOUR * 60
  if (mins < 0 || mins > TOTAL_MINUTES) return null
  return (mins / TOTAL_MINUTES) * 100
})

const toDayMinutes = (iso: string) => {
  const dt = new Date(iso)
  return dt.getHours() * 60 + dt.getMinutes() - START_HOUR * 60
}

const dayBlocks = computed(() => {
  const list: Array<{ block: any; task: Task }> = []
  for (const task of taskStore.tasks) {
    if (selectedProjectFilter.value && task.projectId !== selectedProjectFilter.value) continue
    if (!task.blocks || task.blocks.length === 0) continue
    for (const block of task.blocks) {
      if (!block.start || !block.end) continue
      const key = getLocalTodayStr(new Date(block.start))
      if (key === selectedDateKey.value) {
        list.push({ block, task })
      }
    }
  }
  return list.sort((a, b) => new Date(a.block.start).getTime() - new Date(b.block.start).getTime())
})

const projectRows = computed(() => {
  const rowsMap = new Map<string, { key: string; name: string; colorClass: string; blocks: Array<{ block: any; task: Task }>; bookedMinutes: number }>()

  for (const p of activeProjects.value) {
    if (selectedProjectFilter.value && p.id !== selectedProjectFilter.value) continue
    const key = `p-${p.id}`
    rowsMap.set(key, {
      key,
      name: p.name,
      colorClass: PROJECT_BG[p.color || ''] || 'bg-primary',
      blocks: [],
      bookedMinutes: 0,
    })
  }

  for (const item of dayBlocks.value) {
    const pid = item.task.projectId
    const key = pid ? `p-${pid}` : 'no-project'
    if (!rowsMap.has(key)) {
      rowsMap.set(key, {
        key,
        name: pid ? (taskStore.projects.find(p => p.id === pid)?.name || 'Proyecto') : 'Sin proyecto',
        colorClass: 'bg-muted-foreground',
        blocks: [],
        bookedMinutes: 0,
      })
    }
    const row = rowsMap.get(key)!
    row.blocks.push(item)
    const dur = Math.max(0, (new Date(item.block.end).getTime() - new Date(item.block.start).getTime()) / 60000)
    row.bookedMinutes += dur
  }

  return Array.from(rowsMap.values())
})

const totalBookedMinutes = computed(() =>
  dayBlocks.value.reduce((sum, item) => sum + Math.max(0, (new Date(item.block.end).getTime() - new Date(item.block.start).getTime()) / 60000), 0)
)
const capacityPct = computed(() => Math.round((totalBookedMinutes.value / 600) * 100))
const completedBlocksCount = computed(() => dayBlocks.value.filter(i => i.task.status === 'completed').length)
const highPriorityCount = computed(() => dayBlocks.value.filter(i => i.task.priority === 'high').length)

interface FreeSlot {
  key: string
  startMin: number
  endMin: number
  durationMin: number
  label: string
}

const fmtMin = (m: number) => {
  const total = START_HOUR * 60 + m
  const hh = Math.floor(total / 60)
  const mm = total % 60
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}

const freeSlots = computed<FreeSlot[]>(() => {
  const occupied = dayBlocks.value
    .map(i => ({
      start: Math.max(0, toDayMinutes(i.block.start)),
      end: Math.min(TOTAL_MINUTES, toDayMinutes(i.block.end)),
    }))
    .filter(s => s.end > s.start)
    .sort((a, b) => a.start - b.start)

  const merged: Array<{ start: number; end: number }> = []
  for (const s of occupied) {
    const last = merged[merged.length - 1]
    if (last && s.start <= last.end) last.end = Math.max(last.end, s.end)
    else merged.push({ ...s })
  }

  const gaps: FreeSlot[] = []
  let cursor = 0
  for (const m of merged) {
    if (m.start - cursor >= 30) {
      gaps.push({
        key: `${cursor}-${m.start}`,
        startMin: cursor,
        endMin: m.start,
        durationMin: m.start - cursor,
        label: `${fmtMin(cursor)} – ${fmtMin(m.start)}`,
      })
    }
    cursor = Math.max(cursor, m.end)
  }
  if (TOTAL_MINUTES - cursor >= 30) {
    gaps.push({
      key: `${cursor}-${TOTAL_MINUTES}`,
      startMin: cursor,
      endMin: TOTAL_MINUTES,
      durationMin: TOTAL_MINUTES - cursor,
      label: `${fmtMin(cursor)} – ${fmtMin(TOTAL_MINUTES)}`,
    })
  }
  return gaps
})

const blockStyle = (block: any) => {
  const startRaw = dragging.value?.blockId === block.id ? dragging.value.previewStartMin : toDayMinutes(block.start)
  const durMin = Math.max(15, (new Date(block.end).getTime() - new Date(block.start).getTime()) / 60000)
  const clampedStart = Math.max(0, Math.min(TOTAL_MINUTES - 15, startRaw))
  const clampedDur = Math.max(15, Math.min(TOTAL_MINUTES - clampedStart, durMin))
  return {
    left: `${(clampedStart / TOTAL_MINUTES) * 100}%`,
    width: `${Math.max(4, (clampedDur / TOTAL_MINUTES) * 100)}%`,
  }
}

const blockClass = (task: Task) => {
  if (task.status === 'completed') return 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 opacity-75'
  if (task.priority === 'high') return 'bg-destructive/15 border-destructive/40 text-foreground'
  if (task.priority === 'medium') return 'bg-primary/15 border-primary/40 text-foreground'
  return 'bg-blue-500/15 border-blue-500/40 text-foreground'
}

const formatRange = (block: any) => {
  const s = new Date(block.start).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false })
  const e = new Date(block.end).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false })
  return `${s}–${e}`
}

const formatHours = (mins: number) => {
  const h = Math.floor(mins / 60)
  const m = Math.round(mins % 60)
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

const getTaskTitle = (id?: number | null) => taskStore.tasks.find(t => t.id === id)?.title || `#${id}`
const getProjectName = (id?: number | null) => taskStore.projects.find(p => p.id === id)?.name || ''

// --- Drag & drop horizontal con snap 15 min ---
const dragging = ref<{
  blockId: number
  block: any
  task: Task
  startX: number
  trackWidth: number
  origStartMin: number
  previewStartMin: number
  durationMin: number
} | null>(null)

const onPointerMove = (e: PointerEvent) => {
  const d = dragging.value
  if (!d) return
  const dx = e.clientX - d.startX
  const deltaMin = (dx / Math.max(1, d.trackWidth)) * TOTAL_MINUTES
  const snapped = Math.round((d.origStartMin + deltaMin) / 15) * 15
  d.previewStartMin = Math.max(0, Math.min(TOTAL_MINUTES - d.durationMin, snapped))
}

const onPointerUp = async () => {
  const d = dragging.value
  cleanupDragListeners()
  if (!d) return
  dragging.value = null

  if (d.previewStartMin === d.origStartMin) return
  await commitMove(d.block, d.task, d.previewStartMin, d.durationMin)
}

const cleanupDragListeners = () => {
  if (typeof window === 'undefined') return
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
}

const startDrag = (e: PointerEvent, block: any, task: Task) => {
  const el = e.currentTarget as HTMLElement
  const track = el.parentElement
  if (!track) return
  const durationMin = Math.max(15, (new Date(block.end).getTime() - new Date(block.start).getTime()) / 60000)
  const origStartMin = toDayMinutes(block.start)
  dragging.value = {
    blockId: block.id,
    block,
    task,
    startX: e.clientX,
    trackWidth: track.getBoundingClientRect().width,
    origStartMin,
    previewStartMin: origStartMin,
    durationMin,
  }
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
}

const nudgeBlock = async (block: any, task: Task, deltaMin: number) => {
  const durationMin = Math.max(15, (new Date(block.end).getTime() - new Date(block.start).getTime()) / 60000)
  const targetStart = Math.max(0, Math.min(TOTAL_MINUTES - durationMin, toDayMinutes(block.start) + deltaMin))
  if (targetStart === toDayMinutes(block.start)) return
  await commitMove(block, task, targetStart, durationMin)
}

const commitMove = async (block: any, task: Task, newStartMin: number, durationMin: number) => {
  const [y, m, d] = selectedDateKey.value.split('-').map(Number)
  const startDt = new Date(y, m - 1, d, START_HOUR, newStartMin, 0, 0)
  const endDt = new Date(startDt.getTime() + durationMin * 60000)

  const res = await taskStore.moveTaskBlock(block.id, startDt.toISOString(), endDt.toISOString(), true)
  if (!res) return

  const newLabel = startDt.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false })
  const followersTxt = res.followersMovedCount > 0 ? ` · ${res.followersMovedCount} dependiente(s) movido(s)` : ''
  toast.success(`${task.title} → ${newLabel}${followersTxt}`, {
    duration: 7000,
    action: {
      label: 'Deshacer',
      onClick: () => {
        taskStore.restoreTaskBlocks(res.previousBlocks)
      }
    }
  })
}

// --- Agendar en hueco libre ---
const quickSlot = ref<FreeSlot | null>(null)
const openQuickSchedule = (slot: FreeSlot) => { quickSlot.value = slot }

const unscheduledPendingTasks = computed(() =>
  taskStore.tasks
    .filter(t => t.status === 'pending' && t.id)
    .sort((a, b) => (a.blocks?.length || 0) - (b.blocks?.length || 0))
    .slice(0, 15)
)

const scheduleTaskInSlot = async (task: Task) => {
  if (!quickSlot.value || !task.id) return
  const [y, m, d] = selectedDateKey.value.split('-').map(Number)
  const dur = Math.min(quickSlot.value.durationMin, Math.max(15, task.duration_minutes || 30))
  const startDt = new Date(y, m - 1, d, START_HOUR, quickSlot.value.startMin, 0, 0)
  const endDt = new Date(startDt.getTime() + dur * 60000)
  const created = await taskStore.createTaskBlock(task.id, startDt.toISOString(), endDt.toISOString())
  if (created) {
    toast.success(`"${task.title}" agendada en ${formatRange(created)}`)
    quickSlot.value = null
  }
}
</script>
