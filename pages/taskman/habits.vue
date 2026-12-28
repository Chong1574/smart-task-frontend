<template>
  <div>
    <div class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl font-serif font-bold">Mis Hábitos Diarios</h1>
          <p class="text-muted-foreground">Construye la mejor versión de ti, un día a la vez.</p>
        </div>
        <button @click="showHabitModal = true" class="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-primary/30 hover:scale-105 transition-transform flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          Añadir Hábito
        </button>
      </div>

      <!-- Tracker de Hoy -->
      <div class="bg-card border border-border/40 rounded-3xl p-6 md:p-8 shadow-sm">
        <h2 class="text-xl font-bold mb-8 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-orange-500"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c-2.28 0-3-2.12-3-4a1 1 0 0 1 .5-1.1c1-.6 2.3-1.6 3.5-3.9 1 2 2.5 3.3 4 3.9a1 1 0 0 1 .5 1.1c0 1.9-.72 4-3 4a2.5 2.5 0 0 0 2.5 2.5c2 0 3-1.5 3-3a1 1 0 0 1 2 0c0 3.3-2.7 6-6 6a6 6 0 0 1-6-6c0-1.5 1-3 3-3Z"/></svg>
          Completar Hoy
        </h2>
        
        <div v-if="taskStore.habits.length === 0" class="text-center text-muted-foreground py-12">
          <div class="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
            <Sprout class="w-9 h-9 text-emerald-500" />
          </div>
          <h3 class="font-bold text-lg text-foreground mb-1">Aún no tienes hábitos</h3>
          <p>Empieza plantando la primera semilla de tu rutina.</p>
        </div>

        <div class="grid grid-cols-1 gap-4">
          <div v-for="habit in taskStore.habits" :key="habit.id" 
               :class="['relative overflow-hidden group p-5 rounded-3xl border transition-all duration-500', 
                        isHabitCompletedToday(habit) ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/5 border-emerald-500/30 shadow-emerald-500/10' : 'bg-card border-border/40 hover:border-primary/40 hover:shadow-lg hover:-translate-y-1']">
            
            <div class="flex items-center gap-4 relative z-10">
              <!-- Ícono Izquierdo con Ring de progreso SVG -->
              <div class="relative flex-shrink-0 w-14 h-14 flex items-center justify-center">
                <svg class="w-14 h-14 -rotate-90 absolute inset-0" viewBox="0 0 56 56">
                  <circle cx="28" cy="28" r="24" fill="none" stroke="currentColor" stroke-opacity="0.15" stroke-width="4" />
                  <circle
                    cx="28"
                    cy="28"
                    r="24"
                    fill="none"
                    :stroke="isHabitCompletedToday(habit) ? '#10b981' : '#E07A5F'"
                    stroke-width="4"
                    stroke-linecap="round"
                    :stroke-dasharray="2 * Math.PI * 24"
                    :stroke-dashoffset="2 * Math.PI * 24 * (1 - getHabitProgressRatio(habit))"
                    class="transition-all duration-500"
                  />
                </svg>
                <div :class="['w-10 h-10 rounded-full flex items-center justify-center z-10 relative transition-transform duration-500',
                              isHabitCompletedToday(habit) ? 'bg-emerald-500 text-white shadow-sm' : 'bg-secondary text-foreground']">
                  <CheckCircle2 v-if="isHabitCompletedToday(habit)" class="w-5 h-5" />
                  <span v-else-if="isQuantitative(habit)" class="text-[11px] font-mono font-bold tabular-nums">
                    {{ getHabitTodayValue(habit) }}
                  </span>
                  <Clock v-else class="w-5 h-5 text-muted-foreground" />
                </div>
              </div>

              <!-- Contenido Central -->
              <div class="flex-1 min-w-0">
                <div class="flex flex-wrap items-center gap-2 mb-1">
                  <h3 :class="['font-bold text-lg transition-colors', isHabitCompletedToday(habit) ? 'text-emerald-600 line-through decoration-emerald-500/30' : 'group-hover:text-primary']">
                    {{ habit.name }}
                  </h3>
                  <span
                    class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border"
                    :class="habit.domain === 'work' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'"
                  >
                    {{ habit.domain === 'work' ? 'Trabajo' : 'Vida' }}
                  </span>
                  <span v-if="isQuantitative(habit)" class="text-xs font-mono font-semibold text-primary tabular-nums">
                    {{ getHabitTodayValue(habit) }} / {{ habit.targetValue }} {{ habit.unit || '' }}
                  </span>
                  <!-- Racha (Streak) Badge -->
                  <span v-if="getStreak(habit) > 0" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-500/10 text-orange-600 border border-orange-500/20 tabular-nums">
                    <Flame class="w-3.5 h-3.5 text-orange-500 fill-orange-500/20" />
                    {{ getStreak(habit) }} {{ getStreak(habit) === 1 ? 'día' : 'días' }}
                  </span>
                </div>
                <p class="text-sm text-muted-foreground max-w-lg">
                  {{ isHabitCompletedToday(habit) ? '¡Excelente trabajo hoy! Mantén el ritmo.' : habit.description || 'Da el primer paso hoy.' }}
                </p>
              </div>

              <!-- Botones de acción / incremento -->
              <div class="flex items-center gap-2 shrink-0">
                <!-- Acciones Rápidas (Editar/Eliminar) -->
                <div class="flex items-center gap-1 mr-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
                  <button @click.stop="openEditHabit(habit)" class="w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center hover:bg-primary hover:text-white transition-colors shadow-sm" title="Editar">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                  </button>
                  <button @click.stop="deleteHabit(habit)" class="w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center hover:bg-destructive hover:text-white transition-colors shadow-sm" title="Eliminar">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                </div>

                <!-- Controles cuantitativos -->
                <template v-if="isQuantitative(habit)">
                  <button
                    v-if="getHabitTodayValue(habit) > 0"
                    @click.stop="handleDelta(habit, -1, $event)"
                    class="px-2.5 py-2 rounded-xl bg-secondary hover:bg-secondary/80 text-xs font-mono font-bold cursor-pointer"
                    title="Restar 1"
                  >-</button>
                  <button
                    @click.stop="handleDelta(habit, stepSmall(habit), $event)"
                    class="px-3 py-2 rounded-xl bg-primary/15 text-primary hover:bg-primary hover:text-primary-foreground text-xs font-mono font-bold transition-colors cursor-pointer"
                  >+{{ stepSmall(habit) }}</button>
                  <button
                    v-if="stepLarge(habit) > stepSmall(habit)"
                    @click.stop="handleDelta(habit, stepLarge(habit), $event)"
                    class="px-3 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 text-xs font-mono font-bold transition-opacity cursor-pointer"
                  >+{{ stepLarge(habit) }}</button>
                </template>

                <!-- Botón de Completado / Desmarcar (binario) -->
                <template v-else>
                  <button
                    v-if="isHabitCompletedToday(habit)"
                    @click.stop="handleUncomplete(habit)"
                    class="w-12 h-12 rounded-full bg-emerald-500 hover:bg-amber-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30 hover:scale-105 transition-all duration-300 group/undo relative cursor-pointer"
                    title="Completado hoy. Clic para desmarcar."
                  >
                    <svg class="group-hover/undo:hidden" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    <svg class="hidden group-hover/undo:block" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                  </button>
                  <button v-else @click.stop="handleComplete(habit, $event)" class="w-12 h-12 flex-shrink-0 rounded-full border-4 border-border flex items-center justify-center hover:border-primary hover:bg-primary/10 hover:scale-110 transition-all duration-300 text-transparent hover:text-primary relative cursor-pointer">
                    <svg class="relative z-10" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  </button>
                </template>
              </div>
            </div>
            
            <!-- Patrón de fondo si está completado -->
            <div v-if="isHabitCompletedToday(habit)" class="absolute -right-6 -bottom-6 opacity-10 pointer-events-none transform rotate-12">
              <svg width="120" height="120" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/></svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Tu año, día por día (Premium / Admin) -->
      <div v-if="authStore.isPremium" class="bg-card border border-border/40 rounded-3xl p-6 md:p-8 shadow-sm space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-xl font-bold">Tu año, día por día</h2>
            <p class="text-xs text-muted-foreground">Constancia diaria de tus hábitos en {{ currentYear }}.</p>
          </div>
          <div class="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span>0%</span>
            <span class="w-2.5 h-2.5 rounded-full bg-secondary"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-primary/35"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-primary/70"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span>100%</span>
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

    </div>

    <!-- Modal Añadir Hábito -->
    <div v-if="showHabitModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div class="bg-card w-full max-w-md rounded-3xl p-6 md:p-8 border border-border/50 shadow-2xl relative shadow-primary/10">
        <button @click="showHabitModal = false" class="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
        <h2 class="text-2xl font-serif font-bold mb-6 flex items-center gap-2">
          {{ isEditingHabit ? 'Editar Hábito' : 'Nuevo Hábito' }}
        </h2>
        
        <form @submit.prevent="submitHabit" class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-1">Nombre del Hábito</label>
            <input v-model="newHabit.name" required type="text" class="w-full rounded-xl border border-border bg-background px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow" placeholder="Ej: Leer 30 minutos..." />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Descripción</label>
            <textarea v-model="newHabit.description" rows="3" class="w-full rounded-xl border border-border bg-background px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow" placeholder="¿Por qué es importante para ti?"></textarea>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium mb-1">Frecuencia</label>
              <select v-model="newHabit.frequency" required class="w-full rounded-xl border border-border bg-background px-3 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow text-sm">
                <option value="DAILY">Todos los días</option>
                <option value="WEEKLY">Semanal</option>
                <option value="CUSTOM">Personalizada</option>
              </select>
            </div>
            <div v-if="authStore.isPremium">
              <label class="block text-sm font-medium mb-1">Dominio</label>
              <select v-model="newHabit.domain" class="w-full rounded-xl border border-border bg-background px-3 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow text-sm">
                <option value="life">Vida Personal</option>
                <option value="work">Trabajo / Negocio</option>
              </select>
            </div>
          </div>
          <div v-if="authStore.isPremium" class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium mb-1">Meta diaria</label>
              <input v-model.number="newHabit.targetValue" type="number" min="1" step="1" class="w-full rounded-xl border border-border bg-background px-3 py-2 focus:ring-2 focus:ring-primary focus:outline-none text-sm" placeholder="1 = binario" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Unidad (opcional)</label>
              <input v-model="newHabit.unit" type="text" maxlength="30" class="w-full rounded-xl border border-border bg-background px-3 py-2 focus:ring-2 focus:ring-primary focus:outline-none text-sm" placeholder="vasos, min, págs..." />
            </div>
          </div>

          <button type="submit" class="w-full bg-primary text-primary-foreground rounded-xl py-3 font-bold mt-6 hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 duration-200">
            {{ isEditingHabit ? 'Guardar Cambios' : 'Crear Hábito' }}
          </button>
        </form>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'taskman' })

import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Flame, CheckCircle2, Clock, Sprout, Sparkles } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { useTaskStore, type Habit } from '~/stores/tasks'
import { useAuthStore } from '~/stores/auth'
import { calculateHabitStreak, getLocalTodayStr } from '~/utils/date'
import confetti from 'canvas-confetti'

const route = useRoute()
const taskStore = useTaskStore()
const authStore = useAuthStore()
const currentYear = new Date().getFullYear()

const showHabitModal = ref(false)
const isEditingHabit = ref(false)
const editingHabitId = ref<number | null>(null)

const newHabit = ref({
  name: '',
  description: '',
  frequency: 'DAILY' as 'DAILY' | 'WEEKLY' | 'CUSTOM',
  domain: 'life' as 'life' | 'work',
  targetValue: 1,
  unit: '',
  status: 'active' as 'active' | 'archived'
})

const openEditHabit = (habit: Habit) => {
  isEditingHabit.value = true
  editingHabitId.value = habit.id!
  newHabit.value = {
    name: habit.name,
    description: habit.description || '',
    frequency: (String(habit.frequency || 'DAILY').toUpperCase()) as 'DAILY' | 'WEEKLY' | 'CUSTOM',
    domain: (habit.domain === 'work' ? 'work' : 'life'),
    targetValue: Number(habit.targetValue || 1),
    unit: habit.unit || '',
    status: habit.status || 'active'
  }
  showHabitModal.value = true
}

const submitHabit = async () => {
  const payload = {
    ...newHabit.value,
    targetValue: Number(newHabit.value.targetValue) || 1,
    unit: newHabit.value.unit?.trim() || null,
  }
  if (isEditingHabit.value && editingHabitId.value) {
    await taskStore.updateHabit(editingHabitId.value, payload)
  } else {
    await taskStore.addHabit(payload)
  }
  showHabitModal.value = false
  isEditingHabit.value = false
  editingHabitId.value = null
  newHabit.value = { name: '', description: '', frequency: 'DAILY', domain: 'life', targetValue: 1, unit: '', status: 'active' }
}

onMounted(() => {
  taskStore.fetchHabits(authStore.isPremium ? 'year' : undefined)
  if (route.query.action === 'new') showHabitModal.value = true
})

const getLogDateStr = (log: any) => {
  if (log.completedAt) return log.completedAt.split('T')[0];
  if (log.date) return log.date.split('T')[0];
  return '';
}

const isQuantitative = (habit: Habit) => Number(habit.targetValue || 1) > 1

const getHabitTodayValue = (habit: Habit) => {
  if (!habit.logs || habit.logs.length === 0) return 0;
  const todayStr = getLocalTodayStr();
  const log = habit.logs.find(l => getLogDateStr(l) === todayStr);
  return log ? Number(log.value ?? 1) : 0;
}

const getHabitProgressRatio = (habit: Habit) => {
  const target = Number(habit.targetValue || 1);
  return Math.min(1, getHabitTodayValue(habit) / Math.max(1, target));
}

const stepSmall = (habit: Habit) => Number(habit.targetValue || 1) >= 20 ? 5 : 1
const stepLarge = (habit: Habit) => Number(habit.targetValue || 1) >= 20 ? 10 : Number(habit.targetValue || 1) >= 8 ? 2 : 1

const isHabitCompletedToday = (habit: Habit) => {
  return getHabitTodayValue(habit) >= Number(habit.targetValue || 1);
}

const handleDelta = async (habit: Habit, delta: number, event: MouseEvent) => {
  const prev = getHabitTodayValue(habit)
  const target = Number(habit.targetValue || 1)
  const res = await taskStore.logHabitDelta(habit.id!, delta)
  if (res && prev < target && Number(res.value || 0) >= target) {
    const rect = (event.target as HTMLElement).getBoundingClientRect()
    confetti({
      particleCount: 120,
      spread: 75,
      origin: {
        x: (rect.left + rect.width / 2) / window.innerWidth,
        y: (rect.top + rect.height / 2) / window.innerHeight,
      },
      colors: ['#10b981', '#fbbf24', '#E07A5F', '#3b82f6'],
    })
  }
}

const yearMonths = computed(() => {
  const counts = new Map<string, number>()
  for (const h of taskStore.habits) {
    for (const l of h.logs || []) {
      const dk = getLogDateStr(l)
      if (!dk) continue
      counts.set(dk, (counts.get(dk) || 0) + 1)
    }
  }
  const total = Math.max(1, taskStore.habits.length)
  return Array.from({ length: 12 }, (_, mIdx) => {
    const dt = new Date(currentYear, mIdx, 1)
    const daysInMonth = new Date(currentYear, mIdx + 1, 0).getDate()
    const name = dt.toLocaleDateString('es-MX', { month: 'short' }).replace('.', '')
    let activeDays = 0
    const days = Array.from({ length: daysInMonth }, (_, dIdx) => {
      const dayNum = dIdx + 1
      const dateKey = `${currentYear}-${String(mIdx + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`
      const done = counts.get(dateKey) || 0
      if (done > 0) activeDays++
      const ratio = done / total
      let colorClass = 'bg-secondary/80'
      if (ratio >= 0.8) colorClass = 'bg-emerald-500'
      else if (ratio >= 0.45) colorClass = 'bg-primary/70'
      else if (done > 0) colorClass = 'bg-primary/35'
      return { dateKey, colorClass, tooltip: `${dateKey}: ${done}/${total} hábito(s)` }
    })
    return { index: mIdx, name: name.charAt(0).toUpperCase() + name.slice(1), activeDays, days }
  })
})

const getStreak = (habit: Habit) => calculateHabitStreak(habit.logs)

const handleComplete = async (habit: Habit, event: MouseEvent) => {
  const rect = (event.target as HTMLElement).getBoundingClientRect();
  const x = (rect.left + rect.width / 2) / window.innerWidth;
  const y = (rect.top + rect.height / 2) / window.innerHeight;

  const success = await taskStore.logHabit(habit.id!)
  
  if (success) {
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { x, y },
      colors: ['#10b981', '#fbbf24', '#3b82f6', '#ec4899', '#f87171'],
      ticks: 200,
      gravity: 1.2,
      scalar: 1.2
    });
  }
}

const handleUncomplete = async (habit: Habit) => {
  const ok = await taskStore.unlogHabit(habit.id!)
  if (ok) {
    toast.info(`Hábito "${habit.name}" desmarcado de hoy`)
  } else {
    toast.error('No se pudo desmarcar el hábito')
  }
}

const deleteHabit = async (habit: Habit) => {
  const confirmStore = useConfirmStore()
  if (await confirmStore.ask({
    title: 'Eliminar hábito',
    message: `¿Estás seguro de que deseas eliminar el hábito "${habit.name}" y su historial?`,
    confirmLabel: 'Eliminar',
    destructive: true
  })) {
    await taskStore.deleteHabit(habit.id!)
    toast.success('Hábito eliminado')
  }
}
</script>
