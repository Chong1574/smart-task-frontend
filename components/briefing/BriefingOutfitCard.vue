<template>
  <div class="bg-card/80 backdrop-blur-xl border border-border/50 rounded-3xl p-4 md:p-5 shadow-sm flex flex-col justify-between gap-3.5">
    <!-- Header -->
    <div class="flex flex-wrap items-start justify-between gap-2">
      <div>
        <div class="flex items-center gap-2">
          <Shirt class="w-4 h-4 text-primary" />
          <h3 class="text-base md:text-lg font-serif font-bold">Outfit de hoy</h3>
        </div>
        <p class="text-[11px] text-muted-foreground mt-0.5 flex flex-wrap items-center gap-1.5">
          <span class="px-2 py-0.5 rounded-full bg-secondary/70 border border-border/50 text-foreground/90 font-medium">
            {{ weatherLabel }}
          </span>
          <span class="px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-medium">
            {{ detectedOccasion }}
          </span>
        </p>
      </div>
      <NuxtLink to="/taskman/admin/armario" class="text-xs text-primary hover:underline font-medium whitespace-nowrap">
        Abrir Armario &rarr;
      </NuxtLink>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex items-center gap-3 py-4">
      <div class="w-24 h-28 rounded-2xl bg-muted/40 animate-pulse shrink-0"></div>
      <div class="flex-1 space-y-2">
        <div class="h-4 w-2/3 bg-muted/40 rounded animate-pulse"></div>
        <div class="h-3 w-full bg-muted/30 rounded animate-pulse"></div>
        <div class="h-3 w-4/5 bg-muted/30 rounded animate-pulse"></div>
      </div>
    </div>

    <!-- Empty / Error -->
    <div v-else-if="!outfit" class="py-4 text-center space-y-2">
      <p class="text-xs text-muted-foreground">
        {{ errorMsg || 'No hay un outfit listo todavía.' }}
      </p>
      <button
        type="button"
        :disabled="busy"
        @click="suggestAnother"
        class="px-3.5 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer inline-flex items-center gap-1.5"
      >
        <Sparkles class="w-3.5 h-3.5" />
        <span>Generar outfit</span>
      </button>
    </div>

    <!-- Content -->
    <div v-else class="flex flex-col sm:flex-row gap-3.5 items-start">
      <div class="w-full sm:w-28 h-40 sm:h-36 rounded-2xl overflow-hidden bg-neutral-900/70 border border-border/50 shrink-0 flex items-center justify-center">
        <img
          v-if="previewBlobUrl"
          :src="previewBlobUrl"
          :alt="outfit.title"
          class="w-full h-full object-contain"
        />
        <Shirt v-else class="w-7 h-7 text-muted-foreground/40" />
      </div>

      <div class="flex-1 min-w-0 space-y-2 w-full">
        <div>
          <h4 class="text-sm font-bold text-foreground leading-snug truncate">{{ outfit.title }}</h4>
          <p v-if="outfit.stylist_notes" class="text-[11px] text-muted-foreground line-clamp-2 mt-0.5 leading-relaxed">
            {{ outfit.stylist_notes }}
          </p>
        </div>

        <div class="flex flex-wrap gap-1">
          <span
            v-for="item in outfitItems"
            :key="item.id"
            class="text-[10px] px-2 py-0.5 rounded-md bg-secondary/70 border border-border/40 text-foreground/90 truncate max-w-[180px]"
          >
            {{ item.nickname || item.name }}
          </span>
        </div>

        <div class="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            :disabled="busy || wornToday"
            @click="markWorn"
            class="h-8 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-60"
            :class="wornToday ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30' : 'bg-emerald-600 text-white hover:bg-emerald-500'"
          >
            <Check class="w-3.5 h-3.5" />
            <span>{{ wornToday ? 'Puesto hoy ✓' : 'Me puse este' }}</span>
          </button>
          <button
            type="button"
            :disabled="busy"
            @click="suggestAnother"
            class="h-8 px-3 rounded-xl bg-secondary hover:bg-secondary/80 text-foreground text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': busy }" />
            <span>{{ busy ? 'Buscando...' : 'Sugerir otro' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { Check, RefreshCw, Shirt, Sparkles } from 'lucide-vue-next';
import { toast } from 'vue-sonner';
import api from '~/utils/api';
import type { WardrobeItem, WardrobeOutfit } from '~/types/armario';

const props = defineProps<{
  agendaItems: Array<{ kind: string; title: string; time?: string }>;
}>();

const loading = ref(true);
const busy = ref(false);
const wornToday = ref(false);
const errorMsg = ref('');

const items = ref<WardrobeItem[]>([]);
const outfit = ref<WardrobeOutfit | null>(null);
const previewBlobUrl = ref<string | null>(null);
const weatherKey = ref<'hot' | 'cold' | 'rainy' | 'mild'>('mild');
const currentTempC = ref<number | null>(null);

let activePreviewKey = '';
let unmounted = false;

const outfitItems = computed(() => {
  if (!outfit.value) return [];
  const map = new Map(items.value.map((i) => [i.id, i]));
  return outfit.value.garment_ids.map((id) => map.get(id)).filter((x): x is WardrobeItem => Boolean(x));
});

const detectedOccasion = computed(() => {
  const joined = props.agendaItems
    .filter((a) => a.kind !== 'celebration')
    .map((a) => a.title)
    .join(' ')
    .toLowerCase();
  if (/formal|boda|gala|presentaci|ejecutiv/.test(joined)) return 'Reunión formal / Evento';
  if (/junta|reuni|oficina|trabajo|call|demo|cliente|standup/.test(joined)) return 'Oficina / Junta';
  if (/cena|cita|cumple|fiesta|restaurante|bar/.test(joined)) return 'Cena / Cita nocturna';
  if (/gym|gimnasio|correr|entren|deporte|caminata/.test(joined)) return 'Sport / Gym';
  return 'Casual del día';
});

const weatherLabel = computed(() => {
  const temp = currentTempC.value !== null ? `${Math.round(currentTempC.value)}°C` : '';
  const iconMap = {
    hot: '☀️ Calor',
    cold: '🧥 Fresco',
    rainy: '🌧️ Lluvia',
    mild: '🌤️ Templado',
  };
  return temp ? `Qro ${temp} · ${iconMap[weatherKey.value]}` : `Qro · ${iconMap[weatherKey.value]}`;
});

function revokePreview() {
  if (previewBlobUrl.value) {
    try {
      URL.revokeObjectURL(previewBlobUrl.value);
    } catch {}
    previewBlobUrl.value = null;
  }
}

async function loadOutfitPreview(o: WardrobeOutfit | null) {
  if (!o) {
    revokePreview();
    return;
  }
  const kind = o.realPhotoFile ? 'garment' : 'preview';
  const file = o.realPhotoFile || o.aiPreviewFile || o.lookbookFile;
  if (!file) {
    revokePreview();
    return;
  }
  const key = `${kind}/${file}`;
  if (key === activePreviewKey && previewBlobUrl.value) return;
  activePreviewKey = key;
  try {
    const res = await api.get(`/admin/wardrobe/photo/${kind}/${encodeURIComponent(file)}`, { responseType: 'blob' });
    if (unmounted) return;
    revokePreview();
    previewBlobUrl.value = URL.createObjectURL(res.data);
  } catch {
    revokePreview();
  }
}

async function fetchWeather() {
  try {
    const res = await fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=20.5888&longitude=-100.3899&current=temperature_2m,weather_code&timezone=America/Mexico_City',
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return;
    const data = await res.json();
    const temp = Number(data?.current?.temperature_2m);
    const code = Number(data?.current?.weather_code ?? 0);
    if (!Number.isNaN(temp)) currentTempC.value = temp;
    if (code >= 51) {
      weatherKey.value = 'rainy';
    } else if (!Number.isNaN(temp) && temp < 17) {
      weatherKey.value = 'cold';
    } else if (!Number.isNaN(temp) && temp >= 26) {
      weatherKey.value = 'hot';
    } else {
      weatherKey.value = 'mild';
    }
  } catch {
    weatherKey.value = 'mild';
  }
}

function pickBestOutfit(allOutfits: WardrobeOutfit[], allItems: WardrobeItem[]): WardrobeOutfit | null {
  if (allOutfits.length === 0) return null;
  const itemMap = new Map(allItems.map((i) => [i.id, i]));
  const occLower = detectedOccasion.value.toLowerCase();

  const score = (o: WardrobeOutfit) => {
    let s = 0;
    const oItems = o.garment_ids.map((id) => itemMap.get(id)).filter((x): x is WardrobeItem => Boolean(x));
    const cleanCount = oItems.filter((i) => i.status === 'guardada').length;
    if (oItems.length > 0 && cleanCount === oItems.length) s += 30;
    if (o.weather === weatherKey.value) s += 15;
    if (occLower.includes('formal') && /formal|ejecutiv/i.test(o.occasion + o.title)) s += 20;
    else if (occLower.includes('oficina') && /oficina|junta|smart/i.test(o.occasion + o.title)) s += 20;
    else if (occLower.includes('cena') && /cena|cita/i.test(o.occasion + o.title)) s += 20;
    else if (occLower.includes('sport') && /gym|sport|senderismo/i.test(o.occasion + o.title)) s += 20;
    else if (occLower.includes('casual') && /casual|fin de semana|tarde|urbano/i.test(o.occasion + o.title)) s += 12;
    if (/casa|pijama/i.test(o.occasion + o.title)) s -= 25;
    if (o.aiPreviewFile || o.realPhotoFile) s += 6;
    if (o.lookbookFile) s += 4;
    return s;
  };

  return [...allOutfits].sort((a, b) => score(b) - score(a))[0];
}

async function loadInitial() {
  loading.value = true;
  errorMsg.value = '';
  try {
    await fetchWeather();
    const { data } = await api.get('/admin/wardrobe/overview');
    items.value = data.items || [];
    const best = pickBestOutfit(data.outfits || [], items.value);
    outfit.value = best;
    await loadOutfitPreview(best);
  } catch (err: any) {
    errorMsg.value = err?.response?.data?.error || 'No se pudo cargar tu armario.';
  } finally {
    loading.value = false;
  }
}

async function suggestAnother() {
  busy.value = true;
  wornToday.value = false;
  try {
    const { data } = await api.post('/admin/wardrobe/outfits/suggest', {
      occasion: detectedOccasion.value,
      weather: weatherKey.value,
      generateAiPreview: false,
    });
    if (data.items?.length) {
      const merged = new Map(items.value.map((i) => [i.id, i]));
      for (const it of data.items) merged.set(it.id, it);
      items.value = Array.from(merged.values());
    }
    outfit.value = data.outfit;
    await loadOutfitPreview(data.outfit);
    toast.success(`Nuevo look: ${data.outfit?.title || 'Outfit sugerido'}`);
  } catch (err: any) {
    toast.error(err?.response?.data?.error || 'Error al sugerir outfit');
  } finally {
    busy.value = false;
  }
}

async function markWorn() {
  if (!outfit.value) return;
  busy.value = true;
  try {
    await api.post(`/admin/wardrobe/outfits/${encodeURIComponent(outfit.value.id)}/wear`, {
      garmentIds: outfit.value.garment_ids,
    });
    wornToday.value = true;
    toast.success('¡Outfit registrado como puesto hoy!');
  } catch (err: any) {
    toast.error(err?.response?.data?.error || 'No se pudo registrar el outfit');
  } finally {
    busy.value = false;
  }
}

onMounted(loadInitial);
onUnmounted(() => {
  unmounted = true;
  revokePreview();
});
</script>
