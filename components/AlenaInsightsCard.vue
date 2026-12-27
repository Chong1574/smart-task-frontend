<template>
  <div class="bg-card border border-border/40 rounded-3xl shadow-sm" :class="compact ? 'p-4' : 'p-6'">
    <div class="flex items-center justify-between gap-2 mb-3">
      <div class="flex items-center gap-2 min-w-0">
        <div class="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
          <Sparkles class="w-4 h-4" />
        </div>
        <div class="min-w-0">
          <h3 class="font-bold text-sm md:text-base truncate">Qué notó Alena</h3>
          <p class="text-[11px] text-muted-foreground truncate">Alena señala prioridades. Tú decides.</p>
        </div>
      </div>
      <span
        v-if="visibleInsights.length > 0"
        class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 shrink-0 font-mono"
      >
        {{ visibleInsights.length }}
      </span>
    </div>

    <div v-if="visibleInsights.length === 0" class="py-5 text-center text-xs text-muted-foreground bg-secondary/20 rounded-2xl border border-dashed border-border/40">
      Todo en orden por hoy. Sin alertas pendientes.
    </div>

    <div v-else class="space-y-2.5">
      <div
        v-for="(item, idx) in visibleInsights"
        :key="item.id"
        class="stagger-item p-3 rounded-2xl border bg-secondary/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        :class="severityBorder(item.severity)"
        :style="{ '--stagger-idx': idx }"
      >
        <div class="flex items-start gap-2.5 min-w-0">
          <component :is="item.icon" class="w-4 h-4 shrink-0 mt-0.5" :class="severityIconColor(item.severity)" />
          <div class="min-w-0">
            <p class="text-xs font-bold text-foreground">{{ item.title }}</p>
            <p class="text-[11px] text-muted-foreground mt-0.5">{{ item.detail }}</p>
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0 justify-end">
          <button
            type="button"
            @click="actOn(item)"
            class="px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-[11px] font-bold hover:opacity-90 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
          >
            {{ item.actionLabel }}
          </button>
          <button
            type="button"
            @click="dismiss(item.id)"
            class="px-2.5 py-1.5 rounded-xl bg-secondary hover:bg-secondary/80 text-muted-foreground hover:text-foreground text-[11px] font-medium transition-colors cursor-pointer"
          >
            Descartar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Sparkles, AlertTriangle, Wallet, FolderLock, Compass, CalendarClock } from 'lucide-vue-next'
import { useTaskStore } from '~/stores/tasks'
import { useFinanceStore } from '~/stores/finance'
import { getLocalTodayStr } from '~/utils/date'

defineProps<{ compact?: boolean }>()

const router = useRouter()
const taskStore = useTaskStore()
const financeStore = useFinanceStore()

interface Insight {
  id: string
  severity: 'high' | 'medium' | 'info'
  icon: any
  title: string
  detail: string
  actionLabel: string
  route: string
}

const DISMISS_KEY = 'taskman_dismissed_insights_v1'
const dismissedIds = ref<string[]>([])

onMounted(() => {
  if (typeof window === 'undefined') return
  try {
    const raw = localStorage.getItem(DISMISS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as { date: string; ids: string[] }
      if (parsed.date === getLocalTodayStr() && Array.isArray(parsed.ids)) {
        dismissedIds.value = parsed.ids
      }
    }
  } catch {}
})

const dismiss = (id: string) => {
  if (!dismissedIds.value.includes(id)) {
    dismissedIds.value.push(id)
    if (typeof window !== 'undefined') {
      localStorage.setItem(DISMISS_KEY, JSON.stringify({
        date: getLocalTodayStr(),
        ids: dismissedIds.value,
      }))
    }
  }
}

const rawInsights = computed<Insight[]>(() => {
  const list: Insight[] = []
  const nowMs = Date.now()

  // 1. Tareas de prioridad alta vencidas o sin bloque
  const overdueHigh = taskStore.tasks.filter(
    t => t.status === 'pending' && t.priority === 'high' && t.deadline && new Date(t.deadline).getTime() < nowMs
  )
  if (overdueHigh.length > 0) {
    list.push({
      id: `overdue-high-${overdueHigh.length}`,
      severity: 'high',
      icon: AlertTriangle,
      title: `${overdueHigh.length} tarea(s) crítica(s) vencida(s)`,
      detail: overdueHigh[0].title,
      actionLabel: 'Reagendar',
      route: '/taskman/activities?view=timeline',
    })
  }

  const unscheduledHigh = taskStore.tasks.filter(
    t => t.status === 'pending' && t.priority === 'high' && (!t.blocks || t.blocks.length === 0)
  )
  if (unscheduledHigh.length > 0 && overdueHigh.length === 0) {
    list.push({
      id: `unsched-high-${unscheduledHigh.length}`,
      severity: 'medium',
      icon: CalendarClock,
      title: `${unscheduledHigh.length} prioridad(es) alta(s) sin bloque`,
      detail: `Ejemplo: ${unscheduledHigh[0].title}`,
      actionLabel: 'Agendar',
      route: '/taskman/activities?view=timeline',
    })
  }

  // 2. Liquidez vs pagos de próximos 7 días
  const liquidAccounts = financeStore.accounts.filter(
    acc => acc.type !== 'loan' && !(acc.type === 'card' && acc.sub_type === 'credit')
  )
  const liquidBalance = liquidAccounts.reduce((s, a) => s + (Number(a.balance) || 0), 0)
  const due7d = financeStore.upcomingPayments
    .filter(p => p.type !== 'Ingreso' && p.daysRemaining >= 0 && p.daysRemaining <= 7)
    .reduce((s, p) => s + (Number(p.amount) || 0), 0)
  if (due7d > liquidBalance && due7d > 0) {
    const gap = Math.round(due7d - liquidBalance).toLocaleString('es-MX')
    list.push({
      id: `cashflow-gap-${Math.round(due7d - liquidBalance)}`,
      severity: 'high',
      icon: Wallet,
      title: 'Déficit de liquidez a 7 días',
      detail: `Faltan $${gap} MXN para cubrir pagos próximos.`,
      actionLabel: 'Ver Wallet',
      route: '/taskman/wallet',
    })
  }

  // 3. Documentos en Bóveda vencidos o por vencer en ≤30 días
  const expiringDocs = taskStore.vaultDocuments.filter(
    d => d.daysUntilExpiry !== null && d.daysUntilExpiry !== undefined && d.daysUntilExpiry <= 30
  )
  if (expiringDocs.length > 0) {
    const first = [...expiringDocs].sort((a, b) => (a.daysUntilExpiry ?? 999) - (b.daysUntilExpiry ?? 999))[0]
    const label = (first.daysUntilExpiry ?? 0) < 0
      ? `${first.title} está vencido`
      : `${first.title} vence en ${first.daysUntilExpiry}d`
    list.push({
      id: `vault-exp-${first.id}-${first.daysUntilExpiry}`,
      severity: (first.daysUntilExpiry ?? 0) <= 7 ? 'high' : 'medium',
      icon: FolderLock,
      title: `${expiringDocs.length} documento(s) por atender en Bóveda`,
      detail: label,
      actionLabel: 'Abrir Bóveda',
      route: '/taskman/vault',
    })
  }

  // 4. Área más baja de la Rueda de la Vida (si <= 5)
  const latestLife = taskStore.lifeAssessments[0]
  if (latestLife?.scores) {
    const entries = Object.entries(latestLife.scores) as Array<[string, number]>
    entries.sort((a, b) => a[1] - b[1])
    if (entries.length > 0 && entries[0][1] <= 5) {
      const [area, score] = entries[0]
      list.push({
        id: `life-low-${area}-${score}`,
        severity: 'info',
        icon: Compass,
        title: `Tu área más baja es ${area} (${score}/10)`,
        detail: 'Dedícale un bloque esta semana para recuperar balance.',
        actionLabel: 'Ir a Mi Vida',
        route: '/taskman/life',
      })
    }
  }

  return list
})

const visibleInsights = computed(() =>
  rawInsights.value.filter(i => !dismissedIds.value.includes(i.id))
)

const severityBorder = (s: string) => {
  if (s === 'high') return 'border-destructive/40 bg-destructive/5'
  if (s === 'medium') return 'border-amber-500/40 bg-amber-500/5'
  return 'border-border/50'
}

const severityIconColor = (s: string) => {
  if (s === 'high') return 'text-destructive'
  if (s === 'medium') return 'text-amber-500'
  return 'text-primary'
}

const actOn = (item: Insight) => {
  router.push(item.route)
}
</script>
