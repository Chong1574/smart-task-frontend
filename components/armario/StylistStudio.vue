<template>
  <div class="space-y-6">
    <!-- Prompt Bar -->
    <div class="rounded-2xl border border-border/60 bg-card p-4 sm:p-5 space-y-4 shadow-xs">
      <div class="flex flex-col md:flex-row gap-3">
        <div class="flex-1 space-y-1.5">
          <label class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Ocasión o contexto</label>
          <input
            v-model="occasionInput"
            type="text"
            placeholder="Ej. Cena casual con amigos, oficina, salida nocturna..."
            class="w-full h-10 rounded-xl border border-input bg-background px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            @keyup.enter="handleSuggest"
          />
        </div>
        <div class="w-full md:w-44 space-y-1.5">
          <label class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Clima</label>
          <select
            v-model="weatherInput"
            class="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm"
          >
            <option value="mild">Templado</option>
            <option value="hot">Calor</option>
            <option value="cold">Frío</option>
            <option value="rainy">Lluvia</option>
          </select>
        </div>
        <div class="flex items-end">
          <button
            type="button"
            :disabled="busyAi"
            @click="handleSuggest"
            class="w-full md:w-auto h-10 px-5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Sparkles class="w-4 h-4" />
            <span>{{ busyAi ? 'Generando...' : 'Generar outfit con Alena' }}</span>
          </button>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="chip in quickOccasions"
            :key="chip"
            type="button"
            @click="occasionInput = chip"
            class="px-2.5 py-1 rounded-full text-xs border transition-colors cursor-pointer"
            :class="occasionInput === chip ? 'bg-primary/15 border-primary/40 text-primary font-medium' : 'bg-secondary/50 border-border/60 text-muted-foreground hover:text-foreground'"
          >
            {{ chip }}
          </button>
        </div>
        <label class="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
          <input v-model="autoAiOnSuggest" type="checkbox" class="rounded border-input accent-primary" />
          <span>Generar imagen IA si no hay foto real</span>
        </label>
      </div>
    </div>

    <!-- Main Studio Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Left: Visual Preview Stage -->
      <div class="lg:col-span-5 rounded-2xl border border-border/60 bg-card overflow-hidden shadow-xs">
        <div class="p-3.5 border-b border-border/50 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1.5">
            <button
              v-for="mode in availableViewModes"
              :key="mode.key"
              type="button"
              @click="viewMode = mode.key"
              class="px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer"
              :class="activeViewMode === mode.key ? 'bg-primary text-primary-foreground' : 'bg-secondary/70 text-muted-foreground hover:text-foreground'"
            >
              {{ mode.label }}
            </button>
          </div>
          <span
            v-if="activeOutfit"
            class="text-[11px] font-medium px-2 py-0.5 rounded-full"
            :class="activeViewMode === 'real' ? 'bg-emerald-500/15 text-emerald-500' : activeViewMode === 'ai' ? 'bg-violet-500/15 text-violet-400' : 'bg-amber-500/15 text-amber-500'"
          >
            {{ viewBadgeText }}
          </span>
        </div>

        <div class="relative bg-neutral-950/90 aspect-[3/4] flex items-center justify-center overflow-hidden group">
          <img
            v-if="activeStageUrl"
            :src="activeStageUrl"
            alt="Vista previa del outfit"
            class="w-full h-full object-contain cursor-zoom-in"
            @click="zoomedStage = true"
          />
          <button
            v-if="activeStageUrl"
            type="button"
            @click="zoomedStage = true"
            class="absolute bottom-3 right-3 px-2.5 py-1.5 rounded-xl bg-black/70 hover:bg-black/85 border border-white/15 text-white text-[11px] font-medium inline-flex items-center gap-1.5 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
            title="Ampliar vista previa"
          >
            <ZoomIn class="w-3.5 h-3.5" />
            <span>Ampliar</span>
          </button>
          <div v-else class="text-center p-6 space-y-2 text-muted-foreground">
            <Shirt class="w-10 h-10 mx-auto opacity-40" />
            <p class="text-sm font-medium">Pide a Alena un outfit o arma una combinación</p>
            <p class="text-xs opacity-75">Si no tienes foto real de la combinación, generamos una vista previa con IA local.</p>
          </div>

          <div
            v-if="busyAi"
            class="absolute inset-0 bg-background/80 backdrop-blur-xs flex flex-col items-center justify-center gap-3 p-4 text-center"
          >
            <Loader2 class="w-8 h-8 animate-spin text-primary" />
            <div>
              <p class="text-sm font-semibold">Generando con Gemini / Alena...</p>
              <p class="text-xs text-muted-foreground mt-0.5">Usando las fotos reales de tus prendas (~8–15s).</p>
            </div>
          </div>
        </div>

        <div class="p-4 space-y-3 border-t border-border/50">
          <div v-if="activeOutfit">
            <h3 class="font-serif text-lg font-bold leading-snug">{{ activeOutfit.title }}</h3>
            <p v-if="activeOutfit.stylist_notes" class="text-xs text-muted-foreground mt-1 leading-relaxed whitespace-pre-line">
              {{ activeOutfit.stylist_notes }}
            </p>
          </div>

          <div v-if="!settings.baseBodyPhotoFile" class="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p class="text-[11px] text-amber-200/90 leading-snug">
              Sube o captura tu foto base para que la Vista IA use tu rostro y complexión reales.
            </p>
            <div class="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                :disabled="capturingPi"
                @click="togglePiCountdown('base')"
                class="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1 disabled:opacity-50"
              >
                <Camera class="w-3 h-3" />
                <span>{{ piCountdown !== null && piCountdownMode === 'base' ? `Cancelar (${piCountdown}s)` : 'Pi 5 (5s)' }}</span>
              </button>
              <label class="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1">
                <Upload class="w-3 h-3" />
                <span>Subir</span>
                <input type="file" accept="image/*" class="hidden" @change="onBaseFileChange" />
              </label>
            </div>
          </div>

          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              :disabled="busyAi || currentComboIds.length === 0"
              @click="triggerPreview(true, Boolean(activeOutfit?.aiPreviewFile))"
              class="flex-1 min-w-[130px] h-9 px-3 rounded-xl border border-primary/40 bg-primary/10 text-primary text-xs font-semibold hover:bg-primary/20 disabled:opacity-40 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Wand2 class="w-3.5 h-3.5" />
              <span>{{ activeOutfit?.aiPreviewFile ? 'Regenerar vista IA' : 'Generar vista IA' }}</span>
            </button>
            <button
              v-if="activeOutfit"
              type="button"
              :disabled="busyAi || capturingPi"
              @click="togglePiCountdown('outfit')"
              class="flex-1 min-w-[130px] h-9 px-3 rounded-xl border border-sky-500/40 bg-sky-500/10 text-sky-400 text-xs font-semibold hover:bg-sky-500/20 disabled:opacity-40 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Camera class="w-3.5 h-3.5" />
              <span v-if="piCountdown !== null && piCountdownMode === 'outfit'">Cancelar ({{ piCountdown }}s)</span>
              <span v-else-if="capturingPi">Capturando Pi 5...</span>
              <span v-else>Foto real (Pi 5)</span>
            </button>
            <button
              type="button"
              :disabled="busyAi || currentComboIds.length === 0"
              @click="emit('wear', { outfitId: activeOutfit?.id || 'custom', garmentIds: currentComboIds })"
              class="w-full sm:flex-1 min-w-[140px] h-9 px-3 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 disabled:opacity-40 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check class="w-3.5 h-3.5" />
              <span>Me puse este outfit</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Right: Slot Swapper + Saved Outfits -->
      <div class="lg:col-span-7 space-y-5">
        <div class="rounded-2xl border border-border/60 bg-card p-4 space-y-3 shadow-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="font-semibold text-sm">Prendas de la combinación</h3>
              <p class="text-xs text-muted-foreground">Cambia jeans, tenis o playera para probar otro look al instante.</p>
            </div>
            <label class="inline-flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer select-none">
              <input v-model="autoAiOnSwap" type="checkbox" class="rounded accent-primary" />
              <span>Auto-IA al cambiar prenda</span>
            </label>
          </div>

          <div class="space-y-2.5">
            <div
              v-for="slot in coreSlots"
              :key="slot.category"
              class="rounded-xl border border-border/60 bg-background/60 p-3 space-y-2.5"
            >
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  :disabled="!slotItem(slot.category) || !getItemThumb(slotItem(slot.category)!)"
                  @click="slotItem(slot.category) && getItemThumb(slotItem(slot.category)!) && openGarmentLightbox(slotItem(slot.category)!, slot.category)"
                  class="relative w-16 h-16 rounded-xl bg-secondary overflow-hidden shrink-0 flex items-center justify-center border border-border/50 group focus:outline-none"
                  :class="slotItem(slot.category) && getItemThumb(slotItem(slot.category)!) ? 'cursor-zoom-in hover:border-primary/50' : 'cursor-default'"
                  :title="slotItem(slot.category) && getItemThumb(slotItem(slot.category)!) ? 'Ver foto grande' : ''"
                >
                  <img
                    v-if="slotItem(slot.category) && getItemThumb(slotItem(slot.category)!)"
                    :src="getItemThumb(slotItem(slot.category)!)!"
                    class="w-full h-full object-contain p-1 bg-neutral-950/30 transition-transform duration-150 group-hover:scale-105"
                    alt=""
                  />
                  <Shirt v-else class="w-5 h-5 text-muted-foreground/50" />
                  <span
                    v-if="slotItem(slot.category) && getItemThumb(slotItem(slot.category)!)"
                    class="absolute bottom-0.5 right-0.5 w-5 h-5 rounded-md bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ZoomIn class="w-3 h-3" />
                  </span>
                </button>

                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-primary">{{ slot.label }}</span>
                    <span
                      v-if="slotItem(slot.category)"
                      class="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground"
                    >
                      {{ STATUS_LABELS[slotItem(slot.category)!.status] }}
                    </span>
                  </div>
                  <p v-if="slotItem(slot.category)" class="text-sm font-semibold truncate">
                    {{ slotItem(slot.category)!.nickname || slotItem(slot.category)!.name }}
                  </p>
                  <p v-else class="text-xs text-muted-foreground italic">Sin prenda seleccionada</p>
                  <p v-if="slotItem(slot.category)" class="text-[11px] text-muted-foreground truncate">
                    {{ [slotItem(slot.category)!.color, slotItem(slot.category)!.fit_or_cut, slotItem(slot.category)!.brand_style, slotItem(slot.category)!.distinguishing_details].filter(Boolean).join(' · ') }}
                  </p>
                </div>

                <div class="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    @click="openSlotPicker = openSlotPicker === slot.category ? null : slot.category"
                    class="px-2.5 py-1.5 rounded-lg bg-secondary hover:bg-secondary/80 text-xs font-medium cursor-pointer"
                  >
                    {{ openSlotPicker === slot.category ? 'Cerrar' : 'Cambiar' }}
                  </button>
                  <button
                    v-if="slot.optional && slotItem(slot.category)"
                    type="button"
                    @click="clearSlot(slot.category)"
                    class="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                    title="Quitar prenda"
                  >
                    <X class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <!-- Inline visual picker -->
              <div
                v-if="openSlotPicker === slot.category"
                class="pt-2.5 border-t border-border/50 space-y-2.5"
              >
                <div class="flex flex-col sm:flex-row sm:items-center gap-2">
                  <div class="relative flex-1">
                    <Search class="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      v-model="slotSearch"
                      type="text"
                      placeholder="Buscar por nombre, color, marca o detalle..."
                      class="w-full h-8 pl-8 pr-2.5 rounded-lg border border-input bg-card text-xs focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                  <label class="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground cursor-pointer select-none whitespace-nowrap">
                    <input v-model="onlyCleanInPicker" type="checkbox" class="rounded accent-primary" />
                    <span>Solo limpias ({{ filteredCandidatesForCategory(slot.category).length }}/{{ candidatesForCategory(slot.category).length }})</span>
                  </label>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[440px] overflow-y-auto pr-1">
                  <div
                    v-for="cand in filteredCandidatesForCategory(slot.category)"
                    :key="cand.id"
                    role="button"
                    tabindex="0"
                    @click="pickSlotItem(slot.category, cand.id)"
                    @keydown.enter.prevent="pickSlotItem(slot.category, cand.id)"
                    @keydown.space.prevent="pickSlotItem(slot.category, cand.id)"
                    class="rounded-xl border overflow-hidden flex flex-col text-left transition-all cursor-pointer group focus:outline-none focus:ring-2 focus:ring-primary/40"
                    :class="slotItem(slot.category)?.id === cand.id ? 'border-primary bg-primary/10 ring-1 ring-primary/40' : 'border-border/50 hover:border-primary/50 bg-card'"
                  >
                    <div class="relative h-36 sm:h-40 w-full bg-neutral-950/75 flex items-center justify-center p-2 overflow-hidden">
                      <img
                        v-if="getItemThumb(cand)"
                        :src="getItemThumb(cand)!"
                        class="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-150 group-hover:scale-105"
                        :alt="cand.nickname || cand.name"
                      />
                      <Shirt v-else class="w-7 h-7 text-muted-foreground/40" />

                      <span
                        v-if="compatBadgeFor(slot.category, cand.id) === 'good'"
                        class="absolute top-2 left-2 text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-semibold backdrop-blur-xs"
                      >
                        ✨ Combina
                      </span>
                      <span
                        v-else-if="compatBadgeFor(slot.category, cand.id) === 'warn'"
                        class="absolute top-2 left-2 text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 font-semibold backdrop-blur-xs"
                      >
                        ⚠ Contraste
                      </span>

                      <button
                        v-if="getItemThumb(cand)"
                        type="button"
                        @click.stop="openGarmentLightbox(cand, slot.category)"
                        class="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 hover:bg-black/90 border border-white/15 text-white flex items-center justify-center transition-opacity cursor-pointer"
                        title="Ver foto grande"
                      >
                        <ZoomIn class="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div class="p-2.5 space-y-1 flex-1 flex flex-col">
                      <p class="text-xs font-semibold leading-snug line-clamp-2">{{ cand.nickname || cand.name }}</p>
                      <p class="text-[10px] text-muted-foreground truncate">
                        {{ [cand.color, cand.fit_or_cut].filter(Boolean).join(' · ') }}
                      </p>
                      <p v-if="cand.distinguishing_details" class="text-[10px] text-primary/90 truncate">
                        {{ cand.distinguishing_details }}
                      </p>
                      <div v-if="cand.status !== 'guardada'" class="pt-0.5 mt-auto">
                        <span class="inline-block text-[9px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 font-medium">
                          {{ STATUS_LABELS[cand.status] }}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p v-if="filteredCandidatesForCategory(slot.category).length === 0" class="col-span-full text-xs text-muted-foreground py-2">
                    No hay prendas que coincidan con ese filtro.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent / Saved Outfits Strip -->
        <div class="rounded-2xl border border-border/60 bg-card p-4 space-y-3 shadow-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-semibold text-sm">Outfits sugeridos y combinaciones recientes</h3>
            <span class="text-xs text-muted-foreground">{{ filteredOutfits.length }} / {{ outfits.length }}</span>
          </div>

          <div v-if="outfits.length > 0" class="flex flex-wrap gap-1.5">
            <button
              v-for="pill in outfitFilterPills"
              :key="pill"
              type="button"
              @click="outfitFilter = pill"
              class="px-2.5 py-1 rounded-full text-[11px] border transition-colors cursor-pointer"
              :class="outfitFilter === pill ? 'bg-primary text-primary-foreground border-primary font-medium' : 'bg-secondary/50 border-border/60 text-muted-foreground hover:text-foreground'"
            >
              {{ pill }}
            </button>
          </div>

          <div v-if="filteredOutfits.length === 0" class="text-xs text-muted-foreground py-4 text-center">
            {{ outfits.length === 0 ? 'Aún no hay combinaciones guardadas. Genera una arriba o registra tu outfit desde la Pi 5.' : 'Ningún outfit coincide con este filtro.' }}
          </div>

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto">
            <div
              v-for="o in filteredOutfits"
              :key="o.id"
              @click="emit('select-outfit', o)"
              class="flex items-center gap-2.5 p-2 rounded-xl border transition-all cursor-pointer group"
              :class="activeOutfit?.id === o.id ? 'border-primary bg-primary/10' : 'border-border/50 hover:border-primary/40 bg-background/50'"
            >
              <div class="w-12 h-14 rounded-lg bg-secondary overflow-hidden shrink-0 flex items-center justify-center">
                <img v-if="getOutfitCardThumb(o)" :src="getOutfitCardThumb(o)!" class="w-full h-full object-contain p-0.5 bg-neutral-950/30" alt="" />
                <Sparkles v-else class="w-4 h-4 text-muted-foreground/50" />
              </div>
              <div class="min-w-0 flex-1">
                <p class="text-xs font-semibold truncate">{{ o.title }}</p>
                <p class="text-[11px] text-muted-foreground truncate">{{ o.occasion }}</p>
                <div class="flex items-center gap-1.5 mt-1">
                  <span v-if="o.realPhotoFile" class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500 font-medium">Real</span>
                  <span v-else-if="o.aiPreviewFile" class="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-400 font-medium">IA</span>
                  <span v-else class="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-500 font-medium">Lookbook</span>
                  <span class="text-[10px] text-muted-foreground">{{ o.garment_ids.length }} prendas</span>
                </div>
              </div>
              <button
                type="button"
                @click.stop="emit('delete-outfit', o.id)"
                class="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-opacity cursor-pointer"
                title="Eliminar combinación"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <!-- Collapsible Base Appearance Profile -->
        <details class="rounded-2xl border border-border/60 bg-card p-4 shadow-xs">
          <summary class="text-sm font-semibold cursor-pointer select-none flex items-center justify-between">
            <span>Foto base para vistas IA (opcional)</span>
            <span class="text-xs text-muted-foreground font-normal">
              {{ settings.appearance_profile ? 'Perfil configurado' : 'Sin configurar' }}
            </span>
          </summary>
          <div class="mt-3 pt-3 border-t border-border/50 flex flex-col sm:flex-row gap-4 items-start">
            <div class="w-20 h-24 rounded-xl bg-secondary overflow-hidden shrink-0 flex items-center justify-center border border-border/60">
              <img
                v-if="settings.baseBodyPhotoFile && getPhotoUrl('base', settings.baseBodyPhotoFile)"
                :src="getPhotoUrl('base', settings.baseBodyPhotoFile)!"
                class="w-full h-full object-contain p-0.5 bg-neutral-950/30"
                alt="Foto base"
              />
              <User v-else class="w-6 h-6 text-muted-foreground/50" />
            </div>
            <div class="flex-1 space-y-2">
              <p class="text-xs text-muted-foreground">
                Sube una foto de cuerpo completo tuya. Alena extrae tu complexión, cabello y estilo visual para generar vistas previas IA más fieles a ti.
              </p>
              <p v-if="settings.appearance_profile" class="text-[11px] bg-secondary/70 rounded-lg p-2 text-foreground/85">
                <strong>Perfil detectado:</strong> {{ settings.appearance_profile }}
              </p>
              <div class="flex flex-wrap gap-2">
                <label class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary hover:bg-secondary/80 text-xs font-medium cursor-pointer">
                  <Upload class="w-3.5 h-3.5" />
                  <span>Subir foto base</span>
                  <input type="file" accept="image/*" class="hidden" @change="onBaseFileChange" />
                </label>
                <button
                  type="button"
                  :disabled="capturingPi"
                  @click="togglePiCountdown('base')"
                  class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 text-xs font-medium cursor-pointer disabled:opacity-50"
                >
                  <Camera class="w-3.5 h-3.5" />
                  <span>{{ piCountdown !== null && piCountdownMode === 'base' ? `Cancelar (${piCountdown}s)` : 'Capturar con Pi 5 (5s)' }}</span>
                </button>
              </div>
            </div>
          </div>
        </details>
      </div>
    </div>

    <!-- Garment Full-Screen Lightbox -->
    <div
      v-if="zoomedGarment"
      @click="zoomedGarment = null"
      class="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 cursor-zoom-out"
    >
      <div
        @click.stop
        class="relative max-w-2xl w-full rounded-2xl border border-border/60 bg-card overflow-hidden shadow-2xl cursor-default"
      >
        <div class="px-4 py-3 border-b border-border/50 flex items-center justify-between gap-3">
          <div class="min-w-0">
            <p class="font-semibold text-sm truncate">{{ zoomedGarment.item.nickname || zoomedGarment.item.name }}</p>
            <p class="text-xs text-muted-foreground truncate">
              {{ [zoomedGarment.item.color, zoomedGarment.item.fit_or_cut, zoomedGarment.item.brand_style].filter(Boolean).join(' · ') }}
            </p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span v-if="lightboxList.length > 1 && lightboxIndex >= 0" class="text-[11px] font-medium text-muted-foreground tabular-nums">
              {{ lightboxIndex + 1 }} / {{ lightboxList.length }}
            </span>
            <button type="button" @click="zoomedGarment = null" class="p-1.5 rounded-lg hover:bg-secondary cursor-pointer" title="Cerrar">
              <X class="w-4 h-4" />
            </button>
          </div>
        </div>

        <div class="relative bg-neutral-950/90 p-4 flex items-center justify-center min-h-[280px] max-h-[72vh]">
          <button
            v-if="lightboxList.length > 1"
            type="button"
            @click="stepLightbox(-1)"
            class="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/70 hover:bg-black/90 border border-white/15 text-white flex items-center justify-center cursor-pointer"
            title="Anterior (←)"
          >
            <ChevronLeft class="w-5 h-5" />
          </button>

          <img
            v-if="getItemThumb(zoomedGarment.item)"
            :src="getItemThumb(zoomedGarment.item)!"
            :alt="zoomedGarment.item.nickname || zoomedGarment.item.name"
            class="max-w-full max-h-[68vh] w-auto h-auto object-contain rounded-lg"
          />
          <Shirt v-else class="w-12 h-12 text-muted-foreground/40" />

          <button
            v-if="lightboxList.length > 1"
            type="button"
            @click="stepLightbox(1)"
            class="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/70 hover:bg-black/90 border border-white/15 text-white flex items-center justify-center cursor-pointer"
            title="Siguiente (→)"
          >
            <ChevronRight class="w-5 h-5" />
          </button>
        </div>

        <div class="px-4 py-3 border-t border-border/50 flex flex-wrap items-center justify-between gap-3">
          <div class="min-w-0 space-y-1">
            <p v-if="zoomedGarment.item.distinguishing_details" class="text-xs text-foreground/90">
              {{ zoomedGarment.item.distinguishing_details }}
            </p>
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground font-medium">
                {{ STATUS_LABELS[zoomedGarment.item.status] }}
              </span>
              <span
                v-if="compatBadgeFor(zoomedGarment.category, zoomedGarment.item.id) === 'good'"
                class="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold"
              >
                ✨ Combina
              </span>
              <span
                v-else-if="compatBadgeFor(zoomedGarment.category, zoomedGarment.item.id) === 'warn'"
                class="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 font-semibold"
              >
                ⚠ Contraste
              </span>
            </div>
          </div>

          <button
            v-if="slotItem(zoomedGarment.category)?.id !== zoomedGarment.item.id"
            type="button"
            @click="selectFromLightbox"
            class="h-9 px-4 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 cursor-pointer inline-flex items-center gap-1.5 shrink-0"
          >
            <Check class="w-3.5 h-3.5" />
            <span>Elegir esta prenda</span>
          </button>
          <span
            v-else
            class="h-9 px-3.5 rounded-xl bg-emerald-500/15 text-emerald-400 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
          >
            <Check class="w-3.5 h-3.5" />
            <span>Seleccionada ✓</span>
          </span>
        </div>
      </div>
    </div>

    <!-- Main Stage Full-Screen Lightbox -->
    <div
      v-if="zoomedStage && activeStageUrl"
      @click="zoomedStage = false"
      class="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 cursor-zoom-out"
    >
      <div
        @click.stop
        class="relative max-w-3xl w-full rounded-2xl border border-border/60 bg-card overflow-hidden shadow-2xl cursor-default"
      >
        <div class="px-4 py-3 border-b border-border/50 flex items-center justify-between gap-3">
          <div class="min-w-0">
            <p class="font-serif font-bold text-sm truncate">{{ activeOutfit?.title || 'Vista previa del outfit' }}</p>
            <p class="text-xs text-muted-foreground truncate">{{ viewBadgeText }}</p>
          </div>
          <button type="button" @click="zoomedStage = false" class="p-1.5 rounded-lg hover:bg-secondary cursor-pointer" title="Cerrar">
            <X class="w-4 h-4" />
          </button>
        </div>
        <div class="bg-neutral-950/90 p-4 flex items-center justify-center max-h-[82vh]">
          <img
            :src="activeStageUrl"
            :alt="activeOutfit?.title || 'Vista previa del outfit'"
            class="max-w-full max-h-[76vh] w-auto h-auto object-contain rounded-lg"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { Camera, Check, ChevronLeft, ChevronRight, Loader2, Search, Shirt, Sparkles, Trash2, Upload, User, Wand2, X, ZoomIn } from 'lucide-vue-next';
import { STATUS_LABELS, type WardrobeCategory, type WardrobeItem, type WardrobeOutfit, type WardrobeSettings } from '~/types/armario';

const props = defineProps<{
  items: WardrobeItem[];
  outfits: WardrobeOutfit[];
  activeOutfit: WardrobeOutfit | null;
  settings: WardrobeSettings;
  compatibleByItem?: Record<string, Array<{ id: string; score: number }>>;
  busyAi: boolean;
  capturingPi?: boolean;
  getPhotoUrl: (kind: 'garment' | 'preview' | 'base', file?: string | null) => string | null;
  compressImage: (file: File) => Promise<string>;
}>();

const emit = defineEmits<{
  suggest: [payload: { occasion: string; weather: string; generateAiPreview: boolean }];
  preview: [payload: { garmentIds: string[]; occasion: string; weather: string; title: string; stylistNotes: string; generateAi: boolean; forceRegenerate?: boolean }];
  wear: [payload: { outfitId: string; garmentIds: string[] }];
  'select-outfit': [outfit: WardrobeOutfit];
  'delete-outfit': [outfitId: string];
  'upload-base-photo': [photoBase64: string];
  'capture-real-pi': [outfitId: string];
  'capture-base-pi': [];
}>();

const piCountdown = ref<number | null>(null);
const piCountdownMode = ref<'outfit' | 'base' | null>(null);
let piTimer: ReturnType<typeof setInterval> | null = null;

function stopPiCountdown() {
  if (piTimer) {
    clearInterval(piTimer);
    piTimer = null;
  }
  piCountdown.value = null;
  piCountdownMode.value = null;
}

function togglePiCountdown(mode: 'outfit' | 'base') {
  if (piCountdown.value !== null) {
    stopPiCountdown();
    return;
  }
  piCountdownMode.value = mode;
  piCountdown.value = 5;
  piTimer = setInterval(() => {
    if (piCountdown.value === null) return stopPiCountdown();
    if (piCountdown.value <= 1) {
      const doneMode = piCountdownMode.value;
      const outfitId = props.activeOutfit?.id;
      stopPiCountdown();
      if (doneMode === 'outfit' && outfitId) {
        emit('capture-real-pi', outfitId);
      } else if (doneMode === 'base') {
        emit('capture-base-pi');
      }
      return;
    }
    piCountdown.value -= 1;
  }, 1000);
}

onUnmounted(stopPiCountdown);

const quickOccasions = ['Cena casual', 'Oficina / Junta', 'Salir / Cita', 'Sport / Gym', 'En casa'];
const occasionInput = ref('Cena casual');
const weatherInput = ref('mild');
const autoAiOnSuggest = ref(false);
const autoAiOnSwap = ref(false);
const openSlotPicker = ref<WardrobeCategory | null>(null);
const slotSearch = ref('');
const onlyCleanInPicker = ref(true);
const viewMode = ref<'auto' | 'real' | 'ai' | 'lookbook'>('auto');
const selectedBySlot = ref<Partial<Record<WardrobeCategory, string>>>({});
const zoomedGarment = ref<{ item: WardrobeItem; category: WardrobeCategory } | null>(null);
const zoomedStage = ref(false);

const lightboxList = computed(() => {
  if (!zoomedGarment.value) return [] as WardrobeItem[];
  const list = filteredCandidatesForCategory(zoomedGarment.value.category);
  if (list.some((i) => i.id === zoomedGarment.value!.item.id)) return list;
  return [zoomedGarment.value.item, ...list];
});

const lightboxIndex = computed(() => {
  if (!zoomedGarment.value) return -1;
  return lightboxList.value.findIndex((i) => i.id === zoomedGarment.value!.item.id);
});

function openGarmentLightbox(item: WardrobeItem, category: WardrobeCategory) {
  zoomedGarment.value = { item, category };
}

function stepLightbox(delta: number) {
  if (!zoomedGarment.value || lightboxList.value.length <= 1) return;
  const idx = lightboxIndex.value;
  if (idx < 0) return;
  const nextIdx = (idx + delta + lightboxList.value.length) % lightboxList.value.length;
  zoomedGarment.value = { item: lightboxList.value[nextIdx], category: zoomedGarment.value.category };
}

function selectFromLightbox() {
  if (!zoomedGarment.value) return;
  const { item, category } = zoomedGarment.value;
  zoomedGarment.value = null;
  pickSlotItem(category, item.id);
}

function onLightboxKeydown(e: KeyboardEvent) {
  if (!zoomedGarment.value && !zoomedStage.value) return;
  if (e.key === 'Escape') {
    zoomedGarment.value = null;
    zoomedStage.value = false;
  } else if (zoomedGarment.value && e.key === 'ArrowLeft') {
    e.preventDefault();
    stepLightbox(-1);
  } else if (zoomedGarment.value && e.key === 'ArrowRight') {
    e.preventDefault();
    stepLightbox(1);
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onLightboxKeydown);
  }
});

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onLightboxKeydown);
  }
});

const coreSlots: Array<{ category: WardrobeCategory; label: string; optional?: boolean }> = [
  { category: 'top', label: 'Top / Playera' },
  { category: 'bottom', label: 'Jeans / Pantalón' },
  { category: 'shoes', label: 'Tenis / Calzado' },
  { category: 'jacket', label: 'Chamarra / Capa', optional: true },
  { category: 'pajama', label: 'Pijama / Casa', optional: true },
  { category: 'accessory', label: 'Accesorio', optional: true },
];

watch(
  () => props.activeOutfit,
  (outfit) => {
    const next: Partial<Record<WardrobeCategory, string>> = {};
    if (outfit) {
      for (const gid of outfit.garment_ids) {
        const item = props.items.find((i) => i.id === gid);
        if (item && !next[item.category]) {
          next[item.category] = item.id;
        }
      }
      if (outfit.occasion) occasionInput.value = outfit.occasion;
      if (outfit.weather) weatherInput.value = outfit.weather;
    }
    selectedBySlot.value = next;
    viewMode.value = 'auto';
  },
  { immediate: true }
);

const currentComboIds = computed(() => Object.values(selectedBySlot.value).filter((v): v is string => Boolean(v)));

const slotItem = (cat: WardrobeCategory): WardrobeItem | null => {
  const id = selectedBySlot.value[cat];
  return id ? props.items.find((i) => i.id === id) || null : null;
};

watch(openSlotPicker, () => {
  slotSearch.value = '';
});

const candidatesForCategory = (cat: WardrobeCategory) =>
  props.items.filter((i) => i.category === cat);

const outfitFilterPills = ['Todos', 'Con IA / Real', 'Oficina', 'Formal', 'Cita', 'Casual', 'Frío', 'Calor', 'Sport', 'Casa'];
const outfitFilter = ref('Todos');

const filteredOutfits = computed(() => {
  const f = outfitFilter.value.toLowerCase();
  const list =
    outfitFilter.value === 'Todos'
      ? props.outfits
      : props.outfits.filter((o) => {
          if (f === 'con ia / real') return Boolean(o.realPhotoFile || o.aiPreviewFile);
          const hay = `${o.title} ${o.occasion} ${o.weather} ${o.stylist_notes}`.toLowerCase();
          if (f === 'oficina') return /oficina|junta|viernes|smart-casual|presentación/.test(hay);
          if (f === 'formal') return /formal|ejecutiv|evento|saco|blazer/.test(hay);
          if (f === 'cita') return /cita|cena|bar|tarde-noche/.test(hay);
          if (f === 'casual') return /casual|urbano|fin de semana|streetwear|café|paseo|comida familiar/.test(hay);
          if (f === 'frío') return o.weather === 'cold' || /frío|fresco|otoño|invierno|bufanda|polar|gamuza|pea coat/.test(hay);
          if (f === 'calor') return o.weather === 'hot' || /calor|verano|bermuda/.test(hay);
          if (f === 'sport') return /gym|gimnasio|sport|senderismo|entrenamiento|caminata/.test(hay);
          if (f === 'casa') return /casa|pijama|dormir|descanso/.test(hay);
          return true;
        });
  const rank = (o: WardrobeOutfit) => (o.realPhotoFile ? 0 : o.aiPreviewFile ? 1 : 2);
  return [...list].sort((a, b) => rank(a) - rank(b));
});

function compatScoreWithCurrent(cat: WardrobeCategory, candId: string): number | null {
  const graph = props.compatibleByItem;
  if (!graph || Object.keys(graph).length === 0) return null;
  const otherEntries = Object.entries(selectedBySlot.value).filter(
    ([c, id]) => c !== cat && Boolean(id)
  ) as Array<[WardrobeCategory, string]>;
  if (otherEntries.length === 0) return null;

  const allowedPairs = new Set([
    'bottom|top', 'bottom|shoes', 'shoes|top', 'jacket|top',
    'bottom|jacket', 'jacket|shoes', 'accessory|top', 'accessory|jacket', 'pajama|top',
  ]);
  let sum = 0;
  let checked = 0;
  let blocked = false;
  for (const [otherCat, otherId] of otherEntries) {
    const pk = [cat, otherCat].sort().join('|');
    if (!allowedPairs.has(pk)) continue;
    checked++;
    const edge = (graph[otherId] || []).find((e) => e.id === candId);
    if (!edge) {
      blocked = true;
      break;
    }
    sum += edge.score;
  }
  if (blocked) return 0;
  return checked > 0 ? Math.round(sum / checked) : null;
}

function compatBadgeFor(cat: WardrobeCategory, candId: string): 'good' | 'warn' | null {
  const s = compatScoreWithCurrent(cat, candId);
  if (s === null) return null;
  return s > 0 ? 'good' : 'warn';
}

const filteredCandidatesForCategory = (cat: WardrobeCategory) => {
  const q = slotSearch.value.trim().toLowerCase();
  const currentId = selectedBySlot.value[cat];
  const filtered = candidatesForCategory(cat).filter((i) => {
    if (onlyCleanInPicker.value && i.id !== currentId && i.status !== 'guardada' && i.status !== 'limpia_sin_guardar') {
      return false;
    }
    if (!q) return true;
    const hay = [i.nickname, i.name, i.color, i.brand_style, i.fit_or_cut, i.distinguishing_details]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
  return [...filtered].sort((a, b) => {
    const sa = compatScoreWithCurrent(cat, a.id) ?? 50;
    const sb = compatScoreWithCurrent(cat, b.id) ?? 50;
    return sb - sa;
  });
};

const getItemThumb = (item: WardrobeItem) =>
  props.getPhotoUrl('garment', item.referencePhotoFile || item.photoFile);

const getOutfitCardThumb = (o: WardrobeOutfit) => {
  if (o.realPhotoFile) return props.getPhotoUrl('garment', o.realPhotoFile);
  if (o.aiPreviewFile) return props.getPhotoUrl('preview', o.aiPreviewFile);
  if (o.lookbookFile) return props.getPhotoUrl('preview', o.lookbookFile);
  return null;
};

const availableViewModes = computed(() => {
  const modes: Array<{ key: 'real' | 'ai' | 'lookbook'; label: string }> = [];
  if (props.activeOutfit?.realPhotoFile) modes.push({ key: 'real', label: 'Foto real' });
  if (props.activeOutfit?.aiPreviewFile) modes.push({ key: 'ai', label: 'Vista IA' });
  if (props.activeOutfit?.lookbookFile) modes.push({ key: 'lookbook', label: 'Lookbook' });
  if (modes.length === 0) modes.push({ key: 'lookbook', label: 'Vista previa' });
  return modes;
});

const activeViewMode = computed<'real' | 'ai' | 'lookbook'>(() => {
  if (viewMode.value !== 'auto') {
    if (viewMode.value === 'real' && props.activeOutfit?.realPhotoFile) return 'real';
    if (viewMode.value === 'ai' && props.activeOutfit?.aiPreviewFile) return 'ai';
    if (viewMode.value === 'lookbook' && props.activeOutfit?.lookbookFile) return 'lookbook';
  }
  if (props.activeOutfit?.realPhotoFile) return 'real';
  if (props.activeOutfit?.aiPreviewFile) return 'ai';
  if (props.activeOutfit?.lookbookFile) return 'lookbook';
  return 'lookbook';
});

const activeStageUrl = computed(() => {
  const o = props.activeOutfit;
  if (!o) return null;
  if (activeViewMode.value === 'real' && o.realPhotoFile) {
    return props.getPhotoUrl('garment', o.realPhotoFile);
  }
  if (activeViewMode.value === 'ai' && o.aiPreviewFile) {
    return props.getPhotoUrl('preview', o.aiPreviewFile);
  }
  if (o.lookbookFile) {
    return props.getPhotoUrl('preview', o.lookbookFile);
  }
  return null;
});

const viewBadgeText = computed(() => {
  if (activeViewMode.value === 'real') return '📸 Foto real de esta combinación';
  if (activeViewMode.value === 'ai') return '✨ Vista previa generada por IA';
  return '🧩 Tablero de tus prendas';
});

function handleSuggest() {
  emit('suggest', {
    occasion: occasionInput.value || 'casual',
    weather: weatherInput.value,
    generateAiPreview: autoAiOnSuggest.value,
  });
}

function triggerPreview(generateAi: boolean, forceRegenerate = false) {
  if (currentComboIds.value.length === 0) return;
  emit('preview', {
    garmentIds: currentComboIds.value,
    occasion: occasionInput.value || 'casual',
    weather: weatherInput.value,
    title: props.activeOutfit?.title || `Look: ${occasionInput.value || 'Casual'}`,
    stylistNotes: props.activeOutfit?.stylist_notes || '',
    generateAi,
    forceRegenerate,
  });
}

function pickSlotItem(cat: WardrobeCategory, itemId: string) {
  selectedBySlot.value = { ...selectedBySlot.value, [cat]: itemId };
  openSlotPicker.value = null;
  triggerPreview(autoAiOnSwap.value, false);
}

function clearSlot(cat: WardrobeCategory) {
  const copy = { ...selectedBySlot.value };
  delete copy[cat];
  selectedBySlot.value = copy;
  triggerPreview(autoAiOnSwap.value, false);
}

async function onBaseFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const b64 = await props.compressImage(file);
  emit('upload-base-photo', b64);
  input.value = '';
}
</script>
