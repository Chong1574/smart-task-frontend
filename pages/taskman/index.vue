<template>
  <NuxtLayout v-if="showDashboard" name="taskman">
    <div class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <!-- Encabezado con efecto WOW -->
      <div class="relative bg-gradient-to-r from-primary/20 via-orange-400/10 to-transparent p-8 rounded-3xl overflow-hidden border border-border/50 shadow-sm">
        <div class="relative z-10">
          <h1 class="text-4xl font-serif font-bold mb-2">¡Hola, {{ userName }}! 👋</h1>
          <p class="text-muted-foreground text-lg max-w-xl">
            Tus proyectos y hábitos te están esperando. Tienes <span class="font-bold text-primary">{{ pendingTasksCount }} tareas pendientes</span> y {{ habitsRemaining }} hábitos por cumplir hoy.
          </p>
        </div>
        <div class="absolute right-0 top-0 w-64 h-64 bg-primary/20 blur-[80px] rounded-full translate-x-1/3 -translate-y-1/3"></div>
        <div class="absolute right-32 bottom-0 w-48 h-48 bg-orange-400/20 blur-[60px] rounded-full translate-x-1/2 translate-y-1/3"></div>
      </div>

      <!-- Acciones Rápidas -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button @click="$router.push('/taskman/activities')" class="bg-card hover:bg-secondary/50 border border-border/40 px-4 py-3 rounded-2xl flex items-center gap-3 transition-all shadow-sm hover:shadow-md cursor-pointer text-left group">
          <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          </div>
          <div class="min-w-0">
            <span class="font-semibold text-sm block truncate">Nueva Tarea</span>
            <span class="text-[11px] text-muted-foreground block truncate">Actividades</span>
          </div>
        </button>
        <button @click="$router.push('/taskman/wallet?action=new_transaction')" class="bg-card hover:bg-secondary/50 border border-border/40 px-4 py-3 rounded-2xl flex items-center gap-3 transition-all shadow-sm hover:shadow-md cursor-pointer text-left group">
          <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          </div>
          <div class="min-w-0">
            <span class="font-semibold text-sm block truncate">Nueva Transacción</span>
            <span class="text-[11px] text-muted-foreground block truncate">Wallet</span>
          </div>
        </button>
        <button @click="$router.push('/taskman/garage?action=new_fuel')" class="bg-card hover:bg-secondary/50 border border-border/40 px-4 py-3 rounded-2xl flex items-center gap-3 transition-all shadow-sm hover:shadow-md cursor-pointer text-left group">
          <div class="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" x2="15" y1="22" y2="22"/><line x1="4" x2="14" y1="9" y2="9"/><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"/></svg>
          </div>
          <div class="min-w-0">
            <span class="font-semibold text-sm block truncate">Cargar Gasolina</span>
            <span class="text-[11px] text-muted-foreground block truncate">Garage</span>
          </div>
        </button>
        <button @click="$router.push('/taskman/briefing')" class="bg-card hover:bg-secondary/50 border border-border/40 px-4 py-3 rounded-2xl flex items-center gap-3 transition-all shadow-sm hover:shadow-md cursor-pointer text-left group">
          <div class="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/></svg>
          </div>
          <div class="min-w-0">
            <span class="font-semibold text-sm block truncate">Briefing Matutino</span>
            <span class="text-[11px] text-muted-foreground block truncate">Resumen diario</span>
          </div>
        </button>
      </div>

      <!-- Métricas / Resumen -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Tarjeta de Metas -->
        <NuxtLink to="/taskman/projects" class="bg-card p-6 rounded-2xl border border-border/40 shadow-sm hover:shadow-md transition-shadow group block focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-medium text-muted-foreground">Proyectos</h3>
            <div class="w-10 h-10 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>
            </div>
          </div>
          <p class="text-3xl font-bold tabular-nums">{{ activeProjectsCount }}</p>
          <div class="mt-2 text-sm text-green-500 flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
            <span>{{ completedProjectsCount }} completados</span>
          </div>
        </NuxtLink>

        <!-- Tarjeta de Hábitos -->
        <NuxtLink to="/taskman/habits" class="bg-card p-6 rounded-2xl border border-border/40 shadow-sm hover:shadow-md transition-shadow group block focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-medium text-muted-foreground">Hábitos (Hoy)</h3>
            <div class="w-10 h-10 rounded-full bg-orange-500/10 text-orange-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c-2.28 0-3-2.12-3-4a1 1 0 0 1 .5-1.1c1-.6 2.3-1.6 3.5-3.9 1 2 2.5 3.3 4 3.9a1 1 0 0 1 .5 1.1c0 1.9-.72 4-3 4a2.5 2.5 0 0 0 2.5 2.5c2 0 3-1.5 3-3a1 1 0 0 1 2 0c0 3.3-2.7 6-6 6a6 6 0 0 1-6-6c0-1.5 1-3 3-3Z"/></svg>
            </div>
          </div>
          <p class="text-3xl font-bold tabular-nums">{{ habitsCompletedToday }} / {{ activeHabitsCount }}</p>
          <div class="mt-2 text-sm text-green-500 flex items-center gap-1">
            <span>{{ habitsRemaining === 0 && activeHabitsCount > 0 ? '¡Día perfecto!' : '¡Aún puedes lograrlo!' }}</span>
          </div>
        </NuxtLink>

        <!-- Tareas completadas -->
        <NuxtLink to="/taskman/activities" class="bg-card p-6 rounded-2xl border border-border/40 shadow-sm hover:shadow-md transition-shadow group block focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-medium text-muted-foreground">Tareas</h3>
            <div class="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
          </div>
          <p class="text-3xl font-bold tabular-nums">{{ pendingTasksCount }}</p>
          <div class="mt-2 text-sm text-green-500 flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
            <span>{{ completedTasksCount }} completadas</span>
          </div>
        </NuxtLink>

        <!-- Finanzas -->
        <NuxtLink to="/taskman/wallet" class="bg-card p-6 rounded-2xl border border-border/40 shadow-sm hover:shadow-md transition-shadow group block focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-medium text-muted-foreground">Patrimonio Neto</h3>
            <div class="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
          </div>
          <p class="text-3xl font-bold font-mono tabular-nums" :class="financeStore.totalBalance >= 0 ? 'text-emerald-500' : 'text-red-500'">{{ formatCurrency(financeStore.totalBalance) }}</p>
          <div class="mt-2 text-sm text-muted-foreground flex items-center gap-1">
            <span>{{ financeStore.accounts.length }} cuentas activas</span>
          </div>
        </NuxtLink>
      </div>

      <!-- Vacía tu cabeza (Brain Dump) -->
      <BrainDumpCard />

      <!-- Dashboard Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <!-- Left Column -->
        <div class="lg:col-span-2 space-y-8">
          
          <!-- Próximas a vencer -->
          <div class="bg-card p-6 rounded-3xl border border-border/40 shadow-sm">
            <h2 class="text-xl font-serif font-bold mb-4 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              Próximas Tareas a Vencer
            </h2>
            <div v-if="upcomingTasks.length === 0" class="text-muted-foreground text-sm py-4">
              No tienes tareas próximas a vencer. ¡Disfruta tu día!
            </div>
            <div v-else class="space-y-3">
              <NuxtLink v-for="task in upcomingTasks" :key="task.id" to="/taskman/activities" class="flex items-center justify-between p-3 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-colors group block focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none">
                <div>
                  <h4 class="font-medium">{{ task.title }}</h4>
                  <p class="text-xs text-muted-foreground">{{ getProjectName(task.projectId) || task.category || 'Sin categoría' }}</p>
                </div>
                <div class="text-right">
                  <p class="text-sm font-medium" :class="isOverdue(task.deadline) ? 'text-red-500' : 'text-primary'">
                    {{ formatDate(task.deadline) }}
                  </p>
                  <p v-if="isOverdue(task.deadline)" class="text-[10px] text-red-500/80">Vencida</p>
                </div>
              </NuxtLink>
            </div>
          </div>

          <!-- Vehículos -->
          <div class="bg-card p-6 rounded-3xl border border-border/40 shadow-sm">
            <h2 class="text-xl font-serif font-bold mb-4 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-blue-500"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>
              Garage (Últimos Registros)
            </h2>
            <div v-if="financeStore.vehicles.length === 0" class="text-muted-foreground text-sm py-4">
              No hay vehículos registrados en tu Garage.
            </div>
            <div v-else class="space-y-4">
              <NuxtLink v-for="v in financeStore.vehicles" :key="v.id" to="/taskman/garage" class="flex items-center justify-between p-4 rounded-xl border border-border/50 hover:bg-secondary/20 transition-colors group block focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none">
                <div>
                  <h4 class="font-bold">{{ v.name }}</h4>
                  <p class="text-xs text-muted-foreground">{{ v.plate || 'Sin placas' }}</p>
                </div>
                <div class="text-right">
                  <p class="font-mono text-sm font-medium">{{ getLastOdometer(v) }} km</p>
                  <p class="text-xs text-muted-foreground">Último odom.</p>
                </div>
              </NuxtLink>
            </div>
          </div>

        </div>

        <!-- Right Column -->
        <div class="space-y-8">
          
          <!-- Ruleta CTA -->
          <NuxtLink to="/taskman/activities" class="bg-gradient-to-br from-primary to-orange-500 p-8 rounded-3xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all group block text-white flex flex-col justify-between h-56 relative overflow-hidden focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none">
            <div class="relative z-10">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-xl font-serif font-bold">¿No sabes qué hacer?</h3>
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="group-hover:rotate-180 transition-transform duration-500"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/></svg>
              </div>
              <p class="text-sm opacity-90 mb-6">Gira la ruleta y deja que el algoritmo decida tu próxima tarea.</p>
              <span class="font-bold underline underline-offset-2">Lanzar Ruleta &rarr;</span>
            </div>
            <!-- Decoración -->
            <div class="absolute -right-8 -bottom-8 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
          </NuxtLink>


          <!-- Resumen Cuentas -->
          <div class="bg-card p-6 rounded-3xl border border-border/40 shadow-sm">
            <h2 class="text-xl font-serif font-bold mb-4 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-emerald-500"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
              Cuentas Principales
            </h2>
            <div v-if="financeStore.accounts.length === 0" class="text-muted-foreground text-sm py-4">
              No tienes cuentas financieras registradas.
            </div>
            <div v-else class="space-y-3 max-h-64 overflow-y-auto pr-2">
              <NuxtLink v-for="acc in financeStore.accounts" :key="acc.id" to="/taskman/wallet" class="flex justify-between items-center p-3 rounded-xl bg-secondary/20 hover:bg-secondary/40 transition-colors group block focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full bg-gradient-to-br flex-shrink-0" :class="acc.color"></div>
                  <div>
                    <h4 class="font-medium text-sm">{{ acc.name }}</h4>
                    <p class="text-[10px] text-muted-foreground uppercase">{{ acc.type }}</p>
                  </div>
                </div>
                <span class="font-mono text-sm font-bold" :class="getAccountBalanceColor(acc)">
                  {{ formatCurrency(acc.type === 'loan' || (acc.type === 'card' && acc.sub_type === 'credit') ? -Math.abs(acc.balance) : acc.balance) }}
                </span>
              </NuxtLink>
            </div>
            <NuxtLink to="/taskman/wallet" class="block text-center w-full mt-4 py-2 text-sm text-primary font-medium hover:underline focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded-lg">
              Ver todas las finanzas &rarr;
            </NuxtLink>
          </div>

        </div>
      </div>
    </div>
    <!-- Modal rápido Brain Dump (desde Ctrl+K) -->
    <div v-if="showBrainDumpModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm" @click.self="showBrainDumpModal = false">
      <div class="w-full max-w-xl relative">
        <button type="button" @click="showBrainDumpModal = false" class="absolute top-4 right-4 z-10 text-muted-foreground hover:text-foreground">✕</button>
        <BrainDumpCard @applied="showBrainDumpModal = false" />
      </div>
    </div>
  </NuxtLayout>

  <!-- Landing Pública SSR de Taskman (indexable y lista sin JS) -->
  <div v-else class="min-h-screen bg-background text-foreground flex flex-col">
    <header class="sticky top-0 z-40 border-b border-border/50 bg-background/85 backdrop-blur-md">
      <div class="container max-w-6xl px-4 h-16 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <span class="w-8 h-8 rounded-xl bg-primary/15 text-primary flex items-center justify-center font-bold">✓</span>
          <span class="font-serif text-xl font-bold tracking-tight">Taskman</span>
          <span class="hidden sm:inline-block text-xs text-muted-foreground">por ShongYi</span>
        </div>
        <div class="flex items-center gap-3">
          <NuxtLink to="/login" class="text-sm font-medium text-muted-foreground hover:text-foreground px-3 py-1.5 transition-colors">
            Iniciar sesión
          </NuxtLink>
          <NuxtLink to="/register" class="text-sm font-semibold bg-primary text-primary-foreground px-4 py-2 rounded-full hover:bg-primary/90 transition-colors shadow-xs">
            Crear cuenta gratis
          </NuxtLink>
        </div>
      </div>
    </header>

    <main class="flex-1">
      <section class="py-16 md:py-24 px-4">
        <div class="container max-w-5xl text-center space-y-6">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold">
            Plataforma SaaS de Productividad y Finanzas Personales
          </div>
          <h1 class="text-4xl md:text-6xl font-serif font-bold tracking-tight leading-tight">
            Organiza tus tareas, hábitos y finanzas en un solo lugar
          </h1>
          <p class="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Taskman centraliza tus proyectos con sincronización bidireccional hacia Google Calendar, seguimiento gamificado de hábitos diarios, control vehicular y presupuesto inteligente Safe-to-Spend.
          </p>
          <div class="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <NuxtLink to="/login" class="w-full sm:w-auto px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-bold shadow-lg hover:bg-primary/90 transition-all">
              Entrar a mi Workspace
            </NuxtLink>
            <NuxtLink to="/register" class="w-full sm:w-auto px-8 py-3.5 rounded-full border border-border bg-card hover:bg-secondary font-semibold transition-all">
              Registrarme sin costo
            </NuxtLink>
          </div>
        </div>
      </section>

      <section class="py-12 px-4 bg-secondary/25 border-y border-border/40">
        <div class="container max-w-6xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <article class="bg-card border border-border/60 rounded-2xl p-6 space-y-3">
            <h2 class="font-serif text-xl font-bold">Proyectos y Ruleta</h2>
            <p class="text-sm text-muted-foreground leading-relaxed">
              Divide metas en bloques de tiempo, prioriza pendientes con fechas límite y usa la ruleta inteligente cuando no sepas por dónde empezar.
            </p>
          </article>
          <article class="bg-card border border-border/60 rounded-2xl p-6 space-y-3">
            <h2 class="font-serif text-xl font-bold">Hábitos y Rachas</h2>
            <p class="text-sm text-muted-foreground leading-relaxed">
              Registra tus rutinas diarias, mide rachas consecutivas y recibe tu briefing matutino personalizado.
            </p>
          </article>
          <article class="bg-card border border-border/60 rounded-2xl p-6 space-y-3">
            <h2 class="font-serif text-xl font-bold">Wallet Safe-to-Spend</h2>
            <p class="text-sm text-muted-foreground leading-relaxed">
              Controla tarjetas de crédito, MSI, cuentas, suscripciones y calcula cuánto puedes gastar hoy sin comprometer tus pagos.
            </p>
          </article>
          <article class="bg-card border border-border/60 rounded-2xl p-6 space-y-3">
            <h2 class="font-serif text-xl font-bold">Google Calendar y Garage</h2>
            <p class="text-sm text-muted-foreground leading-relaxed">
              Sincroniza tus bloques de enfoque con Google Calendar y lleva el historial de rendimiento de combustible de tus vehículos.
            </p>
          </article>
        </div>
      </section>
    </main>

    <footer class="border-t border-border/40 py-8 px-4 text-center text-xs text-muted-foreground">
      <div class="container max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <p>© 2026 Taskman · Desarrollado por <a href="https://shongyi.com" class="text-primary hover:underline font-medium">ShongYi</a></p>
        <div class="flex items-center gap-5">
          <NuxtLink to="/" class="hover:text-foreground">Portafolio ShongYi</NuxtLink>
          <NuxtLink to="/privacidad" class="hover:text-foreground">Privacidad</NuxtLink>
          <NuxtLink to="/terminos" class="hover:text-foreground">Términos</NuxtLink>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

import { useRouter } from 'vue-router'
import { useTaskStore } from '~/stores/tasks'
import { useAuthStore } from '~/stores/auth'
import { useFinanceStore } from '~/stores/finance'
import { getLocalTodayStr } from '~/utils/date'
import { onMounted, computed, ref } from 'vue'

useSeoMeta({
  title: 'Taskman — Productividad, Hábitos, Finanzas y Google Calendar | ShongYi',
  description: 'Organiza tus proyectos, hábitos diarios, patrimonio y bloques de enfoque con sincronización hacia Google Calendar en Taskman.',
  ogTitle: 'Taskman — Tu Centro de Control Personal y Financiero',
  ogDescription: 'Productividad gamificada, control de gastos Safe-to-Spend, rachas de hábitos y sincronización con Google Calendar.',
  ogType: 'website',
  ogUrl: 'https://shongyi.com/taskman',
  ogImage: 'https://shongyi.com/og-cover.jpg',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Taskman — Productividad y Finanzas en un solo lugar',
  twitterDescription: 'Proyectos, hábitos, wallet Safe-to-Spend y sincronización con Google Calendar.'
})

useHead({
  link: [{ rel: 'canonical', href: 'https://shongyi.com/taskman' }],
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Taskman',
      applicationCategory: 'ProductivityApplication',
      operatingSystem: 'Web, Android',
      url: 'https://shongyi.com/taskman',
      description: 'Plataforma web para gestión de proyectos, hábitos diarios, finanzas personales Safe-to-Spend y sincronización con Google Calendar.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'MXN'
      },
      publisher: {
        '@type': 'Organization',
        name: 'ShongYi',
        url: 'https://shongyi.com'
      }
    })
  }]
})

const router = useRouter()
const route = useRoute()
const taskStore = useTaskStore()
const authStore = useAuthStore()
const financeStore = useFinanceStore()
const showDashboard = ref(false)
const showBrainDumpModal = ref(false)

const userName = computed(() => {
  // Solo primer nombre; sin fallback al prefijo del email (esa es la causa de "bernalchong").
  const raw = (authStore.user?.name || '').trim()
  const first = raw ? raw.split(/\s+/)[0] : 'Amig@'
  return first.charAt(0).toUpperCase() + first.slice(1)
})

onMounted(async () => {
  await authStore.init()
  if (!authStore.token) return
  showDashboard.value = true
  if (route.query.action === 'braindump') showBrainDumpModal.value = true
  await Promise.all([
    taskStore.fetchTasks(),
    taskStore.fetchProjects(),
    taskStore.fetchHabits(),
    financeStore.initialize()
  ])
})

// Proyectos
const activeProjectsCount = computed(() => taskStore.projects.filter(p => p.status === 'active').length)
const completedProjectsCount = computed(() => taskStore.projects.filter(p => p.status === 'completed').length)

// Tareas
const pendingTasksCount = computed(() => taskStore.tasks.filter(t => t.status === 'pending').length)
const completedTasksCount = computed(() => taskStore.tasks.filter(t => t.status === 'completed').length)


const upcomingTasks = computed(() => {
  const now = new Date()
  const nextWeek = new Date()
  nextWeek.setDate(now.getDate() + 7)
  
  return taskStore.tasks
    .filter(t => t.status === 'pending' && t.deadline)
    .filter(t => new Date(t.deadline!) <= nextWeek)
    .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())
    .slice(0, 5) // Tomar solo las próximas 5
})

const isOverdue = (dateString?: string) => {
  if (!dateString) return false
  return new Date(dateString) < new Date()
}

const formatDate = (dateString?: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('es-MX', { month: 'short', day: 'numeric' }).format(date)
}

const getProjectName = (id?: number | null) => {
  if (!id) return ''
  return taskStore.projects.find(p => p.id === id)?.name || ''
}

// Hábitos
const activeHabitsCount = computed(() => taskStore.habits.length)

const habitsCompletedToday = computed(() => {
  const today = getLocalTodayStr()
  return taskStore.habits.filter(h => 
    h.logs?.some((log: any) => {
      const dateStr = log.date || log.completedAt || ''
      return dateStr.startsWith(today) && (log.status === 'completed' || !log.status)
    })
  ).length
})
const habitsRemaining = computed(() => Math.max(0, activeHabitsCount.value - habitsCompletedToday.value))

// Finanzas y Garage
const formatCurrency = (val: number) => {
  const absVal = Math.abs(val)
  const formatted = absVal.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return val < 0 ? `-$${formatted}` : `$${formatted}`
}

const getAccountBalanceColor = (acc: any) => {
  if (acc.type === 'loan' || (acc.type === 'card' && acc.sub_type === 'credit')) {
    return 'text-red-500'
  }
  return 'text-foreground'
}

const getLastOdometer = (vehicle: any) => {
  if (!vehicle.fuelLogs || vehicle.fuelLogs.length === 0) return 0
  const sortedLogs = [...vehicle.fuelLogs].sort((a: any, b: any) => b.odometer - a.odometer)
  return sortedLogs[0].odometer
}
</script>
