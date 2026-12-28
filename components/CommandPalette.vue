<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="open"
        class="fixed inset-0 z-[120] flex items-start justify-center pt-[12vh] px-4 bg-black/50 backdrop-blur-sm"
        @click.self="close"
      >
        <div
          class="modal-panel w-full max-w-xl rounded-3xl bg-card border border-border/60 shadow-2xl overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Buscador global y comandos"
        >
        <div class="flex items-center gap-3 px-5 py-4 border-b border-border/40">
          <Search class="w-5 h-5 text-muted-foreground shrink-0" />
          <input
            ref="inputRef"
            v-model="query"
            type="text"
            placeholder="Buscar tareas, proyectos, módulos o acciones..."
            class="flex-1 bg-transparent text-sm md:text-base focus:outline-none placeholder:text-muted-foreground"
            @keydown.down.prevent="moveSelection(1)"
            @keydown.up.prevent="moveSelection(-1)"
            @keydown.enter.prevent="executeSelected"
            @keydown.esc.prevent="close"
          />
          <kbd class="hidden sm:inline-flex items-center px-2 py-0.5 text-[10px] font-mono rounded-md bg-secondary text-muted-foreground border border-border/50">
            ESC
          </kbd>
        </div>

        <div class="max-h-[60vh] overflow-y-auto p-2 space-y-3">
          <div v-if="flatResults.length === 0" class="py-10 text-center text-sm text-muted-foreground">
            Sin resultados para "{{ query }}"
          </div>

          <div v-for="group in groupedResults" :key="group.label" class="space-y-1">
            <p class="px-3 pt-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              {{ group.label }}
            </p>
            <button
              v-for="item in group.items"
              :key="item.id"
              type="button"
              @mouseenter="selectedIndex = item.flatIdx"
              @click="item.action()"
              class="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-colors cursor-pointer"
              :class="selectedIndex === item.flatIdx ? 'bg-primary/15 text-primary' : 'text-foreground hover:bg-secondary/60'"
            >
              <div class="flex items-center gap-3 min-w-0">
                <component :is="item.icon" class="w-4 h-4 shrink-0 opacity-80" />
                <div class="min-w-0">
                  <span class="font-medium truncate block">{{ item.title }}</span>
                  <span v-if="item.subtitle" class="text-[11px] text-muted-foreground truncate block">
                    {{ item.subtitle }}
                  </span>
                </div>
              </div>
              <span v-if="item.badge" class="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground shrink-0">
                {{ item.badge }}
              </span>
            </button>
          </div>
        </div>

        <div class="flex items-center justify-between px-4 py-2.5 border-t border-border/40 bg-secondary/20 text-[11px] text-muted-foreground">
          <span>↑↓ navegar · Enter abrir</span>
          <span class="font-mono">Ctrl+K / ⌘K</span>
        </div>
      </div>
    </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import {
  Search,
  LayoutDashboard,
  Sunrise,
  CheckSquare,
  Target,
  Activity,
  TrendingUp,
  Car,
  BarChart3,
  Compass,
  Plus,
  Sparkles,
  SunMoon,
  Folder,
  CircleDot,
  CalendarClock,
  FolderLock
} from 'lucide-vue-next'
import { useTaskStore } from '~/stores/tasks'
import { useAuthStore } from '~/stores/auth'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'toggle-theme'): void
}>()

const router = useRouter()
const taskStore = useTaskStore()
const authStore = useAuthStore()

const query = ref('')
const selectedIndex = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)

const close = () => emit('update:open', false)

watch(() => props.open, async (isOpen) => {
  if (isOpen) {
    query.value = ''
    selectedIndex.value = 0
    if (taskStore.tasks.length === 0) taskStore.fetchTasks()
    if (taskStore.projects.length === 0) taskStore.fetchProjects()
    if (taskStore.goals.length === 0) taskStore.fetchGoals()
    if (taskStore.habits.length === 0) taskStore.fetchHabits()
    if (authStore.isPremium && taskStore.vaultDocuments.length === 0) taskStore.fetchVaultDocuments()
    await nextTick()
    inputRef.value?.focus()
  }
})

interface PaletteItem {
  id: string
  group: string
  title: string
  subtitle?: string
  badge?: string
  icon: any
  action: () => void
  flatIdx?: number
}

const navAndActions = computed<PaletteItem[]>(() => {
  const items: PaletteItem[] = [
    { id: 'act-task', group: 'Acciones rápidas', title: 'Nueva tarea', subtitle: 'Abrir formulario en Actividades', badge: '+ Crear', icon: Plus, action: () => { router.push('/taskman/activities?action=new'); close() } },
    { id: 'act-expense', group: 'Acciones rápidas', title: 'Nuevo gasto o ingreso', subtitle: 'Registrar movimiento en Wallet', icon: TrendingUp, action: () => { router.push('/taskman/wallet?action=new_transaction'); close() } },
    { id: 'act-habit', group: 'Acciones rápidas', title: 'Nuevo hábito', subtitle: 'Seguimiento diario', icon: Activity, action: () => { router.push('/taskman/habits?action=new'); close() } },
    { id: 'act-theme', group: 'Acciones rápidas', title: 'Cambiar tema (Claro / Oscuro)', subtitle: 'Transición circular', icon: SunMoon, action: () => { emit('toggle-theme'); close() } },
  ]
  if (authStore.isPremium) {
    items.splice(1, 0,
      { id: 'act-timeline', group: 'Acciones rápidas', title: 'Abrir Timeline del día', subtitle: 'Arrastra bloques horarios y dependencias', icon: CalendarClock, action: () => { router.push('/taskman/activities?view=timeline'); close() } },
      { id: 'act-vault', group: 'Acciones rápidas', title: 'Subir documento a Bóveda', subtitle: 'Pólizas, contratos, garantías (R2)', icon: FolderLock, action: () => { router.push('/taskman/vault?action=new'); close() } },
    )
  }
  if (authStore.isAdmin) {
    items.splice(2, 0,
      { id: 'act-braindump', group: 'Acciones rápidas', title: 'Vacía tu cabeza (Brain Dump)', subtitle: 'Clasificar notas con IA / Alena', badge: 'Admin', icon: Sparkles, action: () => { router.push('/taskman?action=braindump'); close() } },
    )
  }
  items.push(
    { id: 'nav-home', group: 'Navegación', title: 'Dashboard', icon: LayoutDashboard, action: () => { router.push('/taskman'); close() } },
    { id: 'nav-briefing', group: 'Navegación', title: 'Briefing Diario', icon: Sunrise, action: () => { router.push('/taskman/briefing'); close() } },
    { id: 'nav-activities', group: 'Navegación', title: 'Actividades', icon: CheckSquare, action: () => { router.push('/taskman/activities'); close() } },
    { id: 'nav-projects', group: 'Navegación', title: 'Proyectos y Metas', icon: Target, action: () => { router.push('/taskman/projects'); close() } },
    { id: 'nav-habits', group: 'Navegación', title: 'Hábitos', icon: Activity, action: () => { router.push('/taskman/habits'); close() } },
  )
  if (authStore.isPremium) {
    items.push(
      { id: 'nav-reports', group: 'Navegación', title: 'Reportes', subtitle: 'Horas, cumplimiento y burn por proyecto', icon: BarChart3, action: () => { router.push('/taskman/reports'); close() } },
      { id: 'nav-life', group: 'Navegación', title: 'Mi Vida', subtitle: 'Rueda de la Vida y mapa anual', icon: Compass, action: () => { router.push('/taskman/life'); close() } },
      { id: 'nav-vault', group: 'Navegación', title: 'Bóveda Documental', subtitle: 'Segundo cerebro y vencimientos', icon: FolderLock, action: () => { router.push('/taskman/vault'); close() } },
    )
  }
  items.push(
    { id: 'nav-wallet', group: 'Navegación', title: 'Wallet & Finanzas', icon: TrendingUp, action: () => { router.push('/taskman/wallet'); close() } },
    { id: 'nav-garage', group: 'Navegación', title: 'Garage', icon: Car, action: () => { router.push('/taskman/garage'); close() } },
  )
  return items
})

const dynamicItems = computed<PaletteItem[]>(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return []

  const items: PaletteItem[] = []
  for (const t of taskStore.tasks.slice(0, 60)) {
    if (t.title.toLowerCase().includes(q) || (t.category || '').toLowerCase().includes(q)) {
      items.push({
        id: `task-${t.id}`,
        group: 'Tareas',
        title: t.title,
        subtitle: t.category || (t.status === 'completed' ? 'Completada' : 'Pendiente'),
        badge: t.priority === 'high' ? 'Alta' : undefined,
        icon: CheckSquare,
        action: () => { router.push('/taskman/activities'); close() }
      })
    }
  }
  for (const p of taskStore.projects) {
    if (p.name.toLowerCase().includes(q)) {
      items.push({
        id: `proj-${p.id}`,
        group: 'Proyectos',
        title: p.name,
        subtitle: p.status,
        icon: Folder,
        action: () => { router.push('/taskman/projects'); close() }
      })
    }
  }
  for (const g of taskStore.goals) {
    if (g.name.toLowerCase().includes(q)) {
      items.push({
        id: `goal-${g.id}`,
        group: 'Metas',
        title: g.name,
        subtitle: g.domain === 'life' ? 'Vida' : 'Trabajo',
        icon: CircleDot,
        action: () => { router.push('/taskman/projects'); close() }
      })
    }
  }
  for (const h of taskStore.habits) {
    if (h.name.toLowerCase().includes(q)) {
      items.push({
        id: `habit-${h.id}`,
        group: 'Hábitos',
        title: h.name,
        icon: Activity,
        action: () => { router.push('/taskman/habits'); close() }
      })
    }
  }
  if (authStore.isPremium) {
    for (const d of taskStore.vaultDocuments) {
      const matchTags = (d.tags || []).some(t => t.toLowerCase().includes(q))
      if (d.title.toLowerCase().includes(q) || d.category.toLowerCase().includes(q) || matchTags) {
        items.push({
          id: `vault-${d.id}`,
          group: 'Bóveda',
          title: d.title,
          subtitle: d.expiresAt ? `Vence: ${d.expiresAt}` : d.category,
          badge: d.daysUntilExpiry !== null && d.daysUntilExpiry !== undefined && d.daysUntilExpiry <= 30 ? `${d.daysUntilExpiry}d` : undefined,
          icon: FolderLock,
          action: () => { router.push('/taskman/vault'); close() }
        })
      }
    }
  }
  return items.slice(0, 18)
})

const flatResults = computed(() => {
  const q = query.value.trim().toLowerCase()
  const base = q
    ? navAndActions.value.filter(i =>
        i.title.toLowerCase().includes(q) || (i.subtitle || '').toLowerCase().includes(q)
      )
    : navAndActions.value
  return [...base, ...dynamicItems.value].map((item, idx) => ({ ...item, flatIdx: idx }))
})

const groupedResults = computed(() => {
  const groups: Array<{ label: string; items: PaletteItem[] }> = []
  for (const item of flatResults.value) {
    let g = groups.find(x => x.label === item.group)
    if (!g) {
      g = { label: item.group, items: [] }
      groups.push(g)
    }
    g.items.push(item)
  }
  return groups
})

watch(query, () => { selectedIndex.value = 0 })

const moveSelection = (delta: number) => {
  if (flatResults.value.length === 0) return
  selectedIndex.value = (selectedIndex.value + delta + flatResults.value.length) % flatResults.value.length
}

const executeSelected = () => {
  const item = flatResults.value[selectedIndex.value]
  if (item) item.action()
}
</script>
