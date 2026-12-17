<template>
  <div
    :class="mode === 'page'
      ? 'w-full'
      : 'fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4'"
    @click.self="mode !== 'page' ? $emit('close') : undefined"
  >
    <div
      :class="mode === 'page'
        ? 'bg-card border border-border/70 rounded-3xl shadow-sm w-full overflow-hidden'
        : 'bg-card border border-border/70 rounded-t-3xl sm:rounded-3xl shadow-2xl w-full max-w-full sm:max-w-5xl h-[94dvh] sm:h-auto sm:max-h-[90vh] flex flex-col overflow-hidden'"
    >
      <!-- 1. Barra superior fija (flex-none) -->
      <header class="flex-none flex items-center justify-between px-4 sm:px-6 py-3 bg-card/95 backdrop-blur-md border-b border-border/60 z-10 w-full max-w-full min-w-0">
        <NuxtLink
          v-if="mode === 'page'"
          to="/bazar"
          class="inline-flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground hover:text-foreground font-medium transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Volver al catálogo
        </NuxtLink>
        <button
          v-else
          type="button"
          class="inline-flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground hover:text-foreground font-medium transition-colors cursor-pointer"
          @click="$emit('close')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Volver al catálogo
        </button>

        <button
          v-if="mode !== 'page'"
          type="button"
          class="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
          aria-label="Cerrar"
          @click="$emit('close')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </header>

      <!-- 2. Contenido Scrolleable (flex-1: NUNCA se sobrepone con el footer) -->
      <main :class="mode === 'page' ? 'p-4 sm:p-6 md:p-8 w-full max-w-full min-w-0' : 'flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 md:p-8 w-full max-w-full min-w-0'">
        <div class="grid md:grid-cols-12 gap-5 md:gap-8 w-full max-w-full min-w-0">
          <!-- Columna Izquierda: Galería Visual -->
          <div class="md:col-span-6 space-y-3 w-full max-w-full min-w-0">
            <div class="w-full max-w-full aspect-square bg-secondary/40 rounded-2xl overflow-hidden relative group border border-border/50">
              <img
                v-if="currentImage"
                :src="imgProxy(currentImage, { width: 900 })"
                :alt="product.title"
                decoding="async"
                width="900"
                height="900"
                class="w-full h-full object-cover transition-all duration-300"
              />
              <div v-else class="w-full h-full flex items-center justify-center text-muted-foreground/40 font-serif italic text-xs">
                [ Imagen del Producto ]
              </div>

              <!-- Badge comercial limpio sobre la imagen -->
              <div v-if="product.category" class="absolute top-2.5 left-2.5">
                <span class="bg-background/90 backdrop-blur-md text-foreground text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-border/60 shadow-xs">
                  {{ product.category }}
                </span>
              </div>

              <!-- Controles de navegación de galería -->
              <template v-if="images.length > 1">
                <button
                  type="button"
                  @click="prevImage"
                  class="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/85 hover:bg-background text-foreground border border-border/60 shadow-md flex items-center justify-center transition-all opacity-90 hover:scale-105 cursor-pointer"
                  aria-label="Imagen anterior"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                </button>
                <button
                  type="button"
                  @click="nextImage"
                  class="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/85 hover:bg-background text-foreground border border-border/60 shadow-md flex items-center justify-center transition-all opacity-90 hover:scale-105 cursor-pointer"
                  aria-label="Siguiente imagen"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                </button>
                <div class="absolute bottom-2.5 right-2.5 bg-background/85 backdrop-blur-md text-foreground text-[10px] font-semibold px-2 py-0.5 rounded-full border border-border/60 shadow-xs">
                  {{ imgIdx + 1 }} / {{ images.length }}
                </div>
              </template>
            </div>

            <!-- Miniaturas -->
            <div v-if="images.length > 1" class="flex gap-2 overflow-x-auto pb-1 no-scrollbar w-full max-w-full min-w-0 touch-pan-x">
              <button
                v-for="(img, i) in images"
                :key="i"
                type="button"
                @click="selectImage(i)"
                :aria-label="'Ver imagen ' + (i + 1) + ' de ' + images.length"
                class="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                :class="imgIdx === i ? 'border-primary ring-2 ring-primary/20 scale-[1.02]' : 'border-border/40 opacity-70 hover:opacity-100'"
              >
                <img :src="imgProxy(img, { width: 120 })" loading="lazy" decoding="async" class="w-full h-full object-cover" />
              </button>
            </div>
          </div>

          <!-- Columna Derecha: Información y Opciones de Compra -->
          <div class="md:col-span-6 flex flex-col justify-between space-y-4 w-full max-w-full min-w-0">
            <!-- 1. Título y Descripción -->
            <div class="w-full max-w-full min-w-0">
              <h1 class="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-foreground leading-snug mb-1.5 break-words">
                {{ product.title }}
              </h1>

              <!-- Estrellas y resumen de opiniones -->
              <div class="flex items-center gap-2 mb-2">
                <div class="flex items-center text-amber-500 text-xs sm:text-sm">
                  <span v-for="star in 5" :key="star">
                    {{ star <= Math.round(reviewStats.averageRating || 0) ? '★' : '☆' }}
                  </span>
                </div>
                <span class="text-xs font-bold text-foreground">
                  {{ reviewStats.total > 0 ? reviewStats.averageRating.toFixed(1) : 'Nuevo' }}
                </span>
                <span class="text-xs text-muted-foreground">·</span>
                <button
                  type="button"
                  @click="scrollToReviews"
                  class="text-xs text-muted-foreground hover:text-primary transition-colors cursor-pointer underline-offset-2 hover:underline"
                >
                  {{ reviewStats.total > 0 ? `${reviewStats.total} ${reviewStats.total === 1 ? 'opinión' : 'opiniones'}` : 'Sin opiniones aún (sé el primero)' }}
                </button>
              </div>
              <div v-if="descriptionParagraphs.length > 0" class="space-y-1.5 text-xs sm:text-sm text-muted-foreground leading-relaxed break-words">
                <div :class="isDescriptionExpanded ? 'max-h-32 overflow-y-auto pr-1 space-y-1.5' : 'line-clamp-3'">
                  <p v-for="(p, idx) in visibleDescriptionParagraphs" :key="idx">
                    {{ p }}
                  </p>
                </div>
                <button
                  v-if="descriptionParagraphs.length > 1"
                  type="button"
                  @click="isDescriptionExpanded = !isDescriptionExpanded"
                  class="text-[11px] font-semibold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer pt-0.5"
                >
                  <span>{{ isDescriptionExpanded ? '− Ver menos' : '+ Ver más detalles' }}</span>
                </button>
              </div>
            </div>

            <!-- 2. Selector de Versiones (Limpieza total, sin gramos ni tecnicismos) -->
            <div v-if="variants.length > 1" class="space-y-1.5 w-full max-w-full min-w-0">
              <div class="flex items-center justify-between text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                <span>Versión / Modelo:</span>
                <span class="text-foreground font-bold truncate max-w-[180px]">{{ activeVariant?.name }}</span>
              </div>
              <div class="flex flex-wrap gap-2 w-full min-w-0">
                <button
                  v-for="(v, i) in variants"
                  :key="i"
                  type="button"
                  @click="variantIdx = i"
                  class="px-3 py-1.5 rounded-xl text-xs font-bold border transition-all inline-flex items-center gap-1.5 cursor-pointer text-left max-w-full"
                  :class="variantIdx === i
                    ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                    : 'border-border/80 bg-card hover:bg-secondary text-foreground'"
                >
                  <img v-if="v.imageUrl" :src="imgProxy(v.imageUrl, { width: 48 })" class="w-4 h-4 rounded object-cover shrink-0" />
                  <span class="truncate">{{ v.name }}</span>
                  <span v-if="!hasExplicitDimensionInName(v.name)" class="opacity-80 text-[10px] font-medium shrink-0">· {{ getVariantDimensions(v).tag }}</span>
                  <span class="font-normal opacity-90 shrink-0">({{ fmt(v.price) }})</span>
                </button>
              </div>

              <!-- Especificación / Qué incluye la versión seleccionada -->
              <div
                v-if="activeVariant && (activeVariant.description || getFallbackVariantDescription(activeVariant))"
                class="mt-2.5 p-3 rounded-xl border transition-all text-xs w-full max-w-full min-w-0"
                :class="isPartialVariant(activeVariant)
                  ? 'bg-amber-500/10 border-amber-500/35 text-amber-950 dark:text-amber-200'
                  : 'bg-secondary/45 border-border/70 text-muted-foreground'"
              >
                <div class="flex items-start gap-2.5">
                  <span class="text-sm shrink-0 mt-0.5">
                    {{ isPartialVariant(activeVariant) ? '⚠️' : '📦' }}
                  </span>
                  <div class="space-y-0.5 min-w-0 flex-1">
                    <p class="font-semibold text-foreground text-[11px] uppercase tracking-wider">
                      {{ isPartialVariant(activeVariant) ? 'Especificación importante de esta opción:' : '¿Qué incluye esta versión?' }}
                    </p>
                    <p class="leading-relaxed text-xs break-words">
                      {{ activeVariant.description || getFallbackVariantDescription(activeVariant) }}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Ficha Técnica Concreta (Medidas, Peso, Material, Tiempo de Producción) -->
            <div class="bg-secondary/35 border border-border/70 rounded-xl p-3.5 space-y-2.5 w-full max-w-full min-w-0">
              <div class="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <span class="text-sm">📏</span>
                <span class="text-[11px] uppercase tracking-wider font-bold text-muted-foreground">Especificaciones físicas:</span>
                <span v-if="variants.length > 1 && activeVariant" class="text-xs font-semibold text-primary truncate max-w-[150px]">({{ activeVariant.name }})</span>
              </div>

              <dl class="grid grid-cols-2 gap-2 text-xs">
                <div class="bg-background/70 rounded-lg px-2.5 py-1.5 border border-border/40">
                  <dt class="text-[10px] uppercase tracking-wider text-muted-foreground">Dimensiones</dt>
                  <dd class="font-bold text-foreground break-words">{{ dimensionsMmLabel }}</dd>
                </div>
                <div class="bg-background/70 rounded-lg px-2.5 py-1.5 border border-border/40">
                  <dt class="text-[10px] uppercase tracking-wider text-muted-foreground">Peso estimado</dt>
                  <dd class="font-bold text-foreground">{{ weightLabel }}</dd>
                </div>
                <div class="bg-background/70 rounded-lg px-2.5 py-1.5 border border-border/40">
                  <dt class="text-[10px] uppercase tracking-wider text-muted-foreground">Material</dt>
                  <dd class="font-bold text-foreground">{{ materialSpecLabel }}</dd>
                </div>
                <div class="bg-background/70 rounded-lg px-2.5 py-1.5 border border-border/40">
                  <dt class="text-[10px] uppercase tracking-wider text-muted-foreground">Producción</dt>
                  <dd class="font-bold text-foreground">{{ productionTimeLabel }}</dd>
                </div>
              </dl>
            </div>

            <!-- Banner Inteligente de Recomendación de Material Térmico/Ambiental -->
            <div
              v-if="productTier.id !== 'indoor'"
              class="rounded-xl border p-3.5 space-y-2.5 transition-all text-xs w-full max-w-full min-w-0"
              :class="productTier.id === 'auto'
                ? 'bg-amber-500/10 border-amber-500/35 text-amber-950 dark:text-amber-200'
                : 'bg-blue-500/10 border-blue-500/35 text-blue-950 dark:text-blue-200'"
            >
              <div class="flex items-start gap-2.5">
                <span class="text-xl shrink-0">{{ productTier.icon }}</span>
                <div class="space-y-1 flex-1 min-w-0">
                  <div class="flex items-center justify-between gap-2">
                    <h4 class="font-bold text-foreground text-xs leading-snug">{{ productTier.warningTitle }}</h4>
                    <span
                      class="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shrink-0 bg-background border"
                      :class="productTier.id === 'auto' ? 'text-amber-600 dark:text-amber-400 border-amber-500/40' : 'text-blue-600 dark:text-blue-400 border-blue-500/40'"
                    >
                      Resiste {{ productTier.maxOperatingTemp }}
                    </span>
                  </div>
                  <p class="text-xs text-muted-foreground leading-relaxed break-words">
                    {{ productTier.warningDesc }}
                  </p>
                </div>
              </div>

              <!-- Selector de Material -->
              <div class="pt-2 border-t border-border/50 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  @click="selectedMaterial = productTier.recommendedMaterial"
                  class="p-2 rounded-xl border text-left flex flex-col gap-0.5 cursor-pointer transition-all"
                  :class="selectedMaterial === productTier.recommendedMaterial
                    ? 'border-primary bg-primary text-primary-foreground font-bold shadow-xs'
                    : 'border-border/80 bg-card hover:bg-secondary text-foreground'"
                >
                  <div class="flex items-center justify-between text-xs">
                    <span class="font-bold">{{ productTier.recommendedMaterial }} (Recomendado)</span>
                    <span v-if="selectedMaterial === productTier.recommendedMaterial">✓</span>
                  </div>
                  <span class="text-[10px] opacity-85 font-normal">Térmicamente resistente</span>
                </button>

                <button
                  type="button"
                  @click="selectedMaterial = 'PLA'"
                  class="p-2 rounded-xl border text-left flex flex-col gap-0.5 cursor-pointer transition-all"
                  :class="selectedMaterial === 'PLA'
                    ? 'border-primary bg-primary text-primary-foreground font-bold shadow-xs'
                    : 'border-border/80 bg-card hover:bg-secondary text-muted-foreground'"
                >
                  <div class="flex items-center justify-between text-xs">
                    <span class="font-bold">PLA Estándar</span>
                    <span v-if="selectedMaterial === 'PLA'">✓</span>
                  </div>
                  <span class="text-[10px] opacity-85 font-normal">Solo para sombra/interiores</span>
                </button>
              </div>
            </div>

            <!-- 3. Selector de Color Simplificado (Colapsable) -->
            <div class="bg-card/70 border border-border/70 rounded-xl p-3 space-y-2 w-full max-w-full min-w-0">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Color de la pieza:</span>
                <span class="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <span
                    class="w-2.5 h-2.5 rounded-full inline-block border border-black/20"
                    :style="{ background: currentColorSwatch }"
                  ></span>
                  {{ selectedColorObj.label }}
                </span>
              </div>

              <!-- Fila compacta -->
              <div class="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  @click="selectedColorId = 'original'; showColorPicker = false"
                  class="px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 cursor-pointer transition-all"
                  :class="selectedColorId === 'original'
                    ? 'border-primary bg-primary/10 text-primary ring-1 ring-primary/40 font-bold'
                    : 'border-border/60 bg-background/60 hover:bg-secondary text-muted-foreground'"
                >
                  <span>✨</span>
                  <span>Como en la foto (Recomendado)</span>
                </button>

                <button
                  type="button"
                  @click="showColorPicker = !showColorPicker"
                  class="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-dashed border-border/80 hover:border-primary text-muted-foreground hover:text-foreground transition-all cursor-pointer flex items-center gap-1"
                >
                  <span>🎨</span>
                  <span>{{ showColorPicker ? 'Ocultar tonos' : (selectedColorId !== 'original' ? 'Cambiar tono' : 'Elegir otro tono') }}</span>
                </button>
              </div>

              <!-- Indicador de Disponibilidad de Color en Taller -->
              <div class="flex items-center justify-between text-[11px] pt-1 border-t border-border/40">
                <span class="text-muted-foreground">Disponibilidad del tono:</span>
                <span
                  class="font-semibold flex items-center gap-1"
                  :class="colorStockInfo.inStock ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'"
                >
                  <span>{{ colorStockInfo.inStock ? '⚡ En taller (Impresión inmediata)' : `⏱️ Sobre pedido (+${colorStockInfo.deliveryDays} días entrega)` }}</span>
                </span>
              </div>

              <!-- Paleta desplegable -->
              <div v-if="showColorPicker" class="pt-2 border-t border-border/40 animate-in fade-in duration-150">
                <div class="grid grid-cols-8 gap-1.5 sm:gap-2">
                  <button
                    v-for="color in SUNLU_BAMBU_COLORS"
                    :key="color.id"
                    type="button"
                    @click="selectedColorId = color.id"
                    class="group relative aspect-square rounded-xl flex items-center justify-center transition-all cursor-pointer focus:outline-none"
                    :class="selectedColorId === color.id
                      ? 'ring-2 ring-primary ring-offset-2 scale-105 shadow-md z-10'
                      : 'hover:scale-105 hover:shadow-xs opacity-90 hover:opacity-100'"
                    :style="{ backgroundColor: color.hex }"
                    :title="color.label"
                    :aria-label="color.label"
                  >
                    <div class="absolute inset-0 rounded-xl border border-black/15 dark:border-white/15 pointer-events-none"></div>
                    <svg
                      v-if="selectedColorId === color.id"
                      xmlns="http://www.w3.org/2000/svg"
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="3"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      :style="{ color: color.textColor }"
                      class="drop-shadow-xs"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- 4. Campo de Personalización (si aplica) -->
            <div v-if="isPersonalized" class="animate-in fade-in slide-in-from-top-2">
              <label class="block text-xs font-semibold uppercase tracking-wider mb-1 text-foreground">
                Texto a personalizar <span class="text-red-500">*</span>
              </label>
              <input
                type="text"
                v-model="customText"
                placeholder="Ej. Nombre a grabar o dedicatoria..."
                class="w-full h-9 px-3 rounded-xl border border-primary/50 bg-background text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <!-- 5. En Desktop (md:): Bloque de Precio + Cantidad + Botones Integrados -->
            <div class="hidden md:block bg-secondary/25 border border-border/70 rounded-2xl p-4 space-y-3">
              <div class="flex items-center justify-between gap-3">
                <div>
                  <span class="block text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                    {{ activeVariant && variants.length > 1 ? `Precio · ${activeVariant.name}` : 'Precio final · IVA incluido' }}
                  </span>
                  <div class="flex items-baseline gap-1">
                    <span class="text-3xl font-black text-primary tracking-tight">{{ priceLabel }}</span>
                    <span v-if="currentPrice > 0" class="text-xs font-bold text-muted-foreground">MXN</span>
                  </div>
                </div>

                <div class="flex items-center gap-2">
                  <div class="flex items-center border border-border rounded-xl bg-card h-10 px-1 shrink-0">
                    <button
                      type="button"
                      class="w-7 h-8 text-muted-foreground hover:text-foreground disabled:opacity-40 font-bold text-sm cursor-pointer"
                      @click="quantity > 1 ? quantity-- : null"
                      :disabled="quantity <= 1"
                    >
                      −
                    </button>
                    <span class="px-1 text-sm font-bold w-6 text-center">{{ quantity }}</span>
                    <button
                      type="button"
                      class="w-7 h-8 text-muted-foreground hover:text-foreground font-bold text-sm cursor-pointer"
                      @click="quantity++"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    @click="buyNow"
                    class="h-10 bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-sm px-5 rounded-xl transition-all shadow-md shadow-primary/20 hover:shadow-primary/30 justify-center items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <span>{{ currentPrice > 0 ? 'Comprar ahora' : 'Cotizar en WhatsApp' }}</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                  </button>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2 pt-2.5 border-t border-border/50">
                <button
                  type="button"
                  @click="addToCartOnly"
                  class="h-9 bg-card hover:bg-secondary text-foreground font-semibold text-xs px-2.5 rounded-xl transition-all flex justify-center items-center gap-1.5 border border-border/80 cursor-pointer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                  <span>Agregar al carrito</span>
                </button>

                <a
                  :href="whatsappInquiryUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="h-9 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-semibold text-xs px-2.5 rounded-xl transition-all flex justify-center items-center gap-1.5"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
                  <span>Dudas por WhatsApp</span>
                </a>
              </div>
            </div>

            <!-- 6. Factores de Venta y Garantías (Trust Badges comerciales) -->
            <div class="grid grid-cols-2 gap-2.5 py-3 border-t border-b border-border/50 text-xs">
              <div class="flex items-center gap-2 bg-secondary/15 p-2 rounded-xl border border-border/40">
                <span class="text-base shrink-0">🚚</span>
                <div class="min-w-0">
                  <p class="font-bold text-foreground text-[11px] leading-tight">Envío seguro</p>
                  <p class="text-[10px] text-muted-foreground leading-tight truncate">A todo México con rastreo</p>
                </div>
              </div>

              <div class="flex items-center gap-2 bg-secondary/15 p-2 rounded-xl border border-border/40">
                <span class="text-base shrink-0">🛡️</span>
                <div class="min-w-0">
                  <p class="font-bold text-foreground text-[11px] leading-tight">Garantía total</p>
                  <p class="text-[10px] text-muted-foreground leading-tight truncate">Reposición si llega dañado</p>
                </div>
              </div>

              <div class="flex items-center gap-2 bg-secondary/15 p-2 rounded-xl border border-border/40">
                <span class="text-base shrink-0">✨</span>
                <div class="min-w-0">
                  <p class="font-bold text-foreground text-[11px] leading-tight">Listo para usar</p>
                  <p class="text-[10px] text-muted-foreground leading-tight truncate">Pieza física terminada</p>
                </div>
              </div>

              <div class="flex items-center gap-2 bg-secondary/15 p-2 rounded-xl border border-border/40">
                <span class="text-base shrink-0">💳</span>
                <div class="min-w-0">
                  <p class="font-bold text-foreground text-[11px] leading-tight">Pago protegido</p>
                  <p class="text-[10px] text-muted-foreground leading-tight truncate">Tarjeta o transferencia</p>
                </div>
              </div>
            </div>

            <!-- Enlace WhatsApp discreto en móvil -->
            <div class="md:hidden pt-1">
              <a
                :href="whatsappInquiryUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="w-full h-9 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-semibold text-xs px-3 rounded-xl transition-all flex justify-center items-center gap-1.5"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
                <span>¿Tienes dudas? Escríbenos por WhatsApp</span>
              </a>
            </div>

            <!-- Atribución legal discreta -->
            <div v-if="product.licenseAttribution" class="pt-1 text-[10px] text-muted-foreground/60 text-center">
              Diseño original bajo licencia de autor: {{ product.licenseAttribution }}
            </div>
          </div>
        </div>

        <!-- 7. SECCIÓN DE RESEÑAS Y OPINIONES -->
        <section id="product-reviews-section" class="mt-8 pt-8 border-t border-border/70 space-y-6">
          <!-- Cabecera de la sección -->
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-semibold mb-1.5">
                <span>⭐</span>
                <span>Experiencia de Clientes</span>
              </div>
              <h2 class="text-xl sm:text-2xl font-serif font-bold text-foreground">
                Opiniones y Calificaciones
              </h2>
            </div>

            <button
              type="button"
              @click="showReviewForm = !showReviewForm"
              class="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-xs active:scale-95"
              :class="showReviewForm
                ? 'bg-secondary text-foreground hover:bg-secondary/80 border border-border'
                : 'bg-primary text-primary-foreground hover:bg-primary/90'"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
              <span>{{ showReviewForm ? 'Cancelar reseña' : 'Dejar mi opinión' }}</span>
            </button>
          </div>

          <!-- Resumen de Calificación y Barras -->
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 p-4 sm:p-6 bg-secondary/25 border border-border/70 rounded-2xl">
            <!-- Calificación general -->
            <div class="sm:col-span-5 flex flex-col justify-center items-center text-center border-b sm:border-b-0 sm:border-r border-border/60 pb-4 sm:pb-0 sm:pr-4">
              <span class="text-4xl sm:text-5xl font-black text-foreground tracking-tight">
                {{ reviewStats.total > 0 ? reviewStats.averageRating.toFixed(1) : '—' }}
              </span>
              <div class="flex items-center text-amber-500 text-lg my-1.5">
                <span v-for="s in 5" :key="s">
                  {{ s <= Math.round(reviewStats.averageRating || 0) ? '★' : '☆' }}
                </span>
              </div>
              <p class="text-xs text-muted-foreground">
                Basado en {{ reviewStats.total }} {{ reviewStats.total === 1 ? 'opinión' : 'opiniones' }}
                <span v-if="reviewStats.verifiedCount > 0" class="block text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">
                  ({{ reviewStats.verifiedCount }} con compra verificada)
                </span>
              </p>
            </div>

            <!-- Desglose de estrellas -->
            <div class="sm:col-span-7 flex flex-col justify-center space-y-1.5 sm:pl-2">
              <div
                v-for="starNum in [5, 4, 3, 2, 1]"
                :key="'star-row-'+starNum"
                class="flex items-center gap-2 text-xs"
              >
                <span class="w-7 text-right font-semibold text-muted-foreground">{{ starNum }} ★</span>
                <div class="flex-1 h-2 bg-secondary rounded-full overflow-hidden border border-border/40">
                  <div
                    class="h-full bg-amber-500 rounded-full transition-all duration-500"
                    :style="{ width: getStarPercentage(starNum) + '%' }"
                  ></div>
                </div>
                <span class="w-6 text-right text-[11px] text-muted-foreground">
                  {{ reviewStats.breakdown?.[starNum] || 0 }}
                </span>
              </div>
            </div>
          </div>

          <!-- GALERÍA DE FOTOS REALES DE CLIENTES -->
          <div
            v-if="reviewStats.customerPhotos && reviewStats.customerPhotos.length > 0"
            class="p-3.5 bg-secondary/30 border border-border/80 rounded-2xl space-y-2"
          >
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-foreground flex items-center gap-1.5">
                <span>📸</span>
                <span>Fotos reales de compradores ({{ reviewStats.customerPhotos.length }})</span>
              </span>
              <span class="text-[10px] text-muted-foreground font-medium">Click para ampliar</span>
            </div>
            <div class="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none">
              <div
                v-for="(cPhoto, cIdx) in reviewStats.customerPhotos"
                :key="'cust-gallery-' + cIdx"
                @click="selectedReviewPhoto = cPhoto"
                class="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl overflow-hidden border border-border/70 hover:border-primary cursor-zoom-in group shadow-xs transition-transform hover:scale-105"
                title="Ver fotografía en grande"
              >
                <img
                  :src="cPhoto"
                  loading="lazy"
                  class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  alt="Foto real compartida por cliente"
                />
              </div>
            </div>
          </div>

          <!-- DISCLAIMER DE AUTENTICIDAD Y COMPRA VERIFICADA -->
          <div class="p-3.5 sm:p-4 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-start gap-3 text-xs leading-relaxed">
            <span class="text-lg shrink-0 mt-0.5">🛡️</span>
            <div class="space-y-0.5">
              <span class="font-bold text-foreground text-xs block">
                Garantía de transparencia en reseñas:
              </span>
              <p class="text-muted-foreground">
                Las reseñas identificadas con el distintivo <strong class="text-emerald-700 dark:text-emerald-400 font-semibold">✓ Compra verificada</strong> provienen de clientes cuya orden fue confirmada y pagada en <em>elrincondebrandy.com</em>. Las opiniones sin dicho distintivo corresponden a valoraciones abiertas de la comunidad para retroalimentación de acabados y uso.
              </p>
            </div>
          </div>

          <!-- FORMULARIO DESPLEGABLE PARA CREAR RESEÑA -->
          <div
            v-if="showReviewForm"
            class="p-4 sm:p-6 bg-card border border-primary/30 rounded-2xl shadow-lg space-y-4 animate-in fade-in slide-in-from-top-3 duration-200"
          >
            <h3 class="text-base font-bold text-foreground flex items-center gap-2">
              <span>✍️</span>
              <span>Escribe tu reseña para {{ product.title }}</span>
            </h3>

            <!-- Selector Interactivo de Estrellas -->
            <div>
              <label class="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                Tu Calificación <span class="text-red-500">*</span>
              </label>
              <div class="flex items-center gap-1.5">
                <button
                  v-for="s in 5"
                  :key="'rate-btn-'+s"
                  type="button"
                  @click="formRating = s"
                  @mouseenter="formHoverRating = s"
                  @mouseleave="formHoverRating = 0"
                  class="text-2xl sm:text-3xl transition-transform hover:scale-110 cursor-pointer focus:outline-none"
                  :class="(formHoverRating ? s <= formHoverRating : s <= formRating) ? 'text-amber-500' : 'text-muted-foreground/30'"
                  :title="`${s} de 5 estrellas`"
                >
                  ★
                </button>
                <span class="text-xs font-bold text-foreground ml-2">
                  {{ (formHoverRating || formRating) }} de 5 estrellas
                </span>
              </div>
            </div>

            <!-- Campos: Nombre y Verificación -->
            <div class="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label class="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                  Tu Nombre o Apodo <span class="text-red-500">*</span>
                </label>
                <input
                  v-model="formAuthorName"
                  type="text"
                  placeholder="Ej. Roberto Martínez"
                  maxlength="60"
                  class="w-full h-10 px-3.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label class="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                  Folio de Pedido o Correo (Opcional)
                </label>
                <input
                  v-model="formOrderIdOrEmail"
                  type="text"
                  placeholder="Ej. #PED-42 o correo@ejemplo.com"
                  maxlength="100"
                  class="w-full h-10 px-3.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <p class="text-[10px] text-muted-foreground mt-0.5">
                  Si ya compraste este modelo, activará el distintivo de <strong>Compra Verificada</strong>.
                </p>
              </div>
            </div>

            <!-- Comentario -->
            <div>
              <label class="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                Tu Opinión / Experiencia (Opcional)
              </label>
              <textarea
                v-model="formComment"
                rows="3"
                placeholder="¿Qué tal quedaron los detalles, la resistencia o los acabados de la pieza?"
                maxlength="1000"
                class="w-full p-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-y"
              ></textarea>
            </div>

            <!-- Subir Fotos de la Pieza (Opcional) -->
            <div class="space-y-1.5">
              <div class="flex items-center justify-between">
                <label class="block text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Foto de tu pieza (Opcional)
                </label>
                <span v-if="formPhotos.length > 0" class="text-[11px] font-semibold text-primary">
                  {{ formPhotos.length }} de 3 fotos
                </span>
              </div>

              <!-- Vista previa de fotos adjuntadas -->
              <div v-if="formPhotos.length > 0" class="flex flex-wrap items-center gap-2">
                <div
                  v-for="(photoUrl, pIndex) in formPhotos"
                  :key="'form-photo-' + pIndex"
                  class="relative w-20 h-20 rounded-xl overflow-hidden border border-border shadow-sm group bg-secondary/30"
                >
                  <img :src="photoUrl" class="w-full h-full object-cover" alt="Foto adjuntada" />
                  <button
                    type="button"
                    @click="removeFormPhoto(pIndex)"
                    class="absolute top-1 right-1 w-5 h-5 bg-black/75 hover:bg-black text-white rounded-full flex items-center justify-center text-xs cursor-pointer transition-colors shadow-sm"
                    title="Eliminar foto"
                  >
                    ✕
                  </button>
                </div>

                <!-- Botón para añadir más si hay espacio -->
                <label
                  v-if="formPhotos.length < 3 && !uploadingPhoto"
                  class="w-20 h-20 rounded-xl border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors bg-secondary/20 hover:bg-secondary/40 text-muted-foreground hover:text-foreground"
                  title="Subir otra foto"
                >
                  <span class="text-base font-bold">➕</span>
                  <span class="text-[10px] font-semibold">Agregar</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    class="hidden"
                    @change="handlePhotoUpload"
                  />
                </label>

                <div
                  v-if="uploadingPhoto"
                  class="w-20 h-20 rounded-xl border border-primary/30 flex flex-col items-center justify-center gap-1 bg-primary/5"
                >
                  <span class="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></span>
                  <span class="text-[9px] font-bold text-primary">Subiendo...</span>
                </div>
              </div>

              <!-- Botón selector cuando aún no hay fotos -->
              <label
                v-else
                class="flex items-center gap-3 p-3 rounded-xl border-2 border-dashed border-border hover:border-primary/50 bg-secondary/20 hover:bg-secondary/35 transition-all cursor-pointer group"
              >
                <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center text-xl shrink-0 group-hover:scale-105 transition-transform">
                  <span v-if="!uploadingPhoto">📷</span>
                  <span v-else class="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></span>
                </div>
                <div class="min-w-0 flex-1">
                  <p class="text-xs font-bold text-foreground">
                    {{ uploadingPhoto ? 'Subiendo fotografía a la nube...' : 'Subir foto de tu pieza terminada' }}
                  </p>
                  <p class="text-[11px] text-muted-foreground">
                    Muestra los acabados, color o uso en tu espacio (JPG, PNG o WebP).
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  class="hidden"
                  :disabled="uploadingPhoto"
                  @change="handlePhotoUpload"
                />
              </label>
            </div>

            <!-- Acciones del Formulario -->
            <div class="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                @click="showReviewForm = false"
                class="px-4 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                @click="submitReview"
                :disabled="submittingReview || !formAuthorName.trim()"
                class="h-10 px-5 bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span v-if="submittingReview" class="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin"></span>
                <span>{{ submittingReview ? 'Publicando...' : 'Publicar reseña' }}</span>
              </button>
            </div>
          </div>

          <!-- LISTA DE RESEÑAS -->
          <div class="space-y-3">
            <div v-if="loadingReviews" class="text-center py-8 text-xs text-muted-foreground">
              Cargando opiniones de este producto...
            </div>

            <div v-else-if="reviews.length === 0" class="text-center py-10 px-4 bg-card border border-border/60 rounded-2xl">
              <span class="text-3xl block mb-2">💬</span>
              <p class="text-sm font-semibold text-foreground mb-1">Aún no hay opiniones para esta pieza</p>
              <p class="text-xs text-muted-foreground max-w-sm mx-auto mb-4">
                Si ya tienes este modelo o estás pensando en imprimirlo, sé el primero en dejar tu valoración.
              </p>
              <button
                type="button"
                @click="showReviewForm = true"
                class="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                <span>✍️</span>
                <span>Escribir primera reseña</span>
              </button>
            </div>

            <!-- Tarjetas individuales de reseña -->
            <div
              v-else
              v-for="rev in reviews"
              :key="rev.id"
              class="p-4 bg-card border border-border/70 rounded-2xl space-y-2 hover:border-border transition-colors"
            >
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-xs sm:text-sm font-bold text-foreground">
                    {{ rev.authorName }}
                  </span>

                  <!-- Badge de Compra Verificada vs Comunidad -->
                  <span
                    v-if="rev.isVerifiedPurchase"
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30"
                    title="Esta compra fue verificada y pagada en elrincondebrandy.com"
                  >
                    <span>✓</span>
                    <span>🛡️ Compra verificada</span>
                  </span>
                  <span
                    v-else
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-secondary/60 text-muted-foreground border border-border/50"
                  >
                    <span>Comunidad</span>
                  </span>
                </div>

                <div class="flex items-center gap-2">
                  <div class="flex items-center text-amber-500 text-xs">
                    <span v-for="st in 5" :key="st">
                      {{ st <= rev.rating ? '★' : '☆' }}
                    </span>
                  </div>
                  <span class="text-[11px] text-muted-foreground/70">
                    {{ formatRelativeDate(rev.createdAt) }}
                  </span>
                </div>
              </div>

              <p v-if="rev.comment" class="text-xs sm:text-sm text-foreground/90 leading-relaxed break-words whitespace-pre-line">
                {{ rev.comment }}
              </p>

              <!-- Fotos subidas por clientes en esta reseña -->
              <div v-if="rev.photos && rev.photos.length > 0" class="pt-2 flex flex-wrap gap-2">
                <div
                  v-for="(photoUrl, pIdx) in rev.photos"
                  :key="'rev-photo-' + rev.id + '-' + pIdx"
                  @click="selectedReviewPhoto = photoUrl"
                  class="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-border/80 hover:border-primary cursor-zoom-in group shadow-xs transition-all hover:scale-[1.02]"
                  title="Click para ampliar fotografía"
                >
                  <img
                    :src="photoUrl"
                    loading="lazy"
                    class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    alt="Foto de la pieza impresa por el cliente"
                  />
                  <div class="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <span class="text-white text-xs font-bold drop-shadow-md bg-black/50 px-2 py-0.5 rounded-full">🔍 Ampliar</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <!-- 3. FOOTER MÓVIL -->
      <footer class="md:hidden flex-none p-3 bg-card/95 backdrop-blur-md border-t border-border flex items-center justify-between gap-3 shadow-2xl z-20" :class="mode === 'page' ? 'sticky bottom-0' : ''">
        <!-- Precio y Cantidad -->
        <div class="flex items-center gap-2">
          <div class="min-w-0">
            <span class="block text-[9px] text-muted-foreground uppercase font-semibold leading-tight">Total</span>
            <div class="flex items-baseline gap-0.5">
              <span class="text-lg font-black text-primary leading-tight">{{ priceLabel }}</span>
              <span v-if="currentPrice > 0" class="text-[9px] font-bold text-muted-foreground">MXN</span>
            </div>
          </div>

          <!-- Selector de Cantidad compacto en el footer -->
          <div class="flex items-center border border-border rounded-lg bg-secondary/40 h-8 px-1 shrink-0">
            <button
              type="button"
              class="w-6 h-7 text-muted-foreground hover:text-foreground disabled:opacity-40 font-bold text-xs cursor-pointer"
              @click="quantity > 1 ? quantity-- : null"
              :disabled="quantity <= 1"
            >
              −
            </button>
            <span class="px-1 text-xs font-bold w-4 text-center">{{ quantity }}</span>
            <button
              type="button"
              class="w-6 h-7 text-muted-foreground hover:text-foreground font-bold text-xs cursor-pointer"
              @click="quantity++"
            >
              +
            </button>
          </div>
        </div>

        <!-- Botones de Acción Móvil -->
        <div class="flex items-center gap-2 flex-1 justify-end">
          <button
            type="button"
            @click="addToCartOnly"
            class="h-10 w-10 bg-secondary/80 hover:bg-secondary text-foreground rounded-xl border border-border flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-all"
            title="Agregar al carrito"
            aria-label="Agregar al carrito"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          </button>

          <button
            type="button"
            @click="buyNow"
            class="flex-1 h-10 bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-xs sm:text-sm px-3 rounded-xl transition-all shadow-md shadow-primary/25 flex justify-center items-center gap-1.5 cursor-pointer active:scale-[0.98] whitespace-nowrap"
          >
            <span>{{ currentPrice > 0 ? 'Comprar ahora' : 'Cotizar en WhatsApp' }}</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </button>
        </div>
      </footer>
    </div>

    <!-- Modal Lightbox de Fotografía de Reseña -->
    <Teleport to="body">
      <div
        v-if="selectedReviewPhoto"
        class="fixed inset-0 z-[120] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
        @click="selectedReviewPhoto = null"
      >
        <button
          type="button"
          @click="selectedReviewPhoto = null"
          class="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 hover:bg-white/35 text-white flex items-center justify-center text-lg font-bold transition-all cursor-pointer z-10 shadow-lg"
          title="Cerrar vista previa"
        >
          ✕
        </button>
        <img
          :src="selectedReviewPhoto"
          class="max-w-[95vw] max-h-[90vh] rounded-2xl object-contain shadow-2xl animate-in zoom-in-95 duration-150"
          alt="Fotografía de la reseña en alta resolución"
          @click.stop
        />
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted } from 'vue';
import { imgProxy } from '~/utils/imgProxy';
import { useCartStore } from '~/stores/cart';
import { toast } from 'vue-sonner';
import { trackEvent } from '~/utils/analytics';
import { getProductParagraphs } from '~/utils/formatDescription';
import { API_URL as apiBase } from '~/utils/apiUrl';

interface Review {
  id: number;
  productId: number;
  userId?: number | null;
  orderId?: number | null;
  authorName: string;
  rating: number;
  comment?: string | null;
  photos?: string[];
  isVerifiedPurchase: boolean | number;
  status: string;
  createdAt: string;
}

interface ReviewStats {
  total: number;
  averageRating: number;
  verifiedCount: number;
  customerPhotosCount?: number;
  customerPhotos?: string[];
  breakdown: Record<number, number>;
}

interface Variant {
  name: string;
  grams: number;
  hours: number;
  price: number;
  imageIndex?: number;
  imageUrl?: string;
  filament?: string;
  dimensions?: string;
  sizeLabel?: string;
  description?: string;
  isPartial?: boolean;
}

interface VariantDimensions {
  text: string;
  tag: string;
  scalePercent: number;
}

interface Product {
  id?: number | string;
  slug?: string | null;
  title: string;
  description?: string | null;
  descriptionHtml?: string | null;
  imageUrl?: string | null;
  price?: number | string | null;
  priceFrom?: number | null;
  variants?: Variant[] | null;
  tags?: string[] | null;
  images?: string[] | null;
  source?: string | null;
  sourceUrl?: string | null;
  externalId?: string | null;
  licenseAttribution?: string | null;
  category?: string | null;
  averageRating?: number | null;
  reviewCount?: number | null;
}

const props = defineProps<{
  product: Product;
  initialVariantIdx?: number;
  mode?: 'modal' | 'page';
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'select-tag', tag: string): void;
}>();

import {
  SUNLU_BAMBU_COLORS,
  ORIGINAL_COLOR_OPTION,
  detectMaterialTier,
  type FilamentColor,
  type MaterialTierInfo
} from '~/data/filament-colors';
import { useFilamentsStore } from '~/stores/filaments';

const filamentsStore = useFilamentsStore();

// Nivel y recomendación térmica/ambiental
const productTier = computed<MaterialTierInfo>(() => {
  return detectMaterialTier(props.product.title || '', props.product.category || '', props.product.tags || []);
});

// Material seleccionado (default: el recomendado para su nivel)
const selectedMaterial = ref<string>('PLA');

watch(
  () => productTier.value,
  (tier) => {
    if (tier && tier.id !== 'indoor') {
      selectedMaterial.value = tier.recommendedMaterial;
    } else {
      selectedMaterial.value = 'PLA';
    }
  },
  { immediate: true }
);

const colorsList = computed(() => {
  return filamentsStore.filaments.length ? filamentsStore.filaments : SUNLU_BAMBU_COLORS;
});

const selectedColorId = ref<string>('original');
const showColorPicker = ref<boolean>(false);

const selectedColorObj = computed(() => {
  if (selectedColorId.value === 'original') return ORIGINAL_COLOR_OPTION;
  return colorsList.value.find(c => c.id === selectedColorId.value) || ORIGINAL_COLOR_OPTION;
});

const currentColorSwatch = computed(() => {
  if (selectedColorId.value === 'original') return ORIGINAL_COLOR_OPTION.swatch;
  const found = colorsList.value.find(c => c.id === selectedColorId.value);
  return found ? found.hex : '#18181B';
});

const colorStockInfo = computed(() => {
  return filamentsStore.getColorStatus(selectedColorId.value);
});

const images = computed(() => {
  const set = new Set<string>();
  if (props.product.imageUrl) set.add(props.product.imageUrl);
  if (Array.isArray(props.product.images)) {
    for (const img of props.product.images) {
      if (img) set.add(img);
    }
  }
  if (Array.isArray(props.product.variants)) {
    for (const v of props.product.variants) {
      if (v?.imageUrl) set.add(v.imageUrl);
    }
  }
  return Array.from(set);
});

const imgIdx = ref(0);
const currentImage = computed(() => images.value[imgIdx.value] || '');

function prevImage() {
  if (images.value.length <= 1) return;
  imgIdx.value = (imgIdx.value - 1 + images.value.length) % images.value.length;
}

function nextImage() {
  if (images.value.length <= 1) return;
  imgIdx.value = (imgIdx.value + 1) % images.value.length;
}

const variants = computed(() => Array.isArray(props.product.variants) ? props.product.variants : []);
const variantIdx = ref(props.initialVariantIdx ?? 0);
const activeVariant = computed(() => variants.value[variantIdx.value] || null);

function isPartialVariant(v: any): boolean {
  if (!v || !v.name) return false;
  if (v.isPartial !== undefined) return Boolean(v.isPartial);
  const n = v.name.toLowerCase();
  return /(\bsolo\b|\bsin\b|repuesto|refacci[oó]n|accesorio|recambio|\bpieza individual\b|solo conector|solo adaptador|solo base|solo tapa)/i.test(n);
}

function getFallbackVariantDescription(v: any): string {
  if (!v) return '';
  if (v.description) return v.description;
  const n = (v.name || '').toLowerCase();
  const title = (props.product.title || '').toLowerCase();
  if (/(ajedrez|chess)/i.test(title)) {
    if (/tablero/i.test(n) && !/pieza/i.test(n)) {
      return 'Incluye únicamente el tablero de juego temático. No incluye las piezas ni figuras.';
    }
    if (/pieza/i.test(n) && !/tablero/i.test(n)) {
      return 'Incluye únicamente el juego de 32 figuras de ajedrez. No incluye el tablero.';
    }
    if (/completo/i.test(n)) {
      return 'Incluye el juego completo: Tablero y las 32 figuras temáticas listas para jugar.';
    }
  }
  if (/(l[aá]mpara|iluminaci[oó]n|bur[oó])/i.test(title)) {
    if (/c[uú]pula|pantalla/i.test(n)) {
      return 'Incluye únicamente la cúpula o pantalla superior. Es una refacción/reemplazo y no incluye la base, el tallo ni el socket.';
    }
    if (/tallo|soporte principal/i.test(n)) {
      return 'Incluye únicamente la estructura del tallo soporte. No incluye la cúpula, base ni socket.';
    }
    if (/base/i.test(n)) {
      return 'Incluye únicamente la base inferior difusora. No incluye el tallo ni la cúpula.';
    }
    if (/socket|adaptador/i.test(n)) {
      return 'Incluye únicamente el accesorio adaptador para socket. No incluye foco ni lámpara.';
    }
    if (/completo|set/i.test(n)) {
      return 'Incluye la estructura completa de la lámpara (Cúpula, Tallo, Base y Adaptador) lista para usar con tu foco LED preferido.';
    }
  }
  return '';
}

function hasExplicitDimensionInName(name?: string): boolean {
  if (!name) return false;
  return /(\d+(?:\.\d+)?)\s*(?:cm|cms|centímetros|centimetros|mm)\b/i.test(name) || /\d+\s*[x×]\s*\d+/i.test(name);
}

function getVariantDimensions(v: Variant | null): VariantDimensions {
  const p1sMax = 25.6; // cm (Cama Bambu Lab P1S: 25.6 × 25.6 × 25.6 cm)
  const title = (props.product.title || '').toLowerCase();
  const cat = (props.product.category || '').toLowerCase();
  const rawVName = v?.name || '';
  const vName = rawVName.toLowerCase();
  const grams = Number(v?.grams || (props.product as any)?.grams || 60);

  // 1. Dimensiones explícitas de la BD / IA
  if (v?.dimensions) {
    const dimStr = v.dimensions;
    const tag = v.sizeLabel || dimStr.split('x')[0].split('×')[0].trim();
    const match = dimStr.match(/(\d+(?:\.\d+)?)/);
    const mainDim = match ? parseFloat(match[1]) : 10;
    const scale = Math.min(Math.round((mainDim / p1sMax) * 100), 100);
    return {
      text: dimStr,
      tag: tag.startsWith('~') ? tag : `~${tag}`,
      scalePercent: Math.max(scale, 10)
    };
  }

  // 1.1 Si el nombre de la variante contiene dimensiones explícitas (ej: "Compacta (11 cm)", "Grande (24 cm)", "15x10x5 cm")
  const explicit3DMatch = rawVName.match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)(?:\s*[x×]\s*(\d+(?:\.\d+)?))?\s*(?:cm)?/i);
  const explicitCmMatch = rawVName.match(/(\d+(?:\.\d+)?)\s*(?:cm|cms|centímetros|centimetros)\b/i);

  if (explicit3DMatch) {
    const d1 = parseFloat(explicit3DMatch[1]);
    const d2 = parseFloat(explicit3DMatch[2]);
    const d3 = explicit3DMatch[3] ? parseFloat(explicit3DMatch[3]) : null;
    const maxD = Math.max(d1, d2, d3 || 0);
    const scale = Math.min(Math.round((maxD / p1sMax) * 100), 100);
    const fullText = d3 ? `~${d1} × ${d2} × ${d3} cm` : `~${d1} × ${d2} cm`;
    return {
      text: fullText,
      tag: `~${maxD} cm`,
      scalePercent: Math.max(scale, 10)
    };
  } else if (explicitCmMatch) {
    const size = parseFloat(explicitCmMatch[1]);
    const scale = Math.min(Math.round((size / p1sMax) * 100), 100);
    return {
      text: `~${size} cm de dimensión principal / altura`,
      tag: `~${size} cm`,
      scalePercent: Math.max(scale, 10)
    };
  }

  // 2. Cortadores de galletas / Repostería / Sellos
  if (/(galleta|cortador|sello|reposter)/i.test(title) || /reposter/i.test(cat)) {
    const isPack = /(pack|set|juego|4|5|6)/i.test(vName) || /(pack|set|juego)/i.test(title);
    let sz = 8.0;
    let desc = 'Tamaño galleta estándar clásica';
    if (grams < 40) {
      sz = 6.5;
      desc = 'Para galletas pequeñas / bocadillos';
    } else if (grams < 90) {
      sz = 8.0;
      desc = 'Tamaño galleta estándar clásica';
    } else if (grams < 130) {
      sz = 8.5;
      desc = 'Set repostería (~8.5 cm c/u)';
    } else {
      sz = 10.0;
      desc = 'Tamaño grande / repostería premium';
    }
    const prefix = isPack ? 'Set multiset · ' : '';
    return {
      text: `${prefix}~${sz.toFixed(1)} × ${sz.toFixed(1)} cm (Grosor ~1.5 cm) · ${desc}`,
      tag: `~${sz.toFixed(1)} cm`,
      scalePercent: Math.round((sz / p1sMax) * 100)
    };
  }

  // 3. Fidgets, giroscopios, antiestrés, cubos, juguetes articulados
  if (/(fidget|giroscopio|antiestr|cubo|spinner|articulad)/i.test(title)) {
    if (grams < 35) {
      return {
        text: '~5.5 × 5.5 × 2.0 cm · Tamaño bolsillo / llavero',
        tag: '~5.5 cm',
        scalePercent: Math.round((5.5 / p1sMax) * 100)
      };
    } else if (grams < 75) {
      return {
        text: '~8.0 × 8.0 × 3.5 cm · Tamaño palma de la mano',
        tag: '~8.0 cm',
        scalePercent: Math.round((8.0 / p1sMax) * 100)
      };
    } else {
      return {
        text: '~10.5 × 10.5 × 4.5 cm · Tamaño mediano de escritorio',
        tag: '~10.5 cm',
        scalePercent: Math.round((10.5 / p1sMax) * 100)
      };
    }
  }

  // 4. Soportes, bases, organizadores, stands
  if (/(soporte|base\b|organizador|stand|dock|\bporta[-\s]?(celular|smartphone|telefono|teléfono|control|mando|tablet|laptop|auricular|audifono|audífonos|lapicero|plumas|tarjetas?)\b)/i.test(title)) {
    if (grams < 60) {
      return {
        text: '~9.5 × 7.0 × 4.5 cm · Compacto de escritorio',
        tag: '~9.5 cm',
        scalePercent: Math.round((9.5 / p1sMax) * 100)
      };
    } else if (grams < 120) {
      return {
        text: '~14.0 × 9.5 × 7.5 cm · Para celulares y accesorios',
        tag: '~14 cm',
        scalePercent: Math.round((14.0 / p1sMax) * 100)
      };
    } else {
      return {
        text: '~19.0 × 13.0 × 10.0 cm · Base amplia reforzada',
        tag: '~19 cm',
        scalePercent: Math.round((19.0 / p1sMax) * 100)
      };
    }
  }

  // 5. Portavelas, velas, candelabros, lámparas, macetas, floreros
  if (/(portavela|vela\b|candelabr|lámpara|lampara|maceta|macetero|florero|jarrón|jarron)/i.test(title)) {
    if (grams < 70) {
      return {
        text: '~8.0 × 8.0 × 7.0 cm · Tamaño pequeño / vela de té',
        tag: '~8 cm',
        scalePercent: Math.round((8.0 / p1sMax) * 100)
      };
    } else if (grams < 150) {
      return {
        text: '~12.0 × 12.0 × 11.0 cm · Tamaño mediano decorativo',
        tag: '~12 cm',
        scalePercent: Math.round((12.0 / p1sMax) * 100)
      };
    } else {
      return {
        text: '~16.0 × 16.0 × 15.0 cm · Tamaño grande / vela pilar',
        tag: '~16 cm',
        scalePercent: Math.round((16.0 / p1sMax) * 100)
      };
    }
  }

  // 5. Ajedrez / Chess
  if (/(ajedrez|chess)/i.test(title)) {
    if (/tablero/i.test(vName) && !/pieza/i.test(vName)) {
      return {
        text: '~22.0 × 22.0 × 1.8 cm · Tablero oficial de juego',
        tag: '~22 cm',
        scalePercent: Math.round((22.0 / p1sMax) * 100)
      };
    }
    if (/pieza/i.test(vName) && !/tablero/i.test(vName)) {
      return {
        text: '32 piezas · Rey: ~7.5 cm de alto · Peón: ~4.5 cm',
        tag: 'Rey ~7.5 cm',
        scalePercent: Math.round((7.5 / p1sMax) * 100)
      };
    }
    if (/completo/i.test(vName)) {
      return {
        text: 'Tablero ~22 × 22 cm + 32 piezas (Rey ~7.5 cm alt.)',
        tag: 'Tablero ~22 cm',
        scalePercent: Math.round((22.0 / p1sMax) * 100)
      };
    }
  }

  // 6. Estimación física volumétrica acotada a la cama Bambu P1S (25.6 × 25.6 × 25.6 cm)
  const vol = Math.max(grams, 10) / 0.35;
  const rawSide = Math.pow(vol, 1 / 3) * 1.45;
  const side = Math.min(Math.round(rawSide * 10) / 10, p1sMax);
  const w = Math.min(Math.round(side * 0.8 * 10) / 10, p1sMax);
  const h = Math.min(Math.round(side * 0.55 * 10) / 10, p1sMax);
  const scale = Math.min(Math.round((side / p1sMax) * 100), 100);

  return {
    text: `~${side.toFixed(1)} × ${w.toFixed(1)} × ${h.toFixed(1)} cm`,
    tag: `~${side.toFixed(1)} cm`,
    scalePercent: Math.max(scale, 10)
  };
}

const activeVariantDimensions = computed(() => getVariantDimensions(activeVariant.value));

function syncVariantImage(idx: number) {
  const v = variants.value[idx];
  if (!v) return;
  if (v.imageIndex !== undefined && v.imageIndex >= 0 && v.imageIndex < images.value.length) {
    imgIdx.value = v.imageIndex;
    return;
  }
  if (v.imageUrl) {
    const cleanV = v.imageUrl.split('?')[0].toLowerCase();
    const foundIdx = images.value.findIndex(img => {
      const cleanImg = img.split('?')[0].toLowerCase();
      if (cleanImg === cleanV) return true;
      const targetName = cleanV.split('/').pop();
      return Boolean(targetName && targetName.length > 5 && cleanImg.includes(targetName));
    });
    if (foundIdx !== -1) {
      imgIdx.value = foundIdx;
    }
  }
}

function selectImage(i: number) {
  imgIdx.value = i;
  const currentImg = images.value[i];
  if (currentImg && variants.value.length > 1) {
    const cleanCurrent = currentImg.split('?')[0].toLowerCase();
    const matchingVarIdx = variants.value.findIndex(v => {
      if (!v?.imageUrl) return false;
      const cleanV = v.imageUrl.split('?')[0].toLowerCase();
      if (cleanV === cleanCurrent) return true;
      const targetName = cleanV.split('/').pop();
      return Boolean(targetName && targetName.length > 5 && cleanCurrent.includes(targetName));
    });
    if (matchingVarIdx !== -1 && matchingVarIdx !== variantIdx.value) {
      variantIdx.value = matchingVarIdx;
    }
  }
}

watch(variantIdx, (newIdx) => {
  syncVariantImage(newIdx);
});

const isPersonalized = computed(() => {
  if (/personaliz|custom|nombre|qr/i.test(props.product.title || '')) return true;
  if (!variants.value.length) return false;
  const v = variants.value[variantIdx.value];
  return Boolean(v && v.name && /personalizada|personalizado|custom|nombre/i.test(v.name));
});
const customText = ref('');

const currentPrice = computed(() => {
  let base = 0;
  if (variants.value.length) {
    base = variants.value[variantIdx.value]?.price ?? 0;
  } else {
    base = props.product.priceFrom ?? (typeof props.product.price === 'number' ? props.product.price : parseFloat(String(props.product.price ?? 0)));
  }

  // Ajuste si se escoge material de ingeniería superior (PETG / ASA)
  if (selectedMaterial.value !== 'PLA' && productTier.value.id !== 'indoor') {
    const delta = (base * (productTier.value.priceDeltaPercent || 0)) / 100;
    return Math.round(base + delta);
  }
  return base;
});

const priceLabel = computed(() => {
  const n = currentPrice.value ?? 0;
  if (!n || n <= 0) return 'Bajo cotización';
  return fmt(n);
});

function fmt(n: number): string {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n);
}

onMounted(() => {
  filamentsStore.fetchFilaments();
  if (props.initialVariantIdx !== undefined && props.initialVariantIdx >= 0) {
    variantIdx.value = props.initialVariantIdx;
    syncVariantImage(props.initialVariantIdx);
  }
  const itemPrice = currentPrice.value || (typeof props.product.price === 'number' ? props.product.price : (props.product.priceFrom || 0));
  trackEvent(
    'view_item',
    {
      currency: 'MXN',
      value: itemPrice,
      items: [
        {
          item_id: props.product.id,
          item_name: props.product.title,
          price: itemPrice
        }
      ]
    },
    { viewed_product: props.product.title }
  );
});

const isDescriptionExpanded = ref(false);
const descriptionParagraphs = computed(() => getProductParagraphs(props.product.description, 2));
const visibleDescriptionParagraphs = computed(() => {
  if (isDescriptionExpanded.value) return descriptionParagraphs.value;
  return descriptionParagraphs.value.slice(0, 1);
});

const cart = useCartStore();
const quantity = ref(1);

const dimensionsMmLabel = computed(() => {
  const txt = activeVariantDimensions.value?.text || '';
  const m = txt.match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)(?:\s*[x×]\s*(\d+(?:\.\d+)?))?\s*cm/i);
  if (m) {
    const mm = [m[1], m[2], m[3]].filter(Boolean).map(v => Math.round(parseFloat(v!) * 10)).join(' × ');
    return `${mm} mm (${m[0].replace(/^~/, '')})`;
  }
  const single = txt.match(/(\d+(?:\.\d+)?)\s*cm/i);
  if (single) {
    const mm = Math.round(parseFloat(single[1]) * 10);
    return `~${mm} mm (~${single[1]} cm)`;
  }
  return txt || 'Estándar';
});

const weightLabel = computed(() => {
  const g = Number(activeVariant.value?.grams) || 0;
  return g > 0 ? `${Math.round(g)} g` : 'Estándar';
});

const materialSpecLabel = computed(() => {
  if (selectedMaterial.value === 'PETG') return 'PETG técnico (hasta 75 °C)';
  return 'PLA+ mate de alta rigidez';
});

const productionTimeLabel = computed(() => {
  const h = Number(activeVariant.value?.hours) || 0;
  if (h <= 0) return '1–2 días hábiles';
  if (h <= 4) return '1 día hábil';
  if (h <= 12) return '1–2 días hábiles';
  return '2–3 días hábiles';
});

const whatsappInquiryUrl = computed(() => {
  const vName = activeVariant.value ? ` (${activeVariant.value.name})` : '';
  const matNote = selectedMaterial.value !== 'PLA' ? ` en ${selectedMaterial.value}` : '';
  const colorNote = selectedColorId.value !== 'original' ? ` en color ${selectedColorObj.value.label}` : '';
  const pathSeg = props.product.slug || props.product.id;
  const shareUrl = `https://elrincondebrandy.com/bazar/${pathSeg}`;
  const msg = `Hola, me interesa "${props.product.title}"${vName}${matNote}${colorNote} en El Bazar (${priceLabel.value}):\n${shareUrl}\n\n¿Me podrías dar más información?`;
  return `https://wa.me/524421752026?text=${encodeURIComponent(msg)}`;
});

function resolveOrderNote(): string {
  const parts: string[] = [];
  if (selectedMaterial.value !== 'PLA') {
    parts.push(`Material: ${selectedMaterial.value} (${productTier.value.badge})`);
  } else {
    parts.push('Material: PLA Estándar');
  }
  if (selectedColorId.value !== 'original') {
    parts.push(`Color: ${selectedColorObj.value.label}`);
  }
  if (customText.value.trim()) {
    parts.push(`Personalizado: ${customText.value.trim()}`);
  }
  return parts.join(' | ');
}

function buyNow() {
  if (currentPrice.value <= 0) {
    toast.info('Producto bajo cotización', { description: 'Te estamos redirigiendo a WhatsApp para cotizar esta pieza a medida.' });
    window.open(whatsappInquiryUrl.value, '_blank');
    return;
  }
  if (isPersonalized.value && !customText.value.trim()) {
    toast.error('Atención', { description: 'Por favor, ingresa el texto a personalizar.' });
    return;
  }
  cart.addItem(props.product, variantIdx.value, quantity.value, resolveOrderNote());
  cart.openCart();
  emit('close');
}

function addToCartOnly() {
  if (currentPrice.value <= 0) {
    toast.info('Producto bajo cotización', { description: 'Te estamos redirigiendo a WhatsApp para cotizar esta pieza a medida.' });
    window.open(whatsappInquiryUrl.value, '_blank');
    return;
  }
  if (isPersonalized.value && !customText.value.trim()) {
    toast.error('Atención', { description: 'Por favor, ingresa el texto a personalizar.' });
    return;
  }
  cart.addItem(props.product, variantIdx.value, quantity.value, resolveOrderNote());
  toast.success('Agregado al carrito', {
    description: `${quantity.value}x ${props.product.title}`,
    duration: 3000
  });
}

// --- LÓGICA DE RESEÑAS Y OPINIONES ---
const reviews = ref<Review[]>([]);
const reviewStats = ref<ReviewStats>({
  total: Number(props.product.reviewCount) || 0,
  averageRating: Number(props.product.averageRating) || 0,
  verifiedCount: 0,
  customerPhotosCount: 0,
  customerPhotos: [],
  breakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
});
const loadingReviews = ref(false);
const showReviewForm = ref(false);
const submittingReview = ref(false);
const formAuthorName = ref('');
const formRating = ref(5);
const formHoverRating = ref(0);
const formComment = ref('');
const formOrderIdOrEmail = ref('');
const formPhotos = ref<string[]>([]);
const uploadingPhoto = ref(false);
const selectedReviewPhoto = ref<string | null>(null);

async function compressImageToDataUrl(file: File, maxDimension = 1200, quality = 0.85): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

async function handlePhotoUpload(event: Event) {
  const input = event.target as HTMLInputElement;
  if (!input.files || input.files.length === 0) return;

  const files = Array.from(input.files);
  const remainingSlots = 3 - formPhotos.value.length;
  if (remainingSlots <= 0) {
    toast.error('Límite de fotos alcanzado', { description: 'Puedes subir hasta 3 fotografías por reseña.' });
    input.value = '';
    return;
  }

  const selectedFiles = files.slice(0, remainingSlots);
  uploadingPhoto.value = true;

  try {
    for (const file of selectedFiles) {
      if (!file.type.startsWith('image/')) {
        toast.error('Formato no válido', { description: `${file.name} no es una imagen compatible.` });
        continue;
      }

      const base64 = await compressImageToDataUrl(file);

      const res = await fetch(`${apiBase}/products/reviews/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64 }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al subir la fotografía');
      }

      if (data.url) {
        formPhotos.value.push(data.url);
      }
    }
  } catch (err: any) {
    toast.error('Error al subir foto', { description: err.message || 'Inténtalo de nuevo.' });
  } finally {
    uploadingPhoto.value = false;
    input.value = '';
  }
}

function removeFormPhoto(index: number) {
  formPhotos.value.splice(index, 1);
}

function getStarPercentage(star: number): number {
  if (!reviewStats.value.total) return 0;
  const count = reviewStats.value.breakdown?.[star] || 0;
  return Math.round((count / reviewStats.value.total) * 100);
}

function formatRelativeDate(iso: string): string {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHrs = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHrs / 24);

    if (diffDays === 0) {
      if (diffHrs === 0) {
        if (diffMin <= 1) return 'Hace un momento';
        return `Hace ${diffMin} min`;
      }
      return `Hace ${diffHrs} h`;
    }
    if (diffDays === 1) return 'Ayer';
    if (diffDays < 30) return `Hace ${diffDays} días`;
    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths < 12) return `Hace ${diffMonths} ${diffMonths === 1 ? 'mes' : 'meses'}`;
    return d.toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

function scrollToReviews() {
  const el = document.getElementById('product-reviews-section');
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' });
  }
}

async function fetchReviews() {
  if (!props.product?.id) return;
  loadingReviews.value = true;
  try {
    const r = await fetch(`${apiBase}/products/${props.product.id}/reviews`);
    if (r.ok) {
      const data = await r.json();
      reviews.value = data.reviews || [];
      if (data.stats) {
        reviewStats.value = {
          total: data.stats.total || 0,
          averageRating: data.stats.averageRating || 0,
          verifiedCount: data.stats.verifiedCount || 0,
          customerPhotosCount: data.stats.customerPhotosCount || 0,
          customerPhotos: data.stats.customerPhotos || [],
          breakdown: data.stats.breakdown || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        };
      }
    }
  } catch (e) {
    console.error('Error fetching reviews:', e);
  } finally {
    loadingReviews.value = false;
  }
}

async function submitReview() {
  if (!props.product?.id) return;
  const name = formAuthorName.value.trim();
  if (name.length < 2) {
    toast.error('Nombre requerido', { description: 'Por favor ingresa tu nombre o apodo (mínimo 2 caracteres).' });
    return;
  }

  submittingReview.value = true;
  try {
    const res = await fetch(`${apiBase}/products/${props.product.id}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        authorName: name,
        rating: formRating.value,
        comment: formComment.value.trim() || undefined,
        orderIdOrEmail: formOrderIdOrEmail.value.trim() || undefined,
        photos: formPhotos.value.length > 0 ? formPhotos.value : undefined,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Error al enviar reseña');
    }

    if (data.review?.isVerifiedPurchase) {
      toast.success('¡Reseña verificada publicada!', {
        description: 'Se validó tu compra exitosamente. Gracias por tu opinión en El Rincón de Brandy.',
      });
    } else {
      toast.success('¡Reseña publicada!', {
        description: 'Gracias por compartir tu experiencia con la comunidad.',
      });
    }

    // Limpiar formulario y recargar reseñas
    formAuthorName.value = '';
    formComment.value = '';
    formOrderIdOrEmail.value = '';
    formPhotos.value = [];
    formRating.value = 5;
    showReviewForm.value = false;

    await fetchReviews();
  } catch (err: any) {
    toast.error('No se pudo publicar la reseña', { description: err.message || 'Inténtalo de nuevo más tarde.' });
  } finally {
    submittingReview.value = false;
  }
}

onMounted(() => {
  fetchReviews();
});

watch(() => props.product.id, () => {
  fetchReviews();
});
</script>
