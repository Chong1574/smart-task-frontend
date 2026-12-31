<template>
  <div ref="panelTopRef" class="space-y-6">
    <!-- Empty / Loading Guard -->
    <div
      v-if="!graph"
      class="rounded-2xl border border-border/60 bg-card p-8 text-center space-y-2"
    >
      <Network class="w-10 h-10 mx-auto text-muted-foreground/50" />
      <h3 class="font-serif text-lg font-bold">Grafo de compatibilidad no disponible</h3>
      <p class="text-sm text-muted-foreground max-w-md mx-auto">
        No se pudieron cargar los datos de <code>/admin/wardrobe/graph</code>. Pulsa refrescar en la parte superior para volver a intentarlo.
      </p>
    </div>

    <template v-else>
      <!-- Top KPI Strip -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="rounded-2xl border border-border/60 bg-card p-4">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Prendas en grafo</p>
          <p class="text-2xl font-bold mt-1">{{ graph.stats.totalItems }}</p>
          <p class="text-[11px] text-muted-foreground mt-0.5">Nodos auditados</p>
        </div>
        <div class="rounded-2xl border border-border/60 bg-card p-4">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Conexiones válidas</p>
          <p class="text-2xl font-bold mt-1 text-emerald-500">{{ graph.stats.totalEdges.toLocaleString('es-MX') }}</p>
          <p class="text-[11px] text-muted-foreground mt-0.5">Aristas sin choques</p>
        </div>
        <div class="rounded-2xl border border-border/60 bg-card p-4">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Combinaciones core</p>
          <p class="text-2xl font-bold mt-1 text-primary">{{ graph.stats.estimatedValidCoreOutfits.toLocaleString('es-MX') }}</p>
          <p class="text-[11px] text-muted-foreground mt-0.5">Triángulos válidos (top + pantalón + calzado)</p>
        </div>
        <div class="rounded-2xl border border-border/60 bg-card p-4">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Promedio por prenda</p>
          <p class="text-2xl font-bold mt-1">{{ graph.stats.avgDegree }}</p>
          <p class="text-[11px] text-muted-foreground mt-0.5">Prendas compatibles</p>
        </div>
      </div>

      <!-- Interactive Graph + Inspector -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Left: Radial Clustered SVG -->
        <div class="lg:col-span-7 rounded-2xl border border-border/60 bg-card overflow-hidden shadow-xs">
          <div class="p-4 border-b border-border/50 space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <Network class="w-4 h-4 text-primary" />
                <h2 class="font-serif text-lg font-bold">Mapa de compatibilidad</h2>
              </div>
              <div class="inline-flex rounded-xl border border-border/60 bg-secondary/40 p-0.5 text-[11px] font-semibold self-start">
                <button
                  type="button"
                  @click="colorMode = 'colorimetry'"
                  class="px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                  :class="colorMode === 'colorimetry' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'"
                >
                  Colorimetría
                </button>
                <button
                  type="button"
                  @click="colorMode = 'category'"
                  class="px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                  :class="colorMode === 'category' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'"
                >
                  Categoría
                </button>
              </div>
            </div>

            <div class="flex flex-col sm:flex-row gap-2.5">
              <div class="relative flex-1">
                <Search class="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="Buscar prenda o color en el grafo..."
                  class="w-full h-9 rounded-xl border border-input bg-background pl-8 pr-3 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div class="flex items-center gap-2 px-3 h-9 rounded-xl border border-border/60 bg-background/60 shrink-0">
                <span class="text-[11px] text-muted-foreground whitespace-nowrap">Score mín.</span>
                <input
                  v-model.number="minScore"
                  type="range"
                  min="58"
                  max="92"
                  step="1"
                  class="w-20 accent-primary"
                />
                <span class="text-xs font-bold tabular-nums w-6 text-right">{{ minScore }}</span>
              </div>
            </div>

            <div class="flex flex-wrap gap-1.5">
              <button
                type="button"
                @click="categoryFilter = 'all'"
                class="px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer"
                :class="categoryFilter === 'all' ? 'bg-primary/15 border-primary/40 text-primary' : 'bg-secondary/40 border-border/60 text-muted-foreground hover:text-foreground'"
              >
                Todas ({{ graph.stats.totalItems }})
              </button>
              <button
                v-for="cat in availableCategories"
                :key="cat.key"
                type="button"
                @click="categoryFilter = cat.key"
                class="px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer inline-flex items-center gap-1.5"
                :class="categoryFilter === cat.key ? 'bg-primary/15 border-primary/40 text-primary' : 'bg-secondary/40 border-border/60 text-muted-foreground hover:text-foreground'"
              >
                <span class="w-2 h-2 rounded-full" :style="{ backgroundColor: CATEGORY_COLORS[cat.key] }"></span>
                <span>{{ cat.label }} ({{ cat.count }})</span>
              </button>
            </div>
          </div>

          <div class="relative bg-neutral-950/90 p-2 sm:p-3">
            <!-- Hover / Focus HUD -->
            <div
              v-if="hudNode"
              class="absolute top-3 left-3 right-3 sm:right-auto sm:max-w-xs z-10 pointer-events-none rounded-xl border border-white/15 bg-neutral-950/90 backdrop-blur-xs px-3 py-2 text-xs shadow-lg"
            >
              <p class="font-semibold text-white truncate">{{ hudNode.displayName }}</p>
              <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-neutral-300 mt-0.5">
                <span>{{ CATEGORY_SHORT_LABELS[hudNode.node.category] }}</span>
                <span>·</span>
                <span>Flattery {{ hudNode.node.flatteryScore }}/18</span>
                <span v-if="hudEdgeScore !== null" class="text-emerald-400 font-semibold">
                  · Compat. {{ hudEdgeScore }}/100
                </span>
              </div>
            </div>

            <svg
              viewBox="0 0 720 560"
              class="w-full h-auto block select-none"
              role="img"
              aria-label="Grafo radial de compatibilidad entre prendas"
            >
              <!-- Subtle sector guide rings -->
              <circle cx="360" cy="280" r="165" fill="none" stroke="rgba(148,163,184,0.12)" stroke-dasharray="3 5" />
              <circle cx="360" cy="280" r="192" fill="none" stroke="rgba(148,163,184,0.08)" />
              <circle cx="360" cy="280" r="212" fill="none" stroke="rgba(148,163,184,0.12)" stroke-dasharray="3 5" />

              <!-- Edges for active (hovered or selected) node -->
              <g>
                <path
                  v-for="edge in activeEdges"
                  :key="edge.id"
                  :d="edge.d"
                  fill="none"
                  :stroke="edge.color"
                  :stroke-width="edge.width"
                  :stroke-opacity="edge.opacity"
                  stroke-linecap="round"
                />
              </g>

              <!-- Sector labels -->
              <g>
                <text
                  v-for="label in sectorLabels"
                  :key="label.key"
                  :x="label.x"
                  :y="label.y"
                  text-anchor="middle"
                  dominant-baseline="middle"
                  class="text-[11px] font-semibold fill-neutral-300"
                >
                  {{ label.text }}
                </text>
              </g>

              <!-- Garment nodes -->
              <g>
                <circle
                  v-for="pos in laidOutNodes"
                  :key="pos.node.id"
                  :cx="pos.x"
                  :cy="pos.y"
                  :r="pos.id === activeNodeId ? pos.r + 3.2 : pos.id === selectedId ? pos.r + 2.2 : pos.r"
                  :fill="getNodeFill(pos.node)"
                  :fill-opacity="getNodeOpacity(pos.node)"
                  :stroke="pos.id === activeNodeId ? '#ffffff' : pos.id === selectedId ? '#fde68a' : 'rgba(15,23,42,0.85)'"
                  :stroke-width="pos.id === activeNodeId ? 2.2 : pos.id === selectedId ? 1.8 : 1"
                  class="cursor-pointer transition-opacity duration-150"
                  @mouseenter="hoveredId = pos.node.id"
                  @mouseleave="hoveredId = null"
                  @click="selectNode(pos.node.id, true)"
                />
              </g>

              <!-- Center summary dot -->
              <g v-if="activeNodeId" class="pointer-events-none">
                <circle cx="360" cy="280" r="24" fill="rgba(15,23,42,0.85)" stroke="rgba(255,255,255,0.18)" stroke-width="1" />
                <text x="360" y="277" text-anchor="middle" class="text-[12px] font-bold fill-white">
                  {{ activeEdges.length }}
                </text>
                <text x="360" y="290" text-anchor="middle" class="text-[8px] fill-neutral-400">
                  enlaces
                </text>
              </g>
            </svg>
          </div>

          <!-- Legend -->
          <div class="px-4 py-3 border-t border-border/50 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <div v-if="colorMode === 'colorimetry'" class="flex flex-wrap items-center gap-3">
              <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>Color de poder</span>
              <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-slate-400"></span>Neutro base</span>
              <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span>Precaución</span>
              <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-sky-400"></span>Otros tonos</span>
            </div>
            <div v-else class="flex flex-wrap items-center gap-3">
              <span v-for="cat in availableCategories" :key="cat.key" class="inline-flex items-center gap-1">
                <span class="w-2.5 h-2.5 rounded-full" :style="{ backgroundColor: CATEGORY_COLORS[cat.key] }"></span>
                <span>{{ cat.label }}</span>
              </span>
            </div>
            <div class="flex items-center gap-2.5">
              <span class="inline-flex items-center gap-1"><span class="w-3 h-0.5 bg-emerald-500 rounded"></span>88+</span>
              <span class="inline-flex items-center gap-1"><span class="w-3 h-0.5 bg-sky-400 rounded"></span>75–87</span>
              <span class="inline-flex items-center gap-1"><span class="w-3 h-0.5 bg-slate-400 rounded"></span>&lt;75</span>
            </div>
          </div>
        </div>

        <!-- Right: Selected Node Inspector -->
        <div class="lg:col-span-5 rounded-2xl border border-border/60 bg-card p-4 sm:p-5 space-y-4 shadow-xs">
          <div v-if="!selectedNode" class="py-12 text-center text-muted-foreground space-y-2">
            <Network class="w-8 h-8 mx-auto opacity-40" />
            <p class="text-sm font-medium">Selecciona una prenda en el grafo para ver sus conexiones.</p>
          </div>

          <template v-else>
            <!-- Selected Garment Header -->
            <div class="flex gap-3.5 items-start">
              <button
                type="button"
                :disabled="!selectedPhotoUrl"
                @click="selectedPhotoUrl && (zoomedGraphNode = selectedNode)"
                class="relative w-20 h-24 rounded-xl border border-border/60 bg-neutral-900/90 overflow-hidden shrink-0 flex items-center justify-center group focus:outline-none"
                :class="selectedPhotoUrl ? 'cursor-zoom-in hover:border-primary/50' : 'cursor-default'"
                :title="selectedPhotoUrl ? 'Ver foto grande' : ''"
              >
                <img
                  v-if="selectedPhotoUrl"
                  :src="selectedPhotoUrl"
                  :alt="selectedDisplayName"
                  class="w-full h-full object-contain p-1 transition-transform duration-150 group-hover:scale-105"
                />
                <span v-else class="text-[10px] text-muted-foreground text-center px-1">Sin foto</span>
                <span
                  v-if="selectedPhotoUrl"
                  class="absolute bottom-1 right-1 w-5 h-5 rounded-md bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <ZoomIn class="w-3 h-3" />
                </span>
              </button>

              <div class="min-w-0 flex-1 space-y-1.5">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span
                    class="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                    :class="getColorimetryBadgeClass(selectedNode)"
                  >
                    {{ getColorimetryLabel(selectedNode) }}
                  </span>
                  <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-secondary text-foreground">
                    Flattery {{ selectedNode.flatteryScore }}/18
                  </span>
                </div>

                <h3 class="font-serif text-base font-bold leading-snug">{{ selectedDisplayName }}</h3>
                <p class="text-xs text-muted-foreground">
                  {{ CATEGORY_LABELS[selectedNode.category] || selectedNode.category }} · {{ selectedNode.color }}
                </p>
                <div class="flex flex-wrap gap-1.5 text-[11px] text-muted-foreground">
                  <span class="px-2 py-0.5 rounded-md bg-secondary/60 capitalize">{{ selectedNode.formality }}</span>
                  <span class="px-2 py-0.5 rounded-md bg-secondary/60">{{ SEASON_LABELS[selectedNode.season] || selectedNode.season }}</span>
                  <span class="px-2 py-0.5 rounded-md bg-secondary/60 font-medium text-foreground">{{ selectedNode.degree }} conexiones</span>
                </div>
              </div>
            </div>

            <!-- Flattery Notes -->
            <div v-if="selectedNode.flatteryNotes.length > 0" class="flex flex-wrap gap-1.5">
              <span
                v-for="(note, idx) in selectedNode.flatteryNotes"
                :key="idx"
                class="text-[11px] px-2.5 py-1 rounded-lg bg-primary/10 text-primary border border-primary/20"
              >
                {{ note }}
              </span>
            </div>

            <!-- Build Best Clique Button -->
            <button
              type="button"
              :disabled="bestCombo.garmentIds.length < 2"
              @click="emitBestCombo"
              class="w-full h-10 px-4 rounded-xl bg-primary text-primary-foreground text-xs sm:text-sm font-semibold hover:opacity-90 disabled:opacity-40 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles class="w-4 h-4" />
              <span>Armar mejor combo en Estilista ({{ bestCombo.garmentIds.length }} prendas)</span>
            </button>

            <!-- Compatible Neighbors -->
            <div class="space-y-3 pt-1 border-t border-border/50">
              <div class="flex items-center justify-between gap-2">
                <h4 class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Compatibles (score ≥ {{ minScore }})
                </h4>
                <span class="text-[11px] font-medium text-muted-foreground">
                  {{ filteredNeighbors.length }} prendas
                </span>
              </div>

              <div v-if="neighborCategories.length > 1" class="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  @click="neighborCategory = 'all'"
                  class="px-2 py-0.5 rounded-full text-[11px] font-medium border cursor-pointer"
                  :class="neighborCategory === 'all' ? 'bg-primary/15 border-primary/40 text-primary' : 'bg-secondary/40 border-border/60 text-muted-foreground hover:text-foreground'"
                >
                  Todos ({{ allSelectedNeighbors.length }})
                </button>
                <button
                  v-for="cat in neighborCategories"
                  :key="cat.key"
                  type="button"
                  @click="neighborCategory = cat.key"
                  class="px-2 py-0.5 rounded-full text-[11px] font-medium border cursor-pointer"
                  :class="neighborCategory === cat.key ? 'bg-primary/15 border-primary/40 text-primary' : 'bg-secondary/40 border-border/60 text-muted-foreground hover:text-foreground'"
                >
                  {{ cat.label }} ({{ cat.count }})
                </button>
              </div>

              <div v-if="visibleNeighbors.length === 0" class="py-6 text-center text-xs text-muted-foreground">
                Sin prendas compatibles con score ≥ {{ minScore }} en este filtro.
              </div>

              <div v-else class="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
                <div
                  v-for="entry in visibleNeighbors"
                  :key="entry.node.id"
                  role="button"
                  tabindex="0"
                  @click="selectNode(entry.node.id, false)"
                  @keydown.enter.prevent="selectNode(entry.node.id, false)"
                  @keydown.space.prevent="selectNode(entry.node.id, false)"
                  class="w-full flex items-center gap-2.5 p-2 rounded-xl border border-border/50 bg-background/50 hover:border-primary/40 hover:bg-secondary/40 transition-colors text-left cursor-pointer group focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <div class="w-14 h-16 rounded-lg bg-neutral-900/90 border border-border/40 overflow-hidden shrink-0 flex items-center justify-center">
                    <img
                      v-if="entry.photoUrl"
                      :src="entry.photoUrl"
                      :alt="entry.displayName"
                      class="w-full h-full object-contain p-0.5"
                    />
                    <span v-else class="text-[9px] text-muted-foreground">·</span>
                  </div>
                  <div class="min-w-0 flex-1">
                    <p class="text-xs font-semibold truncate">{{ entry.displayName }}</p>
                    <p class="text-[11px] text-muted-foreground truncate">
                      {{ CATEGORY_SHORT_LABELS[entry.node.category] }} · {{ entry.node.color }}
                    </p>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button
                      v-if="entry.photoUrl"
                      type="button"
                      @click.stop="zoomedGraphNode = entry.node"
                      class="w-7 h-7 rounded-lg border border-border/60 bg-secondary/70 hover:bg-secondary text-foreground flex items-center justify-center cursor-pointer"
                      title="Ver foto grande"
                    >
                      <ZoomIn class="w-3.5 h-3.5" />
                    </button>
                    <span
                      class="text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 tabular-nums"
                      :class="entry.score >= 88 ? 'bg-emerald-500/15 text-emerald-500' : entry.score >= 75 ? 'bg-sky-500/15 text-sky-400' : 'bg-secondary text-muted-foreground'"
                    >
                      {{ entry.score }}/100
                    </span>
                  </div>
                </div>

                <button
                  v-if="filteredNeighbors.length > neighborLimit"
                  type="button"
                  @click="neighborLimit += 12"
                  class="w-full py-2 rounded-xl border border-dashed border-border text-xs font-medium text-muted-foreground hover:text-foreground hover:border-primary/40 cursor-pointer"
                >
                  Ver más ({{ filteredNeighbors.length - neighborLimit }} restantes)
                </button>
              </div>
            </div>
          </template>
        </div>
      </div>

      <!-- Bottom: Colorimetry & Stylist Audit + Interactive Rankings -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Left: Deep Autumn Palette & Silhouette Audit -->
        <div class="lg:col-span-5 rounded-2xl border border-border/60 bg-card p-5 space-y-5 shadow-xs">
          <div class="flex items-center gap-2">
            <Palette class="w-4 h-4 text-primary" />
            <h2 class="font-serif text-lg font-bold">Otoño Profundo & Silueta</h2>
          </div>

          <div class="space-y-2.5">
            <p class="text-xs font-semibold uppercase tracking-wider text-emerald-500">Colores de poder</p>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <div
                v-for="swatch in POWER_SWATCHES"
                :key="swatch.label"
                class="flex items-center gap-2 rounded-xl border border-border/50 bg-background/50 p-2"
              >
                <span class="w-5 h-5 rounded-md border border-white/15 shrink-0" :style="{ backgroundColor: swatch.hex }"></span>
                <span class="text-[11px] font-medium truncate">{{ swatch.label }}</span>
              </div>
            </div>
          </div>

          <div class="space-y-2">
            <p class="text-xs font-semibold uppercase tracking-wider text-amber-500 inline-flex items-center gap-1.5">
              <AlertTriangle class="w-3.5 h-3.5" />
              <span>Colores de precaución</span>
            </p>
            <div class="flex flex-wrap gap-2">
              <div
                v-for="swatch in CAUTION_SWATCHES"
                :key="swatch.label"
                class="flex items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-2.5 py-1.5"
              >
                <span class="w-4 h-4 rounded-md border border-black/15 shrink-0" :style="{ backgroundColor: swatch.hex }"></span>
                <span class="text-[11px] font-medium">{{ swatch.label }}</span>
              </div>
            </div>
            <p class="text-[11px] text-muted-foreground leading-relaxed">
              Ancla estos tonos con neutros oscuros (negro, carbón, azul marino o café oscuro) para equilibrar el contraste con tu piel cálida-oliva.
            </p>
          </div>

          <div class="space-y-2 pt-2 border-t border-border/50">
            <p class="text-xs font-semibold uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1.5">
              <UserCheck class="w-3.5 h-3.5 text-primary" />
              <span>Guía de silueta (hombros anchos)</span>
            </p>
            <ul class="space-y-1.5 text-xs text-muted-foreground leading-relaxed">
              <li class="flex gap-2">
                <Layers class="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                <span>Prioriza capas verticales abiertas (chamarras, chalecos, sacos) para estilizar el torso.</span>
              </li>
              <li class="flex gap-2">
                <Sparkles class="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                <span>Cuellos estructurados (polo, mao, cubano, henley) enmarcan rostro, cejas y lentes.</span>
              </li>
              <li class="flex gap-2">
                <TrendingUp class="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                <span>Jeans straight o slim en tonos oscuros a medios balancean la proporción del cuerpo.</span>
              </li>
            </ul>
          </div>

          <!-- Color Family Distribution -->
          <div class="space-y-2.5 pt-2 border-t border-border/50">
            <p class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Distribución real del clóset</p>
            <div class="space-y-2">
              <div v-for="row in colorDistribution" :key="row.family" class="space-y-1">
                <div class="flex items-center justify-between text-[11px]">
                  <span class="inline-flex items-center gap-1.5 font-medium">
                    <span class="w-2.5 h-2.5 rounded-sm border border-white/15" :style="{ backgroundColor: row.hex }"></span>
                    <span>{{ row.label }}</span>
                  </span>
                  <span class="text-muted-foreground tabular-nums">{{ row.count }} ({{ row.pct }}%)</span>
                </div>
                <div class="h-1.5 rounded-full bg-secondary overflow-hidden">
                  <div
                    class="h-full rounded-full transition-all"
                    :style="{ width: `${Math.max(row.pct, 2)}%`, backgroundColor: row.hex }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right: Interactive Rankings -->
        <div class="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="rounded-2xl border border-border/60 bg-card p-5 space-y-3 shadow-xs">
            <div>
              <h3 class="font-serif text-base font-bold inline-flex items-center gap-2">
                <TrendingUp class="w-4 h-4 text-emerald-500" />
                <span>Prendas más versátiles</span>
              </h3>
              <p class="text-[11px] text-muted-foreground mt-0.5">Pulsa cualquier fila para enfocarla en el grafo.</p>
            </div>
            <div class="space-y-1.5">
              <button
                v-for="row in graph.stats.topVersatile"
                :key="row.id"
                type="button"
                @click="focusFromRanking(row.id)"
                class="w-full p-2.5 rounded-xl border transition-colors text-left flex items-center justify-between gap-2 cursor-pointer"
                :class="selectedId === row.id ? 'border-primary bg-primary/10' : 'border-border/50 bg-background/50 hover:border-primary/40'"
              >
                <div class="min-w-0">
                  <p class="text-xs font-semibold truncate">{{ row.name }}</p>
                  <p class="text-[11px] text-muted-foreground">
                    {{ CATEGORY_SHORT_LABELS[row.category] || row.category }} · Flattery {{ row.flatteryScore }}/18
                  </p>
                </div>
                <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 shrink-0 tabular-nums">
                  {{ row.degree }}
                </span>
              </button>
            </div>
          </div>

          <div class="rounded-2xl border border-border/60 bg-card p-5 space-y-3 shadow-xs">
            <div>
              <h3 class="font-serif text-base font-bold inline-flex items-center gap-2">
                <AlertTriangle class="w-4 h-4 text-amber-500" />
                <span>Prendas más específicas</span>
              </h3>
              <p class="text-[11px] text-muted-foreground mt-0.5">Pocos enlaces válidos por formalidad, clima o tono.</p>
            </div>
            <div class="space-y-1.5">
              <button
                v-for="row in graph.stats.hardestToPair"
                :key="row.id"
                type="button"
                @click="focusFromRanking(row.id)"
                class="w-full p-2.5 rounded-xl border transition-colors text-left flex items-center justify-between gap-2 cursor-pointer"
                :class="selectedId === row.id ? 'border-primary bg-primary/10' : 'border-border/50 bg-background/50 hover:border-primary/40'"
              >
                <div class="min-w-0">
                  <p class="text-xs font-semibold truncate">{{ row.name }}</p>
                  <p class="text-[11px] text-muted-foreground truncate">
                    {{ CATEGORY_SHORT_LABELS[row.category] || row.category }} · {{ row.reason }}
                  </p>
                </div>
                <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 shrink-0 tabular-nums">
                  {{ row.degree }}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Garment Lightbox Modal -->
    <div
      v-if="zoomedGraphNode"
      @click="zoomedGraphNode = null"
      class="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 cursor-zoom-out"
    >
      <div
        @click.stop
        class="relative max-w-2xl w-full rounded-2xl border border-border/60 bg-card overflow-hidden shadow-2xl cursor-default"
      >
        <div class="px-4 py-3 border-b border-border/50 flex items-center justify-between gap-3">
          <div class="min-w-0">
            <p class="font-semibold text-sm truncate">{{ getDisplayName(zoomedGraphNode) }}</p>
            <p class="text-xs text-muted-foreground truncate">
              {{ CATEGORY_LABELS[zoomedGraphNode.category] || zoomedGraphNode.category }} · {{ zoomedGraphNode.color }}
              <span v-if="zoomedGraphItem?.fit_or_cut"> · {{ zoomedGraphItem.fit_or_cut }}</span>
            </p>
          </div>
          <button type="button" @click="zoomedGraphNode = null" class="p-1.5 rounded-lg hover:bg-secondary cursor-pointer" title="Cerrar">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="bg-neutral-950/90 p-4 flex items-center justify-center max-h-[72vh]">
          <img
            v-if="zoomedGraphPhotoUrl"
            :src="zoomedGraphPhotoUrl"
            :alt="getDisplayName(zoomedGraphNode)"
            class="max-w-full max-h-[70vh] w-auto h-auto object-contain rounded-lg"
          />
          <span v-else class="text-xs text-muted-foreground">Sin foto disponible</span>
        </div>

        <div class="px-4 py-3 border-t border-border/50 space-y-1.5">
          <div class="flex flex-wrap items-center gap-1.5">
            <span
              class="text-[10px] font-semibold px-2 py-0.5 rounded-full"
              :class="getColorimetryBadgeClass(zoomedGraphNode)"
            >
              {{ getColorimetryLabel(zoomedGraphNode) }}
            </span>
            <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-secondary text-foreground">
              Flattery {{ zoomedGraphNode.flatteryScore }}/18
            </span>
            <span class="text-[10px] px-2 py-0.5 rounded-full bg-secondary/70 text-muted-foreground">
              {{ zoomedGraphNode.degree }} conexiones
            </span>
          </div>
          <p v-if="zoomedGraphItem?.distinguishing_details" class="text-xs text-foreground/90">
            {{ zoomedGraphItem.distinguishing_details }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import {
  AlertTriangle,
  Layers,
  Network,
  Palette,
  Search,
  Sparkles,
  TrendingUp,
  UserCheck,
  X,
  ZoomIn,
} from 'lucide-vue-next';
import {
  CATEGORY_LABELS,
  type WardrobeCategory,
  type WardrobeGraphData,
  type WardrobeGraphNode,
  type WardrobeItem,
} from '~/types/armario';

const props = defineProps<{
  items: WardrobeItem[];
  graph: WardrobeGraphData | null;
  getPhotoUrl: (kind: 'garment' | 'preview' | 'base', file?: string | null) => string | null;
}>();

const emit = defineEmits<{
  'preview-combo': [payload: { garmentIds: string[]; title: string; occasion: string }];
}>();

const CATEGORY_ORDER: WardrobeCategory[] = ['top', 'bottom', 'shoes', 'jacket', 'pajama', 'accessory', 'underwear'];

const CATEGORY_SHORT_LABELS: Record<string, string> = {
  top: 'Tops',
  bottom: 'Jeans / Pant.',
  shoes: 'Tenis / Calz.',
  jacket: 'Capas',
  pajama: 'Casa',
  accessory: 'Accesorios',
  underwear: 'Interior',
};

const CATEGORY_COLORS: Record<string, string> = {
  top: '#60a5fa',
  bottom: '#818cf8',
  shoes: '#34d399',
  jacket: '#fbbf24',
  pajama: '#c084fc',
  accessory: '#fb7185',
  underwear: '#94a3b8',
};

const SEASON_LABELS: Record<string, string> = {
  all: 'Todo el año',
  hot: 'Calor',
  cold: 'Frío',
};

const POWER_SWATCHES = [
  { label: 'Olivo / Bosque', hex: '#556b2f' },
  { label: 'Vino / Borgoña', hex: '#6d1f2d' },
  { label: 'Café / Gamuza', hex: '#6f4e37' },
  { label: 'Beige / Arena', hex: '#c8b294' },
  { label: 'Azul Marino', hex: '#1e3a5f' },
  { label: 'Negro / Carbón', hex: '#262930' },
];

const CAUTION_SWATCHES = [
  { label: 'Lila pastel', hex: '#c4b5fd' },
  { label: 'Coral / Naranja', hex: '#fb923c' },
];

const COLOR_FAMILY_META: Record<string, { label: string; hex: string }> = {
  black: { label: 'Negro', hex: '#272a33' },
  white: { label: 'Blanco', hex: '#e5e7eb' },
  gray: { label: 'Gris', hex: '#94a3b8' },
  navy: { label: 'Azul marino', hex: '#1e3a5f' },
  beige_earth: { label: 'Beige / Tierra', hex: '#c8b294' },
  denim_mid: { label: 'Mezclilla media', hex: '#4f7cac' },
  burgundy_red: { label: 'Vino / Rojo', hex: '#7f1d2d' },
  brown: { label: 'Café', hex: '#6f4e37' },
  olive_green: { label: 'Olivo / Verde', hex: '#556b2f' },
  denim_light: { label: 'Mezclilla clara', hex: '#7aa6d6' },
  denim_dark: { label: 'Mezclilla oscura', hex: '#1f2d45' },
  pastel: { label: 'Pastel', hex: '#c4b5fd' },
  coral_orange: { label: 'Coral / Naranja', hex: '#fb923c' },
};

const panelTopRef = ref<HTMLElement | null>(null);
const selectedId = ref<string | null>(null);
const hoveredId = ref<string | null>(null);
const searchQuery = ref('');
const categoryFilter = ref<string>('all');
const neighborCategory = ref<string>('all');
const neighborLimit = ref(12);
const colorMode = ref<'colorimetry' | 'category'>('colorimetry');
const minScore = ref(65);
const zoomedGraphNode = ref<WardrobeGraphNode | null>(null);

const zoomedGraphItem = computed(() =>
  zoomedGraphNode.value ? itemsById.value.get(zoomedGraphNode.value.id) || null : null,
);

const zoomedGraphPhotoUrl = computed(() => {
  if (!zoomedGraphItem.value) return null;
  return props.getPhotoUrl('garment', zoomedGraphItem.value.photoFile || null);
});

function onGraphKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && zoomedGraphNode.value) {
    zoomedGraphNode.value = null;
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onGraphKeydown);
  }
});

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onGraphKeydown);
  }
});

watch(
  () => props.graph,
  (g) => {
    if (!g) return;
    const stillExists = selectedId.value && g.nodeAudit.some((n) => n.id === selectedId.value);
    if (!stillExists) {
      selectedId.value = g.stats.topVersatile[0]?.id || g.nodeAudit[0]?.id || null;
    }
  },
  { immediate: true },
);

watch(selectedId, () => {
  neighborCategory.value = 'all';
  neighborLimit.value = 12;
});

const itemsById = computed(() => {
  const map = new Map<string, WardrobeItem>();
  for (const item of props.items) map.set(item.id, item);
  return map;
});

const nodesById = computed(() => {
  const map = new Map<string, WardrobeGraphNode>();
  for (const node of props.graph?.nodeAudit || []) map.set(node.id, node);
  return map;
});

function getDisplayName(node: WardrobeGraphNode): string {
  const item = itemsById.value.get(node.id);
  return item?.nickname?.trim() || item?.name || node.name;
}

const availableCategories = computed(() => {
  if (!props.graph) return [];
  return CATEGORY_ORDER.filter((key) => (props.graph!.stats.byCategory[key] || 0) > 0).map((key) => ({
    key,
    label: CATEGORY_SHORT_LABELS[key] || key,
    count: props.graph!.stats.byCategory[key] || 0,
  }));
});

// Deterministic radial cluster layout around (360, 280)
const layoutData = computed(() => {
  const cx = 360;
  const cy = 280;
  const nodes = props.graph?.nodeAudit || [];
  const grouped = new Map<WardrobeCategory, WardrobeGraphNode[]>();
  for (const n of nodes) {
    const arr = grouped.get(n.category) || [];
    arr.push(n);
    grouped.set(n.category, arr);
  }
  const presentCats = CATEGORY_ORDER.filter((c) => (grouped.get(c)?.length || 0) > 0);
  const gapRad = 0.11;
  const totalGap = gapRad * presentCats.length;
  const usableRad = Math.max(Math.PI * 2 - totalGap, Math.PI);
  const weightSum = presentCats.reduce((acc, c) => acc + Math.max(grouped.get(c)!.length, 5), 0);

  let cursorAngle = -Math.PI / 2;
  const positions: Array<{ id: string; node: WardrobeGraphNode; x: number; y: number; r: number }> = [];
  const labels: Array<{ key: string; x: number; y: number; text: string }> = [];

  for (const cat of presentCats) {
    const catNodes = [...(grouped.get(cat) || [])].sort((a, b) => b.degree - a.degree || a.name.localeCompare(b.name));
    const span = (Math.max(catNodes.length, 5) / weightSum) * usableRad;
    const startAngle = cursorAngle;
    const endAngle = cursorAngle + span;
    const midAngle = (startAngle + endAngle) / 2;

    const labelR = cat === 'top' ? 248 : 234;
    labels.push({
      key: cat,
      x: cx + Math.cos(midAngle) * labelR,
      y: cy + Math.sin(midAngle) * labelR,
      text: `${CATEGORY_SHORT_LABELS[cat] || cat} (${catNodes.length})`,
    });

    if (catNodes.length > 24) {
      const innerCount = Math.floor(catNodes.length * 0.45);
      const inner = catNodes.slice(0, innerCount);
      const outer = catNodes.slice(innerCount);
      inner.forEach((node, idx) => {
        const t = inner.length === 1 ? 0.5 : idx / (inner.length - 1);
        const angle = startAngle + t * span;
        const radius = Math.min(8.2, 4.5 + (node.degree / 95) * 3.7);
        positions.push({
          id: node.id,
          node,
          x: cx + Math.cos(angle) * 165,
          y: cy + Math.sin(angle) * 165,
          r: radius,
        });
      });
      outer.forEach((node, idx) => {
        const t = outer.length === 1 ? 0.5 : idx / (outer.length - 1);
        const angle = startAngle + t * span;
        const radius = Math.min(8.2, 4.5 + (node.degree / 95) * 3.7);
        positions.push({
          id: node.id,
          node,
          x: cx + Math.cos(angle) * 212,
          y: cy + Math.sin(angle) * 212,
          r: radius,
        });
      });
    } else {
      catNodes.forEach((node, idx) => {
        const t = catNodes.length === 1 ? 0.5 : idx / (catNodes.length - 1);
        const angle = startAngle + t * span;
        const radius = Math.min(8.5, 4.8 + (node.degree / 95) * 3.7);
        positions.push({
          id: node.id,
          node,
          x: cx + Math.cos(angle) * 192,
          y: cy + Math.sin(angle) * 192,
          r: radius,
        });
      });
    }

    cursorAngle = endAngle + gapRad;
  }

  const posMap = new Map<string, { x: number; y: number }>();
  for (const p of positions) posMap.set(p.id, { x: p.x, y: p.y });
  return { positions, labels, posMap };
});

const laidOutNodes = computed(() => layoutData.value.positions);
const sectorLabels = computed(() => layoutData.value.labels);

const activeNodeId = computed(() => hoveredId.value || selectedId.value);

const normalizedSearch = computed(() => searchQuery.value.trim().toLowerCase());

const matchingNodeIds = computed(() => {
  const q = normalizedSearch.value;
  const cat = categoryFilter.value;
  if (!q && cat === 'all') return null;
  const set = new Set<string>();
  for (const node of props.graph?.nodeAudit || []) {
    if (cat !== 'all' && node.category !== cat) continue;
    if (q) {
      const hay = `${getDisplayName(node)} ${node.name} ${node.color} ${node.colorFamily}`.toLowerCase();
      if (!hay.includes(q)) continue;
    }
    set.add(node.id);
  }
  return set;
});

const activeEdges = computed(() => {
  if (!props.graph || !activeNodeId.value) return [];
  const sourcePos = layoutData.value.posMap.get(activeNodeId.value);
  if (!sourcePos) return [];
  const refs = props.graph.compatibleByItem[activeNodeId.value] || [];
  const result: Array<{ id: string; score: number; d: string; color: string; width: number; opacity: number }> = [];
  for (const ref of refs) {
    if (ref.score < minScore.value) continue;
    const targetPos = layoutData.value.posMap.get(ref.id);
    if (!targetPos) continue;
    const isStrong = ref.score >= 88;
    const isMid = ref.score >= 75;
    const color = isStrong ? '#10b981' : isMid ? '#38bdf8' : '#94a3b8';
    const width = isStrong ? 2.4 : isMid ? 1.7 : 1.2;
    const opacity = isStrong ? 0.72 : isMid ? 0.45 : 0.25;
    const d = `M ${sourcePos.x.toFixed(1)} ${sourcePos.y.toFixed(1)} Q 360 280 ${targetPos.x.toFixed(1)} ${targetPos.y.toFixed(1)}`;
    result.push({ id: ref.id, score: ref.score, d, color, width, opacity });
  }
  return result;
});

const activeNeighborScoreMap = computed(() => {
  const map = new Map<string, number>();
  for (const edge of activeEdges.value) map.set(edge.id, edge.score);
  return map;
});

const hudNode = computed(() => {
  const id = hoveredId.value;
  if (!id) return null;
  const node = nodesById.value.get(id);
  if (!node) return null;
  return { node, displayName: getDisplayName(node) };
});

const hudEdgeScore = computed(() => {
  if (!hoveredId.value || !selectedId.value || hoveredId.value === selectedId.value || !props.graph) return null;
  const refs = props.graph.compatibleByItem[selectedId.value] || [];
  return refs.find((r) => r.id === hoveredId.value)?.score ?? null;
});

function getNodeFill(node: WardrobeGraphNode): string {
  if (colorMode.value === 'category') return CATEGORY_COLORS[node.category] || '#94a3b8';
  if (node.isPowerColor) return '#10b981';
  if (node.isCautionColor) return '#fbbf24';
  if (node.isNeutral) return '#94a3b8';
  return '#38bdf8';
}

function getNodeOpacity(node: WardrobeGraphNode): number {
  const filterSet = matchingNodeIds.value;
  if (filterSet && !filterSet.has(node.id) && node.id !== activeNodeId.value) return 0.14;
  if (!activeNodeId.value) return 0.9;
  if (node.id === activeNodeId.value || activeNeighborScoreMap.value.has(node.id)) return 1;
  return 0.2;
}

function selectNode(id: string, clearSearch: boolean) {
  selectedId.value = id;
  if (clearSearch && searchQuery.value) {
    searchQuery.value = '';
  }
}

function focusFromRanking(id: string) {
  categoryFilter.value = 'all';
  searchQuery.value = '';
  selectedId.value = id;
  panelTopRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

const selectedNode = computed(() => (selectedId.value ? nodesById.value.get(selectedId.value) || null : null));
const selectedDisplayName = computed(() => (selectedNode.value ? getDisplayName(selectedNode.value) : ''));
const selectedPhotoUrl = computed(() => {
  if (!selectedNode.value) return null;
  const item = itemsById.value.get(selectedNode.value.id);
  return props.getPhotoUrl('garment', item?.photoFile || null);
});

function getColorimetryLabel(node: WardrobeGraphNode): string {
  if (node.isPowerColor) return 'Color de poder · Otoño Profundo';
  if (node.isCautionColor) return 'Color de precaución';
  if (node.isNeutral) return 'Neutro base';
  return 'Tono complementario';
}

function getColorimetryBadgeClass(node: WardrobeGraphNode): string {
  if (node.isPowerColor) return 'bg-emerald-500/15 text-emerald-500';
  if (node.isCautionColor) return 'bg-amber-500/15 text-amber-500';
  if (node.isNeutral) return 'bg-slate-500/15 text-slate-300';
  return 'bg-sky-500/15 text-sky-400';
}

const allSelectedNeighbors = computed(() => {
  if (!props.graph || !selectedId.value) return [];
  const refs = props.graph.compatibleByItem[selectedId.value] || [];
  const list: Array<{ node: WardrobeGraphNode; score: number }> = [];
  for (const ref of refs) {
    if (ref.score < minScore.value) continue;
    const node = nodesById.value.get(ref.id);
    if (!node) continue;
    list.push({ node, score: ref.score });
  }
  return list.sort((a, b) => b.score - a.score);
});

const neighborCategories = computed(() => {
  const counts = new Map<string, number>();
  for (const entry of allSelectedNeighbors.value) {
    counts.set(entry.node.category, (counts.get(entry.node.category) || 0) + 1);
  }
  return CATEGORY_ORDER.filter((k) => counts.has(k)).map((k) => ({
    key: k,
    label: CATEGORY_SHORT_LABELS[k] || k,
    count: counts.get(k) || 0,
  }));
});

const filteredNeighbors = computed(() => {
  if (neighborCategory.value === 'all') return allSelectedNeighbors.value;
  return allSelectedNeighbors.value.filter((e) => e.node.category === neighborCategory.value);
});

const visibleNeighbors = computed(() =>
  filteredNeighbors.value.slice(0, neighborLimit.value).map((entry) => {
    const item = itemsById.value.get(entry.node.id);
    return {
      ...entry,
      displayName: getDisplayName(entry.node),
      photoUrl: props.getPhotoUrl('garment', item?.photoFile || null),
    };
  }),
);

// Build valid clique [top, bottom, shoes, optional jacket] anchored on selectedId
const bestCombo = computed(() => {
  if (!props.graph || !selectedNode.value) return { garmentIds: [] as string[], score: 0 };
  const compatLookup = new Map<string, Map<string, number>>();
  for (const [id, edges] of Object.entries(props.graph.compatibleByItem)) {
    const inner = new Map<string, number>();
    for (const e of edges) inner.set(e.id, e.score);
    compatLookup.set(id, inner);
  }

  const chosen: WardrobeGraphNode[] = [selectedNode.value];
  const chosenIds = new Set<string>([selectedNode.value.id]);
  const usedCats = new Set<WardrobeCategory>([selectedNode.value.category]);
  const targetCats: WardrobeCategory[] = ['top', 'bottom', 'shoes', 'jacket'];

  let totalScore = 0;
  for (const cat of targetCats) {
    if (usedCats.has(cat)) continue;
    let bestCandidate: { node: WardrobeGraphNode; avgScore: number } | null = null;
    for (const node of props.graph.nodeAudit) {
      if (node.category !== cat || chosenIds.has(node.id)) continue;
      let sum = 0;
      let valid = true;
      for (const existing of chosen) {
        const s = compatLookup.get(existing.id)?.get(node.id);
        if (s === undefined) {
          valid = false;
          break;
        }
        sum += s;
      }
      if (!valid) continue;
      const avgScore = sum / chosen.length + node.flatteryScore * 0.2;
      if (!bestCandidate || avgScore > bestCandidate.avgScore) {
        bestCandidate = { node, avgScore };
      }
    }
    if (bestCandidate && (cat !== 'jacket' || bestCandidate.avgScore >= 72)) {
      chosen.push(bestCandidate.node);
      chosenIds.add(bestCandidate.node.id);
      usedCats.add(cat);
      totalScore += bestCandidate.avgScore;
    }
  }

  return {
    garmentIds: chosen.map((c) => c.id),
    score: Math.round(totalScore / Math.max(chosen.length - 1, 1)),
  };
});

function emitBestCombo() {
  if (!selectedNode.value || bestCombo.value.garmentIds.length < 2) return;
  const label = getDisplayName(selectedNode.value);
  emit('preview-combo', {
    garmentIds: bestCombo.value.garmentIds,
    title: `Combo grafo · ${label}`,
    occasion: selectedNode.value.formality === 'smart-casual' ? 'Smart-casual' : 'Casual',
  });
}

const colorDistribution = computed(() => {
  if (!props.graph) return [];
  const total = Math.max(props.graph.stats.totalItems, 1);
  return Object.entries(props.graph.stats.byColorFamily)
    .map(([family, count]) => ({
      family,
      count,
      pct: Math.round((count / total) * 100),
      label: COLOR_FAMILY_META[family]?.label || family,
      hex: COLOR_FAMILY_META[family]?.hex || '#64748b',
    }))
    .sort((a, b) => b.count - a.count);
});
</script>
