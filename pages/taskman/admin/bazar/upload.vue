<template>
  <div v-if="isAdmin" class="max-w-2xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <NuxtLink
        to="/taskman/admin/bazar"
        class="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-medium transition-colors"
      >
        ← Volver al Backoffice del Bazar
      </NuxtLink>
    </div>

    <div>
      <h1 class="text-3xl font-serif font-bold">Subir modelo al Bazar</h1>
      <p class="text-muted-foreground">Diseños propios. Imagen + STL/3MF van directo al almacenamiento en la nube.</p>
    </div>

    <form @submit.prevent="submit" class="space-y-4">
      <div class="space-y-2">
        <label class="text-sm font-medium">Título</label>
        <input v-model="title" required class="w-full rounded-md border bg-background px-3 py-2" />
      </div>

      <div class="space-y-2">
        <label class="text-sm font-medium">Descripción</label>
        <textarea v-model="description" required rows="4" class="w-full rounded-md border bg-background px-3 py-2" />
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div class="space-y-2">
          <label class="text-sm font-medium">Precio MXN</label>
          <input v-model.number="price" type="number" min="0" step="1" class="w-full rounded-md border bg-background px-3 py-2" />
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">Categoría</label>
          <select
            v-if="!addingCategory"
            v-model="category"
            class="w-full rounded-md border bg-background px-3 py-2"
            @change="onCategorySelect"
          >
            <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
            <option value="__new__">+ Agregar categoría…</option>
          </select>
          <div v-else class="flex gap-2">
            <input
              v-model="newCategoryName"
              type="text"
              placeholder="Nueva categoría"
              class="flex-1 min-w-0 rounded-md border bg-background px-3 py-2 text-sm"
              @keyup.enter.prevent="confirmNewCategory"
              @keyup.esc="cancelNewCategory"
            />
            <button
              type="button"
              class="rounded-md bg-primary text-primary-foreground px-3 py-2 text-xs font-medium"
              @click="confirmNewCategory"
            >
              Agregar
            </button>
            <button
              type="button"
              class="rounded-md border border-border px-2.5 py-2 text-xs"
              @click="cancelNewCategory"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>

      <div class="space-y-2">
        <label class="text-sm font-medium">Imágenes (jpg/png/webp, máx. 10)</label>
        <input
          type="file"
          accept="image/*"
          multiple
          @change="onImagesChange"
          class="block w-full text-sm"
        />
        <p class="text-xs text-muted-foreground">
          La primera imagen será la portada. Seleccionadas: {{ images.length }}/10
        </p>
        <div v-if="images.length > 0" class="grid grid-cols-3 sm:grid-cols-4 gap-3 pt-1">
          <div
            v-for="(img, idx) in images"
            :key="img.id"
            class="relative rounded-md border overflow-hidden bg-muted aspect-square group"
          >
            <img :src="img.preview" alt="Vista previa" class="w-full h-full object-cover" />
            <span
              v-if="idx === 0"
              class="absolute top-1 left-1 rounded bg-primary text-primary-foreground text-[10px] font-medium px-1.5 py-0.5"
            >
              Portada
            </span>
            <button
              v-else
              type="button"
              class="absolute top-1 left-1 rounded bg-black/70 text-white text-[10px] px-1.5 py-0.5 opacity-90 hover:opacity-100"
              title="Usar como portada"
              @click="setCoverImage(idx)"
            >
              Portada
            </button>
            <button
              type="button"
              class="absolute top-1 right-1 rounded-full bg-black/70 text-white w-5 h-5 text-xs flex items-center justify-center hover:bg-destructive"
              title="Quitar imagen"
              @click="removeImage(idx)"
            >
              ×
            </button>
            <div
              v-if="img.progress > 0 && img.progress < 100 && !img.error"
              class="absolute inset-x-0 bottom-0 bg-black/70 text-white text-[10px] text-center py-0.5"
            >
              {{ img.progress }}%
            </div>
            <div
              v-else-if="img.error"
              class="absolute inset-x-0 bottom-0 bg-destructive text-destructive-foreground text-[10px] text-center py-0.5 truncate px-1"
              :title="img.error"
            >
              Error
            </div>
          </div>
        </div>
      </div>

      <div class="space-y-2">
        <label class="text-sm font-medium">Archivo (STL/3MF)</label>
        <input type="file" accept=".stl,.3mf,.STL,.3MF" @change="onFileChange" required class="block w-full text-sm" />
        <div v-if="file.progress > 0" class="text-xs text-muted-foreground">
          Archivo: {{ file.progress }}%
        </div>
      </div>

      <label class="flex items-start gap-2 text-sm cursor-pointer select-none">
        <input v-model="isPublic" type="checkbox" class="mt-1" />
        <span>
          <span class="font-medium">Archivo público</span>
          <span class="block text-xs text-muted-foreground">
            Si está marcado, cualquiera con el link puede descargar el archivo. Desmárcalo si quieres que solo se genere un link firmado temporal al hacer click en Descargar.
          </span>
        </span>
      </label>

      <p v-if="errorMsg" class="text-sm text-destructive">{{ errorMsg }}</p>

      <button type="submit" :disabled="!canSubmit || submitting"
              class="w-full rounded-md bg-primary text-primary-foreground py-2 disabled:opacity-50">
        {{ submitting ? 'Publicando…' : 'Publicar en el Bazar' }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '~/stores/auth';
import api from '~/utils/brandyApi';
import { useR2Upload } from '~/composables/useR2Upload';

definePageMeta({ layout: 'taskman' });

const authStore = useAuthStore();
const router = useRouter();
const isAdmin = computed(() => authStore.user?.role === 'admin');

// Guard client-side con soporte para inicialización
onMounted(async () => {
  if (!authStore.isInitialized) {
    await authStore.init();
  }
  if (!authStore.user?.email) {
    router.replace('/login');
    return;
  }
  if (authStore.user.role !== 'admin') {
    router.replace('/taskman');
  }
});

const title = ref('');
const description = ref('');
const price = ref(0);
const DEFAULT_CATEGORIES = [
  'Coleccionables & Figuras',
  'Hogar & Deco',
  'Organización & Setup',
  'Gadgets & Utilidades',
  'Juegos & Diversión',
  'Refacciones Automotrices',
];
const CUSTOM_CATEGORIES_KEY = 'brandy_bazar_custom_categories';

function loadCategories(): string[] {
  try {
    const raw = localStorage.getItem(CUSTOM_CATEGORIES_KEY);
    const saved = raw ? JSON.parse(raw) : [];
    const merged = [...DEFAULT_CATEGORIES];
    if (Array.isArray(saved)) {
      for (const c of saved) {
        if (typeof c === 'string' && c.trim() && !merged.includes(c.trim())) {
          merged.push(c.trim());
        }
      }
    }
    return merged;
  } catch {
    return [...DEFAULT_CATEGORIES];
  }
}

function saveCustomCategory(name: string) {
  try {
    const raw = localStorage.getItem(CUSTOM_CATEGORIES_KEY);
    const saved: string[] = raw ? JSON.parse(raw) : [];
    if (!saved.includes(name)) {
      saved.push(name);
      localStorage.setItem(CUSTOM_CATEGORIES_KEY, JSON.stringify(saved));
    }
  } catch {
    // ignore storage errors
  }
}

const categories = ref<string[]>([...DEFAULT_CATEGORIES]);
const category = ref('Gadgets & Utilidades');
const addingCategory = ref(false);
const newCategoryName = ref('');
const previousCategory = ref('Gadgets & Utilidades');

onMounted(() => {
  categories.value = loadCategories();
});

function onCategorySelect() {
  if (category.value === '__new__') {
    addingCategory.value = true;
    newCategoryName.value = '';
    category.value = previousCategory.value;
  } else {
    previousCategory.value = category.value;
  }
}

function confirmNewCategory() {
  const trimmed = newCategoryName.value.trim();
  if (!trimmed) return;
  if (!categories.value.includes(trimmed)) {
    categories.value.push(trimmed);
    saveCustomCategory(trimmed);
  }
  category.value = trimmed;
  previousCategory.value = trimmed;
  addingCategory.value = false;
  newCategoryName.value = '';
}

function cancelNewCategory() {
  addingCategory.value = false;
  newCategoryName.value = '';
}

const isPublic = ref(true);

interface UploadedImage {
  id: string;
  preview: string;
  key: string;
  token: string;
  progress: number;
  error?: string;
}

const MAX_IMAGES = 10;
const images = ref<UploadedImage[]>([]);
const file = reactive({
  file: null as File | null,
  key: '' as string,
  token: '' as string,
  progress: 0,
});

const errorMsg = ref('');
const submitting = ref(false);

const uploadedImages = computed(() => images.value.filter(i => i.key && i.token && !i.error));
const uploadingImages = computed(() => images.value.some(i => !i.key && !i.error));

onUnmounted(() => {
  for (const img of images.value) {
    URL.revokeObjectURL(img.preview);
  }
});

async function onImagesChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const selected = Array.from(input.files || []);
  input.value = '';
  if (selected.length === 0) return;

  errorMsg.value = '';
  const available = MAX_IMAGES - images.value.length;
  if (available <= 0) {
    errorMsg.value = `Máximo ${MAX_IMAGES} imágenes por producto.`;
    return;
  }
  const toUpload = selected.slice(0, available);
  if (selected.length > available) {
    errorMsg.value = `Solo se agregaron ${available} imágenes (máximo ${MAX_IMAGES}).`;
  }

  for (const f of toUpload) {
    const item = reactive<UploadedImage>({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      preview: URL.createObjectURL(f),
      key: '',
      token: '',
      progress: 0,
    });
    images.value.push(item);

    const uploader = useR2Upload();
    const stop = watch(() => uploader.progress.value, (v) => { item.progress = v; });
    uploader.upload(f, 'image')
      .then((res) => {
        item.key = res.key;
        item.token = res.token;
        item.progress = 100;
      })
      .catch((err: any) => {
        item.error = err?.message || String(err);
        errorMsg.value = `Imagen: ${item.error}`;
      })
      .finally(() => {
        stop();
      });
  }
}

function removeImage(idx: number) {
  const [removed] = images.value.splice(idx, 1);
  if (removed) URL.revokeObjectURL(removed.preview);
}

function setCoverImage(idx: number) {
  if (idx <= 0 || idx >= images.value.length) return;
  const [item] = images.value.splice(idx, 1);
  images.value.unshift(item);
}

async function onFileChange(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0];
  if (!f) return;
  file.file = f;
  errorMsg.value = '';
  const uploader = useR2Upload();
  const stop = watch(() => uploader.progress.value, (v) => { file.progress = v; });
  try {
    const res = await uploader.upload(f, 'file');
    file.key = res.key;
    file.token = res.token;
    file.progress = 100;
  } catch (e: any) {
    errorMsg.value = `Archivo: ${e.message || e}`;
  } finally {
    stop();
  }
}

const canSubmit = computed(() =>
  Boolean(title.value && description.value && uploadedImages.value.length > 0 && !uploadingImages.value && file.key)
);

async function submit() {
  if (!canSubmit.value) return;
  submitting.value = true;
  errorMsg.value = '';
  try {
    const uploaded = uploadedImages.value;
    await api.post('/products/custom', {
      title: title.value,
      description: description.value,
      price: price.value,
      category: category.value,
      isPublic: isPublic.value,
      imageKey: uploaded[0].key,
      imageToken: uploaded[0].token,
      images: uploaded.map(i => ({ key: i.key, token: i.token })),
      fileKey: file.key,
      fileToken: file.token,
    });
    router.push('/taskman/admin/bazar');
  } catch (e: any) {
    errorMsg.value = e.response?.data?.error || e.message || 'Error al publicar';
  } finally {
    submitting.value = false;
  }
}
</script>
