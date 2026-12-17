<template>
  <div class="py-6 md:py-16">
    <div class="container max-w-6xl px-4">

      <!-- Cabecera -->
      <div class="mb-6 md:mb-10 text-center">
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary mb-4 text-xs font-semibold tracking-wide">
          <span class="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
          Manufactura 3D Bajo Demanda · Piezas Físicas Listas para Usar
        </div>
        <h1 class="text-4xl md:text-5xl font-serif font-bold tracking-tight mb-4 text-foreground">
          El Bazar
        </h1>
        <p class="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
          Creaciones físicas fabricadas con precisión en nuestro estudio: desde organizadores e ingeniería práctica hasta decoración y regalos únicos.
        </p>
      </div>

      <!-- Buscador -->
      <div class="max-w-xl mx-auto mb-6">
        <div class="relative">
          <input
            v-model="query"
            type="search"
            aria-label="Buscar productos en el bazar"
            placeholder="Buscar en el bazar (ej. portavasos, organizador, lámpara, soporte...)"
            class="w-full h-12 pl-11 pr-4 rounded-full border border-border bg-card text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <svg class="w-4 h-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
        </div>
        <div v-if="loading" class="text-center text-xs text-muted-foreground mt-2">Buscando…</div>
        <div v-else-if="searchedLive" class="text-center text-xs text-primary mt-2">
          Búsqueda extendida a MakerWorld — nuevos modelos añadidos al bazar.
        </div>
        <div v-else-if="rateLimited" class="text-center text-xs text-amber-600 mt-2">
          Muchas búsquedas recientes. Mostrando sólo el catálogo local.
        </div>
      </div>

      <!-- Barra de Confianza -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5 mb-6 md:mb-8">
        <div class="flex items-center gap-2.5 bg-card border border-border/60 rounded-xl px-3.5 py-2.5 shadow-2xs">
          <span class="text-lg shrink-0">📦</span>
          <div class="min-w-0">
            <p class="text-xs font-bold text-foreground truncate">Pieza Física Lista</p>
            <p class="text-[11px] text-muted-foreground truncate">Impresa en 3D y revisada a mano</p>
          </div>
        </div>
        <div class="flex items-center gap-2.5 bg-card border border-border/60 rounded-xl px-3.5 py-2.5 shadow-2xs">
          <span class="text-lg shrink-0">🎨</span>
          <div class="min-w-0">
            <p class="text-xs font-bold text-foreground truncate">Color Personalizable</p>
            <p class="text-[11px] text-muted-foreground truncate">Elige tono sin costo extra</p>
          </div>
        </div>
        <div class="flex items-center gap-2.5 bg-card border border-border/60 rounded-xl px-3.5 py-2.5 shadow-2xs">
          <span class="text-lg shrink-0">🛡️</span>
          <div class="min-w-0">
            <p class="text-xs font-bold text-foreground truncate">Material Sólido PLA+</p>
            <p class="text-[11px] text-muted-foreground truncate">Alta densidad y durabilidad</p>
          </div>
        </div>
        <div class="flex items-center gap-2.5 bg-card border border-border/60 rounded-xl px-3.5 py-2.5 shadow-2xs">
          <span class="text-lg shrink-0">🚚</span>
          <div class="min-w-0">
            <p class="text-xs font-bold text-foreground truncate">Envío a Todo México</p>
            <p class="text-[11px] text-muted-foreground truncate">Empaque protegido con rastreo</p>
          </div>
        </div>
      </div>

      <!-- Barra Rápida de Categorías en Celular -->
      <div class="md:hidden mb-4">
        <div class="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none no-scrollbar -mx-4 px-4">
          <button
            type="button"
            @click="isMobileFiltersOpen = true"
            class="h-9 px-3.5 rounded-full border border-border/80 bg-card text-xs font-semibold shrink-0 flex items-center gap-1.5 shadow-2xs active:scale-95 transition-transform cursor-pointer"
            :class="hasActiveFilters ? 'text-primary border-primary bg-primary/10' : 'text-foreground'"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
            <span>Filtros</span>
            <span v-if="activeFiltersCount > 0" class="w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">
              {{ activeFiltersCount }}
            </span>
          </button>

          <button
            v-for="cat in categoriesWithCounts"
            :key="'chip-'+cat.id"
            type="button"
            @click="setCategory(cat.id)"
            class="h-9 px-3.5 rounded-full text-xs font-semibold transition-all shrink-0 flex items-center gap-1.5 border cursor-pointer"
            :class="selectedCategory === cat.id
              ? 'bg-primary text-primary-foreground border-primary shadow-xs'
              : 'bg-card text-muted-foreground border-border/70 hover:text-foreground'"
          >
            <span>{{ cat.label }}</span>
            <span class="text-[10px] opacity-70">({{ cat.count }})</span>
          </button>
        </div>
      </div>

      <!-- Layout con Sidebar -->
      <div class="flex flex-col md:flex-row gap-8 items-start">

        <!-- Sidebar de Filtros -->
        <aside class="hidden md:block w-full md:w-64 flex-shrink-0 bg-card border border-border/60 rounded-2xl p-5 shadow-sm md:sticky md:top-24 md:z-10 md:max-h-[calc(100vh-7rem)] md:overflow-y-auto">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-bold font-serif">Filtros</h2>
            <button
              v-if="hasActiveFilters"
              type="button"
              @click="resetFilters"
              class="text-xs text-primary hover:underline font-medium"
            >
              Limpiar
            </button>
          </div>

          <!-- Categorías -->
          <div class="mb-5">
            <h3 class="font-semibold text-sm mb-2.5 text-foreground">Categorías</h3>
            <ul class="space-y-1">
              <li v-for="cat in categoriesWithCounts" :key="cat.id">
                <button
                  type="button"
                  @click="setCategory(cat.id)"
                  class="text-xs w-full text-left transition-colors flex items-center justify-between py-1 group cursor-pointer"
                  :class="selectedCategory === cat.id ? 'text-primary font-bold' : 'text-muted-foreground hover:text-foreground'"
                >
                  <span class="truncate pr-2">{{ cat.label }}</span>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span class="text-[11px] text-muted-foreground/70 font-normal">({{ cat.count }})</span>
                    <span v-if="selectedCategory === cat.id" class="w-1.5 h-1.5 rounded-full bg-primary shrink-0"></span>
                  </div>
                </button>
              </li>
            </ul>
          </div>

          <!-- Precio / Rango Dinámico -->
          <div class="mb-5 pt-4 border-t border-border/60">
            <div class="flex items-center justify-between mb-2">
              <h3 class="font-semibold text-sm text-foreground">Precio</h3>
              <div class="flex items-center gap-1.5">
                <span class="text-xs font-medium text-primary">
                  {{ priceSummaryLabel }}
                </span>
                <button
                  v-if="priceRange[0] > 0 || priceRange[1] < 1000"
                  type="button"
                  @click="selectPricePreset(PRICE_PRESETS[0])"
                  class="text-[11px] text-muted-foreground hover:text-primary transition-colors ml-0.5"
                  title="Restablecer precio"
                >
                  ✕
                </button>
              </div>
            </div>

            <div class="px-1 py-1.5">
              <Slider v-model="priceRange" :min="0" :max="1000" :step="10" class="w-full" />
            </div>

            <div class="flex justify-between items-center text-[10px] text-muted-foreground/75 mb-2.5 px-0.5">
              <span>$0</span>
              <span>$1,000+</span>
            </div>

            <div class="flex flex-wrap gap-1">
              <button
                v-for="preset in PRICE_PRESETS"
                :key="preset.id"
                type="button"
                @click="selectPricePreset(preset)"
                class="text-[11px] px-2 py-0.5 rounded-lg border transition-all cursor-pointer"
                :class="selectedPricePreset === preset.id
                  ? 'bg-primary text-primary-foreground border-primary font-medium shadow-xs'
                  : 'bg-secondary/40 text-muted-foreground border-border/60 hover:text-foreground hover:bg-secondary/70'"
              >
                {{ preset.shortLabel }}
              </button>
            </div>
          </div>

          <!-- Etiquetas Populares -->
          <div v-if="popularTags.length > 0" class="mb-5 pt-4 border-t border-border/60">
            <div class="flex items-center justify-between mb-2.5">
              <div class="flex items-center gap-1.5">
                <h3 class="font-semibold text-sm text-foreground">Etiquetas</h3>
                <span v-if="selectedTag" class="w-1.5 h-1.5 rounded-full bg-primary shrink-0"></span>
              </div>
              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  @click="toggleTagSearch"
                  class="text-muted-foreground hover:text-primary transition-colors p-1 rounded-md hover:bg-secondary/50 cursor-pointer"
                  :title="showTagSearch ? 'Cerrar buscador' : 'Buscar etiqueta'"
                >
                  <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                  </svg>
                </button>
                <button
                  v-if="selectedTag"
                  type="button"
                  @click="setTag(null)"
                  class="text-[11px] text-primary hover:underline font-medium"
                >
                  Quitar
                </button>
              </div>
            </div>

            <div v-if="showTagSearch" class="relative mb-2.5">
              <input
                ref="tagSearchInputRef"
                type="text"
                v-model="tagSearchQuery"
                aria-label="Filtrar etiquetas"
                placeholder="Filtrar etiquetas..."
                class="w-full h-7 pl-7 pr-6 rounded-lg border border-border/80 bg-background text-xs placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <svg class="absolute left-2 top-2 text-muted-foreground/60 w-3 h-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              <button v-if="tagSearchQuery" @click="tagSearchQuery = ''" class="absolute right-2 top-1.5 text-muted-foreground hover:text-foreground text-xs rounded" aria-label="Limpiar filtro de etiquetas">✕</button>
            </div>

            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="tag in visibleTags"
                :key="tag.norm"
                type="button"
                @click="toggleTag(tag.display)"
                class="group text-xs px-2.5 py-1 rounded-full border transition-all inline-flex items-center gap-1.5 cursor-pointer"
                :class="isTagActive(tag.norm)
                  ? 'bg-primary text-primary-foreground border-primary font-medium shadow-xs'
                  : 'bg-secondary/35 text-foreground/80 hover:text-foreground border-border/60 hover:border-primary/40 hover:bg-secondary/70'"
              >
                <span>{{ formatTagDisplay(tag.display) }}</span>
                <span
                  class="text-[10px] px-1.5 py-0.2 rounded-full font-normal transition-colors"
                  :class="isTagActive(tag.norm)
                    ? 'bg-white/20 text-white'
                    : 'bg-secondary text-muted-foreground group-hover:text-foreground'"
                >
                  {{ tag.count }}
                </span>
              </button>
            </div>

            <div v-if="!tagSearchQuery.trim() && filteredTags.length > 8" class="pt-2">
              <button
                type="button"
                @click="isTagsExpanded = !isTagsExpanded"
                class="text-xs text-primary hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{{ isTagsExpanded ? '− Ver menos' : `+ Ver ${filteredTags.length - 8} etiquetas más` }}</span>
              </button>
            </div>
          </div>

          <!-- Búsqueda Global -->
          <div class="pt-4 border-t border-border/60">
            <div class="bg-secondary/25 border border-border/70 rounded-xl p-3.5 space-y-2">
              <div class="flex items-center gap-2">
                <span class="p-1 rounded-md bg-primary/10 text-primary shrink-0">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"/></svg>
                </span>
                <h3 class="font-serif font-semibold text-xs text-foreground">Búsqueda Global 3D</h3>
              </div>
              <p class="text-[11px] text-muted-foreground leading-relaxed">
                ¿Buscas un diseño específico? Explora millones de modelos en la web para fabricar a medida.
              </p>
              <button
                @click="handleDeepSearchClick"
                class="w-full text-xs font-medium py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                :class="query.trim()
                  ? 'bg-primary hover:bg-primary/90 text-primary-foreground font-semibold'
                  : 'bg-secondary/70 hover:bg-secondary text-foreground border border-border/70'"
                :disabled="loadingDeep"
              >
                <span v-if="loadingDeep" class="animate-pulse">{{ deepSearchPhrases[deepSearchStatusIndex] }}</span>
                <template v-else>
                  <span>{{ query.trim() ? 'Traer de toda la Web' : 'Explorar en la Web' }}</span>
                  <svg class="w-3 h-3 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                </template>
              </button>
            </div>
          </div>
        </aside>

        <!-- Contenido Principal -->
        <main class="flex-1 w-full min-w-0">
          <!-- Barra de Filtros Activos -->
          <div v-if="hasActiveFilters" class="flex flex-wrap items-center gap-2 mb-4 p-3 rounded-xl bg-card border border-border/60 text-xs">
            <span class="text-muted-foreground font-medium mr-1">Filtros:</span>

            <span
              v-if="selectedCategory !== 'todos'"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium border border-primary/20"
            >
              Categoría: {{ currentCategoryLabel }}
              <button type="button" @click="setCategory('todos')" class="hover:opacity-70 font-bold ml-0.5">✕</button>
            </span>

            <span
              v-if="selectedTag"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium border border-primary/20"
            >
              {{ formatTagDisplay(selectedTag) }}
              <button type="button" @click="setTag(null)" class="hover:opacity-70 font-bold ml-0.5">✕</button>
            </span>

            <span
              v-if="priceRange[0] > 0 || priceRange[1] < 1000"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground font-medium border border-border"
            >
              {{ fmt(priceRange[0]) }} - {{ priceRange[1] >= 1000 ? 'Sin límite' : fmt(priceRange[1]) }}
              <button type="button" @click="selectPricePreset(PRICE_PRESETS[0])" class="hover:opacity-70 font-bold ml-0.5">✕</button>
            </span>

            <span
              v-if="query.trim()"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground font-medium border border-border"
            >
              "{{ query.trim() }}"
              <button type="button" @click="query = ''" class="hover:opacity-70 font-bold ml-0.5">✕</button>
            </span>

            <button
              type="button"
              @click="resetFilters"
              class="ml-auto text-primary hover:underline font-medium text-xs"
            >
              Limpiar todo
            </button>
          </div>

          <!-- Contador de resultados y Selector de Orden -->
          <div class="flex items-center justify-between mb-4 px-1 gap-2 flex-wrap">
            <p class="text-xs text-muted-foreground">
              <template v-if="totalCount > 0">
                Mostrando <span class="font-semibold text-foreground">{{ rangeStart }}–{{ rangeEnd }}</span> de
                <span class="font-semibold text-foreground">{{ totalCount }}</span> productos
              </template>
              <template v-else>
                0 productos encontrados
              </template>
            </p>

            <div class="flex items-center gap-1.5 ml-auto">
              <label for="sort-select" class="text-xs text-muted-foreground whitespace-nowrap hidden sm:inline">Ordenar:</label>
              <select
                id="sort-select"
                v-model="sortOrder"
                class="h-8 px-2.5 rounded-lg border border-border/80 bg-card text-xs font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer shadow-2xs"
              >
                <option value="recent">Más recientes</option>
                <option value="rating">⭐ Mejor valorados</option>
                <option value="price_asc">Precio: Menor a mayor</option>
                <option value="price_desc">Precio: Mayor a menor</option>
              </select>
            </div>
          </div>

          <div v-if="error" class="text-center text-destructive py-8">{{ error }}</div>
          <div v-else-if="products.length === 0 && !loading && !isDeepSearching" class="text-center text-muted-foreground py-16 bg-card border border-border/60 rounded-2xl px-6">
            <p class="text-lg font-medium mb-2 text-foreground">No hay resultados con los filtros actuales.</p>
            <p class="text-sm mb-6 max-w-md mx-auto">Prueba quitando algún filtro o ajustando el rango de precio para ver más opciones.</p>
            <div class="flex flex-wrap gap-3 justify-center">
              <button
                type="button"
                @click="resetFilters"
                class="bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium py-2 px-4 rounded-xl transition-all shadow-sm"
              >
                Limpiar filtros
              </button>
              <button
                v-if="query.trim()"
                type="button"
                @click="triggerDeepSearch"
                class="bg-secondary text-secondary-foreground hover:bg-secondary/80 text-sm font-medium py-2 px-4 rounded-xl transition-all border border-border"
              >
                Traer de toda la Web
              </button>
            </div>
          </div>

          <template v-else>
            <div v-if="isDeepSearching" class="flex items-center gap-3 mb-6 px-4 py-3 rounded-xl bg-card border border-border/60 text-sm text-muted-foreground shadow-sm">
              <span class="relative flex h-2.5 w-2.5 shrink-0">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
              </span>
              <span class="font-medium animate-pulse">{{ deepSearchPhrases[deepSearchStatusIndex] }}</span>
              <span class="ml-auto text-[10px] uppercase tracking-wider text-muted-foreground/70">Procesando</span>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
              <article
                v-for="product in products"
                :key="product.id"
                class="group flex flex-col bg-card rounded-2xl overflow-hidden border border-border/60 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 relative"
                @mouseenter="hoveredProductId = product.id"
                @mouseleave="hoveredProductId = null"
              >
                <!-- Cabecera Visual -->
                <div class="aspect-square bg-secondary/40 overflow-hidden relative">
                  <NuxtLink
                    :to="productUrl(product)"
                    :aria-label="product.title"
                    class="block w-full h-full"
                  >
                    <img
                      v-if="getCardCurrentImage(product)"
                      :src="imgProxy(getCardCurrentImage(product), { width: 600 })"
                      :srcset="imgProxySrcSet(getCardCurrentImage(product), 600)"
                      sizes="(min-width: 1024px) 33vw, 50vw"
                      :alt="product.title"
                      loading="lazy"
                      decoding="async"
                      width="600"
                      height="600"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div v-else class="w-full h-full flex items-center justify-center text-muted-foreground/30 font-serif italic text-xs">
                      [ Sin imagen ]
                    </div>
                  </NuxtLink>

                  <!-- Badge Superior Izquierdo -->
                  <div
                    v-if="isProductPersonalized(product) || product.source === 'CUSTOM' || product.isCustom || product.category"
                    class="absolute top-2 left-2 sm:top-3 sm:left-3 backdrop-blur-md px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-semibold rounded-full border shadow-xs flex items-center gap-1 max-w-[85%] truncate z-10 pointer-events-none"
                    :class="isProductPersonalized(product)
                      ? 'bg-amber-500/95 text-white border-amber-400/50'
                      : (product.source === 'CUSTOM' || product.isCustom)
                        ? 'bg-primary/95 text-primary-foreground border-primary/40'
                        : 'bg-background/90 text-foreground border-border/60'"
                  >
                    <span v-if="isProductPersonalized(product)">✨ Personalizable</span>
                    <span v-else-if="product.source === 'CUSTOM' || product.isCustom">⭐ Exclusivo</span>
                    <span v-else class="truncate">{{ product.category }}</span>
                  </div>

                  <!-- Badge Superior Derecho -->
                  <div class="absolute top-2 right-2 sm:top-3 sm:right-3 backdrop-blur-md px-1.5 py-0.5 rounded-md bg-black/40 text-white text-[9px] sm:text-[10px] font-medium border border-white/20 flex items-center gap-1 z-10 pointer-events-none">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span class="hidden xs:inline sm:inline">Pieza física</span>
                  </div>

                  <!-- Flechas de exploración de fotos -->
                  <template v-if="getProductImages(product).length > 1">
                    <button
                      type="button"
                      @click.stop.prevent="stepCardImage(product, -1)"
                      class="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-background/85 hover:bg-background text-foreground border border-border/60 shadow-md items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer z-10"
                      title="Foto anterior"
                      aria-label="Foto anterior"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                    </button>
                    <button
                      type="button"
                      @click.stop.prevent="stepCardImage(product, 1)"
                      class="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-background/85 hover:bg-background text-foreground border border-border/60 shadow-md items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer z-10"
                      title="Siguiente foto"
                      aria-label="Siguiente foto"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                    </button>

                    <div class="absolute bottom-2 right-2 bg-background/80 backdrop-blur-md px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-medium text-foreground border border-border/40 shadow-2xs z-10 pointer-events-none">
                      {{ getCurrentImageDisplayIndex(product) }}/{{ getProductImages(product).length }}
                    </div>
                  </template>
                </div>

                <!-- Cuerpo de la Tarjeta -->
                <div class="p-2.5 sm:p-5 flex flex-col flex-grow">
                  <h3 class="font-serif text-xs sm:text-base font-bold leading-snug mb-1 text-foreground group-hover:text-primary transition-colors line-clamp-2 min-h-[2rem] sm:min-h-0">
                    <NuxtLink :to="productUrl(product)" class="hover:text-primary transition-colors text-inherit no-underline">
                      {{ product.title }}
                    </NuxtLink>
                  </h3>

                  <div class="flex items-center justify-between text-[10px] sm:text-xs text-muted-foreground font-medium mb-1.5 sm:mb-3 truncate gap-1">
                    <div class="flex items-center gap-1 truncate">
                      <span v-if="product.variants && product.variants.length > 1" class="flex items-center gap-1 text-primary font-semibold">
                        <span>✨</span> {{ product.variants.length }} tamaños
                      </span>
                      <span v-else class="flex items-center gap-1">
                        <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span> Listo para enviar
                      </span>
                    </div>

                    <span v-if="product.reviewCount && product.reviewCount > 0" class="inline-flex items-center gap-0.5 font-bold text-amber-600 dark:text-amber-400 shrink-0">
                      <span>★</span> {{ (product.averageRating || 0).toFixed(1) }}
                      <span class="text-[10px] text-muted-foreground font-normal">({{ product.reviewCount }})</span>
                    </span>
                  </div>

                  <p v-if="product.description" class="hidden sm:block text-muted-foreground text-xs leading-relaxed mb-3 line-clamp-2">
                    {{ cleanProductDescription(product.description) }}
                  </p>

                  <!-- Variantes interactivas en desktop -->
                  <div v-if="product.variants && product.variants.length > 1" class="hidden sm:block mb-3">
                    <div class="flex flex-wrap gap-1.5">
                      <button
                        v-for="(v, vIdx) in product.variants.slice(0, 3)"
                        :key="vIdx"
                        type="button"
                        @click.stop="selectCardVariant(product, Number(vIdx))"
                        class="text-[11px] px-2 py-0.5 rounded-lg border transition-all inline-flex items-center gap-1 cursor-pointer max-w-full"
                        :class="getActiveVariantIdx(product) === Number(vIdx)
                          ? 'bg-primary/15 border-primary text-primary font-semibold shadow-2xs'
                          : 'bg-secondary/35 border-border/60 text-muted-foreground hover:text-foreground hover:border-primary/40'"
                      >
                        <span class="truncate max-w-[100px]">{{ v.name }}</span>
                      </button>
                      <NuxtLink
                        v-if="product.variants.length > 3"
                        :to="productUrl(product)"
                        class="text-[10px] px-1.5 py-0.5 rounded-lg border border-border/60 bg-secondary/25 text-primary font-medium hover:bg-primary/10 transition-colors"
                      >
                        +{{ product.variants.length - 3 }}
                      </NuxtLink>
                    </div>
                  </div>

                  <!-- Footer: Precio + Botón Rápido -->
                  <div class="mt-auto pt-2 sm:pt-3 border-t border-border/40 flex items-center justify-between gap-1.5 sm:gap-3">
                    <div class="min-w-0">
                      <div class="flex items-baseline gap-0.5 sm:gap-1">
                        <span class="text-sm sm:text-2xl font-black text-foreground tracking-tight">
                          {{ getFormattedActivePrice(product) }}
                        </span>
                        <span v-if="getActivePrice(product) > 0" class="text-[9px] sm:text-[10px] font-bold text-muted-foreground">
                          MXN
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      @click.stop="handleCardQuickAction(product)"
                      class="h-8 sm:h-9 px-2.5 sm:px-3.5 rounded-xl font-bold text-xs transition-all inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer shrink-0"
                      :class="justAddedId === product.id
                        ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                        : (isActiveVariantPersonalized(product)
                          ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20'
                          : 'bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95 shadow-primary/20')"
                      :aria-label="isActiveVariantPersonalized(product) ? 'Personalizar pieza' : 'Agregar al carrito'"
                    >
                      <template v-if="justAddedId === product.id">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                        <span class="hidden sm:inline">¡Listo!</span>
                      </template>
                      <template v-else-if="isActiveVariantPersonalized(product)">
                        <span class="text-xs">✨</span>
                        <span class="hidden sm:inline">Personalizar</span>
                      </template>
                      <template v-else>
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                        <span class="hidden sm:inline">Agregar</span>
                      </template>
                    </button>
                  </div>
                </div>
              </article>

              <!-- Esqueletos mientras carga -->
              <div v-if="loading || isDeepSearching" v-for="i in (products.length === 0 ? 6 : 2)" :key="'skel-'+i" class="group flex flex-col bg-card rounded-2xl overflow-hidden border border-border/60">
                <div class="aspect-square bg-secondary/50 animate-pulse"></div>
                <div class="p-6 flex flex-col flex-grow">
                  <div class="h-6 bg-secondary/60 rounded animate-pulse w-3/4 mb-3"></div>
                  <div class="h-4 bg-secondary/40 rounded animate-pulse w-full mb-2"></div>
                  <div class="h-4 bg-secondary/40 rounded animate-pulse w-5/6 mb-4"></div>
                  <div class="mt-auto flex items-center justify-between">
                    <div class="h-5 bg-secondary/50 rounded animate-pulse w-1/3"></div>
                    <div class="h-8 w-8 bg-secondary/50 rounded animate-pulse"></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Paginación Real con URLs -->
            <nav
              v-if="totalPages > 1"
              aria-label="Paginación del catálogo"
              class="mt-10 flex flex-wrap items-center justify-center gap-2"
            >
              <NuxtLink
                v-if="currentPage > 1"
                :to="pageLink(currentPage - 1)"
                class="px-3.5 py-2 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-semibold transition-colors"
              >
                ← Anterior
              </NuxtLink>

              <NuxtLink
                v-for="pNum in visiblePageNumbers"
                :key="'pg-'+pNum"
                :to="pageLink(pNum)"
                class="w-9 h-9 rounded-xl border text-xs font-bold flex items-center justify-center transition-all"
                :class="pNum === currentPage
                  ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                  : 'bg-card border-border text-foreground hover:bg-secondary'"
                :aria-current="pNum === currentPage ? 'page' : undefined"
              >
                {{ pNum }}
              </NuxtLink>

              <NuxtLink
                v-if="currentPage < totalPages"
                :to="pageLink(currentPage + 1)"
                class="px-3.5 py-2 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-semibold transition-colors"
              >
                Siguiente →
              </NuxtLink>
            </nav>
          </template>

          <!-- Modal / Sheet de Filtros para Celular -->
          <div
            v-if="isMobileFiltersOpen"
            class="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex flex-col justify-end md:hidden"
            @click.self="isMobileFiltersOpen = false"
          >
            <div class="bg-card border-t border-border rounded-t-3xl max-h-[85vh] overflow-y-auto p-5 shadow-2xl space-y-6">
              <div class="flex items-center justify-between pb-3 border-b border-border/60 sticky top-0 bg-card z-10">
                <div class="flex items-center gap-2">
                  <h2 class="text-lg font-bold font-serif">Filtros</h2>
                  <span v-if="activeFiltersCount > 0" class="text-xs bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full">
                    {{ activeFiltersCount }} activos
                  </span>
                </div>
                <div class="flex items-center gap-3">
                  <button
                    v-if="hasActiveFilters"
                    type="button"
                    @click="resetFilters"
                    class="text-xs text-primary hover:underline font-semibold cursor-pointer"
                  >
                    Limpiar todo
                  </button>
                  <button
                    type="button"
                    @click="isMobileFiltersOpen = false"
                    class="p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                    aria-label="Cerrar filtros"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                  </button>
                </div>
              </div>

              <div>
                <h3 class="font-semibold text-sm mb-2 text-foreground">Categorías</h3>
                <div class="grid grid-cols-2 gap-1.5">
                  <button
                    v-for="cat in categoriesWithCounts"
                    :key="'mob-'+cat.id"
                    type="button"
                    @click="setCategory(cat.id)"
                    class="text-xs p-2 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer"
                    :class="selectedCategory === cat.id
                      ? 'bg-primary/10 border-primary text-primary font-bold shadow-2xs'
                      : 'bg-secondary/20 border-border/60 text-muted-foreground hover:text-foreground'"
                  >
                    <span class="truncate pr-1">{{ cat.label }}</span>
                    <span class="text-[10px] opacity-70 shrink-0">({{ cat.count }})</span>
                  </button>
                </div>
              </div>

              <div class="pt-4 border-t border-border/60">
                <h3 class="font-semibold text-sm text-foreground mb-2">Ordenar por</h3>
                <div class="grid grid-cols-2 gap-2">
                  <button type="button" @click="sortOrder = 'recent'" class="text-xs p-2 rounded-xl border text-center cursor-pointer font-medium" :class="sortOrder === 'recent' ? 'bg-primary text-primary-foreground border-primary font-bold' : 'bg-secondary/35 text-foreground border-border/60'">Más recientes</button>
                  <button type="button" @click="sortOrder = 'rating'" class="text-xs p-2 rounded-xl border text-center cursor-pointer font-medium" :class="sortOrder === 'rating' ? 'bg-primary text-primary-foreground border-primary font-bold' : 'bg-secondary/35 text-foreground border-border/60'">⭐ Mejor valorados</button>
                  <button type="button" @click="sortOrder = 'price_asc'" class="text-xs p-2 rounded-xl border text-center cursor-pointer font-medium" :class="sortOrder === 'price_asc' ? 'bg-primary text-primary-foreground border-primary font-bold' : 'bg-secondary/35 text-foreground border-border/60'">Precio: Menor</button>
                  <button type="button" @click="sortOrder = 'price_desc'" class="text-xs p-2 rounded-xl border text-center cursor-pointer font-medium" :class="sortOrder === 'price_desc' ? 'bg-primary text-primary-foreground border-primary font-bold' : 'bg-secondary/35 text-foreground border-border/60'">Precio: Mayor</button>
                </div>
              </div>

              <div class="pt-4 border-t border-border/60">
                <div class="flex items-center justify-between mb-2">
                  <h3 class="font-semibold text-sm text-foreground">Precio</h3>
                  <span class="text-xs font-semibold text-primary">{{ priceSummaryLabel }}</span>
                </div>
                <div class="px-1 py-2">
                  <Slider v-model="priceRange" :min="0" :max="1000" :step="10" class="w-full" />
                </div>
                <div class="flex justify-between text-[10px] text-muted-foreground mb-3 px-1">
                  <span>$0</span>
                  <span>$1,000+</span>
                </div>
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="preset in PRICE_PRESETS"
                    :key="'mob-pre-'+preset.id"
                    type="button"
                    @click="selectPricePreset(preset)"
                    class="text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer"
                    :class="selectedPricePreset === preset.id
                      ? 'bg-primary text-primary-foreground border-primary font-medium shadow-xs'
                      : 'bg-secondary/35 text-muted-foreground border-border/60'"
                  >
                    {{ preset.shortLabel }}
                  </button>
                </div>
              </div>

              <div v-if="popularTags.length > 0" class="pt-4 border-t border-border/60">
                <div class="flex items-center justify-between mb-2.5">
                  <h3 class="font-semibold text-sm text-foreground">Etiquetas</h3>
                  <button v-if="selectedTag" type="button" @click="setTag(null)" class="text-xs text-primary font-semibold hover:underline cursor-pointer">Quitar etiqueta</button>
                </div>
                <div class="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                  <button
                    v-for="tag in popularTags.slice(0, 16)"
                    :key="'mob-tag-'+tag.norm"
                    type="button"
                    @click="toggleTag(tag.display)"
                    class="text-xs px-2.5 py-1 rounded-full border transition-all inline-flex items-center gap-1.5 cursor-pointer"
                    :class="isTagActive(tag.norm)
                      ? 'bg-primary text-primary-foreground border-primary font-semibold shadow-xs'
                      : 'bg-secondary/35 text-foreground/80 border-border/60'"
                  >
                    <span>{{ formatTagDisplay(tag.display) }}</span>
                    <span class="text-[10px] opacity-70">({{ tag.count }})</span>
                  </button>
                </div>
              </div>

              <div class="pt-3 sticky bottom-0 bg-card pb-1">
                <button
                  type="button"
                  @click="isMobileFiltersOpen = false"
                  class="w-full h-11 bg-primary text-primary-foreground font-bold text-sm rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                >
                  <span>Ver {{ totalCount }} productos</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onUnmounted, reactive, ref, watch } from 'vue';
import { imgProxy, imgProxySrcSet } from '~/utils/imgProxy';
import { useCartStore } from '~/stores/cart';
import { toast } from 'vue-sonner';
import { trackEvent } from '~/utils/analytics';
import { cleanProductDescription } from '~/utils/formatDescription';
import { API_URL as apiBase } from '~/utils/apiUrl';

const PAGE_LIMIT = 24;
const route = useRoute();
const router = useRouter();
const cart = useCartStore();

// Redirección 301 legacy desde /bazar?p=<id> hacia /bazar/<slug>
if (route.query.p) {
  const rawP = String(route.query.p).trim();
  if (rawP) {
    try {
      const legacyProd = await $fetch<any>(`${apiBase}/products/${encodeURIComponent(rawP)}`, { timeout: 6000 });
      if (legacyProd && (legacyProd.slug || legacyProd.id)) {
        await navigateTo(`/bazar/${legacyProd.slug || legacyProd.id}`, { redirectCode: 301 });
      }
    } catch {
      // Si no existe, continúa mostrando el catálogo normal
    }
  }
}

useHead({
  link: [
    { rel: 'preconnect', href: 'https://wsrv.nl', crossorigin: '' },
    { rel: 'dns-prefetch', href: 'https://wsrv.nl' },
  ],
});

interface Variant { name: string; grams: number; hours: number; price: number; imageIndex?: number; imageUrl?: string; filament?: string }
interface Product {
  id: number;
  slug?: string | null;
  title: string;
  description?: string | null;
  price?: number | string | null;
  priceFrom?: number | null;
  variants?: Variant[] | null;
  images?: string[] | null;
  source?: string;
  imageUrl?: string;
  isPublic?: boolean;
  category?: string;
  tags?: string[] | null;
  isCustom?: boolean | null;
  externalId?: string | null;
  averageRating?: number | null;
  reviewCount?: number | null;
}

interface CategoryItem { id: string; label: string; count: number }
interface TagItem { norm: string; display: string; count: number }

interface PricePreset {
  id: string;
  label: string;
  shortLabel: string;
  min: number;
  max: number;
}

const PRICE_PRESETS: PricePreset[] = [
  { id: 'all', label: 'Cualquier precio', shortLabel: 'Todos', min: 0, max: 1000 },
  { id: 'under100', label: 'Hasta $100', shortLabel: '< $100', min: 0, max: 100 },
  { id: '100to250', label: '$100 a $250', shortLabel: '$100 - $250', min: 100, max: 250 },
  { id: '250to500', label: '$250 a $500', shortLabel: '$250 - $500', min: 250, max: 500 },
  { id: 'over500', label: 'Más de $500', shortLabel: '> $500', min: 500, max: 1000 },
];

const currentPage = computed(() => Math.max(1, parseInt(String(route.query.page || '1'), 10) || 1));
const selectedCategory = ref(typeof route.query.cat === 'string' && route.query.cat ? route.query.cat : 'todos');
const selectedTag = ref<string | null>(typeof route.query.tag === 'string' && route.query.tag ? route.query.tag : null);
const sortOrder = ref<'recent' | 'rating' | 'price_asc' | 'price_desc'>(
  (['recent', 'rating', 'price_asc', 'price_desc'].includes(String(route.query.sort || ''))
    ? String(route.query.sort)
    : 'recent') as any,
);
const query = ref(typeof route.query.q === 'string' ? route.query.q : '');
const priceRange = ref<[number, number]>([
  Math.max(0, Number(route.query.minPrice) || 0),
  Number(route.query.maxPrice) > 0 ? Math.min(1000, Number(route.query.maxPrice)) : 1000,
]);
const selectedPricePreset = ref('all');

const tagSearchQuery = ref('');
const isTagsExpanded = ref(false);
const showTagSearch = ref(false);
const tagSearchInputRef = ref<HTMLInputElement | null>(null);
const isMobileFiltersOpen = ref(false);

const loading = ref(false);
const loadingDeep = ref(false);
const isDeepSearching = ref(false);
const deepSearchPhrases = ['Buscando en la web...', 'Filtrando opciones...', 'Escogiendo los mejores modelos para ti...', 'Traduciendo y optimizando detalles...', 'Casi listo...'];
const deepSearchStatusIndex = ref(0);
let deepSearchStatusInterval: any = null;
let deepSearchPollInterval: any = null;
const searchedLive = ref(false);
const rateLimited = ref(false);
const error = ref<string | null>(null);

const selectedCardVariant = reactive<Record<number, number>>({});
const cardImageIdx = reactive<Record<number, number>>({});
const hoveredProductId = ref<number | null>(null);
const justAddedId = ref<number | null>(null);
let justAddedTimer: any = null;

function buildApiQuery(pageNum: number) {
  const params = new URLSearchParams({
    page: String(pageNum),
    limit: String(PAGE_LIMIT),
    sort: sortOrder.value,
  });
  if (query.value.trim()) params.set('q', query.value.trim());
  if (selectedCategory.value && selectedCategory.value !== 'todos') params.set('category', selectedCategory.value);
  if (selectedTag.value) params.set('tag', selectedTag.value);
  if (priceRange.value[0] > 0) params.set('minPrice', String(priceRange.value[0]));
  if (priceRange.value[1] < 1000) params.set('maxPrice', String(priceRange.value[1]));
  return params.toString();
}

const { data: catalogResponse, refresh: refreshCatalog } = await useAsyncData(
  () => `bazar-page-${currentPage.value}-${selectedCategory.value}-${selectedTag.value || ''}-${sortOrder.value}-${priceRange.value[0]}-${priceRange.value[1]}-${query.value.trim()}`,
  async () => {
    try {
      return await $fetch<any>(`${apiBase}/products?${buildApiQuery(currentPage.value)}`, { timeout: 8000 });
    } catch {
      return null;
    }
  },
  {
    watch: [currentPage, selectedCategory, selectedTag, sortOrder, () => priceRange.value[0], () => priceRange.value[1]],
  },
);

const products = computed<Product[]>(() => {
  const res = catalogResponse.value;
  if (!res) return [];
  if (Array.isArray(res)) return res;
  return Array.isArray(res.items) ? res.items : [];
});
const totalCount = computed(() => Number(catalogResponse.value?.total) || products.value.length);
const catalogTotal = computed(() => Number(catalogResponse.value?.catalogTotal) || totalCount.value);
const totalPages = computed(() => Math.max(1, Number(catalogResponse.value?.totalPages) || 1));

const rangeStart = computed(() => (totalCount.value === 0 ? 0 : (currentPage.value - 1) * PAGE_LIMIT + 1));
const rangeEnd = computed(() => Math.min(totalCount.value, currentPage.value * PAGE_LIMIT));

const categoriesWithCounts = computed<CategoryItem[]>(() => {
  const apiCats: CategoryItem[] = Array.isArray(catalogResponse.value?.categories) ? catalogResponse.value.categories : [];
  return [
    { id: 'todos', label: 'Todos', count: catalogTotal.value },
    ...apiCats,
  ];
});

const currentCategoryLabel = computed(() => {
  return categoriesWithCounts.value.find(c => c.id === selectedCategory.value)?.label || 'Todos';
});

const popularTags = computed<TagItem[]>(() => {
  return Array.isArray(catalogResponse.value?.popularTags) ? catalogResponse.value.popularTags : [];
});

const filteredTags = computed(() => {
  if (!tagSearchQuery.value.trim()) return popularTags.value;
  const q = normalizeText(tagSearchQuery.value.trim());
  return popularTags.value.filter(t => t.norm.includes(q) || normalizeText(t.display).includes(q));
});

const visibleTags = computed(() => {
  if (tagSearchQuery.value.trim() || isTagsExpanded.value) return filteredTags.value;
  const top = filteredTags.value.slice(0, 8);
  if (selectedTag.value) {
    const activeNorm = normalizeText(selectedTag.value);
    if (!top.some(t => t.norm === activeNorm)) {
      const found = filteredTags.value.find(t => t.norm === activeNorm);
      if (found) return [...top, found];
    }
  }
  return top;
});

const visiblePageNumbers = computed(() => {
  const total = totalPages.value;
  const cur = currentPage.value;
  const start = Math.max(1, cur - 2);
  const end = Math.min(total, start + 4);
  const adjustedStart = Math.max(1, end - 4);
  const out: number[] = [];
  for (let i = adjustedStart; i <= end; i++) out.push(i);
  return out;
});

function pageLink(pageNum: number) {
  const nextQuery: Record<string, any> = { ...route.query };
  if (pageNum <= 1) delete nextQuery.page;
  else nextQuery.page = String(pageNum);
  return { path: '/bazar', query: nextQuery };
}

function syncUrlFilters(resetPage = true) {
  const nextQuery: Record<string, any> = {};
  if (!resetPage && currentPage.value > 1) nextQuery.page = String(currentPage.value);
  if (selectedCategory.value !== 'todos') nextQuery.cat = selectedCategory.value;
  if (selectedTag.value) nextQuery.tag = selectedTag.value;
  if (sortOrder.value !== 'recent') nextQuery.sort = sortOrder.value;
  if (query.value.trim()) nextQuery.q = query.value.trim();
  if (priceRange.value[0] > 0) nextQuery.minPrice = String(priceRange.value[0]);
  if (priceRange.value[1] < 1000) nextQuery.maxPrice = String(priceRange.value[1]);
  router.replace({ path: '/bazar', query: nextQuery });
}

function setCategory(catId: string) {
  selectedCategory.value = catId;
  syncUrlFilters(true);
}

function setTag(tag: string | null) {
  selectedTag.value = tag;
  syncUrlFilters(true);
}

function toggleTag(tag: string) {
  const norm = normalizeText(tag);
  if (selectedTag.value && normalizeText(selectedTag.value) === norm) {
    setTag(null);
  } else {
    setTag(tag);
  }
}

watch(sortOrder, () => syncUrlFilters(true));

let priceDebounce: any = null;
watch(priceRange, (newVal) => {
  if (!Array.isArray(newVal) || newVal.length < 2) return;
  const match = PRICE_PRESETS.find(p => p.min === newVal[0] && p.max === newVal[1]);
  selectedPricePreset.value = match ? match.id : 'custom';
  clearTimeout(priceDebounce);
  priceDebounce = setTimeout(() => syncUrlFilters(true), 250);
}, { deep: true });

let searchDebounce: any = null;
watch(query, (val) => {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(async () => {
    if (val.trim()) {
      trackEvent('search', { search_term: val.trim(), search_type: 'catalog' }, { search_term: val.trim() });
    }
    syncUrlFilters(true);
    await refreshCatalog();
  }, 350);
});

function selectPricePreset(preset: PricePreset) {
  selectedPricePreset.value = preset.id;
  priceRange.value = [preset.min, preset.max];
  syncUrlFilters(true);
}

const priceSummaryLabel = computed(() => {
  if (priceRange.value[0] === 0 && priceRange.value[1] >= 1000) return 'Cualquier precio';
  if (priceRange.value[1] >= 1000) return `Desde ${fmt(priceRange.value[0])}`;
  return `${fmt(priceRange.value[0])} - ${fmt(priceRange.value[1])}`;
});

const activeFiltersCount = computed(() => {
  let count = 0;
  if (selectedCategory.value !== 'todos') count++;
  if (selectedTag.value !== null) count++;
  if (priceRange.value[0] > 0 || priceRange.value[1] < 1000) count++;
  if (query.value.trim().length > 0) count++;
  return count;
});

const hasActiveFilters = computed(() => activeFiltersCount.value > 0);

function resetFilters() {
  selectedCategory.value = 'todos';
  selectedTag.value = null;
  selectedPricePreset.value = 'all';
  priceRange.value = [0, 1000];
  sortOrder.value = 'recent';
  tagSearchQuery.value = '';
  showTagSearch.value = false;
  isTagsExpanded.value = false;
  query.value = '';
  router.replace({ path: '/bazar', query: {} });
}

function productUrl(p: Product): string {
  return `/bazar/${p.slug || p.id}`;
}

function normalizeText(s: string | null | undefined): string {
  if (!s) return '';
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}

function formatTagDisplay(raw: string | null | undefined): string {
  if (!raw) return '';
  return raw.trim().replace(/^#+/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ');
}

function isTagActive(tag: string | null | undefined): boolean {
  if (!tag || !selectedTag.value) return false;
  return normalizeText(tag) === normalizeText(selectedTag.value);
}

function toggleTagSearch() {
  showTagSearch.value = !showTagSearch.value;
  if (showTagSearch.value) {
    isTagsExpanded.value = true;
    nextTick(() => tagSearchInputRef.value?.focus());
  } else {
    tagSearchQuery.value = '';
  }
}

function getProductImages(p: Product): string[] {
  const set = new Set<string>();
  if (p.imageUrl) set.add(p.imageUrl);
  if (Array.isArray(p.images)) {
    for (const img of p.images) if (img) set.add(img);
  }
  if (Array.isArray(p.variants)) {
    for (const v of p.variants) if (v?.imageUrl) set.add(v.imageUrl);
  }
  return Array.from(set);
}

function getActiveVariantIdx(p: Product): number {
  const idx = selectedCardVariant[p.id] ?? 0;
  if (!Array.isArray(p.variants) || idx >= p.variants.length) return 0;
  return idx;
}

function getActiveVariant(p: Product): Variant | null {
  if (!Array.isArray(p.variants) || p.variants.length === 0) return null;
  return p.variants[getActiveVariantIdx(p)] || p.variants[0] || null;
}

function selectCardVariant(p: Product, vIdx: number) {
  selectedCardVariant[p.id] = vIdx;
  const v = Array.isArray(p.variants) ? p.variants[vIdx] : null;
  if (v?.imageUrl) {
    const imgs = getProductImages(p);
    const foundIdx = imgs.indexOf(v.imageUrl);
    if (foundIdx !== -1) cardImageIdx[p.id] = foundIdx;
  }
}

function getCardCurrentImage(p: Product): string {
  const imgs = getProductImages(p);
  if (imgs.length === 0) return '';
  if (cardImageIdx[p.id] !== undefined) return imgs[cardImageIdx[p.id]] || imgs[0];
  if (hoveredProductId.value === p.id && imgs.length > 1) return imgs[1];
  return imgs[0];
}

function getCurrentImageDisplayIndex(p: Product): number {
  const imgs = getProductImages(p);
  if (imgs.length <= 1) return 1;
  if (cardImageIdx[p.id] !== undefined) return (cardImageIdx[p.id] % imgs.length) + 1;
  if (hoveredProductId.value === p.id) return 2;
  return 1;
}

function stepCardImage(p: Product, delta: number) {
  const imgs = getProductImages(p);
  if (imgs.length <= 1) return;
  const current = cardImageIdx[p.id] ?? (hoveredProductId.value === p.id ? 1 : 0);
  cardImageIdx[p.id] = (current + delta + imgs.length) % imgs.length;
}

function isProductPersonalized(p: Product): boolean {
  if (/personaliz|custom|nombre|qr/i.test(p.title || '')) return true;
  if (!Array.isArray(p.variants)) return false;
  return p.variants.some(v => v?.name && /personalizada|personalizado|custom|nombre/i.test(v.name));
}

function isActiveVariantPersonalized(p: Product): boolean {
  if (/personaliz|custom|nombre|qr/i.test(p.title || '')) return true;
  const v = getActiveVariant(p);
  return Boolean(v?.name && /personalizada|personalizado|custom|nombre/i.test(v.name));
}

function getActivePrice(p: Product): number {
  const v = getActiveVariant(p);
  if (v && typeof v.price === 'number') return v.price;
  const rawPrice = p.priceFrom ?? (typeof p.price === 'number' ? p.price : parseFloat(String(p.price ?? 0)));
  return typeof rawPrice === 'number' && !isNaN(rawPrice) ? rawPrice : 0;
}

function getFormattedActivePrice(p: Product): string {
  const n = getActivePrice(p);
  if (!n || isNaN(n) || n <= 0) return 'Bajo cotización';
  return fmt(n);
}

function handleCardQuickAction(product: Product) {
  if (isActiveVariantPersonalized(product)) {
    router.push(productUrl(product));
    toast.info('Personaliza tu pieza', {
      description: 'Escribe el nombre o detalle que deseas grabar antes de agregar al carrito.',
    });
    return;
  }
  const vIdx = getActiveVariantIdx(product);
  const v = getActiveVariant(product);
  cart.addItem(product, vIdx, 1);
  justAddedId.value = product.id;
  clearTimeout(justAddedTimer);
  justAddedTimer = setTimeout(() => {
    if (justAddedId.value === product.id) justAddedId.value = null;
  }, 1600);

  toast.success('Agregado al carrito', {
    description: v ? `1x ${product.title} (${v.name})` : `1x ${product.title}`,
    duration: 3500,
    action: {
      label: 'Ver carrito',
      onClick: () => cart.openCart(),
    },
  });
}

function handleDeepSearchClick() {
  if (!query.value.trim()) {
    const searchEl = document.querySelector('input[type="search"]') as HTMLInputElement;
    if (searchEl) {
      searchEl.focus();
      searchEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    toast.info('Buscador', { description: 'Escribe primero en el buscador qué modelo deseas encontrar.' });
    return;
  }
  triggerDeepSearch();
}

async function triggerDeepSearch() {
  if (!query.value.trim()) return;
  trackEvent('search', { search_term: query.value.trim(), search_type: 'deep_makerworld' }, { search_term: query.value.trim() });
  loadingDeep.value = true;
  isDeepSearching.value = true;
  error.value = null;
  deepSearchStatusIndex.value = 0;
  clearInterval(deepSearchStatusInterval);
  deepSearchStatusInterval = setInterval(() => {
    deepSearchStatusIndex.value = (deepSearchStatusIndex.value + 1) % deepSearchPhrases.length;
  }, 4500);
  try {
    const url = `${apiBase}/products?q=${encodeURIComponent(query.value.trim())}&deep=true`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = await r.json();
    searchedLive.value = !!data.searchedLive;
    rateLimited.value = !!data.rateLimited;
    await refreshCatalog();
    toast.success('Búsqueda profunda iniciada', { description: 'Los nuevos resultados aparecerán conforme se procesen.' });

    let ticks = 0;
    clearInterval(deepSearchPollInterval);
    deepSearchPollInterval = setInterval(async () => {
      ticks++;
      if (ticks > 12) {
        clearInterval(deepSearchPollInterval);
        isDeepSearching.value = false;
        clearInterval(deepSearchStatusInterval);
        return;
      }
      await refreshCatalog();
    }, 4000);
  } catch {
    toast.error('Error', { description: 'El servidor tardó demasiado o no respondió.' });
  } finally {
    loadingDeep.value = false;
  }
}

function fmt(n: number): string {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n);
}

const canonicalUrl = computed(() =>
  currentPage.value > 1
    ? `https://elrincondebrandy.com/bazar?page=${currentPage.value}`
    : 'https://elrincondebrandy.com/bazar',
);

useSeoMeta({
  title: () => currentPage.value > 1
    ? `El Bazar (Página ${currentPage.value}) — Piezas físicas en impresión 3D | El Rincón de Brandy`
    : 'El Bazar — Productos en impresión 3D y accesorios | El Rincón de Brandy',
  description: 'Catálogo curado de creaciones físicas impresas en 3D con tecnología Bambu Lab: organizadores, lámparas, gadgets de escritorio y herramientas con envío a todo México.',
  ogTitle: 'El Bazar — El Rincón de Brandy',
  ogDescription: 'Piezas físicas fabricadas bajo demanda en Querétaro con envío a todo México.',
  ogImage: 'https://elrincondebrandy.com/og-cover.jpg',
  ogImageType: 'image/jpeg',
  ogImageWidth: 2528,
  ogImageHeight: 1696,
  ogType: 'website',
  ogUrl: canonicalUrl,
  twitterCard: 'summary_large_image',
  twitterTitle: 'El Bazar — El Rincón de Brandy',
  twitterDescription: 'Catálogo de piezas físicas en impresión 3D con envío a todo México.',
  twitterImage: 'https://elrincondebrandy.com/og-cover.jpg',
});

useHead({
  link: computed(() => {
    const links: any[] = [{ rel: 'canonical', href: canonicalUrl.value }];
    if (currentPage.value > 1) {
      links.push({
        rel: 'prev',
        href: currentPage.value === 2
          ? 'https://elrincondebrandy.com/bazar'
          : `https://elrincondebrandy.com/bazar?page=${currentPage.value - 1}`,
      });
    }
    if (currentPage.value < totalPages.value) {
      links.push({
        rel: 'next',
        href: `https://elrincondebrandy.com/bazar?page=${currentPage.value + 1}`,
      });
    }
    return links;
  }),
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Store',
      name: 'El Bazar — El Rincón de Brandy',
      url: 'https://elrincondebrandy.com/bazar',
      description: 'Tienda de productos físicos impresos en 3D de diseño, hogar, escritorio y herramientas.',
      parentOrganization: { '@type': 'Organization', name: 'El Rincón de Brandy', url: 'https://elrincondebrandy.com' },
    }),
  }],
});

onUnmounted(() => {
  clearInterval(deepSearchPollInterval);
  clearInterval(deepSearchStatusInterval);
  clearTimeout(searchDebounce);
  clearTimeout(priceDebounce);
  clearTimeout(justAddedTimer);
});
</script>
