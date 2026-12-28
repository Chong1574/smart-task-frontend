<template>
  <PremiumGate
    v-if="!authStore.isPremium"
    title="Bóveda Documental (R2)"
    description="El almacenamiento privado de pólizas, contratos, garantías y alertas de vencimiento está disponible en Plan Premium."
  />
  <div v-else class="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300 max-w-6xl mx-auto">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-serif font-bold">Bóveda Documental</h1>
        <p class="text-muted-foreground">Tu segundo cerebro privado en Cloudflare R2: pólizas, contratos, garantías y vencimientos.</p>
      </div>
      <button
        type="button"
        @click="openNewDoc"
        class="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-bold shadow-sm hover:opacity-95 active:scale-[0.97] transition-all inline-flex items-center gap-2 cursor-pointer"
      >
        <Plus class="w-4 h-4" />
        Nuevo documento
      </button>
    </div>

    <!-- KPI resumen -->
    <div class="grid grid-cols-3 gap-3 md:gap-4">
      <div class="stagger-item bg-card border border-border/40 rounded-2xl p-4 shadow-xs" style="--stagger-idx: 0">
        <span class="text-xs text-muted-foreground block">Total guardados</span>
        <p class="text-2xl font-bold font-mono tabular-nums mt-1">{{ taskStore.vaultDocuments.length }}</p>
      </div>
      <div class="stagger-item bg-card border border-amber-500/30 rounded-2xl p-4 shadow-xs" style="--stagger-idx: 1">
        <span class="text-xs text-amber-600 dark:text-amber-400 block">Por vencer (≤30d)</span>
        <p class="text-2xl font-bold font-mono text-amber-500 tabular-nums mt-1">{{ expiringSoonCount }}</p>
      </div>
      <div class="stagger-item bg-card border border-destructive/30 rounded-2xl p-4 shadow-xs" style="--stagger-idx: 2">
        <span class="text-xs text-destructive block">Vencidos</span>
        <p class="text-2xl font-bold font-mono text-destructive tabular-nums mt-1">{{ expiredCount }}</p>
      </div>
    </div>

    <!-- Filtros y buscador -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div class="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
        <button
          v-for="cat in CATEGORY_FILTERS"
          :key="cat.value"
          type="button"
          @click="selectedCategory = cat.value"
          class="px-3 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer shrink-0"
          :class="selectedCategory === cat.value
            ? 'bg-primary text-primary-foreground border-primary'
            : 'bg-card border-border/50 text-muted-foreground hover:text-foreground'"
        >
          {{ cat.label }}
        </button>
      </div>
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Buscar por título o etiqueta..."
        class="rounded-xl border border-border/60 bg-card px-4 py-2 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none md:w-64"
      />
    </div>

    <!-- Grid de documentos -->
    <div v-if="filteredDocs.length === 0" class="bg-card border border-dashed border-border/60 rounded-3xl p-12 text-center space-y-2">
      <FolderLock class="w-10 h-10 text-muted-foreground mx-auto opacity-60" />
      <p class="font-bold text-foreground">Sin documentos aquí todavía</p>
      <p class="text-sm text-muted-foreground">Sube PDFs o fotos de tus pólizas, contratos o recibos importantes.</p>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <article
        v-for="(doc, idx) in filteredDocs"
        :key="doc.id"
        class="stagger-item bg-card border border-border/40 rounded-3xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
        :style="{ '--stagger-idx': idx }"
      >
        <div class="space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <FileText class="w-5 h-5" />
              </div>
              <div class="min-w-0">
                <h3 class="font-bold text-sm leading-snug truncate" :title="doc.title">{{ doc.title }}</h3>
                <span class="text-[11px] text-muted-foreground capitalize">{{ categoryLabel(doc.category) }}</span>
              </div>
            </div>
            <span
              v-if="doc.expiresAt"
              class="text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 whitespace-nowrap"
              :class="expiryBadgeClass(doc.daysUntilExpiry)"
            >
              {{ expiryLabel(doc.daysUntilExpiry) }}
            </span>
          </div>

          <p v-if="doc.notes" class="text-xs text-muted-foreground line-clamp-2">{{ doc.notes }}</p>

          <div class="flex flex-wrap items-center gap-1.5">
            <span v-if="doc.vehicleId" class="text-[10px] px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-500 border border-blue-500/20">
              🚗 {{ vehicleName(doc.vehicleId) }}
            </span>
            <span v-if="doc.fileName" class="text-[10px] px-2 py-0.5 rounded-md bg-secondary text-muted-foreground font-mono truncate max-w-[160px]">
              {{ doc.fileName }}
            </span>
            <span v-for="tag in (doc.tags || []).slice(0, 3)" :key="tag" class="text-[10px] px-2 py-0.5 rounded-md bg-secondary/70 text-foreground/80">
              #{{ tag }}
            </span>
          </div>
        </div>

        <div class="flex items-center justify-between pt-3 border-t border-border/30 gap-2">
          <button
            v-if="doc.fileKey || doc.externalUrl"
            type="button"
            @click="taskStore.openVaultDocument(doc.id!)"
            class="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <ExternalLink class="w-3.5 h-3.5" />
            Abrir / Descargar
          </button>
          <span v-else class="text-[11px] text-muted-foreground">Solo registro</span>

          <div class="flex items-center gap-1">
            <button type="button" @click="openEditDoc(doc)" class="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-secondary cursor-pointer" title="Editar">
              <Pencil class="w-3.5 h-3.5" />
            </button>
            <button type="button" @click="confirmDelete(doc)" class="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-secondary cursor-pointer" title="Eliminar">
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </article>
    </div>

    <!-- Modal Crear / Editar Documento -->
    <Transition name="modal">
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm" @click.self="showModal = false">
        <div class="modal-panel bg-card w-full max-w-lg rounded-3xl p-6 md:p-7 border border-border/50 shadow-2xl max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between mb-5">
            <h2 class="text-xl font-serif font-bold">{{ isEditing ? 'Editar documento' : 'Nuevo documento' }}</h2>
            <button type="button" @click="showModal = false" class="text-muted-foreground hover:text-foreground">✕</button>
          </div>

          <form @submit.prevent="submitDoc" class="space-y-4">
            <div>
              <label class="block text-sm font-medium mb-1">Título</label>
              <input v-model="form.title" required maxlength="160" type="text" placeholder="Ej. Póliza Seguro Civic 2027" class="w-full rounded-xl border border-border bg-background px-4 py-2 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-sm font-medium mb-1">Categoría</label>
                <select v-model="form.category" class="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none">
                  <option v-for="cat in CATEGORY_FILTERS.filter(c => c.value !== 'all')" :key="cat.value" :value="cat.value">{{ cat.label }}</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium mb-1">Vencimiento (opcional)</label>
                <input v-model="form.expiresAt" type="date" class="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none" />
              </div>
            </div>

            <!-- Upload archivo R2 -->
            <div class="space-y-2 p-4 rounded-2xl border border-dashed border-border/70 bg-secondary/20">
              <label class="block text-xs font-bold uppercase tracking-wider text-muted-foreground">Archivo privado (PDF, JPG, PNG, WebP · máx 15 MB)</label>
              <input
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp"
                @change="onFilePicked"
                class="block w-full text-xs text-muted-foreground file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary/15 file:text-primary hover:file:bg-primary/25 cursor-pointer"
              />
              <div v-if="uploadProgress > 0 && uploadProgress < 100" class="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                <div class="h-full bg-primary transition-all duration-150" :style="{ width: `${uploadProgress}%` }"></div>
              </div>
              <p v-if="pickedFileName || form.fileName" class="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono truncate">
                ✓ {{ pickedFileName || form.fileName }}
              </p>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-medium mb-1">Enlace externo (opcional)</label>
                <input v-model="form.externalUrl" type="url" placeholder="https://..." class="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none" />
              </div>
              <div>
                <label class="block text-xs font-medium mb-1">Vehículo (opcional)</label>
                <select v-model="form.vehicleId" class="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none">
                  <option :value="null">Ninguno</option>
                  <option v-for="v in financeStore.vehicles" :key="v.id" :value="v.id">{{ v.name }}</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-xs font-medium mb-1">Etiquetas (separadas por coma)</label>
              <input v-model="tagsInput" type="text" placeholder="seguro, 2027, fiscal" class="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none" />
            </div>

            <div>
              <label class="block text-xs font-medium mb-1">Notas</label>
              <textarea v-model="form.notes" rows="2" placeholder="Número de póliza, teléfono de siniestros..." class="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none"></textarea>
            </div>

            <button
              type="submit"
              :disabled="saving"
              class="w-full bg-primary text-primary-foreground rounded-xl py-3 font-bold hover:opacity-95 active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
            >
              {{ saving ? (uploadProgress > 0 && uploadProgress < 100 ? `Subiendo ${uploadProgress}%...` : 'Guardando...') : (isEditing ? 'Guardar cambios' : 'Guardar en Bóveda') }}
            </button>
          </form>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'taskman' })

import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { FolderLock, FileText, Plus, ExternalLink, Pencil, Trash2 } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { useTaskStore, type VaultDocument } from '~/stores/tasks'
import { useAuthStore } from '~/stores/auth'
import { useFinanceStore } from '~/stores/finance'
import { useConfirmStore } from '~/stores/confirm'

const route = useRoute()
const taskStore = useTaskStore()
const authStore = useAuthStore()
const financeStore = useFinanceStore()
const confirmStore = useConfirmStore()

const CATEGORY_FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'vehiculo', label: 'Vehículo' },
  { value: 'contrato', label: 'Contrato' },
  { value: 'finanzas', label: 'Finanzas' },
  { value: 'garantia', label: 'Garantía' },
  { value: 'salud', label: 'Salud' },
  { value: 'personal', label: 'Personal' },
]

const selectedCategory = ref('all')
const searchQuery = ref('')

const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)
const saving = ref(false)
const uploadProgress = ref(0)
const pickedFile = ref<File | null>(null)
const pickedFileName = ref('')
const tagsInput = ref('')

const form = ref<Partial<VaultDocument>>({
  title: '',
  category: 'personal',
  expiresAt: '',
  externalUrl: '',
  vehicleId: null,
  notes: '',
  fileKey: null,
  fileName: null,
  mimeType: null,
  fileSizeBytes: null,
})

onMounted(async () => {
  if (!authStore.isPremium) return
  await Promise.all([
    taskStore.fetchVaultDocuments(),
    financeStore.fetchVehicles?.() ?? Promise.resolve(),
  ])
  if (route.query.action === 'new') openNewDoc()
})

const expiringSoonCount = computed(() =>
  taskStore.vaultDocuments.filter(d => d.daysUntilExpiry !== null && d.daysUntilExpiry !== undefined && d.daysUntilExpiry >= 0 && d.daysUntilExpiry <= 30).length
)
const expiredCount = computed(() =>
  taskStore.vaultDocuments.filter(d => d.daysUntilExpiry !== null && d.daysUntilExpiry !== undefined && d.daysUntilExpiry < 0).length
)

const filteredDocs = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return taskStore.vaultDocuments.filter(d => {
    if (selectedCategory.value !== 'all' && d.category !== selectedCategory.value) return false
    if (!q) return true
    const inTags = (d.tags || []).some(t => t.toLowerCase().includes(q))
    return d.title.toLowerCase().includes(q) || (d.notes || '').toLowerCase().includes(q) || inTags
  })
})

const categoryLabel = (val: string) => CATEGORY_FILTERS.find(c => c.value === val)?.label || val
const vehicleName = (id: number) => financeStore.vehicles.find(v => v.id === id)?.name || `Vehículo #${id}`

const expiryBadgeClass = (days?: number | null) => {
  if (days === null || days === undefined) return ''
  if (days < 0) return 'bg-destructive/15 text-destructive border-destructive/25'
  if (days <= 30) return 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25'
  return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
}

const expiryLabel = (days?: number | null) => {
  if (days === null || days === undefined) return ''
  if (days < 0) return `Venció hace ${Math.abs(days)}d`
  if (days === 0) return 'Vence hoy'
  return `En ${days}d`
}

const openNewDoc = () => {
  isEditing.value = false
  editingId.value = null
  pickedFile.value = null
  pickedFileName.value = ''
  uploadProgress.value = 0
  tagsInput.value = ''
  form.value = {
    title: '',
    category: 'personal',
    expiresAt: '',
    externalUrl: '',
    vehicleId: null,
    notes: '',
    fileKey: null,
    fileName: null,
    mimeType: null,
    fileSizeBytes: null,
  }
  showModal.value = true
}

const openEditDoc = (doc: VaultDocument) => {
  isEditing.value = true
  editingId.value = doc.id ?? null
  pickedFile.value = null
  pickedFileName.value = ''
  uploadProgress.value = 0
  tagsInput.value = (doc.tags || []).join(', ')
  form.value = { ...doc }
  showModal.value = true
}

const onFilePicked = (e: Event) => {
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  if (!f) return
  if (f.size > 15 * 1024 * 1024) {
    toast.error('El archivo supera el límite de 15 MB')
    input.value = ''
    return
  }
  pickedFile.value = f
  pickedFileName.value = f.name
}

const submitDoc = async () => {
  saving.value = true
  try {
    let fileMeta = {
      fileKey: form.value.fileKey ?? null,
      fileName: form.value.fileName ?? null,
      mimeType: form.value.mimeType ?? null,
      fileSizeBytes: form.value.fileSizeBytes ?? null,
    }
    if (pickedFile.value) {
      fileMeta = await taskStore.uploadVaultFile(pickedFile.value, (pct) => {
        uploadProgress.value = pct
      })
    }

    const tags = tagsInput.value
      .split(',')
      .map(t => t.trim())
      .filter(Boolean)
      .slice(0, 12)

    const payload: Partial<VaultDocument> = {
      title: form.value.title?.trim(),
      category: form.value.category,
      expiresAt: form.value.expiresAt || null,
      externalUrl: form.value.externalUrl?.trim() || null,
      vehicleId: form.value.vehicleId || null,
      notes: form.value.notes?.trim() || null,
      tags,
      ...fileMeta,
    }

    const res = isEditing.value && editingId.value
      ? await taskStore.updateVaultDocument(editingId.value, payload)
      : await taskStore.createVaultDocument(payload)

    if (res) showModal.value = false
  } catch (err: any) {
    toast.error(err?.message || 'Error al subir el documento')
  } finally {
    saving.value = false
  }
}

const confirmDelete = async (doc: VaultDocument) => {
  if (!doc.id) return
  const ok = await confirmStore.ask({
    title: 'Eliminar documento',
    message: `¿Seguro que deseas eliminar "${doc.title}" y su archivo en R2?`,
    confirmLabel: 'Eliminar',
    destructive: true,
  })
  if (ok) await taskStore.deleteVaultDocument(doc.id)
}
</script>
