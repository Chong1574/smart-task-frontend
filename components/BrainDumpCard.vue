<template>
  <div class="bg-card/80 backdrop-blur-xl border border-border/50 rounded-3xl shadow-sm" :class="compact ? 'p-4 md:p-5' : 'p-6 md:p-8'">
    <div class="flex items-start justify-between gap-3 mb-3">
      <div>
        <h3 class="font-serif font-bold flex items-center gap-2" :class="compact ? 'text-base md:text-lg' : 'text-xl'">
          <Sparkles class="w-5 h-5 text-primary shrink-0" />
          Vacía tu cabeza
        </h3>
        <p class="text-xs text-muted-foreground mt-0.5">
          Una cosa por línea. Lo separo entre automatizaciones (Alena), tareas personales y gastos.
        </p>
      </div>
      <span v-if="engineLabel" class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 shrink-0">
        {{ engineLabel }}
      </span>
    </div>

    <!-- Paso 1: Captura -->
    <div v-if="stage === 'input'" class="space-y-3">
      <textarea
        v-model="rawText"
        :rows="compact ? 4 : 5"
        placeholder="Ej.&#10;Contestar tres cotizaciones&#10;Preparar el post del lunes&#10;Pagué $420 de gasolina&#10;Comprar flores el jueves 6:30 pm"
        class="w-full rounded-2xl border border-border/60 bg-background/70 px-4 py-3 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none resize-none"
      ></textarea>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          @click="fillExample"
          class="text-xs text-muted-foreground hover:text-primary transition-colors cursor-pointer"
        >
          Probar ejemplo
        </button>
        <button
          type="button"
          @click="analyze"
          :disabled="analyzing || !rawText.trim()"
          class="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:opacity-95 disabled:opacity-50 transition-all inline-flex items-center gap-2 cursor-pointer"
        >
          <span>{{ analyzing ? 'Ordenando...' : 'Ordenar →' }}</span>
        </button>
      </div>
    </div>

    <!-- Paso 2: Revisión y aplicación -->
    <div v-else class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-secondary/40 border border-border/40 text-xs">
        <span class="font-semibold text-foreground">
          {{ summaryText }}
        </span>
        <button
          type="button"
          @click="reset"
          class="text-muted-foreground hover:text-foreground underline underline-offset-2 cursor-pointer"
        >
          Vaciar otra vez
        </button>
      </div>

      <div v-if="hasExpenseItems && financeStore.accounts.length > 0" class="flex items-center gap-2 text-xs">
        <span class="text-muted-foreground shrink-0">Cuenta para movimientos:</span>
        <select
          v-model="selectedAccountId"
          class="rounded-xl border border-border/60 bg-background px-2.5 py-1 text-xs focus:ring-2 focus:ring-primary/50 focus:outline-none"
        >
          <option v-for="acc in financeStore.accounts" :key="acc.id" :value="acc.id">
            {{ acc.name }}
          </option>
        </select>
      </div>

      <!-- Chequeo de calidad previo (La IA propone, tú decides) -->
      <div v-if="qualityChecks.length > 0" class="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-3 space-y-2 text-xs">
        <p class="font-bold text-[11px] uppercase tracking-wider text-amber-600 dark:text-amber-400">
          Chequeo rápido
        </p>
        <div
          v-for="chk in qualityChecks"
          :key="chk.id"
          class="flex items-center justify-between gap-2"
        >
          <span class="text-foreground/90">{{ chk.message }}</span>
          <button
            v-if="chk.actionLabel && chk.onAction"
            type="button"
            @click="chk.onAction()"
            class="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-bold text-[10px] transition-colors cursor-pointer shrink-0"
          >
            {{ chk.actionLabel }}
          </button>
        </div>
      </div>

      <div class="space-y-2 max-h-64 overflow-y-auto pr-1">
        <label
          v-for="(item, idx) in parsedItems"
          :key="idx"
          class="stagger-item flex items-start gap-3 p-3 rounded-2xl border border-border/40 bg-background/60 hover:border-primary/40 transition-colors cursor-pointer"
          :style="{ '--stagger-idx': idx }"
        >
          <input
            v-model="item.selected"
            type="checkbox"
            class="mt-1 w-4 h-4 rounded text-primary focus:ring-primary"
          />
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-1.5 mb-0.5">
              <span
                class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border"
                :class="badgeClass(item.kind)"
              >
                {{ item.kind === 'automation' ? (item.agentLabel || 'Alena') : item.kind === 'expense' ? (item.transactionType === 'income' ? 'Ingreso' : 'Gasto') : 'Tarea' }}
              </span>
              <span v-if="item.amount" class="text-[11px] font-mono font-bold" :class="item.transactionType === 'income' ? 'text-emerald-500' : 'text-destructive'">
                {{ item.transactionType === 'income' ? '+' : '-' }}${{ Number(item.amount).toLocaleString('es-MX') }}
              </span>
              <span v-if="item.timeLabel" class="text-[10px] text-primary font-medium">
                {{ item.timeLabel }}
              </span>
              <span v-if="item.durationMinutes && item.kind === 'task'" class="text-[10px] text-muted-foreground font-mono">
                {{ item.durationMinutes }}m
              </span>
            </div>
            <p class="text-sm font-medium text-foreground truncate">{{ item.title }}</p>
            <p v-if="item.category" class="text-[11px] text-muted-foreground">{{ item.category }}</p>
          </div>
        </label>
      </div>

      <div class="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          @click="reset"
          class="px-4 py-2 rounded-xl text-xs font-medium text-muted-foreground hover:bg-secondary cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="button"
          @click="applySelected"
          :disabled="applying || selectedCount === 0"
          class="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:opacity-95 disabled:opacity-50 cursor-pointer"
        >
          {{ applying ? 'Aplicando...' : `Aplicar seleccionados (${selectedCount})` }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Sparkles } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import api from '~/utils/api'
import { useTaskStore } from '~/stores/tasks'
import { useFinanceStore } from '~/stores/finance'

defineProps<{ compact?: boolean }>()
const emit = defineEmits<{ (e: 'applied'): void }>()

const taskStore = useTaskStore()
const financeStore = useFinanceStore()

interface ParsedItem {
  selected: boolean
  kind: 'automation' | 'task' | 'expense'
  rawLine: string
  title: string
  agentLabel?: string
  priority?: 'high' | 'medium' | 'low'
  durationMinutes?: number
  deadline?: string | null
  autoDistribute?: boolean
  projectId?: number | null
  category?: string
  amount?: number
  transactionType?: 'expense' | 'income'
  timeLabel?: string
}

const stage = ref<'input' | 'review'>('input')
const rawText = ref('')
const analyzing = ref(false)
const applying = ref(false)
const engine = ref<'ollama' | 'deterministic' | null>(null)
const parsedItems = ref<ParsedItem[]>([])
const selectedAccountId = ref<number | null>(null)

onMounted(async () => {
  if (financeStore.accounts.length === 0) {
    await financeStore.fetchAccounts().catch(() => {})
  }
  if (financeStore.accounts.length > 0 && !selectedAccountId.value) {
    selectedAccountId.value = financeStore.accounts[0].id ?? null
  }
})

const engineLabel = computed(() => {
  if (!engine.value) return ''
  return engine.value === 'ollama' ? 'Alena IA' : 'Clasificador local'
})

const hasExpenseItems = computed(() => parsedItems.value.some(i => i.kind === 'expense'))
const selectedCount = computed(() => parsedItems.value.filter(i => i.selected).length)

const normTitle = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()

const duplicateIndexes = computed(() => {
  const pendingTitles = new Set(
    taskStore.tasks.filter(t => t.status === 'pending').map(t => normTitle(t.title))
  )
  const idxs: number[] = []
  parsedItems.value.forEach((item, idx) => {
    if (item.selected && item.kind === 'task' && pendingTitles.has(normTitle(item.title))) {
      idxs.push(idx)
    }
  })
  return idxs
})

const undatedTaskIndexes = computed(() => {
  const idxs: number[] = []
  parsedItems.value.forEach((item, idx) => {
    if (item.selected && item.kind === 'task' && !item.deadline && !item.projectId) {
      idxs.push(idx)
    }
  })
  return idxs
})

const qualityChecks = computed(() => {
  const checks: Array<{ id: string; message: string; actionLabel?: string; onAction?: () => void }> = []
  if (duplicateIndexes.value.length > 0) {
    checks.push({
      id: 'dups',
      message: `${duplicateIndexes.value.length} tarea(s) ya existen en pendientes.`,
      actionLabel: 'Desmarcar',
      onAction: () => {
        for (const i of duplicateIndexes.value) parsedItems.value[i].selected = false
      }
    })
  }
  if (undatedTaskIndexes.value.length > 0) {
    checks.push({
      id: 'undated',
      message: `${undatedTaskIndexes.value.length} tarea(s) sin fecha ni proyecto.`,
      actionLabel: '+ Fecha hoy',
      onAction: () => {
        const endToday = new Date()
        endToday.setHours(21, 0, 0, 0)
        for (const i of undatedTaskIndexes.value) {
          parsedItems.value[i].deadline = endToday.toISOString()
          parsedItems.value[i].autoDistribute = true
          parsedItems.value[i].timeLabel = 'Hoy · 21:00'
        }
      }
    })
  }
  if (hasExpenseItems.value && financeStore.accounts.length === 0) {
    checks.push({
      id: 'no-acc',
      message: 'Detecté movimientos pero aún no tienes cuentas en Wallet.',
    })
  }
  return checks
})

const summaryText = computed(() => {
  const auto = parsedItems.value.filter(i => i.kind === 'automation').length
  const task = parsedItems.value.filter(i => i.kind === 'task').length
  const exp = parsedItems.value.filter(i => i.kind === 'expense').length
  return `${auto} para Alena · ${task} para ti · ${exp} movimiento(s)`
})

const badgeClass = (kind: string) => {
  if (kind === 'automation') return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25'
  if (kind === 'expense') return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
  return 'bg-primary/10 text-primary border-primary/25'
}

const fillExample = () => {
  rawText.value = [
    'Contestar tres cotizaciones pendientes',
    'Preparar el post del lunes para instagram',
    'Pagué $420 de gasolina',
    'Comprar flores el jueves 6:30 pm 30 min'
  ].join('\n')
}

const analyze = async () => {
  if (!rawText.value.trim()) return
  analyzing.value = true
  try {
    const res = await api.post('/ai/triage', {
      text: rawText.value,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Mexico_City'
    })
    if (res.data?.success && res.data.data?.items) {
      engine.value = res.data.data.engine
      parsedItems.value = res.data.data.items.map((item: any) => ({ ...item, selected: true }))
      stage.value = 'review'
      if (!selectedAccountId.value && financeStore.accounts.length > 0) {
        selectedAccountId.value = financeStore.accounts[0].id ?? null
      }
    }
  } catch (err: any) {
    toast.error(err.response?.data?.message || 'No se pudo clasificar tus notas')
  } finally {
    analyzing.value = false
  }
}

const applySelected = async () => {
  const chosen = parsedItems.value.filter(i => i.selected)
  if (chosen.length === 0) return

  applying.value = true
  let okTasks = 0
  let okAuto = 0
  let okTx = 0

  try {
    for (const item of chosen) {
      if (item.kind === 'automation') {
        const res = await api.post('/ai/triage/dispatch-automation', {
          title: item.title,
          agentLabel: item.agentLabel || 'Alena · Operaciones',
          rawLine: item.rawLine
        })
        if (res.data?.success) okAuto++
      } else if (item.kind === 'expense') {
        if (!selectedAccountId.value || !item.amount) {
          toast.info(`Gasto omitido "${item.title}": selecciona una cuenta en Wallet`)
          continue
        }
        const ok = await financeStore.addTransaction({
          accountId: selectedAccountId.value,
          type: item.transactionType || 'expense',
          amount: item.amount,
          category: item.category || 'General',
          description: item.title,
          date: new Date().toISOString()
        } as any)
        if (ok) okTx++
      } else {
        const ok = await taskStore.addTask({
          title: item.title,
          duration_minutes: item.durationMinutes || 30,
          deadline: item.deadline || undefined,
          auto_distribute: Boolean(item.autoDistribute && item.deadline),
          priority: item.priority || 'medium',
          projectId: item.projectId || undefined,
          category: item.category || 'Personal',
          status: 'pending'
        })
        if (ok) okTasks++
      }
    }

    await taskStore.fetchTasks()
    toast.success(`Listo: ${okAuto} automatización(es), ${okTasks} tarea(s), ${okTx} movimiento(s)`)
    reset()
    emit('applied')
  } catch (err: any) {
    toast.error(err.response?.data?.message || 'Error al aplicar los elementos')
  } finally {
    applying.value = false
  }
}

const reset = () => {
  stage.value = 'input'
  rawText.value = ''
  parsedItems.value = []
  engine.value = null
}
</script>
