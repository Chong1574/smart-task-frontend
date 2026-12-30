<template>
  <div v-if="accounts.length > 0" class="bg-card border border-border/40 rounded-3xl p-5 shadow-sm">
    <div class="flex items-center justify-between gap-2 mb-3">
      <div>
        <h3 class="font-bold text-sm md:text-base">Mapa de Cuentas Conectadas</h3>
        <p class="text-[11px] text-muted-foreground">Haz clic en cualquier cuenta para ver su historial.</p>
      </div>
      <button
        type="button"
        @click="expanded = !expanded"
        class="text-xs font-medium text-primary hover:underline cursor-pointer"
      >
        {{ expanded ? 'Ocultar mapa' : 'Ver mapa' }}
      </button>
    </div>

    <div v-if="expanded" class="w-full overflow-x-auto">
      <svg viewBox="0 0 640 240" class="w-full max-w-3xl mx-auto h-auto select-none">
        <!-- Conexiones curvas desde el centro -->
        <path
          v-for="node in nodes"
          :key="'line-' + node.id"
          :d="`M 320 120 Q ${(320 + node.x) / 2} ${node.y < 120 ? node.y : 120} ${node.x} ${node.y}`"
          fill="none"
          :stroke="node.isDebt ? '#ef4444' : '#10b981'"
          stroke-opacity="0.35"
          stroke-width="2"
        />

        <!-- Nodo central Patrimonio Neto -->
        <circle cx="320" cy="120" r="46" class="fill-stone-900 dark:fill-stone-800 stroke-emerald-500/60" stroke-width="2.5" />
        <text x="320" y="109" text-anchor="middle" class="fill-emerald-400 text-[10px] font-bold uppercase tracking-wider">Patrimonio</text>
        <text x="320" y="129" text-anchor="middle" class="fill-white text-[13px] font-bold font-mono">{{ shortMoney(totalBalance) }}</text>

        <!-- Nodos de cuenta -->
        <g
          v-for="node in nodes"
          :key="'node-' + node.id"
          class="cursor-pointer transition-opacity hover:opacity-85"
          @click="emit('select-account', node.raw)"
        >
          <rect
            :x="node.x - 68"
            :y="node.y - 24"
            width="136"
            height="48"
            rx="14"
            class="fill-background stroke-border"
            :stroke="node.isDebt ? '#ef4444' : '#10b981'"
            stroke-opacity="0.55"
            stroke-width="1.5"
          />
          <text :x="node.x" :y="node.y - 5" text-anchor="middle" class="fill-foreground text-[11px] font-semibold">
            {{ node.shortName }}
          </text>
          <text
            :x="node.x"
            :y="node.y + 12"
            text-anchor="middle"
            class="text-[10px] font-mono font-bold"
            :fill="node.balance < 0 ? '#ef4444' : '#10b981'"
          >
            {{ node.balance < 0 ? '-' : '' }}{{ shortMoney(Math.abs(node.balance)) }}
          </text>
        </g>
      </svg>
      <p v-if="accounts.length > 8" class="text-[10px] text-muted-foreground text-center mt-1">
        Mostrando 8 principales de {{ accounts.length }} cuentas
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{
  accounts: any[]
  totalBalance: number
}>()

const emit = defineEmits<{
  (e: 'select-account', account: any): void
}>()

const expanded = ref(props.accounts.length >= 2)

const shortMoney = (val: number) => {
  const n = Number(val) || 0
  if (Math.abs(n) >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (Math.abs(n) >= 10_000) return `$${(n / 1_000).toFixed(1)}k`
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n)
}

const SLOTS: Array<{ x: number; y: number }> = [
  { x: 105, y: 45 },
  { x: 535, y: 45 },
  { x: 85, y: 120 },
  { x: 555, y: 120 },
  { x: 105, y: 195 },
  { x: 535, y: 195 },
  { x: 230, y: 32 },
  { x: 410, y: 208 },
]

const nodes = computed(() =>
  [...props.accounts]
    .sort((a, b) => Math.abs(Number(b.balance) || 0) - Math.abs(Number(a.balance) || 0))
    .slice(0, 8)
    .map((acc, idx) => {
      const pos = SLOTS[idx] || { x: 105, y: 45 }
      const isDebt = acc.type === 'loan' || (acc.type === 'card' && acc.sub_type === 'credit')
      const rawName = String(acc.name || 'Cuenta')
      return {
        id: acc.id ?? idx,
        raw: acc,
        x: pos.x,
        y: pos.y,
        shortName: rawName.length > 16 ? rawName.slice(0, 15) + '…' : rawName,
        balance: Number(acc.balance) || 0,
        isDebt,
      }
    })
)
</script>
