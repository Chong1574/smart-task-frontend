<template>
  <div>
    <div class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto">
      
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl font-serif font-bold">Proyectos & Metas</h1>
          <p class="text-muted-foreground">Agrupa tus tareas, define objetivos estratégicos y visualiza tu progreso general.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
          <button @click="openNewGoal" class="bg-secondary hover:bg-secondary/80 text-foreground border border-border/60 px-4 py-2 rounded-xl font-medium transition-all flex items-center gap-2 cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
            Nueva Meta
          </button>
          <button @click="openNewProject" class="bg-primary text-primary-foreground px-4 py-2 rounded-xl font-medium shadow-lg shadow-primary/20 hover:scale-105 transition-transform flex items-center gap-2 cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
            Nuevo Proyecto
          </button>
        </div>
      </div>

      <!-- Sección: Metas Estratégicas -->
      <section class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-serif font-bold flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-primary"></span>
            Metas Estratégicas
            <span class="text-xs font-sans font-normal text-muted-foreground">({{ taskStore.goals.length }})</span>
          </h2>
        </div>

        <div v-if="taskStore.goals.length === 0" class="bg-card/50 border border-dashed border-border/60 rounded-2xl p-6 text-center text-sm text-muted-foreground">
          Aún no tienes metas registradas. Crea una para dar seguimiento a tus objetivos de largo plazo.
        </div>

        <!-- Lista simple para plan Free -->
        <div v-else-if="!authStore.isPremium" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="goal in taskStore.goals"
            :key="'free-' + goal.id"
            class="bg-card border border-border/40 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-3"
          >
            <div>
              <div class="flex items-start justify-between gap-2 mb-2">
                <h3 class="font-bold text-base leading-snug">{{ goal.name }}</h3>
                <button @click="openEditGoal(goal)" class="text-muted-foreground hover:text-primary p-1 rounded-lg hover:bg-secondary transition-colors cursor-pointer" title="Editar meta">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                </button>
              </div>
              <p v-if="goal.description" class="text-xs text-muted-foreground line-clamp-2 mb-2">{{ goal.description }}</p>
            </div>
            <div class="space-y-2 pt-2 border-t border-border/30">
              <div class="flex justify-between items-center text-xs text-muted-foreground">
                <span>{{ getGoalLinkedCounts(goal) }}</span>
                <span class="font-bold text-foreground">{{ getGoalProgress(goal) }}%</span>
              </div>
              <div class="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                <div class="h-full bg-primary rounded-full transition-all duration-300" :style="{ width: `${getGoalProgress(goal)}%` }"></div>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="space-y-5">
          <!-- Bloque Trabajo & Sistemas -->
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold uppercase tracking-wider text-blue-500">Trabajo & Sistemas ({{ workGoals.length }})</span>
              <button @click="openNewGoal('work')" class="text-xs text-primary hover:underline cursor-pointer">+ Meta de trabajo</button>
            </div>
            <div v-if="workGoals.length === 0" class="text-xs text-muted-foreground bg-secondary/20 border border-dashed border-border/50 rounded-2xl p-4 text-center">
              Sin metas de trabajo aún.
            </div>
            <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div
                v-for="goal in workGoals"
                :key="goal.id"
                class="bg-card border border-border/40 rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-3"
              >
                <div>
                  <div class="flex items-start justify-between gap-2 mb-2">
                    <h3 class="font-bold text-base leading-snug">{{ goal.name }}</h3>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <span
                        class="px-2 py-0.5 text-[11px] font-bold rounded-full"
                        :class="goal.status === 'achieved' ? 'bg-emerald-500/15 text-emerald-500' : goal.status === 'abandoned' ? 'bg-muted text-muted-foreground' : 'bg-blue-500/10 text-blue-500'"
                      >
                        {{ goal.status === 'achieved' ? 'Lograda' : goal.status === 'abandoned' ? 'Pausada' : 'Activa' }}
                      </span>
                      <button @click="openEditGoal(goal)" class="text-muted-foreground hover:text-primary p-1 rounded-lg hover:bg-secondary transition-colors cursor-pointer" title="Editar meta">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                      </button>
                    </div>
                  </div>
                  <p v-if="goal.description" class="text-xs text-muted-foreground line-clamp-2 mb-2">{{ goal.description }}</p>
                </div>

                <div class="space-y-2 pt-2 border-t border-border/30">
                  <div class="flex justify-between items-center text-xs text-muted-foreground">
                    <span v-if="goal.targetValue" class="font-mono font-semibold text-foreground">{{ goal.currentValue || 0 }} / {{ goal.targetValue }} {{ goal.unit || '' }}</span>
                    <span v-else>{{ getGoalLinkedCounts(goal) }}</span>
                    <div class="flex items-center gap-2">
                      <button v-if="goal.targetValue" @click="incrementGoal(goal)" class="px-2 py-0.5 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground font-mono text-[10px] font-bold cursor-pointer">+1</button>
                      <span class="font-bold text-foreground">{{ getGoalProgress(goal) }}%</span>
                    </div>
                  </div>
                  <div class="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div class="h-full bg-blue-500 rounded-full transition-all duration-300" :style="{ width: `${getGoalProgress(goal)}%` }"></div>
                  </div>
                  <div v-if="goal.deadline" class="text-[11px] text-muted-foreground flex items-center gap-1">
                    <span>📅 Fecha objetivo: {{ new Date(goal.deadline).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Divisor tesis -->
          <div class="flex items-center gap-3 py-1">
            <div class="flex-1 h-px bg-border/60"></div>
            <span class="text-[11px] font-serif italic text-muted-foreground px-2">Arriba trabajan tus sistemas · Abajo vives tú</span>
            <div class="flex-1 h-px bg-border/60"></div>
          </div>

          <!-- Bloque Vida Personal -->
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold uppercase tracking-wider text-emerald-500">Vida Personal ({{ lifeGoals.length }})</span>
              <button @click="openNewGoal('life')" class="text-xs text-primary hover:underline cursor-pointer">+ Meta de vida</button>
            </div>
            <div v-if="lifeGoals.length === 0" class="text-xs text-muted-foreground bg-secondary/20 border border-dashed border-border/50 rounded-2xl p-4 text-center">
              Sin metas personales aún.
            </div>
            <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div
                v-for="goal in lifeGoals"
                :key="goal.id"
                class="bg-card border border-border/40 rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-3"
              >
                <div>
                  <div class="flex items-start justify-between gap-2 mb-2">
                    <h3 class="font-bold text-base leading-snug">{{ goal.name }}</h3>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <span
                        class="px-2 py-0.5 text-[11px] font-bold rounded-full"
                        :class="goal.status === 'achieved' ? 'bg-emerald-500/15 text-emerald-500' : goal.status === 'abandoned' ? 'bg-muted text-muted-foreground' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'"
                      >
                        {{ goal.status === 'achieved' ? 'Lograda' : goal.status === 'abandoned' ? 'Pausada' : 'Activa' }}
                      </span>
                      <button @click="openEditGoal(goal)" class="text-muted-foreground hover:text-primary p-1 rounded-lg hover:bg-secondary transition-colors cursor-pointer" title="Editar meta">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                      </button>
                    </div>
                  </div>
                  <p v-if="goal.description" class="text-xs text-muted-foreground line-clamp-2 mb-2">{{ goal.description }}</p>
                </div>

                <div class="space-y-2 pt-2 border-t border-border/30">
                  <div class="flex justify-between items-center text-xs text-muted-foreground">
                    <span v-if="goal.targetValue" class="font-mono font-semibold text-foreground">{{ goal.currentValue || 0 }} / {{ goal.targetValue }} {{ goal.unit || '' }}</span>
                    <span v-else>{{ getGoalLinkedCounts(goal) }}</span>
                    <div class="flex items-center gap-2">
                      <button v-if="goal.targetValue" @click="incrementGoal(goal)" class="px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500 hover:text-white font-mono text-[10px] font-bold cursor-pointer">+1</button>
                      <span class="font-bold text-foreground">{{ getGoalProgress(goal) }}%</span>
                    </div>
                  </div>
                  <div class="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div class="h-full bg-emerald-500 rounded-full transition-all duration-300" :style="{ width: `${getGoalProgress(goal)}%` }"></div>
                  </div>
                  <div v-if="goal.deadline" class="text-[11px] text-muted-foreground flex items-center gap-1">
                    <span>📅 Fecha objetivo: {{ new Date(goal.deadline).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Sección: Proyectos -->
      <div class="flex items-center justify-between pt-2">
        <h2 class="text-xl font-serif font-bold flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-blue-500"></span>
          Proyectos
          <span class="text-xs font-sans font-normal text-muted-foreground">({{ taskStore.projects.length }})</span>
        </h2>
      </div>

      <div v-if="taskStore.projects.length === 0" class="p-8 text-center text-muted-foreground">
        No tienes proyectos creados aún. ¡Empieza uno nuevo!
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="(project, index) in taskStore.projects" :key="project.id" class="bg-card border border-border/40 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
          <div :class="['absolute top-0 left-0 w-full h-2', getProjectColor(project, index)]"></div>
          <div class="flex justify-between items-start mb-4">
            <h3 class="font-bold text-xl">{{ project.name }}</h3>
            <div class="flex items-center gap-2">
              <span :class="['px-2 py-1 text-xs font-bold rounded-full', project.status === 'active' ? 'bg-green-500/10 text-green-500' : 'bg-gray-500/10 text-gray-500']">
                {{ project.status === 'active' ? 'Activo' : project.status === 'completed' ? 'Completado' : 'Archivado' }}
              </span>
              <div class="flex items-center gap-1 ml-1 border-l border-border/50 pl-2">
                <button v-if="index > 0" @click="moveProject(index, -1)" class="w-6 h-6 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 rounded transition-colors" title="Subir">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
                </button>
                <button v-if="index < taskStore.projects.length - 1" @click="moveProject(index, 1)" class="w-6 h-6 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 rounded transition-colors" title="Bajar">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                </button>
              </div>
              <button @click="openEditProject(project)" class="text-muted-foreground hover:text-primary transition-colors ml-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
              </button>
            </div>
          </div>
          <p class="text-muted-foreground text-sm mb-6 line-clamp-2">{{ project.description || 'Sin descripción' }}</p>
          
          <div class="space-y-2">
            <div class="flex justify-between text-sm font-medium">
              <span>Progreso</span>
              <span>{{ getProgress(project.id!) }}%</span>
            </div>
            <div class="w-full h-2 bg-secondary rounded-full overflow-hidden">
              <div :class="['h-full rounded-full', getProjectColor(project, index)]" :style="{ width: getProgress(project.id!) + '%' }"></div>
            </div>
          </div>

          <div class="mt-4 space-y-2">
            <div v-for="task in getProjectTasks(project.id!).slice(0, 3)" :key="task.id" class="flex items-center gap-2 text-sm bg-secondary/30 px-3 py-1.5 rounded-lg border border-border/50">
              <input type="checkbox" :checked="task.status === 'completed'" @change="toggleTaskStatus(task)" class="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer">
              <span :class="['truncate', task.status === 'completed' ? 'line-through text-muted-foreground' : '']">{{ task.title }}</span>
            </div>
            <div v-if="getProjectTasks(project.id!).length > 3" class="text-xs text-muted-foreground text-center bg-secondary/10 py-1 rounded-lg">
              + {{ getProjectTasks(project.id!).length - 3 }} tareas más
            </div>
          </div>
          
          <div class="mt-6 pt-4 border-t border-border/40 flex justify-between items-center text-sm text-muted-foreground">
            <span>{{ getTotalTasks(project.id!) }} Tareas Totales</span>
            <div class="flex gap-2 items-center">
              <span class="flex -space-x-2">
                <div class="w-6 h-6 rounded-full border-2 border-card bg-primary/20 flex items-center justify-center text-[10px] text-primary">T</div>
              </span>
              <button @click="openNewTaskForProject(project.id!)" class="bg-primary/10 text-primary hover:bg-primary hover:text-white px-2 py-1 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                Tarea
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>

    <!-- Modal Nueva / Editar Meta -->
    <div v-if="showGoalModal" @click.self="showGoalModal = false" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div class="bg-card w-full max-w-md rounded-3xl p-6 md:p-8 border border-border/50 shadow-2xl relative shadow-primary/10">
        <button @click="showGoalModal = false" class="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
        <h2 class="text-2xl font-serif font-bold mb-6">{{ isEditingGoal ? 'Editar Meta' : 'Nueva Meta Estratégica' }}</h2>

        <form @submit.prevent="submitGoal" class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-1">Nombre de la Meta</label>
            <input v-model="goalForm.name" required maxlength="100" type="text" class="w-full rounded-xl border border-border bg-background px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow" placeholder="Ej. Ahorrar fondo de emergencia..." />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Descripción (Opcional)</label>
            <textarea v-model="goalForm.description" maxlength="500" rows="3" class="w-full rounded-xl border border-border bg-background px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow" placeholder="Por qué es importante y cómo medirás el éxito..."></textarea>
          </div>
          <div :class="authStore.isPremium ? 'grid grid-cols-2 gap-4' : ''">
            <div v-if="authStore.isPremium">
              <label class="block text-sm font-medium mb-1">Dominio</label>
              <select v-model="goalForm.domain" class="w-full rounded-xl border border-border bg-background px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow">
                <option value="work">Trabajo y Sistemas</option>
                <option value="life">Vida Personal</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Estado</label>
              <select v-model="goalForm.status" class="w-full rounded-xl border border-border bg-background px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow">
                <option value="active">Activa</option>
                <option value="achieved">Lograda</option>
                <option value="abandoned">Pausada / Abandonada</option>
              </select>
            </div>
          </div>
          <div v-if="authStore.isPremium" class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-medium mb-1">Actual</label>
              <input v-model.number="goalForm.currentValue" type="number" min="0" class="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            </div>
            <div>
              <label class="block text-xs font-medium mb-1">Meta num.</label>
              <input v-model.number="goalForm.targetValue" type="number" min="1" placeholder="Opcional" class="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            </div>
            <div>
              <label class="block text-xs font-medium mb-1">Unidad</label>
              <input v-model="goalForm.unit" type="text" maxlength="30" placeholder="libros, $..." class="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Fecha Límite (Opcional)</label>
            <input v-model="goalForm.deadline" type="date" class="w-full rounded-xl border border-border bg-background px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow" />
          </div>

          <div class="grid grid-cols-2 gap-4 mt-6">
            <button v-if="isEditingGoal && editingGoalId" @click.prevent="deleteGoal(editingGoalId)" type="button" class="w-full bg-destructive/10 text-destructive rounded-xl py-3 font-bold hover:bg-destructive hover:text-destructive-foreground transition-colors shadow-sm">
              Eliminar
            </button>
            <button type="submit" :class="[isEditingGoal ? 'col-span-1' : 'col-span-2', 'w-full bg-primary text-primary-foreground rounded-xl py-3 font-bold transition-colors shadow-lg shadow-primary/20 hover:bg-primary/90']">
              {{ isEditingGoal ? 'Guardar Meta' : 'Crear Meta' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Nuevo Proyecto -->
    <div v-if="showProjectModal" @click.self="showProjectModal = false" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div class="bg-card w-full max-w-md rounded-3xl p-6 md:p-8 border border-border/50 shadow-2xl relative shadow-primary/10">
        <button @click="showProjectModal = false" class="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
        <h2 class="text-2xl font-serif font-bold mb-6">{{ isEditingProject ? 'Editar Proyecto' : 'Nuevo Proyecto' }}</h2>
        
        <form @submit.prevent="submitProject" class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-1">Nombre del Proyecto</label>
            <input v-model="newProject.name" required type="text" class="w-full rounded-xl border border-border bg-background px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow" placeholder="Lanzar aplicación..." />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Descripción</label>
            <textarea v-model="newProject.description" rows="3" class="w-full rounded-xl border border-border bg-background px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow" placeholder="Objetivo principal del proyecto..."></textarea>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Estado</label>
            <select v-model="newProject.status" required class="w-full rounded-xl border border-border bg-background px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow">
              <option value="active">Activo</option>
              <option value="completed">Completado</option>
              <option value="archived">Archivado</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium mb-2">Color Distintivo</label>
            <div class="flex items-center gap-2 flex-wrap">
              <button
                v-for="c in PROJECT_COLORS"
                :key="c.id"
                type="button"
                :title="c.name"
                @click="newProject.color = c.id"
                class="w-7 h-7 rounded-full transition-all flex items-center justify-center relative hover:scale-110"
                :class="[c.bgClass, newProject.color === c.id ? 'ring-2 ring-offset-2 ring-foreground scale-110 shadow-sm' : 'opacity-80 hover:opacity-100']"
              >
                <svg v-if="newProject.color === c.id" class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
                </svg>
              </button>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4 mt-6">
            <button v-if="isEditingProject" @click.prevent="deleteProject(editingProjectId!)" type="button" class="w-full bg-destructive/10 text-destructive rounded-xl py-3 font-bold hover:bg-destructive hover:text-destructive-foreground transition-colors shadow-sm">
              Eliminar
            </button>
            <button type="submit" :class="[isEditingProject ? 'col-span-1' : 'col-span-2', 'w-full bg-primary text-primary-foreground rounded-xl py-3 font-bold transition-colors shadow-lg shadow-primary/20 hover:bg-primary/90']">
              {{ isEditingProject ? 'Guardar' : 'Crear Proyecto' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Añadir Tarea Rápida -->
    <div v-if="showTaskModal" @click.self="showTaskModal = false" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div class="bg-card w-full max-w-lg rounded-3xl p-6 md:p-8 border border-border/50 shadow-2xl relative shadow-primary/10">
        <button @click="showTaskModal = false" class="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
        <h2 class="text-2xl font-serif font-bold mb-6">Añadir Tarea al Proyecto</h2>
        
        <form @submit.prevent="submitTask" class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-1">Título de la Tarea</label>
            <input v-model="newTask.title" required type="text" class="w-full rounded-xl border border-border bg-background px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow" placeholder="Ej: Revisar reporte final..." />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Descripción</label>
            <textarea v-model="newTask.description" rows="2" class="w-full rounded-xl border border-border bg-background px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow" placeholder="Detalles de la tarea..."></textarea>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium mb-1">Prioridad</label>
              <select v-model="newTask.priority" class="w-full rounded-xl border border-border bg-background px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow">
                <option value="high">Alta</option>
                <option value="medium">Media</option>
                <option value="low">Baja</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Fecha Límite (Opcional)</label>
              <input v-model="newTask.deadline" type="date" class="w-full rounded-xl border border-border bg-background px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow" />
            </div>
          </div>
          <label class="flex items-center gap-3 p-3 border border-border/50 rounded-xl cursor-pointer hover:bg-secondary/20 transition-colors">
            <input v-model="newTask.auto_distribute" type="checkbox" class="w-5 h-5 rounded text-primary focus:ring-primary" />
            <div class="flex flex-col">
              <span class="font-medium text-sm">Distribución Inteligente en Calendario</span>
              <span class="text-xs text-muted-foreground">Divide la tarea en bloques de trabajo hasta el deadline.</span>
            </div>
          </label>

          <div class="grid grid-cols-2 gap-4" v-if="newTask.auto_distribute">
            <div>
              <label class="block text-sm font-medium mb-1">Duración (Horas)</label>
              <input v-model="taskHours" type="number" min="0" class="w-full rounded-xl border border-border bg-background px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Duración (Minutos)</label>
              <select v-model="taskMinutes" class="w-full rounded-xl border border-border bg-background px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none transition-shadow">
                <option :value="0">0 min</option>
                <option :value="15">15 min</option>
                <option :value="30">30 min</option>
                <option :value="45">45 min</option>
              </select>
            </div>
          </div>
          <button type="submit" class="w-full bg-primary text-primary-foreground rounded-xl py-3 font-bold mt-6 hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20">
            Guardar Tarea
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'taskman' })

import { ref, computed, onMounted } from 'vue'
import { onKeyStroke } from '@vueuse/core'
import { toast } from 'vue-sonner'
import { useTaskStore, type Goal, type Task } from '~/stores/tasks'
import { useAuthStore } from '~/stores/auth'
import { useConfirmStore } from '~/stores/confirm'
import { getLocalTodayStr, parseLocalDateToIso } from '~/utils/date'

const taskStore = useTaskStore()
const authStore = useAuthStore()
const confirmStore = useConfirmStore()

interface ProjectColorDef {
  id: string;
  name: string;
  bgClass: string;
}

const PROJECT_COLORS: ProjectColorDef[] = [
  { id: 'blue', name: 'Azul', bgClass: 'bg-blue-500' },
  { id: 'purple', name: 'Púrpura', bgClass: 'bg-purple-500' },
  { id: 'emerald', name: 'Esmeralda', bgClass: 'bg-emerald-500' },
  { id: 'orange', name: 'Naranja', bgClass: 'bg-orange-500' },
  { id: 'pink', name: 'Rosa', bgClass: 'bg-pink-500' },
  { id: 'cyan', name: 'Cian', bgClass: 'bg-cyan-500' },
  { id: 'amber', name: 'Ámbar', bgClass: 'bg-amber-500' },
  { id: 'indigo', name: 'Índigo', bgClass: 'bg-indigo-500' }
]

const showGoalModal = ref(false)
const isEditingGoal = ref(false)
const editingGoalId = ref<number | null>(null)
const goalForm = ref<{
  name: string;
  description: string;
  domain: 'work' | 'life';
  targetValue: number | null;
  currentValue: number;
  unit: string;
  deadline: string;
  status: 'active' | 'achieved' | 'abandoned';
}>({
  name: '',
  description: '',
  domain: 'work',
  targetValue: null,
  currentValue: 0,
  unit: '',
  deadline: '',
  status: 'active'
})

const workGoals = computed(() => taskStore.goals.filter(g => g.domain !== 'life'))
const lifeGoals = computed(() => taskStore.goals.filter(g => g.domain === 'life'))

const openNewGoal = (domain: 'work' | 'life' = 'work') => {
  isEditingGoal.value = false
  editingGoalId.value = null
  goalForm.value = { name: '', description: '', domain, targetValue: null, currentValue: 0, unit: '', deadline: '', status: 'active' }
  showGoalModal.value = true
}

const openEditGoal = (goal: Goal) => {
  isEditingGoal.value = true
  editingGoalId.value = goal.id ?? null
  goalForm.value = {
    name: goal.name,
    description: goal.description || '',
    domain: goal.domain === 'life' ? 'life' : 'work',
    targetValue: goal.targetValue ?? null,
    currentValue: Number(goal.currentValue ?? 0),
    unit: goal.unit || '',
    deadline: goal.deadline ? getLocalTodayStr(new Date(goal.deadline)) : '',
    status: goal.status || 'active'
  }
  showGoalModal.value = true
}

const submitGoal = async () => {
  const payload = {
    name: goalForm.value.name.trim(),
    description: goalForm.value.description.trim() || null,
    domain: goalForm.value.domain,
    targetValue: goalForm.value.targetValue ? Number(goalForm.value.targetValue) : null,
    currentValue: Number(goalForm.value.currentValue) || 0,
    unit: goalForm.value.unit.trim() || null,
    deadline: goalForm.value.deadline ? parseLocalDateToIso(goalForm.value.deadline) : null,
    status: goalForm.value.status
  }
  const ok = isEditingGoal.value && editingGoalId.value
    ? await taskStore.updateGoal(editingGoalId.value, payload)
    : await taskStore.addGoal(payload)
  if (ok) {
    showGoalModal.value = false
  }
}

const incrementGoal = async (goal: Goal) => {
  if (!goal.id || !goal.targetValue) return
  const next = Number(goal.currentValue || 0) + 1
  const status = next >= goal.targetValue ? 'achieved' : goal.status
  await taskStore.updateGoal(goal.id, { currentValue: next, status })
}

const deleteGoal = async (id: number) => {
  if (await confirmStore.ask({
    title: 'Eliminar meta',
    message: 'Las tareas y hábitos vinculados permanecerán intactos, solo perderán el vínculo con esta meta.',
    confirmLabel: 'Eliminar',
    destructive: true
  })) {
    const ok = await taskStore.deleteGoal(id)
    if (ok) showGoalModal.value = false
  }
}

const getGoalLinkedTasks = (goal: Goal) => {
  if (!goal.id) return goal.tasks || []
  const storeTasks = taskStore.tasks.filter(t => t.goalId === goal.id)
  return storeTasks.length > 0 ? storeTasks : (goal.tasks || [])
}

const getGoalLinkedCounts = (goal: Goal) => {
  const tasksCount = getGoalLinkedTasks(goal).length
  const habitsCount = goal.habits?.length || 0
  return `${tasksCount} tareas · ${habitsCount} hábitos`
}

const getGoalProgress = (goal: Goal) => {
  if (goal.targetValue && goal.targetValue > 0) {
    return Math.min(100, Math.round(((goal.currentValue || 0) / goal.targetValue) * 100))
  }
  const linked = getGoalLinkedTasks(goal)
  if (linked.length === 0) return goal.status === 'achieved' ? 100 : 0
  const completed = linked.filter(t => t.status === 'completed').length
  return Math.round((completed / linked.length) * 100)
}

const showProjectModal = ref(false)
const isEditingProject = ref(false)
const editingProjectId = ref<number | null>(null)

onKeyStroke('Escape', () => {
  if (showGoalModal.value) showGoalModal.value = false
  else if (showTaskModal.value) showTaskModal.value = false
  else if (showProjectModal.value) showProjectModal.value = false
})

const newProject = ref({
  name: '',
  description: '',
  status: 'active' as 'active' | 'completed' | 'archived',
  color: 'blue'
})

const openNewProject = () => {
  isEditingProject.value = false
  editingProjectId.value = null
  newProject.value = { name: '', description: '', status: 'active', color: 'blue' }
  showProjectModal.value = true
}

const openEditProject = (project: any) => {
  isEditingProject.value = true
  editingProjectId.value = project.id
  newProject.value = {
    name: project.name,
    description: project.description || '',
    status: project.status,
    color: project.color || 'blue'
  }
  showProjectModal.value = true
}

const submitProject = async () => {
  if (isEditingProject.value && editingProjectId.value) {
    await taskStore.updateProject(editingProjectId.value, { ...newProject.value })
  } else {
    await taskStore.addProject({ ...newProject.value })
  }
  showProjectModal.value = false
  newProject.value = { name: '', description: '', status: 'active', color: 'blue' }
}

const deleteProject = async (id: number) => {
  if (await confirmStore.ask({
    title: 'Eliminar proyecto',
    message: 'Las tareas asociadas no se borrarán, solo quedarán sueltas.',
    confirmLabel: 'Eliminar',
    destructive: true
  })) {
    await taskStore.deleteProject(id)
    showProjectModal.value = false
  }
}

const showTaskModal = ref(false)
const newTask = ref<Partial<Task>>({
  title: '',
  description: '',
  deadline: '',
  duration_minutes: 30,
  priority: 'medium',
  projectId: undefined,
  auto_distribute: false,
  status: 'pending'
})

const taskHours = ref(0)
const taskMinutes = ref(30)

const openNewTaskForProject = (projectId: number) => {
  newTask.value = {
    title: '',
    description: '',
    deadline: '',
    duration_minutes: 30,
    priority: 'medium',
    projectId: projectId,
    auto_distribute: false,
    status: 'pending'
  }
  taskHours.value = 0
  taskMinutes.value = 30
  showTaskModal.value = true
}

const submitTask = async () => {
  newTask.value.duration_minutes = (taskHours.value * 60) + taskMinutes.value;
  if (newTask.value.duration_minutes === 0) newTask.value.duration_minutes = 15;

  const payload = { ...newTask.value } as any;
  // Normalizar deadline: '' → null, 'YYYY-MM-DD' → ISO 8601 mediodía local
  if (!payload.deadline) {
    payload.deadline = null;
    payload.auto_distribute = false;
  } else if (!payload.deadline.includes('T')) {
    payload.deadline = parseLocalDateToIso(payload.deadline);
  }

  const ok = await taskStore.addTask(payload as Task);
  if (ok) {
    showTaskModal.value = false;
  } else {
    toast.error('No se pudo crear la tarea');
  }
}

onMounted(() => {
  taskStore.fetchGoals()
  taskStore.fetchProjects()
  taskStore.fetchTasks() // Para calcular el progreso
})

const getProjectColor = (project: any, index: number) => {
  if (project?.color) {
    const found = PROJECT_COLORS.find(c => c.id === project.color || c.bgClass === project.color)
    if (found) return found.bgClass
    if (typeof project.color === 'string' && project.color.startsWith('bg-')) return project.color
  }
  const fallbackIndex = project?.id ? Math.abs(project.id) % PROJECT_COLORS.length : index % PROJECT_COLORS.length
  return PROJECT_COLORS[fallbackIndex].bgClass
}

const getTotalTasks = (projectId: number) => {
  return taskStore.tasks.filter(t => t.projectId === projectId).length
}

const getProgress = (projectId: number) => {
  const tasks = taskStore.tasks.filter(t => t.projectId === projectId)
  if (tasks.length === 0) return 0
  const completed = tasks.filter(t => t.status === 'completed').length
  return Math.round((completed / tasks.length) * 100)
}

const getProjectTasks = (projectId: number) => {
  return taskStore.tasks.filter(t => t.projectId === projectId)
}

const toggleTaskStatus = async (task: Task) => {
  const newStatus = task.status === 'completed' ? 'pending' : 'completed'
  await taskStore.updateTask(task.id!, { status: newStatus })
}

const moveProject = async (index: number, direction: number) => {
  const newIndex = index + direction
  if (newIndex < 0 || newIndex >= taskStore.projects.length) return
  
  const temp = taskStore.projects[index]
  taskStore.projects[index] = taskStore.projects[newIndex]
  taskStore.projects[newIndex] = temp
  
  const ids = taskStore.projects.map(p => p.id!)
  await taskStore.reorderProjects(ids)
}
</script>
